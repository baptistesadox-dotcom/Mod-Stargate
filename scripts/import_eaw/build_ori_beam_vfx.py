import os
import sys
import math
import subprocess
from pathlib import Path
import numpy as np
import bpy

REPO = Path(r"C:\Users\baptiste\Mod-Stargate")
MOD_TEX = REPO / "mod" / "SGR2_Lore_Overhaul" / "textures"
SCRATCH = Path(r"C:\Users\baptiste\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\antigravity-acp\brain\6a51b1c2-5a6d-449c-ac95-2ee474d0ad78\scratch\eaw_ori_beam")
SCRATCH.mkdir(parents=True, exist_ok=True)
TEXCONV = Path(r"C:\Users\baptiste\AppData\Roaming\Blender Foundation\Blender\5.2\scripts\addons\sins2-blender-extension-master\src\lib\tools\texconv\texconv.exe")


def save_rgba_png(arr_rgba_01: np.ndarray, png_path: Path):
    """arr_rgba_01: shape (H, W, 4), float32 in [0, 1], row 0 = top."""
    h, w, _ = arr_rgba_01.shape
    img = bpy.data.images.new(png_path.stem, width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = 'Non-Color'
    # Blender stores bottom-to-top
    flipped = np.flipud(np.clip(arr_rgba_01, 0.0, 0.999)).astype(np.float32)
    img.pixels.foreach_set(flipped.ravel())
    img.filepath_raw = str(png_path)
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)


def load_png_rgba(png_path: Path) -> np.ndarray:
    img = bpy.data.images.load(str(png_path))
    w, h = img.size[0], img.size[1]
    buf = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(buf)
    bpy.data.images.remove(img)
    arr = buf.reshape((h, w, 4))
    return np.flipud(arr)  # row 0 = top


def upscale_bilinear(arr: np.ndarray, out_h: int, out_w: int) -> np.ndarray:
    in_h, in_w, c = arr.shape
    y = np.linspace(0, in_h - 1, out_h)
    x = np.linspace(0, in_w - 1, out_w)
    y0 = np.floor(y).astype(int)
    x0 = np.floor(x).astype(int)
    y1 = np.minimum(y0 + 1, in_h - 1)
    x1 = np.minimum(x0 + 1, in_w - 1)
    wy = (y - y0)[:, None, None]
    wx = (x - x0)[None, :, None]
    top = arr[y0][:, x0] * (1 - wx) + arr[y0][:, x1] * wx
    bot = arr[y1][:, x0] * (1 - wx) + arr[y1][:, x1] * wx
    return top * (1 - wy) + bot * wy


def tileable_noise_2d(h: int, w: int, freq_y: int, freq_x: int, seed: int) -> np.ndarray:
    """Smooth periodic 2D value noise (100% seamless in Y and X!)."""
    rng = np.random.default_rng(seed)
    grid = rng.random((freq_y, freq_x)).astype(np.float32)
    yy = (np.arange(h, dtype=np.float32) / h) * freq_y
    xx = (np.arange(w, dtype=np.float32) / w) * freq_x
    y0 = np.floor(yy).astype(int) % freq_y
    x0 = np.floor(xx).astype(int) % freq_x
    y1 = (y0 + 1) % freq_y
    x1 = (x0 + 1) % freq_x
    fy = yy - np.floor(yy)
    fx = xx - np.floor(xx)
    # Smoothstep
    sy = (fy * fy * (3.0 - 2.0 * fy))[:, None]
    sx = (fx * fx * (3.0 - 2.0 * fx))[None, :]
    c00 = grid[y0][:, x0]
    c01 = grid[y0][:, x1]
    c10 = grid[y1][:, x0]
    c11 = grid[y1][:, x1]
    return (c00 * (1 - sx) + c01 * sx) * (1 - sy) + (c10 * (1 - sx) + c11 * sx) * sy


def fbm_periodic(h: int, w: int, octaves, seed_base: int) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    w_sum = 0.0
    for idx, (fy, fx, amp) in enumerate(octaves):
        acc += amp * tileable_noise_2d(h, w, fy, fx, seed_base + idx * 97)
        w_sum += amp
    return acc / max(w_sum, 1e-6)


