"""
1. Polish sgr_tauri_missile_trail.dds and sgr_tauri_nuke_trail.dds (seamless vertical ribbon + black edges
   matching Sins II trader_missile_trail.dds exactly!).
2. Encode & loudness-normalize (clean soft-limiting, zero clipping!) ALL EAW Tau'ri weapon sounds +
   thunderous boosted Ori Superlaser sounds (.ogg Vorbis + .sound with proper min_attenuation_distance!).
"""
import os
import sys
import math
import json
import wave
import shutil
import tempfile
import subprocess
from pathlib import Path

import aud
import bpy
import numpy as np

REPO = Path(r"C:\Users\baptiste\Mod-Stargate")
MOD = REPO / "mod" / "SGR2_Lore_Overhaul"
MOD_SOUNDS = MOD / "sounds"
MOD_TEX = MOD / "textures"
EAW_AUDIO = Path(r"D:\SteamLibrary\steamapps\workshop\content\32470\1145741406\Data\Audio")
TEXCONV = Path(r"C:\Users\baptiste\AppData\Roaming\Blender Foundation\Blender\5.2\scripts\addons\sins2-blender-extension-master\src\lib\tools\texconv\texconv.exe")


def save_tga_raw(arr_bottom_up: np.ndarray, out_tga: Path):
    h, w, _ = arr_bottom_up.shape
    img = bpy.data.images.new("_tmp_tga", width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.clip(arr_bottom_up, 0.0, 1.0).astype(np.float32).ravel())
    img.filepath_raw = str(out_tga)
    img.file_format = "TARGA_RAW"
    img.save()
    bpy.data.images.remove(img)


def polish_missile_trails(tmp_dir: Path):
    """Build 100% seamless vertical missile trail textures with pure black outer edges (like Sins II trader_missile_trail.dds)."""
    def make_trail(name: str, core_rgb, mid_rgb, outer_rgb):
        H, W = 256, 128
        x = np.linspace(-1.0, 1.0, W, dtype=np.float32)[None, :]   # across ribbon width
        v = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]    # along ribbon (tiles seamlessly!)
        # Subtle seamless flame turbulence along V
        turb = 0.90 + 0.07 * np.sin(2 * math.pi * 3.0 * v) + 0.04 * np.cos(2 * math.pi * 7.0 * v + 1.1)
        wobble = 0.03 * np.sin(2 * math.pi * 2.0 * v)
        ax = np.abs(x - wobble)

        core = np.exp(-np.power(ax / 0.22, 2.0))
        mid = np.exp(-np.power(ax / 0.48, 1.8))
        outer = np.exp(-np.power(ax / 0.72, 2.0))
        edge_mask = np.clip(1.0 - np.power(np.abs(x), 3.0), 0.0, 1.0)

        rgb = (
            np.array(core_rgb, dtype=np.float32)[None, None, :] * (core * 1.15)[:, :, None]
            + np.array(mid_rgb, dtype=np.float32)[None, None, :] * (mid * 0.85)[:, :, None]
            + np.array(outer_rgb, dtype=np.float32)[None, None, :] * (outer * 0.45)[:, :, None]
        ) * turb[:, :, None] * edge_mask[:, :, None]

        # Premultiply onto black & strong alpha profile so BOTH additive and alpha-blend trail modes look vivid!
        alpha = np.clip((core * 1.0 + mid * 0.85 + outer * 0.35) * edge_mask, 0.0, 1.0)
        out = np.zeros((H, W, 4), dtype=np.float32)
        out[:, :, :3] = np.clip(rgb, 0.0, 1.0)
        out[:, :, 3] = alpha

        tga = tmp_dir / f"{name}.tga"
        save_tga_raw(out, tga)
        res = subprocess.run(
            [str(TEXCONV), "-m", "0", "-y", "-l", "-f", "BC7_UNORM", "-o", str(MOD_TEX), str(tga)],
            capture_output=True, encoding="latin-1", errors="replace",
        )
        if res.returncode != 0:
            raise RuntimeError(f"texconv failed for {name}: {res.stdout}\n{res.stderr}")
        print(f"   Polished seamless {name}.dds ({W}x{H})")

    make_trail("sgr_tauri_missile_trail", (1.0, 0.97, 0.88), (1.0, 0.56, 0.14), (0.92, 0.24, 0.04))
    make_trail("sgr_tauri_nuke_trail", (0.98, 1.0, 1.0), (0.30, 0.88, 1.0), (1.0, 0.68, 0.18))


