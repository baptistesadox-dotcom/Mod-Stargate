"""
Rebuild Super-cuirasse SOL 3D mesh (Endgame Boss scale 2250, clean hull without opaque billboard cards,
real 2K PBR textures: BC7 _clr properly tone-mapped, BC5_SNORM _nrm from 4K EAW Normal, crafted _orm,
boosted _msk from 4K EAW Light, crisp re-rendered UI icons), fix sgr_eaw_shared_nrm to true BC5_SNORM,
fix double-gamma crushed Tau'ri EAW textures, normalize .DDS -> .dds lowercase, AND build high-visibility
Tau'ri missile trail & flare DDS textures!
"""
import os
import sys
import math
import json
import re
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

ADDON_ROOT = r"C:\Users\baptiste\AppData\Roaming\Blender Foundation\Blender\5.2\scripts\addons\sins2-blender-extension-master"
sys.path.insert(0, ADDON_ROOT)
sys.path.insert(0, r"C:\Users\baptiste\Mod-Stargate\tools\comparateur_eaw")

import render_eaw_previews as alo_lib
from src.lib.binary_reader import BinaryReader
from constants import GAME_MATRIX, MESHPOINT_MATRIX, MESHBUILDER_EXE, TEXCONV_EXE

REPO = Path(r"C:\Users\baptiste\Mod-Stargate")
MOD = REPO / "mod" / "SGR2_Lore_Overhaul"
MOD_MESHES = MOD / "meshes"
MOD_MATS = MOD / "mesh_materials"
MOD_TEX = MOD / "textures"
EAW_MODELS = Path(alo_lib.EAW_MODELS)
EAW_TEX = Path(r"D:\SteamLibrary\steamapps\workshop\content\32470\1145741406\Data\Art\Textures")
SCRATCH = Path(r"C:\Users\baptiste\.t3\userdata\providers\antigravity\ac0a3dfd6dddb20962cecff6ee5fe65e19d3923be20e52c5ab52ff877f7e4c32\antigravity-acp\brain\4b1350cd-34a4-43e0-9318-f03302ecbcb0\scratch")
SCRATCH.mkdir(parents=True, exist_ok=True)


def load_raw_rgba(path: Path, resize_to=None) -> np.ndarray:
    """Load an image WITHOUT sRGB->linear decoding (exact raw stored 0..1 floats, bottom-up)."""
    im = bpy.data.images.load(str(path), check_existing=False)
    im.colorspace_settings.name = "Non-Color"
    if resize_to and (im.size[0] != resize_to[0] or im.size[1] != resize_to[1]):
        im.scale(resize_to[0], resize_to[1])
    w, h = im.size[0], im.size[1]
    buf = np.empty(w * h * 4, dtype=np.float32)
    im.pixels.foreach_get(buf)
    bpy.data.images.remove(im)
    return buf.reshape((h, w, 4))


def save_tga_raw(arr_bottom_up: np.ndarray, out_tga: Path):
    """Save RGBA float32 [0,1] (bottom-up) as TARGA_RAW (no sRGB tag -> exact texconv encoding!)."""
    h, w, _ = arr_bottom_up.shape
    img = bpy.data.images.new("_tmp_tga", width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.clip(arr_bottom_up, 0.0, 1.0).astype(np.float32).ravel())
    img.filepath_raw = str(out_tga)
    img.file_format = "TARGA_RAW"
    img.save()
    bpy.data.images.remove(img)


def save_png_preview(arr_bottom_up: np.ndarray, out_png: Path):
    h, w, _ = arr_bottom_up.shape
    img = bpy.data.images.new("_tmp_prev", width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.clip(arr_bottom_up, 0.0, 1.0).astype(np.float32).ravel())
    img.filepath_raw = str(out_png)
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


def run_texconv(src_tga: Path, out_dir: Path, fmt="BC7_UNORM", mips="0"):
    res = subprocess.run(
        [TEXCONV_EXE, "-m", str(mips), "-y", "-l", "-f", fmt, "-o", str(out_dir), str(src_tga)],
        capture_output=True, encoding="latin-1", errors="replace",
    )
    if res.returncode != 0:
        raise RuntimeError(f"texconv ({fmt}) failed on {src_tga}: {res.stdout}\n{res.stderr}")


def rename_uppercase_dds_to_lowercase():
    """Normalize any .DDS uppercase files in MOD_TEX to lowercase .dds on Windows."""
    renamed = 0
    for f in list(MOD_TEX.iterdir()):
        if f.is_file() and f.name.endswith(".DDS"):
            tmp = f.with_name(f.stem + ".__tmp_dds__")
            dst = f.with_name(f.stem + ".dds")
            f.rename(tmp)
            tmp.rename(dst)
            renamed += 1
    print(f"[0/4] Normalized {renamed} uppercase .DDS files to lowercase .dds")