# ============================================================
# 1. Direct EAW Solar Flash & Plasma Corona (from Weapon_Texture_Yellow*.PNG)
# ============================================================
def build_eaw_flash_and_corona():
    for src_name, dst_name, boost in [
        ("Weapon_Texture_Yellow.PNG", "sgr_eaw_ori_flash", 1.25),
        ("Weapon_Texture_Yellow_2.PNG", "sgr_eaw_ori_corona", 1.35),
    ]:
        src = load_png_rgba(SCRATCH / src_name)
        up = upscale_bilinear(src, 256, 256)
        # Radial smooth vignette to guarantee 0 at square border
        yy, xx = np.mgrid[0:256, 0:256].astype(np.float32)
        r = np.hypot((xx - 127.5) / 127.5, (yy - 127.5) / 127.5)
        edge = np.clip(1.0 - np.clip((r - 0.65) / 0.35, 0.0, 1.0) ** 2, 0.0, 1.0)
        rgb = np.clip(up[:, :, :3] * boost, 0.0, 1.0)
        # Alpha derived cleanly from luminance * radial mask (no black box in non-additive layers!)
        lum = np.max(rgb, axis=2)
        alpha = np.clip(np.power(lum, 0.72) * edge, 0.0, 1.0)
        # Normalize RGB slightly against alpha to avoid dark halos
        out = np.zeros((256, 256, 4), dtype=np.float32)
        out[:, :, :3] = np.clip(rgb * edge[:, :, None], 0.0, 1.0)
        out[:, :, 3] = alpha
        save_rgba_png(out, SCRATCH / f"{dst_name}.png")
        print(f"Built {dst_name}.png (256x256)")


# ============================================================
# 2. sgr_eaw_ori_beam_core (512x2048 seamless vertical blazing white-gold core)
# ============================================================
def build_ori_beam_core():
    H, W = 2048, 512
    x = np.linspace(-1.0, 1.0, W, dtype=np.float32)[None, :]  # [-1, 1] across width
    v = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]   # [0, 1] along beam

    n_flow = fbm_periodic(H, W, [(8, 4, 0.5), (20, 8, 0.3), (48, 16, 0.2)], seed_base=101)
    n_pulse = fbm_periodic(H, W, [(6, 2, 0.6), (16, 4, 0.4)], seed_base=211)

    # Slight organic plasma wobble along the core (seamless in V!)
    wobble = 0.035 * np.sin(2 * math.pi * 3.0 * v) + 0.02 * np.sin(2 * math.pi * 7.0 * v + 1.4) + 0.025 * (n_flow - 0.5)
    dx = np.abs(x - wobble)

    # Intense white-hot heart + surging plasma nodes (inspired by EAW Weapon_Texture_Yellow)
    core_w = 0.14 + 0.05 * n_pulse
    heart = np.exp(-np.power(dx / core_w, 2.2))
    inner_glow = np.exp(-np.power(dx / (core_w * 2.3), 1.7))

    # Bright traveling plasma beads / surges along the core
    surge = 0.78 + 0.32 * (0.5 + 0.5 * np.sin(2 * math.pi * 4.0 * v + 1.8 * n_pulse))
    streaks = np.exp(-np.power(dx / 0.24, 2.0)) * (0.65 + 0.55 * n_flow)

    intensity = np.clip(heart * 1.15 * surge + inner_glow * 0.65 + streaks * 0.35, 0.0, 1.35)
    t = np.clip(intensity, 0.0, 1.0)

    # EAW Ori palette: pure white core -> cream-gold -> bright solar gold -> warm orange fade
    r = np.clip(np.power(t, 0.40) * 1.12, 0.0, 1.0)
    g = np.clip(np.power(t, 0.78) * 1.05, 0.0, 1.0)
    b = np.clip(np.power(t, 2.10) * 1.02 + np.power(np.clip(heart - 0.35, 0.0, 1.0) / 0.65, 1.4) * 0.45, 0.0, 1.0)

    # Crisp edge fade at x -> +-1 (dark outer border like Sins II native beam textures)
    edge_mask = np.clip(1.0 - np.power(np.abs(x), 3.4), 0.0, 1.0)
    alpha = np.clip(np.power(np.clip(inner_glow * 0.95 + heart * 0.6, 0.0, 1.0), 0.92) * edge_mask, 0.0, 1.0)
    r = np.clip(r * alpha, 0.0, 1.0)
    g = np.clip(g * alpha, 0.0, 1.0)
    b = np.clip(b * alpha, 0.0, 1.0)

    out = np.stack([r, g, b, alpha], axis=-1).astype(np.float32)
    save_rgba_png(out, SCRATCH / "sgr_eaw_ori_beam_core.png")
    print("Built sgr_eaw_ori_beam_core.png (512x2048)")