def normalize_and_encode_wav(src_wav: Path, out_ogg: Path, out_sound: Path, sound_json: dict,
                             target_rms_db: float, max_gain_db: float, tmp_dir: Path):
    """
    Read WAV, boost cleanly toward target_rms_db (capped by max_gain_db) with smooth tanh soft-limiter
    above 0.85 so peaks never clip harshly, write temp WAV, and encode Vorbis OGG via Blender aud!
    """
    with wave.open(str(src_wav), "rb") as w:
        ch = w.getnchannels()
        sw = w.getsampwidth()
        sr = w.getframerate()
        raw = w.readframes(w.getnframes())

    if sw == 2:
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sw == 1:
        arr = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0
    else:
        raise RuntimeError(f"Unsupported sample width {sw} in {src_wav}")

    if ch > 1:
        arr = arr.reshape((-1, ch)).mean(axis=1)

    rms = float(np.sqrt(np.mean(arr * arr))) if len(arr) else 1e-6
    rms_db = 20.0 * math.log10(max(rms, 1e-6))
    gain_db = min(max_gain_db, max(-3.0, target_rms_db - rms_db))
    gain = 10.0 ** (gain_db / 20.0)
    boosted = arr * gain

    # Smooth soft-knee limiter above 0.82 so peaks stay <= 0.96 with warm punch & zero digital clip!
    thresh = 0.82
    abs_b = np.abs(boosted)
    over = abs_b > thresh
    if np.any(over):
        sign = np.sign(boosted[over])
        excess = abs_b[over] - thresh
        limited = thresh + (0.96 - thresh) * np.tanh(excess / (0.96 - thresh))
        boosted[over] = sign * limited

    boosted = np.clip(boosted, -0.98, 0.98)
    new_rms = float(np.sqrt(np.mean(boosted * boosted)))
    new_peak = float(np.max(np.abs(boosted)))

    tmp_wav = tmp_dir / f"{out_ogg.stem}.wav"
    pcm16 = (boosted * 32767.0).astype(np.int16)
    with wave.open(str(tmp_wav), "wb") as ow:
        ow.setnchannels(1)
        ow.setsampwidth(2)
        ow.setframerate(sr)
        ow.writeframes(pcm16.tobytes())

    snd = aud.Sound(str(tmp_wav))
    snd.write(
        str(out_ogg),
        rate=44100,
        channels=1,
        format=aud.FORMAT_FLOAT32,
        container=aud.CONTAINER_OGG,
        codec=aud.CODEC_VORBIS,
        bitrate=128000,
    )
    with open(out_sound, "w", encoding="utf-8") as sf:
        json.dump(sound_json, sf, indent=2)

    print(
        f"   ENCODED {out_ogg.stem:44s} | gain={gain_db:+5.1f}dB | "
        f"rms={20*math.log10(max(new_rms,1e-6)):+5.1f}dB peak={20*math.log10(max(new_peak,1e-6)):+5.1f}dB | "
        f"dist={sound_json.get('min_attenuation_distance')}"
    )