def fix_shared_normal_and_dark_tauri_textures(tmp_dir: Path):
    """
    1. Replace sgr_eaw_shared_nrm.dds with true BC5_SNORM (0, 0) flat normal map!
    2. Fix double-gamma-crushed Tau'ri EAW diffuse maps (tauri_starbase, tauri_f302, tauri_orbital_extractor)
       where Blender's sRGB decode crushed raw RGB by ^2.2!
    """
    # 1. True BC5_SNORM flat normal map (0.5, 0.5, 1.0 in TGA -> (0, 0) in BC5_SNORM!)
    flat = np.full((64, 64, 4), [0.5, 0.5, 1.0, 1.0], dtype=np.float32)
    tga = tmp_dir / "sgr_eaw_shared_nrm.tga"
    save_tga_raw(flat, tga)
    run_texconv(tga, MOD_TEX, fmt="BC5_SNORM", mips="0")
    print("[1/4] Rebuilt sgr_eaw_shared_nrm.dds as true BC5_SNORM (0,0)!")

    # 2. Lift the 3 other Tau'ri EAW models that were crushed by Blender sRGB->Linear
    #    (inverse gamma 1/2.0 restores original EAW sRGB brightness cleanly!)
    for pattern in ["tauri_orbital_extractor_m*_clr.dds", "tauri_f302_m*_clr.dds", "tauri_starbase_m*_clr.dds"]:
        for p in sorted(MOD_TEX.glob(pattern)):
            arr = load_raw_rgba(p)
            mean_before = float(arr[:, :, :3].mean())
            if mean_before < 0.16:
                # Undo the ^2.2 linear crush back to proper sRGB albedo!
                rgb = np.power(np.clip(arr[:, :, :3], 0.0, 1.0), 1.0 / 2.1)
                # Gentle lift if still very dark so Tau'ri steel reads clearly in space
                m_after = float(rgb.mean())
                if m_after < 0.24:
                    rgb = np.clip(rgb * (0.28 / max(m_after, 0.05)), 0.0, 1.0)
                arr[:, :, :3] = rgb
                arr[:, :, 3] = 1.0
                out_tga = tmp_dir / f"{p.stem}.tga"
                save_tga_raw(arr, out_tga)
                run_texconv(out_tga, MOD_TEX, fmt="BC7_UNORM", mips="0")
                print(f"   Fixed crushed albedo {p.name}: mean {mean_before:.3f} -> {float(rgb.mean()):.3f}")