# ============================================================
# 3. sgr_eaw_ori_beam_glow (512x2048 seamless golden plasma + crackling double-helix arcs)
# ============================================================
def build_ori_beam_glow():
    H, W = 2048, 512
    x = np.linspace(-1.0, 1.0, W, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]

    # Turbulent fiery plasma (inspired by Weapon_Texture_Yellow_2.tga)
    n1 = fbm_periodic(H, W, [(6, 4, 0.45), (14, 8, 0.30), (32, 16, 0.15), (64, 32, 0.10)], seed_base=307)
    n2 = fbm_periodic(H, W, [(10, 6, 0.5), (24, 12, 0.3), (52, 24, 0.2)], seed_base=509)

    # Wide fiery golden plasma sheath
    sheath = np.exp(-np.power(np.abs(x) / 0.48, 1.85)) * (0.55 + 0.75 * n1)
    wide_aura = np.exp(-np.power(np.abs(x) / 0.72, 2.0)) * (0.30 + 0.45 * n2)

    # Twin swirling golden-white plasma arcs / lightning tendrils (from Ori_Doci_Super_Laser.ALO!)
    arc_jitter1 = 0.12 * (n1 - 0.5) + 0.05 * np.sin(2 * math.pi * 11.0 * v)
    arc_jitter2 = 0.12 * (n2 - 0.5) + 0.05 * np.cos(2 * math.pi * 9.0 * v + 0.8)

    arc1_x = 0.32 * np.sin(2 * math.pi * 3.0 * v) + arc_jitter1
    arc2_x = -0.34 * np.sin(2 * math.pi * 2.0 * v + 1.1) + arc_jitter2
    arc3_x = 0.18 * np.cos(2 * math.pi * 5.0 * v + 2.3) + 0.08 * (n1 - n2)

    arc1 = np.exp(-np.power(np.abs(x - arc1_x) / 0.038, 1.7)) * (0.45 + 0.55 * n2)
    arc2 = np.exp(-np.power(np.abs(x - arc2_x) / 0.042, 1.7)) * (0.45 + 0.55 * n1)
    arc3 = np.exp(-np.power(np.abs(x - arc3_x) / 0.028, 1.6)) * (0.50 + 0.50 * n1)
    arcs = np.clip(arc1 + arc2 + 0.85 * arc3, 0.0, 1.25)

    # Edge fade so border at x = +-1 is strictly 0
    edge_mask = np.clip(1.0 - np.power(np.abs(x), 3.6), 0.0, 1.0)
    total = np.clip((sheath * 0.75 + wide_aura * 0.45 + arcs * 0.85) * edge_mask, 0.0, 1.2)
    t = np.clip(total, 0.0, 1.0)

    # Rich amber-gold sheath + blinding cream-white tips on lightning arcs
    r = np.clip(np.power(t, 0.48) * 1.05, 0.0, 1.0)
    g = np.clip(np.power(t, 0.92) * 0.88 + np.clip(arcs - 0.35, 0.0, 1.0) * 0.32, 0.0, 1.0)
    b = np.clip(np.power(t, 2.40) * 0.55 + np.clip(arcs - 0.45, 0.0, 1.0) * 0.55, 0.0, 1.0)
    alpha = np.clip(np.power(t, 0.88) * edge_mask, 0.0, 1.0)
    r = np.clip(r * alpha, 0.0, 1.0)
    g = np.clip(g * alpha, 0.0, 1.0)
    b = np.clip(b * alpha, 0.0, 1.0)

    out = np.stack([r, g, b, alpha], axis=-1).astype(np.float32)
    save_rgba_png(out, SCRATCH / "sgr_eaw_ori_beam_glow.png")
    print("Built sgr_eaw_ori_beam_glow.png (512x2048)")