def main():
    tmp_dir = Path(tempfile.mkdtemp(prefix="sgr_audio_vfx_"))
    try:
        print("[1/2] Polishing seamless Tau'ri missile trail textures...")
        polish_missile_trails(tmp_dir)

        print("[2/2] Encoding & boosting EAW Tau'ri weapon + Ori Superlaser audio...")
        audio_jobs = [
            # --- THUNDEROUS ORI SUPERLASER (boosted loud & huge attenuation range!) ---
            ("Weapon/Ori_Superlaser.wav", "sgr_eaw_sfx_weapon_ori_superlaser",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 3200, "sound_group": "weapon_muzzle_heavy"},
             -10.0, 9.5),
            ("Weapon/Ori_Superlaser_2.wav", "sgr_eaw_sfx_weapon_ori_superlaser_2",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 3200, "sound_group": "weapon_muzzle_heavy"},
             -10.0, 9.5),

            # --- TAU'RI RAILGUNS (punchy, crisp, loud enough to cut through battle!) ---
            ("Weapon/Railgun.wav", "sgr_eaw_sfx_weapon_railgun",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1400, "sound_group": "weapon_muzzle_heavy"},
             -12.5, 7.0),
            ("Weapon/Railgun_Min.wav", "sgr_eaw_sfx_weapon_railgun_min",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 950, "sound_group": "weapon_muzzle_light"},
             -13.5, 6.0),
            ("Weapon/Railgun_v2.1.wav", "sgr_eaw_sfx_weapon_railgun_v2_1",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1300, "sound_group": "weapon_muzzle_medium"},
             -12.5, 7.0),
            ("Weapon/Railgun_v2.2.wav", "sgr_eaw_sfx_weapon_railgun_v2_2",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1300, "sound_group": "weapon_muzzle_medium"},
             -12.5, 7.0),
            ("Weapon/Railgun_v3.1.wav", "sgr_eaw_sfx_weapon_railgun_v3_1",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1000, "sound_group": "weapon_muzzle_light"},
             -13.0, 6.5),
            ("Weapon/Railgun_v3.2.wav", "sgr_eaw_sfx_weapon_railgun_v3_2",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1000, "sound_group": "weapon_muzzle_light"},
             -13.0, 6.5),
            ("Weapon/Railgun_v3.3.wav", "sgr_eaw_sfx_weapon_railgun_v3_3",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1000, "sound_group": "weapon_muzzle_light"},
             -13.0, 6.5),

            # --- TAU'RI MISSILES, NUKES, BOMBS, AG-3 ---
            ("Weapon/Tauri_Missile_Heavy.wav", "sgr_eaw_sfx_weapon_tauri_missile_heavy",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1800, "sound_group": "weapon_muzzle_heavy"},
             -11.5, 8.0),
            ("Weapon/Tauri_Missile_Medium.wav", "sgr_eaw_sfx_weapon_tauri_missile_medium",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1400, "sound_group": "weapon_muzzle_medium"},
             -12.5, 7.0),
            ("Weapon/Tauri_Missile_Small.wav", "sgr_eaw_sfx_weapon_tauri_missile_small",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 950, "sound_group": "weapon_muzzle_light"},
             -13.0, 5.0),
            ("Weapon/Tauri_B302_Bomb_Drop.wav", "sgr_eaw_sfx_weapon_tauri_b302_bomb_drop",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1600, "sound_group": "weapon_muzzle_heavy"},
             -12.0, 4.0),
            ("Weapon/Tauri_Rocketlauncher.wav", "sgr_eaw_sfx_weapon_tauri_rocketlauncher",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1800, "sound_group": "weapon_muzzle_heavy"},
             -11.5, 8.0),
            ("Weapon/Tauri_AG3.wav", "sgr_eaw_sfx_weapon_tauri_ag3",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1600, "sound_group": "weapon_muzzle_heavy"},
             -12.0, 7.5),

            # --- TAU'RI ASGARD PLASMA BEAM (BC-304 / BC-305 / Hephaestus / SOL!) ---
            ("Weapon/Asgard_Plasma_Beam.wav", "sgr_eaw_sfx_weapon_asgard_plasma_beam",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 2200, "sound_group": "weapon_muzzle_heavy"},
             -11.0, 12.0),
            ("Weapon/Daedalus_Variations_Plasma_Heavy.wav", "sgr_eaw_sfx_weapon_daedalus_plasma_heavy",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 2200, "sound_group": "weapon_muzzle_heavy"},
             -11.0, 9.0),

            # --- MISSILE & THERMONUCLEAR DETONATIONS ---
            ("Effects/Missile_Death_1.wav", "sgr_eaw_sfx_effects_missile_death_1",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1600},
             -12.0, 7.0),
            ("Effects/Missile_Death_2.wav", "sgr_eaw_sfx_effects_missile_death_2",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1600},
             -12.0, 7.0),
            ("Effects/Missile_Death_3.wav", "sgr_eaw_sfx_effects_missile_death_3",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 1600},
             -12.0, 7.0),
            ("Explosions/Explosion_VBig.wav", "sgr_eaw_sfx_explosions_explosion_vbig",
             {"is_positionable": True, "is_looping": False, "is_streaming": False, "min_attenuation_distance": 4500},
             -10.5, 9.0),
        ]

        for rel, sid, sjson, trms, mgain in audio_jobs:
            src = EAW_AUDIO / rel
            if not src.exists():
                raise FileNotFoundError(f"Missing EAW audio: {src}")
            normalize_and_encode_wav(src, MOD_SOUNDS / f"{sid}.ogg", MOD_SOUNDS / f"{sid}.sound", sjson, trms, mgain, tmp_dir)

        print("ALL AUDIO & MISSILE TRAILS READY!")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