def build_sol_pbr_textures(tmp_dir: Path):
    """Build AAA 2048x2048 PBR maps for SOL directly from 4K EAW Diffuse, Normal, and Light maps."""
    SIZE = (2048, 2048)
    diff_raw = load_raw_rgba(EAW_TEX / "Tauri_Space_Hero_SOL_Diffuse.dds", resize_to=SIZE)
    nrm_raw = load_raw_rgba(EAW_TEX / "Tauri_Space_Hero_SOL_Normal.dds", resize_to=SIZE)
    light_raw = load_raw_rgba(EAW_TEX / "Tauri_Space_Hero_SOL_Light.dds", resize_to=SIZE)

    # --- 1. Base Color (_clr.dds): lift dark 0.127 EAW hull to crisp Tau'ri naval steel (~0.32 mean) ---
    # Preserve pitch-black UV background (mask where rgb > 0.008) while richly lifting hull plates,
    # keeping bright logos ("U.S.F. SOL"), yellow deck lines, red markings, and blue runway guides crisp!
    rgb = np.clip(diff_raw[:, :, :3], 0.0, 1.0)
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    # Smooth S-curve lift: maps 0.13 -> ~0.34 (like BC-304/Hephaestus!), keeps 1.0 at 1.0, preserves dark panel seams!
    lifted = np.power(rgb, 0.60) * 1.08
    # Subtle cool steel-blue military Tau'ri tint on mid-grey hull plates while keeping colored decals intact
    sat = np.max(rgb, axis=2) - np.min(rgb, axis=2)
    neutral_mask = np.clip(1.0 - sat * 6.0, 0.0, 1.0) * (lum > 0.015).astype(np.float32)
    tint = np.stack([
        lifted[:, :, 0] * 0.96,
        lifted[:, :, 1] * 0.99,
        lifted[:, :, 2] * 1.05,
    ], axis=-1)
    clr_rgb = np.clip(lifted * (1.0 - 0.55 * neutral_mask[:, :, None]) + tint * (0.55 * neutral_mask[:, :, None]), 0.0, 1.0)
    # Add crisp contrast boost on hull panel detail from normal map curvature/Z!
    nz = np.clip(nrm_raw[:, :, 2], 0.5, 1.0)
    crevice_ao = np.clip((nz - 0.65) / 0.35, 0.55, 1.0)
    clr_rgb = np.clip(clr_rgb * (0.78 + 0.22 * crevice_ao[:, :, None]), 0.0, 1.0)

    clr_rgba = np.ones((SIZE[1], SIZE[0], 4), dtype=np.float32)
    clr_rgba[:, :, :3] = clr_rgb
    print(f"   SOL _clr 2K stats: mean={clr_rgb.mean(axis=(0,1)).round(3)}, std={clr_rgb.std(axis=(0,1)).round(3)}")

    # Save visual check to scratch AND compile BC7_UNORM lowercase .dds
    save_png_preview(clr_rgba, SCRATCH / "sol_new_2k_clr_preview.png")
    clr_tga = tmp_dir / "sgr_eaw_tauri_titan_sol_m0_clr.tga"
    save_tga_raw(clr_rgba, clr_tga)
    run_texconv(clr_tga, MOD_TEX, fmt="BC7_UNORM", mips="0")

    # --- 2. Normal Map (_nrm.dds): REAL 2K BC5_SNORM from 4K EAW Normal! ---
    # Boost subtle EAW normal xy relief by 1.35x so every hull plate & turret rib catches sunlight in Sins II!
    nx = (nrm_raw[:, :, 0] - 0.5) * 1.35
    ny = (nrm_raw[:, :, 1] - 0.5) * 1.35
    nrm_out = np.ones((SIZE[1], SIZE[0], 4), dtype=np.float32)
    nrm_out[:, :, 0] = np.clip(nx + 0.5, 0.0, 1.0)
    nrm_out[:, :, 1] = np.clip(ny + 0.5, 0.0, 1.0)
    nrm_out[:, :, 2] = 1.0
    nrm_tga = tmp_dir / "sgr_eaw_tauri_titan_sol_m0_nrm.tga"
    save_tga_raw(nrm_out, nrm_tga)
    run_texconv(nrm_tga, MOD_TEX, fmt="BC5_SNORM", mips="0")
    print("   SOL _nrm 2K compiled as BC5_SNORM!")

    # --- 3. ORM (_orm.dds): R=AO, G=Roughness, B=Metallic (matching Hephaestus PBR balance!) ---
    # Brighter metal plates = slightly smoother & more metallic; dark seams/hangars = rougher & more occluded
    clr_lum = 0.299 * clr_rgb[:, :, 0] + 0.587 * clr_rgb[:, :, 1] + 0.114 * clr_rgb[:, :, 2]
    ao = np.clip(0.55 + 0.42 * crevice_ao * np.clip(clr_lum / 0.22, 0.45, 1.0), 0.35, 0.98)
    rough = np.clip(0.66 - 0.24 * np.clip(clr_lum / 0.45, 0.0, 1.0), 0.36, 0.74)
    metal = np.clip(0.32 + 0.28 * np.clip(clr_lum / 0.45, 0.0, 1.0), 0.25, 0.62)
    orm_rgba = np.ones((SIZE[1], SIZE[0], 4), dtype=np.float32)
    orm_rgba[:, :, 0] = ao
    orm_rgba[:, :, 1] = rough
    orm_rgba[:, :, 2] = metal
    orm_tga = tmp_dir / "sgr_eaw_tauri_titan_sol_m0_orm.tga"
    save_tga_raw(orm_rgba, orm_tga)
    run_texconv(orm_tga, MOD_TEX, fmt="BC7_UNORM", mips="0")
    print(f"   SOL _orm 2K stats: AO={ao.mean():.3f} Rough={rough.mean():.3f} Metal={metal.mean():.3f}")

    # --- 4. Mask / Emissive (_msk.dds): R=team1(0), G=team2(0), B=emissive from 4K Light map ---
    light_lum = np.max(light_raw[:, :, :3], axis=2)
    # Dilate slightly (3x3 max) so tiny crisp windows stay clearly visible even at medium camera zoom!
    padded = np.pad(light_lum, 1, mode="edge")
    dilated = np.maximum.reduce([
        padded[:-2, :-2], padded[:-2, 1:-1], padded[:-2, 2:],
        padded[1:-1, :-2], padded[1:-1, 1:-1], padded[1:-1, 2:],
        padded[2:, :-2], padded[2:, 1:-1], padded[2:, 2:],
    ])
    emissive = np.clip(np.maximum(light_lum, dilated * 0.65) * 1.15, 0.0, 1.0)
    msk_rgba = np.zeros((SIZE[1], SIZE[0], 4), dtype=np.float32)
    msk_rgba[:, :, 2] = emissive
    msk_rgba[:, :, 3] = 1.0
    msk_tga = tmp_dir / "sgr_eaw_tauri_titan_sol_m0_msk.tga"
    save_tga_raw(msk_rgba, msk_tga)
    run_texconv(msk_tga, MOD_TEX, fmt="BC7_UNORM", mips="0")
    print(f"   SOL _msk 2K stats: emissive pixels={(emissive > 0.1).sum()} max={emissive.max():.3f}")

    # Write clean .mesh_material (and remove old unused m1..m12 materials & textures!)
    mat_json = {
        "version": 1,
        "base_color_texture": "sgr_eaw_tauri_titan_sol_m0_clr",
        "occlusion_roughness_metallic_texture": "sgr_eaw_tauri_titan_sol_m0_orm",
        "normal_texture": "sgr_eaw_tauri_titan_sol_m0_nrm",
        "mask_texture": "sgr_eaw_tauri_titan_sol_m0_msk",
        "base_color_factor": [1, 1, 1, 1],
        "roughness_factor": 1,
        "metallic_factor": 0.9,
        "emissive_factor": 2.4,
        "emissive_hue_strength": 0,
    }
    with open(MOD_MATS / "sgr_eaw_tauri_titan_sol_m0.mesh_material", "w", encoding="utf-8") as f:
        json.dump(mat_json, f, indent=4)

    removed_old = 0
    for idx in range(1, 13):
        mp = MOD_MATS / f"sgr_eaw_tauri_titan_sol_m{idx}.mesh_material"
        if mp.exists():
            mp.unlink(); removed_old += 1
        for suf in ["_clr.dds", "_msk.dds", "_orm.dds", "_nrm.dds", "_clr.DDS", "_msk.DDS"]:
            tp = MOD_TEX / f"sgr_eaw_tauri_titan_sol_m{idx}{suf}"
            if tp.exists():
                tp.unlink(); removed_old += 1
    print(f"   Cleaned {removed_old} obsolete SOL m1..m12 billboard material/texture files.")

    return clr_rgba, nrm_out, msk_rgba