# ============================================================
# 4. sgr_eaw_ori_lightning (256x512 razor-sharp Euclidean golden-white plasma arc)
# ============================================================
def build_ori_lightning():
    H, W = 512, 256
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # Isotropic normalized coords: y in [0, 2], x in [-0.5, 0.5]
    py = (yy / (H - 1)) * 2.0
    px = (xx / (W - 1)) - 0.5

    def make_bolt(y_start, y_end, x_start, x_end, amp, segs, seed_v):
        r_loc = np.random.default_rng(seed_v)
        pts_y = np.linspace(y_start, y_end, segs + 1)
        pts_x = np.linspace(x_start, x_end, segs + 1)
        offsets = r_loc.normal(0.0, amp, size=segs + 1)
        offsets[0] = 0.0
        offsets[-1] = 0.0
        pts_x = pts_x + offsets
        min_d2 = np.full((H, W), 1e9, dtype=np.float32)
        for i in range(segs):
            ax, ay = pts_x[i], pts_y[i]
            bx, by = pts_x[i + 1], pts_y[i + 1]
            vx, vy = bx - ax, by - ay
            l2 = vx * vx + vy * vy + 1e-8
            t = np.clip(((px - ax) * vx + (py - ay) * vy) / l2, 0.0, 1.0)
            dx = px - (ax + t * vx)
            dy = py - (ay + t * vy)
            d2 = dx * dx + dy * dy
            min_d2 = np.minimum(min_d2, d2)
        dist = np.sqrt(min_d2)
        core = np.exp(-np.power(dist / 0.011, 1.7))
        halo = np.exp(-np.power(dist / 0.045, 1.5))
        return core, halo

    c0, h0 = make_bolt(0.12, 1.88, 0.0, 0.02, 0.075, 22, 11)
    c1, h1 = make_bolt(0.55, 1.38, 0.01, 0.28, 0.055, 12, 23)
    c2, h2 = make_bolt(0.85, 1.65, -0.02, -0.26, 0.055, 12, 37)

    core = np.clip(c0 + 0.72 * c1 + 0.68 * c2, 0.0, 1.0)
    halo = np.clip(h0 * 0.75 + 0.50 * h1 + 0.45 * h2, 0.0, 1.0)
    t = np.clip(core * 0.92 + halo * 0.65, 0.0, 1.0)
    # Soft border fade
    bx = np.clip(1.0 - np.power(np.abs(px) / 0.5, 4.0), 0.0, 1.0)
    by = np.clip(1.0 - np.power(np.abs(py - 1.0), 6.0), 0.0, 1.0)
    mask = bx * by
    alpha = np.clip(np.power(t, 0.80) * mask, 0.0, 1.0)

    r = np.clip(np.power(t, 0.40) * alpha, 0.0, 1.0)
    g = np.clip((np.power(t, 0.75) * 0.90 + core * 0.22) * alpha, 0.0, 1.0)
    b = np.clip((np.power(core, 1.45) * 0.92 + halo * 0.12) * alpha, 0.0, 1.0)

    out = np.stack([r, g, b, alpha], axis=-1).astype(np.float32)
    save_rgba_png(out, SCRATCH / "sgr_eaw_ori_lightning.png")
    print("Built sgr_eaw_ori_lightning.png (256x512)")


def compile_dds(names):
    for name in names:
        png = SCRATCH / f"{name}.png"
        cmd = [
            str(TEXCONV),
            "-f", "BC7_UNORM",
            "-m", "0",
            "-y",
            "-o", str(MOD_TEX),
            str(png),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"texconv failed for {name}: {res.stdout}\n{res.stderr}")
        dds = MOD_TEX / f"{name}.dds"
        print(f"Compiled {dds.name} ({dds.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    build_eaw_flash_and_corona()
    build_ori_beam_core()
    build_ori_beam_glow()
    build_ori_lightning()
    compile_dds([
        "sgr_eaw_ori_flash",
        "sgr_eaw_ori_corona",
        "sgr_eaw_ori_beam_core",
        "sgr_eaw_ori_beam_glow",
        "sgr_eaw_ori_lightning",
    ])
    print("ALL 5 EAW ORI BEAM VFX TEXTURES READY.")