def build_sol_boss_meshpoints(half_x, half_y, half_z):
    """
    Rich Endgame Boss meshpoints in Sins II coordinates (X=left/right, Y=up/down, Z=forward/rear).
    Blender bbox: half_x -> Sins X (width), half_z -> Sins Y (height), half_y -> Sins Z (length).
    """
    sx, sy, sz = half_x, half_z, half_y
    pts = [
        ("center", (0.0, 0.0, 0.0)),
        ("above", (0.0, sy * 1.25, 0.0)),
        ("aura", (0.0, 0.0, 0.0)),
        ("ability.0", (0.0, sy * 0.45, sz * 0.45)),
        ("ability.1", (0.0, sy * 0.35, 0.0)),
        ("ability.2", (0.0, sy * 0.30, -sz * 0.35)),
        # 4 massive rear engine exhausts
        ("exhaust.0", (-sx * 0.42, sy * 0.08, -sz * 0.96)),
        ("exhaust.1", (sx * 0.42, sy * 0.08, -sz * 0.96)),
        ("exhaust.2", (-sx * 0.22, -sy * 0.12, -sz * 0.96)),
        ("exhaust.3", (sx * 0.22, -sy * 0.12, -sz * 0.96)),
        # Twin ventral nuclear bombing bays
        ("bomb", (-sx * 0.25, -sy * 0.55, sz * 0.45)),
        ("bomb", (sx * 0.25, -sy * 0.55, sz * 0.45)),
        # 8 flight deck hangar launch bays along port & starboard Super-Carrier bays!
        ("hangar", (-sx * 0.72, 0.0, sz * 0.45)),
        ("hangar", (sx * 0.72, 0.0, sz * 0.45)),
        ("hangar", (-sx * 0.78, 0.0, sz * 0.18)),
        ("hangar", (sx * 0.78, 0.0, sz * 0.18)),
        ("hangar", (-sx * 0.78, 0.0, -sz * 0.12)),
        ("hangar", (sx * 0.78, 0.0, -sz * 0.12)),
        ("hangar", (-sx * 0.72, 0.0, -sz * 0.40)),
        ("hangar", (sx * 0.72, 0.0, -sz * 0.40)),
    ]
    # 5 tiers of weapon hardpoints (front/left/right = 15 points!) covering prow, dorsal, broadsides, aft
    z_rows = [0.82, 0.50, 0.16, -0.18, -0.52]
    for wi, zf in enumerate(z_rows):
        zpos = sz * zf
        pts += [
            (f"weapon.{wi}.front", (0.0, sy * 0.38, zpos)),
            (f"weapon.{wi}.left", (-sx * 0.78, sy * 0.22, zpos * 0.85)),
            (f"weapon.{wi}.right", (sx * 0.78, sy * 0.22, zpos * 0.85)),
        ]
    return [{"name": n, "position": list(p), "rotation": [1, 0, 0, 0, 1, 0, 0, 0, 1]} for n, p in pts]


def attach_meshpoints(parent_obj, meshpoints_sins):
    name_indices = {}
    for mp in meshpoints_sins:
        name = mp["name"].replace("\x00", "")
        pos = mp["position"]
        rot = mp["rotation"]
        empty = bpy.data.objects.new(name, None)
        if name in name_indices:
            name_indices[name] += 1
            empty.name = f"{name}-{name_indices[name]}"
        else:
            name_indices[name] = 0
            empty.name = name
        empty.location = GAME_MATRIX @ Vector((pos[0], pos[1], -pos[2]))
        empty.rotation_euler = Matrix((
            (rot[0], rot[3], rot[6]),
            (rot[2], rot[5], -rot[8]),
            (-rot[1], rot[4], rot[7]),
        )).to_4x4().to_euler()
        empty.parent = parent_obj
        bpy.context.scene.collection.objects.link(empty)


def rebuild_sol_mesh_and_icons(tmp_dir: Path):
    print("[2/4] Rebuilding SOL 3D mesh (Boss scale = 2250, clean hull only, 2K PBR)...")
    build_sol_pbr_textures(tmp_dir)

    alo_path = str(EAW_MODELS / "Tauri_Space_Hero_SOL.ALO")
    meshes, world_mats, connections = alo_lib.parse_alo(alo_path)
    alo_lib.clear_scene()
    scene = bpy.context.scene

    # Import ONLY the clean main SOL hull submesh (skipping collision, shield, shadow, additive, and MeshAlpha cutout cards!)
    created = []
    for mi, m in enumerate(meshes):
        bidx = connections.get(mi, 0)
        wmat = world_mats[bidx] if 0 <= bidx < len(world_mats) else Matrix.Identity(4)
        for si, sm in enumerate(m["submeshes"]):
            if not sm["verts"] or not sm["faces"]:
                continue
            if alo_lib.should_skip_submesh(m["name"], sm["shader"]):
                continue
            sh = (sm["shader"] or "").lower()
            if "additive" in sh or "alpha" in sh:
                continue  # Skip LightMesh additive duplicate AND interior flat Prop_* alpha billboard cards!

            bdata = bpy.data.meshes.new(f"{m['name']}_{si}")
            bdata.from_pydata(sm["verts"], [], sm["faces"])
            uv_layer = bdata.uv_layers.new(name="UVMap")
            uvs = sm["uvs"] if len(sm["uvs"]) == len(sm["verts"]) else [(0.0, 0.0)] * len(sm["verts"])
            for poly in bdata.polygons:
                for li in poly.loop_indices:
                    uv_layer.data[li].uv = uvs[bdata.loops[li].vertex_index]
            bdata.polygons.foreach_set("use_smooth", [True] * len(bdata.polygons))
            bdata.update()

            # Reverse ALO winding to outward CCW normals for Sins II meshbuilder!
            bm_fix = bmesh.new()
            bm_fix.from_mesh(bdata)
            bmesh.ops.reverse_faces(bm_fix, faces=bm_fix.faces)
            bm_fix.to_mesh(bdata)
            bm_fix.free()
            bdata.update()

            # Build preview material using our NEW bright 2K CLR + Normal + Emissive for crisp UI icons!
            bmat = bpy.data.materials.new("m0")
            bmat.use_nodes = True
            nt = bmat.node_tree
            nt.nodes.clear()
            out_n = nt.nodes.new("ShaderNodeOutputMaterial")
            bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
            bsdf.inputs["Metallic"].default_value = 0.45
            bsdf.inputs["Roughness"].default_value = 0.48

            tex_c = nt.nodes.new("ShaderNodeTexImage")
            tex_c.image = bpy.data.images.load(str(SCRATCH / "sol_new_2k_clr_preview.png"), check_existing=False)
            nt.links.new(tex_c.outputs["Color"], bsdf.inputs["Base Color"])

            tex_l = nt.nodes.new("ShaderNodeTexImage")
            tex_l.image = bpy.data.images.load(str(EAW_TEX / "Tauri_Space_Hero_SOL_Light.dds"), check_existing=False)
            nt.links.new(tex_l.outputs["Color"], bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = 2.8

            nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
            bdata.materials.append(bmat)

            obj = bpy.data.objects.new(f"part_{mi}_{si}", bdata)
            obj.matrix_world = wmat
            scene.collection.objects.link(obj)
            created.append(obj)

    if not created:
        raise RuntimeError("No hull submesh found in Tauri_Space_Hero_SOL.ALO!")

    bpy.ops.object.select_all(action="DESELECT")
    for o in created:
        o.select_set(True)
    bpy.context.view_layer.objects.active = created[0]
    if len(created) > 1:
        bpy.ops.object.join()
    main_obj = bpy.context.view_layer.objects.active
    main_obj.name = "sgr_eaw_tauri_titan_sol"
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Center at origin & scale to Boss target_size = 2250.0!
    TARGET_SIZE = 2250.0
    verts_co = [v.co for v in main_obj.data.vertices]
    min_x = min(v.x for v in verts_co); max_x = max(v.x for v in verts_co)
    min_y = min(v.y for v in verts_co); max_y = max(v.y for v in verts_co)
    min_z = min(v.z for v in verts_co); max_z = max(v.z for v in verts_co)
    cx, cy, cz = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5, (min_z + max_z) * 0.5
    alo_max = max(max_x - min_x, max_y - min_y, max_z - min_z, 1e-4)
    scale_f = TARGET_SIZE / alo_max
    for v in main_obj.data.vertices:
        v.co.x = (v.co.x - cx) * scale_f
        v.co.y = (v.co.y - cy) * scale_f
        v.co.z = (v.co.z - cz) * scale_f
    main_obj.data.update()

    # Recompute exact scaled extents for icons & meshpoints
    half_x = (max_x - min_x) * 0.5 * scale_f
    half_y = (max_y - min_y) * 0.5 * scale_f
    half_z = (max_z - min_z) * 0.5 * scale_f

    # Render crisp updated UI icons BEFORE GAME_MATRIX!
    render_sol_icons(main_obj, tmp_dir)

    # Remove camera/lights before glTF export
    for o in list(scene.collection.objects):
        if o != main_obj:
            bpy.data.objects.remove(o, do_unlink=True)

    # Triangulate cleanly (SOL main hull is ~21,254 tris -> no decimation loss needed!)
    bm = bmesh.new()
    bm.from_mesh(main_obj.data)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(main_obj.data)
    bm.free()
    main_obj.data.update()

    # Attach rich Boss meshpoints
    mps = build_sol_boss_meshpoints(half_x, half_y, half_z)
    attach_meshpoints(main_obj, mps)

    # Apply GAME_MATRIX & MESHPOINT_MATRIX
    bpy.ops.object.select_all(action="DESELECT")
    main_obj.select_set(True)
    bpy.context.view_layer.objects.active = main_obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    main_obj.matrix_world = GAME_MATRIX @ main_obj.matrix_world
    for mp in main_obj.children:
        mp.matrix_local = mp.matrix_basis @ MESHPOINT_MATRIX
        mp.select_set(True)

    gltf_base = str(tmp_dir / "sgr_eaw_tauri_titan_sol")
    bpy.ops.export_scene.gltf(
        filepath=gltf_base,
        export_format="GLTF_SEPARATE",
        export_yup=False,
        use_selection=True,
        export_apply=False,
        export_image_format="NONE",
    )
    gltf_file = gltf_base + ".gltf"
    with open(gltf_file, "r+", encoding="utf-8") as f:
        doc = json.load(f)
        for mat in doc.get("materials", []):
            mat.pop("doubleSided", None)
            if "name" in mat:
                mat["name"] = re.sub(r"\.\d+$", "", mat["name"]).lower()
        for node in doc.get("nodes", []):
            if "mesh" not in node and "name" in node:
                node["name"] = re.sub(r"(-\d+|\.\d{3})$", "", node["name"])
        f.seek(0)
        json.dump(doc, f)
        f.truncate()

    res = subprocess.run(
        [MESHBUILDER_EXE, f"--input_path={gltf_file}", f"--output_folder_path={tmp_dir}", "--mesh_output_format=binary"],
        capture_output=True, encoding="latin-1", errors="replace",
    )
    out_mesh = tmp_dir / "sgr_eaw_tauri_titan_sol.mesh"
    if not out_mesh.is_file() or out_mesh.stat().st_size < 64:
        raise RuntimeError(f"meshbuilder failed for SOL:\n{res.stdout}\n{res.stderr}")

    vr = BinaryReader.initialize_from(str(out_mesh))
    shutil.copy2(out_mesh, MOD_MESHES / "sgr_eaw_tauri_titan_sol.mesh")

    vs = np.array([v["p"] for v in vr.mesh_data["vertices"]])
    ns = np.array([v["n"] for v in vr.mesh_data["vertices"]])
    ext = vs.max(axis=0) - vs.min(axis=0)
    dots = (vs * ns).sum(axis=1)
    print(
        f"   SOL REBUILT OK: {(MOD_MESHES / 'sgr_eaw_tauri_titan_sol.mesh').stat().st_size // 1024} KB | "
        f"verts={len(vs)} | extents={ext.round(1)} | mats={vr.mesh_data['materials']} | "
        f"mps={len(vr.mesh_data['meshpoints'])} | outward_dot={dots.mean():+.1f} ({(dots>0).mean()*100:.1f}% pos)"
    )


def render_sol_icons(main_obj, tmp_dir: Path):
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    wm = main_obj.matrix_world
    coords = np.array([list(wm @ v.co) for v in main_obj.data.vertices])
    min_v = Vector(coords.min(axis=0))
    max_v = Vector(coords.max(axis=0))
    center = (min_v + max_v) * 0.5
    dims = max_v - min_v
    radius = max(dims.length * 0.5, 1.0)

    alo_lib.setup_studio(scene, 918, 432)
    scene.render.film_transparent = True

    cam_d = bpy.data.cameras.new("IconCam")
    cam_d.lens = 42.0
    cam_d.sensor_fit = "VERTICAL"
    cam_d.clip_start = max(radius * 0.01, 0.1)
    cam_d.clip_end = max(radius * 30.0, 50000.0)
    cam = bpy.data.objects.new("IconCam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam

    azim = math.radians(36)
    elev = math.radians(24)
    dist = radius * 2.85
    cam_pos = center + Vector((
        dist * math.cos(elev) * math.cos(azim),
        -dist * math.cos(elev) * math.sin(azim),
        dist * math.sin(elev),
    ))
    cam.location = cam_pos
    cam.rotation_euler = (center - cam_pos).to_track_quat("-Z", "Y").to_euler()

    persp_png = str(tmp_dir / "sol_persp.png")
    scene.render.resolution_x = 918
    scene.render.resolution_y = 432
    scene.render.filepath = persp_png
    bpy.ops.render.render(write_still=True)
    shutil.copy2(persp_png, SCRATCH / "sol_new_icon_preview.png")

    # Top-down silhouette
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = max(dims.x, dims.y, dims.z) * 1.12
    cam.location = center + Vector((0.0, 0.0, radius * 3.0))
    cam.rotation_euler = (0.0, 0.0, 0.0)
    top_png = str(tmp_dir / "sol_top.png")
    scene.render.resolution_x = 160
    scene.render.resolution_y = 104
    scene.render.filepath = top_png
    bpy.ops.render.render(write_still=True)

    def save_resized(src_png, targets):
        for out_path, w, h, tint in targets:
            im = bpy.data.images.load(src_png, check_existing=False)
            im.scale(w, h)
            if tint is not None:
                arr = np.array(im.pixels[:], dtype=np.float32).reshape((h, w, 4))
                mask = arr[:, :, 3] > 0.15
                out = np.zeros_like(arr)
                out[mask, 0] = tint[0]
                out[mask, 1] = tint[1]
                out[mask, 2] = tint[2]
                out[mask, 3] = arr[mask, 3]
                im.pixels.foreach_set(out.ravel())
            im.filepath_raw = str(out_path)
            im.file_format = "PNG"
            im.save()
            bpy.data.images.remove(im)

    u = "tauri_titan_sol"
    save_resized(persp_png, [
        (MOD_TEX / f"{u}_tooltip_picture.png", 459, 216, None),
        (MOD_TEX / f"{u}_tooltip_picture150.png", 689, 324, None),
        (MOD_TEX / f"{u}_tooltip_picture200.png", 918, 432, None),
        (MOD_TEX / f"{u}_hud_picture.png", 265, 85, None),
        (MOD_TEX / f"{u}_hud_picture150.png", 398, 128, None),
        (MOD_TEX / f"{u}_hud_picture200.png", 530, 170, None),
        (MOD_TEX / f"{u}_hud_icon.png", 85, 40, None),
        (MOD_TEX / f"{u}_hud_icon150.png", 128, 60, None),
        (MOD_TEX / f"{u}_hud_icon200.png", 170, 80, None),
    ])
    save_resized(top_png, [
        (MOD_TEX / f"{u}_main_view_icon.png", 40, 26, (0.94, 0.97, 1.0)),
        (MOD_TEX / f"{u}_main_view_icon150.png", 60, 39, (0.94, 0.97, 1.0)),
        (MOD_TEX / f"{u}_main_view_icon200.png", 80, 52, (0.94, 0.97, 1.0)),
        (MOD_TEX / f"{u}_main_view_icon_selected.png", 50, 33, (0.35, 0.88, 1.0)),
        (MOD_TEX / f"{u}_main_view_icon_selected150.png", 75, 50, (0.35, 0.88, 1.0)),
        (MOD_TEX / f"{u}_main_view_icon_selected200.png", 100, 66, (0.35, 0.88, 1.0)),
        (MOD_TEX / f"{u}_main_view_icon_sub_selected.png", 60, 39, (1.0, 0.86, 0.35)),
        (MOD_TEX / f"{u}_main_view_icon_sub_selected150.png", 90, 59, (1.0, 0.86, 0.35)),
        (MOD_TEX / f"{u}_main_view_icon_sub_selected200.png", 120, 78, (1.0, 0.86, 0.35)),
    ])
    print("   Re-rendered SOL UI icons (100/150/200%)!")


def build_missile_vfx_textures(tmp_dir: Path):
    """
    Create 3 ultra-readable Tau'ri missile VFX textures (BC7_UNORM lowercase .dds):
      1. sgr_tauri_missile_trail.dds (512x128) - blazing rocket amber-gold/white contrail (Mark VIII / B-302)
      2. sgr_tauri_nuke_trail.dds    (512x128) - vivid Naquadah cyan-white-gold contrail (Mark IX / Siege Nuke / SOL)
      3. sgr_tauri_missile_flare.dds (256x256) - crisp directional comet-star flare for missile glow!
    Note: Sins II exhaust_trail_effect tiles/maps U along trail length (0=nozzle -> 1=tail) and V across width (0..1)!
    Let's verify: Sins II trail textures have bright nozzle on one end and smooth fade to tail, bright center along V=0.5!
    Actually in Sins II exhaust_trail_effect, let's check both U and V from trader_missile_trail.dds so orientation matches 100%!
    """
    print("[3/4] Building high-visibility Tau'ri missile trail & flare DDS textures...")
    # Check Sins II trader_missile_trail.dds orientation directly!
    sins_trail = Path(r"C:\Program Files (x86)\Steam\steamapps\common\Sins2\textures\trader_missile_trail.dds")
    horizontal = True
    if sins_trail.exists():
        ref = load_raw_rgba(sins_trail)
        rh, rw = ref.shape[0], ref.shape[1]
        # Measure which axis has sharp narrow profile (across width) vs long ramp (along trail)
        row_var = float(ref[:, :, 3].mean(axis=1).std())
        col_var = float(ref[:, :, 3].mean(axis=0).std())
        print(f"   REF trader_missile_trail.dds: {rw}x{rh}, row_var={row_var:.3f}, col_var={col_var:.3f}")
        # If col_var > row_var -> vertical ribbon (bright along X center, length along Y)!
        # If row_var > col_var -> horizontal ribbon (bright along Y center, length along X)!
        horizontal = (row_var >= col_var)
        print(f"   Detected Sins II trail axis: {'HORIZONTAL (U=length, V=width)' if horizontal else 'VERTICAL (U=width, V=length)'}")
        # Check which end is brighter (head vs tail)
        if horizontal:
            left_b = float(ref[:, :rw//4, :3].mean())
            right_b = float(ref[:, 3*rw//4:, :3].mean())
            print(f"   Horizontal brightness: left={left_b:.3f}, right={right_b:.3f}")
        else:
            bot_b = float(ref[:rh//4, :, :3].mean())
            top_b = float(ref[3*rh//4:, :, :3].mean())
            print(f"   Vertical brightness: bottom={bot_b:.3f}, top={top_b:.3f}")

    def make_trail(name: str, core_rgb, mid_rgb, outer_rgb, is_horiz: bool):
        if is_horiz:
            H, W = 128, 512
            along = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :]
            across = np.linspace(-1.0, 1.0, H, dtype=np.float32)[:, None]
        else:
            H, W = 512, 128
            along = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
            across = np.linspace(-1.0, 1.0, W, dtype=np.float32)[None, :]

        # Symmetric along-fade only at very tips (so regardless of head/tail UV direction it stays vivid,
        # while peaking strongly near center-front and fading smoothly to the back!)
        # Actually match Sins II exact bright-center profile across width:
        core = np.exp(-np.power(np.abs(across) / 0.24, 2.0))
        halo = np.exp(-np.power(np.abs(across) / 0.62, 1.8))
        edge_v = np.clip(1.0 - np.power(np.abs(across), 3.2), 0.0, 1.0)
        # Subtle longitudinal rocket-exhaust flicker
        flicker = 0.88 + 0.12 * np.sin(along * 2.0 * math.pi * 6.0)
        # Keep whole ribbon bright so segment_duration alpha fade controls tail length cleanly!
        length_env = np.clip(1.0 - 0.35 * along, 0.55, 1.0) * np.clip(along / 0.04, 0.25, 1.0) * np.clip((1.0 - along) / 0.08, 0.0, 1.0)

        t = np.clip((core * 1.0 + halo * 0.72) * flicker, 0.0, 1.0)
        rgb = (
            np.array(core_rgb, dtype=np.float32)[None, None, :] * core[:, :, None]
            + np.array(mid_rgb, dtype=np.float32)[None, None, :] * np.clip(halo - core * 0.4, 0.0, 1.0)[:, :, None] * 1.15
            + np.array(outer_rgb, dtype=np.float32)[None, None, :] * (halo * 0.55)[:, :, None]
        )
        alpha = np.clip(np.power(t, 0.78) * edge_v * length_env, 0.0, 1.0)
        out = np.zeros((H, W, 4), dtype=np.float32)
        out[:, :, :3] = np.clip(rgb, 0.0, 1.0)
        out[:, :, 3] = alpha

        save_png_preview(out, SCRATCH / f"{name}_preview.png")
        tga = tmp_dir / f"{name}.tga"
        save_tga_raw(out, tga)
        run_texconv(tga, MOD_TEX, fmt="BC7_UNORM", mips="0")
        print(f"   Compiled {name}.dds ({W}x{H})")

    # Mark VIII / Bomber rocket contrail: white-hot core -> blazing amber-orange -> fiery smoke orange
    make_trail(
        "sgr_tauri_missile_trail",
        core_rgb=(1.0, 0.96, 0.85),
        mid_rgb=(1.0, 0.58, 0.16),
        outer_rgb=(0.95, 0.32, 0.06),
        is_horiz=horizontal,
    )
    # Mark IX / Siege Nuke / SOL Naquadria contrail: dazzling white-cyan core -> bright gold-amber halo -> Naquadah blue-cyan edge
    make_trail(
        "sgr_tauri_nuke_trail",
        core_rgb=(0.96, 0.99, 1.0),
        mid_rgb=(0.35, 0.88, 1.0),
        outer_rgb=(1.0, 0.72, 0.22),
        is_horiz=horizontal,
    )

    # 3. Directional blazing comet flare for missile thruster + pinpoint glow (256x256)
    H, W = 256, 256
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    nx = (xx - 127.5) / 127.5  # [-1, 1]
    ny = (yy - 127.5) / 127.5  # [-1, 1] (bottom = -1, top = +1)
    r = np.hypot(nx, ny)
    # Bright circular thruster star + subtle cross flare + elongated comet tail along Y
    core = np.exp(-np.power(r / 0.19, 1.8))
    halo = np.exp(-np.power(r / 0.52, 1.6))
    cross = np.exp(-np.abs(nx) / 0.045) * np.exp(-np.abs(ny) / 0.65) * 0.55 + np.exp(-np.abs(ny) / 0.045) * np.exp(-np.abs(nx) / 0.55) * 0.40
    edge = np.clip(1.0 - np.clip((r - 0.68) / 0.32, 0.0, 1.0) ** 2, 0.0, 1.0)
    val = np.clip((core * 1.15 + halo * 0.65 + cross) * edge, 0.0, 1.0)
    flare = np.zeros((H, W, 4), dtype=np.float32)
    flare[:, :, 0] = val
    flare[:, :, 1] = val
    flare[:, :, 2] = val
    flare[:, :, 3] = np.clip(np.power(val, 0.8), 0.0, 1.0)
    tga = tmp_dir / "sgr_tauri_missile_flare.tga"
    save_tga_raw(flare, tga)
    run_texconv(tga, MOD_TEX, fmt="BC7_UNORM", mips="0")
    print("   Compiled sgr_tauri_missile_flare.dds (256x256)")


def main():
    tmp_dir = Path(tempfile.mkdtemp(prefix="sgr_sol_rebuild_"))
    try:
        rename_uppercase_dds_to_lowercase()
        fix_shared_normal_and_dark_tauri_textures(tmp_dir)
        rebuild_sol_mesh_and_icons(tmp_dir)
        build_missile_vfx_textures(tmp_dir)
        print("[4/4] ALL SOL 3D/PBR + MISSILE VFX TEXTURES BUILT SUCCESSFULLY!")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
