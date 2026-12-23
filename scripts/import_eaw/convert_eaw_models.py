import os
import sys
import math
import json
import re
import shutil
import struct
import subprocess
import tempfile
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

REPO = r"C:\Users\baptiste\Mod-Stargate"
MOD = os.path.join(REPO, "mod", "SGR2_Lore_Overhaul")
L2 = r"C:\Users\baptiste\AppData\Local\sins2\mods\modio\5762\mods\4286987"
MOD_MESHES = os.path.join(MOD, "meshes")
MOD_MATS = os.path.join(MOD, "mesh_materials")
MOD_TEX = os.path.join(MOD, "textures")
EAW_MODELS = alo_lib.EAW_MODELS


def slug(s):
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")


# Full specification for all 19 models in selection_baptiste.json
MODEL_JOBS = [
    # --- 14 REPLACEMENTS ---
    {
        "id": "m_supergate_space", "mode": "replace",
        "alo": "Map_Space_Building_SuperGate.ALO",
        "mesh_name": "ori_supergate",
        "ref_mesh": "ori_supergate",
        "icon_units": ["ori_orbital_supergate"],
        "keep_additive": True,
        "max_tris": 28000,
    },
    {
        "id": "m_ori_mothership", "mode": "replace",
        "alo": "Ori_Space_Unit_MotherShip.ALO",
        "mesh_name": "ori_mothership",
        "ref_mesh": "ori_mothership",
        "icon_units": ["ori_mothership"],
        "max_tris": 28000,
    },
    {
        "id": "m_ori_station", "mode": "replace",
        "alo": "Ori_Space_Building_Station.ALO",
        "mesh_name": "ori_starbase",
        "ref_mesh": "ori_starbase",
        "icon_units": ["ori_starbase"],
        "max_tris": 24000,
    },
    {
        "id": "m_ori_satellite", "mode": "replace",
        "alo": "Ori_Space_Building_Satellite.ALO",
        "mesh_name": "ori_defense_satellite",
        "ref_mesh": "ori_defense_satellite",
        "icon_units": ["ori_defense_satellite"],
        "max_tris": 20000,
    },
    {
        "id": "m_ori_sensor", "mode": "replace",
        "alo": "Map_Space_Building_ORI_WM_Sensor.ALO",
        "mesh_name": "ori_orbital_culture",
        "ref_mesh": "ori_orbital_culture",
        "icon_units": ["ori_orbital_culture"],
        "max_tris": 18000,
    },
    {
        "id": "m_tauri_starbase5", "mode": "replace",
        "alo": "Tauri_Space_Building_StationTech5.ALO",
        "mesh_name": "tauri_starbase",
        "ref_mesh": "tauri_starbase",
        "icon_units": ["tauri_starbase_hades"],
        "max_tris": 24000,
    },
    {
        "id": "m_tauri_f302", "mode": "replace",
        "alo": "Tauri_Space_Unit_F-302.ALO",
        "mesh_name": "tauri_f302",
        "ref_mesh": "tauri_f302",
        "icon_units": ["tauri_f302"],
        "max_tris": 10000,
    },
    {
        "id": "m_tauri_mine", "mode": "replace",
        "alo": "Tauri_Space_Building_Mine.ALO",
        "mesh_name": "tauri_orbital_extractor",
        "ref_mesh": "tauri_orbital_extractor",
        "icon_units": ["tauri_orbital_extractor_metal", "tauri_orbital_extractor_crystal"],
        "max_tris": 20000,
    },
    {
        "id": "m_asu_dread", "mode": "replace",
        "alo": "Asuran_Space_Unit_Dreadnought.ALO",
        "mesh_name": "asurans_capital_antaeus",
        "ref_mesh": "asurans_capital_antaeus",
        "icon_units": ["asurans_capital_antaeus"],
        "max_tris": 24000,
    },
    {
        "id": "m_rep_carter", "mode": "replace",
        "alo": "Replicator_Space_Hero_RepliCarter.ALO",
        "mesh_name": "sgr_replicator_battlecruiser",
        "ref_mesh": "sgr_replicator_battlecruiser",
        "icon_units": ["asurans_replicator_battlecruiser"],
        "max_tris": 24000,
    },
    {
        "id": "m_rep_fifth", "mode": "replace",
        "alo": "Replicator_Space_Hero_Fifth.ALO",
        "mesh_name": "sgr_replicator_battleship",
        "ref_mesh": "sgr_replicator_battleship",
        "icon_units": ["asurans_replicator_battleship"],
        "max_tris": 24000,
    },
    {
        "id": "m_asg_carrier", "mode": "replace",
        "alo": "Asgard_Space_Unit_Carrier.ALO",
        "mesh_name": "sgr_eaw_asgard_constructor",
        "ref_mesh": None,
        "target_size": 195.0,
        "synth_mp": "constructor",
        "icon_units": ["asgard_frigate_constructor"],
        "max_tris": 18000,
    },
    {
        "id": "m_asg_furnace", "mode": "replace",
        "alo": "Map_Space_Building_AsgardFurnace.ALO",
        "mesh_name": "sgr_asgard_orbital_extractor",
        "ref_mesh": "sgr_asgard_orbital_extractor",
        "icon_units": ["asgard_orbital_extractor_metal", "asgard_orbital_extractor_crystal"],
        "max_tris": 20000,
    },
    {
        "id": "m_anc_mine", "mode": "replace",
        "alo": "Ancient_Space_Building_Mine.ALO",
        "mesh_name": "sgr_ancients_orbital_extractor",
        "ref_mesh": "sgr_ancients_orbital_extractor",
        "icon_units": ["ancients_orbital_extractor_metal", "ancients_orbital_extractor_crystal"],
        "max_tris": 20000,
    },

    # --- 5 BRAND-NEW UNITS (AJOUTER EN PLUS) ---
    {
        "id": "m_ori_adria", "mode": "add",
        "alo": "Ori_Space_Hero_Adria_Super_MotherShip.ALO",
        "mesh_name": "sgr_eaw_ori_titan_sanctuary",
        "ref_mesh": None,
        "target_size": 2950.0,
        "synth_mp": "titan_ori",
        "icon_units": ["ori_titan_sanctuary"],
        "max_tris": 28000,
    },
    {
        "id": "m_ori_cruiser", "mode": "add",
        "alo": "Ori_Space_Unit_Cruiser.ALO",
        "mesh_name": "sgr_eaw_ori_cruiser_purifier",
        "ref_mesh": None,
        "target_size": 760.0,
        "synth_mp": "cruiser",
        "icon_units": ["ori_cruiser_purifier"],
        "max_tris": 18000,
    },
    {
        "id": "m_tauri_sol", "mode": "add",
        "alo": "Tauri_Space_Hero_SOL.ALO",
        "mesh_name": "sgr_eaw_tauri_titan_sol",
        "ref_mesh": None,
        "target_size": 1480.0,
        "synth_mp": "titan_sol",
        "icon_units": ["tauri_titan_sol"],
        "max_tris": 28000,
    },
    {
        "id": "m_npc_tollan", "mode": "add",
        "alo": "Tollan_Ion_Cannon.ALO",
        "mesh_name": "sgr_eaw_npc_tollan_ion_cannon",
        "ref_mesh": None,
        "target_size": 460.0,
        "synth_mp": "defense",
        "icon_units": ["npc_tollan_ion_cannon"],
        "max_tris": 22000,
    },
    {
        "id": "m_npc_cyborg", "mode": "add",
        "alo": "Pegasus_Cyborg_Mothership.ALO",
        "mesh_name": "sgr_eaw_npc_pegasus_cyborg",
        "ref_mesh": None,
        "target_size": 960.0,
        "synth_mp": "mothership",
        "icon_units": ["npc_pegasus_cyborg_mothership"],
        "max_tris": 22000,
    },
]


def nearest_pot(v, max_dim=1024):
    p = 64
    while p < v and p < max_dim:
        p *= 2
    return min(p, max_dim)


def load_raw_rgba(path, max_dim=1024):
    """Load an image WITHOUT sRGB->Linear decoding (exact raw stored 0..1 floats, bottom-up)."""
    im = bpy.data.images.load(path, check_existing=False)
    im.colorspace_settings.name = "Non-Color"
    w, h = im.size[0], im.size[1]
    if w <= 0 or h <= 0:
        bpy.data.images.remove(im)
        return None
    tw, th = nearest_pot(w, max_dim), nearest_pot(h, max_dim)
    if tw != w or th != h:
        im.scale(tw, th)
    buf = np.empty(tw * th * 4, dtype=np.float32)
    im.pixels.foreach_get(buf)
    bpy.data.images.remove(im)
    return buf.reshape((th, tw, 4))


def save_np_tga(arr_rgba, out_tga):
    h, w, _ = arr_rgba.shape
    img = bpy.data.images.new("_tmp_out", width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.clip(arr_rgba, 0.0, 1.0).astype(np.float32).ravel())
    img.filepath_raw = out_tga
    img.file_format = "TARGA_RAW"
    img.save()
    bpy.data.images.remove(img)


def save_np_png(arr_rgba, out_png):
    h, w, _ = arr_rgba.shape
    img = bpy.data.images.new("_tmp_out", width=w, height=h, alpha=True, float_buffer=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(np.clip(arr_rgba, 0.0, 1.0).astype(np.float32).ravel())
    img.filepath_raw = out_png
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


def run_texconv(src_path, out_dir, fmt="BC7_UNORM"):
    res = subprocess.run(
        [TEXCONV_EXE, "-m", "0", "-y", "-l", "-f", fmt, "-o", out_dir, src_path],
        capture_output=True, encoding="latin-1", errors="replace"
    )
    if res.returncode != 0:
        raise RuntimeError(f"texconv ({fmt}) failed on {src_path}: {res.stdout}\n{res.stderr}")


def run_texconv_bc7(png_path, out_dir):
    run_texconv(png_path, out_dir, fmt="BC7_UNORM")


def find_eaw_normal_map(diffuse_path):
    if not diffuse_path or not os.path.isfile(diffuse_path):
        return None
    folder = os.path.dirname(diffuse_path)
    stem = os.path.splitext(os.path.basename(diffuse_path))[0]
    base_candidates = [stem]
    for suf in ("_Diffuse", "_diffuse", "_Diff", "_diff", "_Color", "_color", "_D", "_d"):
        if stem.endswith(suf):
            base_candidates.append(stem[: -len(suf)])
    existing = {f.lower(): os.path.join(folder, f) for f in os.listdir(folder)}
    for base in base_candidates:
        for nsuf in ("_normal", "_bump", "_nrm", "_b"):
            for ext in (".dds", ".tga"):
                hit = existing.get((base + nsuf + ext).lower())
                if hit:
                    return hit
    return None


def ensure_pbr_material_and_textures(mat_name, diffuse_path, light_path, force_emissive=False, tmp_dir=None, normal_path=None, overwrite=False):
    clr_name = f"{mat_name}_clr"
    orm_name = f"{mat_name}_orm"
    nrm_name = f"{mat_name}_nrm"
    msk_name = f"{mat_name}_msk"

    clr_dds = os.path.join(MOD_TEX, f"{clr_name}.dds")
    nrm_dds = os.path.join(MOD_TEX, f"{nrm_name}.dds")
    msk_dds = os.path.join(MOD_TEX, f"{msk_name}.dds")

    # 1. Base Color (_clr.dds): Non-Color raw sRGB read (no double-gamma crush!) + gentle lift on ultra-dark hulls
    if overwrite or not os.path.isfile(clr_dds):
        arr = load_raw_rgba(diffuse_path, 1024) if (diffuse_path and os.path.isfile(diffuse_path)) else None
        if arr is None:
            arr = np.full((256, 256, 4), [0.55, 0.58, 0.62, 1.0], dtype=np.float32)
        else:
            rgb = np.clip(arr[:, :, :3], 0.0, 1.0)
            nz = rgb[rgb.max(axis=2) > 0.015]
            nz_mean = float(nz.mean()) if len(nz) else 0.0
            if not force_emissive and 0.01 < nz_mean < 0.22:
                # Smooth power curve preserves dark panel seams & bright decals while restoring readability in Sins II
                gamma = max(0.62, min(0.92, math.log(0.26) / math.log(max(nz_mean, 0.04))))
                rgb = np.clip(np.power(rgb, gamma), 0.0, 1.0)
            arr[:, :, :3] = rgb
            arr[:, :, 3] = 1.0
        p_clr = os.path.join(tmp_dir, f"{clr_name}.tga")
        save_np_tga(arr, p_clr)
        run_texconv(p_clr, MOD_TEX, fmt="BC7_UNORM")

    # 2. Shared ORM (_orm.dds) and per-material real BC5_SNORM normal map (when available) or flat shared BC5_SNORM
    shared_orm = "sgr_eaw_shared_orm"
    shared_nrm = "sgr_eaw_shared_nrm"
    if not os.path.isfile(os.path.join(MOD_TEX, f"{shared_orm}.dds")):
        arr = np.full((64, 64, 4), [0.92, 0.48, 0.32, 1.0], dtype=np.float32)
        p_orm = os.path.join(tmp_dir, f"{shared_orm}.tga")
        save_np_tga(arr, p_orm)
        run_texconv(p_orm, MOD_TEX, fmt="BC7_UNORM")
    if not os.path.isfile(os.path.join(MOD_TEX, f"{shared_nrm}.dds")):
        arr = np.full((64, 64, 4), [0.5, 0.5, 1.0, 1.0], dtype=np.float32)
        p_nrm = os.path.join(tmp_dir, f"{shared_nrm}.tga")
        save_np_tga(arr, p_nrm)
        run_texconv(p_nrm, MOD_TEX, fmt="BC5_SNORM")

    nrm_src = normal_path or find_eaw_normal_map(diffuse_path)
    if nrm_src and os.path.isfile(nrm_src):
        if overwrite or not os.path.isfile(nrm_dds):
            narr = load_raw_rgba(nrm_src, 1024)
            if narr is not None:
                # Subtle 1.25x normal relief boost so EAW hull plating catches space sunlight cleanly
                n_out = np.ones_like(narr)
                n_out[:, :, 0] = np.clip((narr[:, :, 0] - 0.5) * 1.25 + 0.5, 0.0, 1.0)
                n_out[:, :, 1] = np.clip((narr[:, :, 1] - 0.5) * 1.25 + 0.5, 0.0, 1.0)
                n_out[:, :, 2] = 1.0
                p_nrm = os.path.join(tmp_dir, f"{nrm_name}.tga")
                save_np_tga(n_out, p_nrm)
                run_texconv(p_nrm, MOD_TEX, fmt="BC5_SNORM")
                nrm_ref = nrm_name
            else:
                nrm_ref = shared_nrm
        else:
            nrm_ref = nrm_name
    else:
        nrm_ref = shared_nrm

    # 3. Mask / Emissive (_msk.dds): R=team1(0), G=team2(0), B=emissive!
    if force_emissive:
        if overwrite or not os.path.isfile(msk_dds):
            arr = np.full((64, 64, 4), [0.0, 0.0, 0.95, 1.0], dtype=np.float32)
            p_msk = os.path.join(tmp_dir, f"{msk_name}.tga")
            save_np_tga(arr, p_msk)
            run_texconv(p_msk, MOD_TEX, fmt="BC7_UNORM")
        msk_ref = msk_name
    elif light_path and os.path.isfile(light_path):
        if overwrite or not os.path.isfile(msk_dds):
            src = load_raw_rgba(light_path, 512)
            if src is not None:
                lum = np.clip(np.max(src[:, :, :3], axis=2) * 1.15, 0.0, 1.0)
                arr = np.zeros((src.shape[0], src.shape[1], 4), dtype=np.float32)
                arr[:, :, 2] = lum
                arr[:, :, 3] = 1.0
            else:
                arr = np.full((64, 64, 4), [0.0, 0.0, 0.0, 1.0], dtype=np.float32)
            p_msk = os.path.join(tmp_dir, f"{msk_name}.tga")
            save_np_tga(arr, p_msk)
            run_texconv(p_msk, MOD_TEX, fmt="BC7_UNORM")
        msk_ref = msk_name
    else:
        shared_msk = "sgr_eaw_shared_msk"
        if not os.path.isfile(os.path.join(MOD_TEX, f"{shared_msk}.dds")):
            arr = np.full((64, 64, 4), [0.0, 0.0, 0.0, 1.0], dtype=np.float32)
            p_msk = os.path.join(tmp_dir, f"{shared_msk}.tga")
            save_np_tga(arr, p_msk)
            run_texconv(p_msk, MOD_TEX, fmt="BC7_UNORM")
        msk_ref = shared_msk

    mat_json = {
        "version": 1,
        "base_color_texture": clr_name,
        "occlusion_roughness_metallic_texture": shared_orm,
        "normal_texture": nrm_ref,
        "mask_texture": msk_ref,
        "base_color_factor": [1, 1, 1, 1],
        "roughness_factor": 1,
        "metallic_factor": 1,
        "emissive_factor": 1.8 if (force_emissive or light_path) else 1,
        "emissive_hue_strength": 0,
    }
    with open(os.path.join(MOD_MATS, f"{mat_name}.mesh_material"), "w", encoding="utf-8") as f:
        json.dump(mat_json, f, indent=4)


def build_synthetic_meshpoints(kind, half_x, half_y, half_z):
    # Returns list of (name, (sins_x, sins_y, sins_z), rot3x3_identity)
    # Sins II coords: X=left/right, Y=up/down, Z=forward(+)/rear(-)
    # Remember Blender bbox half_x -> Sins X, half_z -> Sins Y, half_y -> Sins Z!
    sx, sy, sz = half_x, half_z, half_y
    pts = [
        ("center", (0.0, 0.0, 0.0)),
        ("above", (0.0, sy * 1.15, 0.0)),
        ("aura", (0.0, 0.0, 0.0)),
        ("ability.0", (0.0, sy * 0.3, sz * 0.5)),
        ("ability.1", (0.0, -sy * 0.2, sz * 0.3)),
    ]
    if kind == "constructor":
        pts += [
            ("exhaust.0", (0.0, 0.0, -sz * 0.95)),
            ("weapon.0.front", (0.0, 0.0, sz * 0.9)),
        ]
    elif kind == "defense":
        for wi in range(2):
            pts += [
                (f"weapon.{wi}.front", (0.0, sy * 0.3, sz * 0.85)),
                (f"weapon.{wi}.left", (-sx * 0.8, sy * 0.2, 0.0)),
                (f"weapon.{wi}.right", (sx * 0.8, sy * 0.2, 0.0)),
            ]
    elif kind == "cruiser":
        pts += [
            ("exhaust.0", (0.0, 0.0, -sz * 0.95)),
            ("bomb", (0.0, -sy * 0.5, sz * 0.4)),
            ("weapon.0.front", (0.0, sy * 0.1, sz * 0.92)),
            ("weapon.0.left", (-sx * 0.65, sy * 0.1, sz * 0.25)),
            ("weapon.0.right", (sx * 0.65, sy * 0.1, sz * 0.25)),
            ("weapon.1.front", (0.0, sy * 0.2, sz * 0.6)),
            ("weapon.1.left", (-sx * 0.7, 0.0, -sz * 0.1)),
            ("weapon.1.right", (sx * 0.7, 0.0, -sz * 0.1)),
        ]
    elif kind == "mothership":
        pts += [
            ("exhaust.0", (0.0, 0.0, -sz * 0.95)),
            ("hangar", (-sx * 0.5, -sy * 0.2, 0.0)),
            ("hangar", (sx * 0.5, -sy * 0.2, 0.0)),
            ("bomb", (0.0, -sy * 0.4, sz * 0.5)),
            ("weapon.0.front", (0.0, sy * 0.1, sz * 0.92)),
            ("weapon.0.left", (-sx * 0.75, sy * 0.1, sz * 0.2)),
            ("weapon.0.right", (sx * 0.75, sy * 0.1, sz * 0.2)),
            ("weapon.1.front", (0.0, sy * 0.3, sz * 0.5)),
            ("weapon.1.left", (-sx * 0.75, -sy * 0.1, -sz * 0.2)),
            ("weapon.1.right", (sx * 0.75, -sy * 0.1, -sz * 0.2)),
        ]
    elif kind in ("titan_ori", "titan_sol"):
        pts += [
            ("exhaust.0", (-sx * 0.25, 0.0, -sz * 0.95)),
            ("exhaust.1", (sx * 0.25, 0.0, -sz * 0.95)),
            ("bomb", (0.0, -sy * 0.45, sz * 0.55)),
            ("hangar", (-sx * 0.6, 0.0, sz * 0.15)),
            ("hangar", (sx * 0.6, 0.0, sz * 0.15)),
            ("hangar", (-sx * 0.6, 0.0, -sz * 0.2)),
            ("hangar", (sx * 0.6, 0.0, -sz * 0.2)),
            ("ability.2", (0.0, sy * 0.35, 0.0)),
        ]
        for wi in range(4):
            zoff = sz * (0.85 - wi * 0.22)
            pts += [
                (f"weapon.{wi}.front", (0.0, sy * 0.15, zoff)),
                (f"weapon.{wi}.left", (-sx * 0.75, sy * 0.1, zoff * 0.6)),
                (f"weapon.{wi}.right", (sx * 0.75, sy * 0.1, zoff * 0.6)),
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

        # Exact inverse of Sins2 Blender addon export (from ui.py lines 1084-1095)
        empty.location = GAME_MATRIX @ Vector((pos[0], pos[1], -pos[2]))
        empty.rotation_euler = Matrix((
            (rot[0], rot[3], rot[6]),
            (rot[2], rot[5], -rot[8]),
            (-rot[1], rot[4], rot[7]),
        )).to_4x4().to_euler()
        empty.parent = parent_obj
        bpy.context.scene.collection.objects.link(empty)


def sanitize_mesh_binary_custom(mesh_file, parent_obj):
    reader = BinaryReader.initialize_from(mesh_file)
    curr_offset = reader.meshpoint_offset_start
    curr_mat_offset = reader.materials_offset_start
    new_buffer = bytearray(reader.buffer)

    # Fix duplicate meshpoint suffixes (-1, -2, ...) back to original names!
    for mp in parent_obj.children:
        if mp.hide_get():
            continue
        name_length = reader.u32_at_offset(curr_offset)
        clean_name = re.sub(r"-\d+$", "", mp.name)
        new_bytes = clean_name.encode("utf-8")
        # Only rewrite if lengths match OR rebuild cleanly
        if len(new_bytes) != name_length:
            # Rebuild with exact new length!
            break
        start = 4 + curr_offset
        new_buffer[start : start + name_length] = new_bytes
        curr_offset += 4 + name_length + 50
    else:
        # All equal-length — skip rebuild; actually rebuild ALWAYS cleanly to strip -1, -2!
        pass

    # Robust byte-exact rebuild of BOTH meshpoints (stripping -N suffix) AND materials (clean names)
    buf = reader.buffer
    out = bytearray(buf[: reader.meshpoint_offset_start])
    pos = reader.meshpoint_offset_start
    mp_count = len(reader.mesh_data["meshpoints"])
    for _ in range(mp_count):
        old_len = struct.unpack_from("<I", buf, pos)[0]
        old_name = buf[pos + 4 : pos + 4 + old_len].decode("utf-8")
        clean_name = re.sub(r"-\d+$", "", old_name).encode("utf-8")
        out.extend(struct.pack("<I", len(clean_name)))
        out.extend(clean_name)
        # Copy 3f pos + 9f rot + 1h bone_idx = 12 + 36 + 2 = 50 bytes
        out.extend(buf[pos + 4 + old_len : pos + 4 + old_len + 50])
        pos += 4 + old_len + 50

    # Copy bones section between meshpoints and materials
    out.extend(buf[pos : reader.materials_offset_start])
    pos = reader.materials_offset_start
    mat_count = len(reader.mesh_data["materials"])
    for _ in range(mat_count):
        old_len = struct.unpack_from("<I", buf, pos)[0]
        old_name = buf[pos + 4 : pos + 4 + old_len].decode("utf-8")
        clean_mat = re.sub(r"\.\d+$", "", old_name).lower().encode("utf-8")
        out.extend(struct.pack("<I", len(clean_mat)))
        out.extend(clean_mat)
        pos += 4 + old_len
    out.extend(buf[pos:])

    with open(mesh_file, "wb") as f:
        f.write(out)


def render_ui_icons(job, obj_list, tmp_dir):
    """Render clean transparent perspective + top-down silhouette PNGs at 100%, 150%, 200%."""
    if not job.get("icon_units"):
        return
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    # Compute exact live bounds directly from transformed vertices (never stale bound_box!)
    min_v = Vector((1e18, 1e18, 1e18))
    max_v = Vector((-1e18, -1e18, -1e18))
    for obj in obj_list:
        wm = obj.matrix_world
        for v in obj.data.vertices:
            wc = wm @ v.co
            if wc.x < min_v.x: min_v.x = wc.x
            if wc.y < min_v.y: min_v.y = wc.y
            if wc.z < min_v.z: min_v.z = wc.z
            if wc.x > max_v.x: max_v.x = wc.x
            if wc.y > max_v.y: max_v.y = wc.y
            if wc.z > max_v.z: max_v.z = wc.z
    center = (min_v + max_v) * 0.5
    dims = max_v - min_v
    radius = max(dims.length * 0.5, 1.0)

    alo_lib.setup_studio(scene, 918, 432)
    scene.render.film_transparent = True

    azim = math.radians(38)
    elev = math.radians(24)
    if dims.y < dims.x * 0.35 and dims.y < dims.z * 0.35:
        azim = math.radians(72); elev = math.radians(14)

    cam_d = bpy.data.cameras.new("IconCam")
    cam_d.lens = 38.0
    cam_d.sensor_fit = "VERTICAL"
    cam_d.clip_start = max(radius * 0.01, 0.1)
    cam_d.clip_end = max(radius * 30.0, 50000.0)
    cam = bpy.data.objects.new("IconCam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam

    dist = radius * 3.25
    cam_pos = center + Vector((
        dist * math.cos(elev) * math.cos(azim),
        -dist * math.cos(elev) * math.sin(azim),
        dist * math.sin(elev),
    ))
    cam.location = cam_pos
    cam.rotation_euler = (center - cam_pos).to_track_quat("-Z", "Y").to_euler()

    # Render high-res perspective transparent PNG (918x432)
    persp_png = os.path.join(tmp_dir, f"{job['id']}_persp.png")
    scene.render.resolution_x = 918
    scene.render.resolution_y = 432
    scene.render.filepath = persp_png
    bpy.ops.render.render(write_still=True)

    # Render top-down silhouette PNG (160x104)
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = max(dims.x, dims.y, dims.z) * 1.15
    if dims.y < dims.x * 0.35 and dims.y < dims.z * 0.35:
        # Flat upright ring (Supergate): shoot from front!
        cam.location = center + Vector((0.0, -radius * 3.0, 0.0))
        cam.rotation_euler = (center - cam.location).to_track_quat("-Z", "Y").to_euler()
    else:
        cam.location = center + Vector((0.0, 0.0, radius * 3.0))
        cam.rotation_euler = (0.0, 0.0, 0.0)
    top_png = os.path.join(tmp_dir, f"{job['id']}_top.png")
    scene.render.resolution_x = 160
    scene.render.resolution_y = 104
    scene.render.filepath = top_png
    bpy.ops.render.render(write_still=True)

    # Load perspective and top-down once and save all required Sins II UI sizes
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
            im.filepath_raw = out_path
            im.file_format = "PNG"
            im.save()
            bpy.data.images.remove(im)

    for u in job["icon_units"]:
        save_resized(persp_png, [
            (os.path.join(MOD_TEX, f"{u}_tooltip_picture.png"), 459, 216, None),
            (os.path.join(MOD_TEX, f"{u}_tooltip_picture150.png"), 689, 324, None),
            (os.path.join(MOD_TEX, f"{u}_tooltip_picture200.png"), 918, 432, None),
            (os.path.join(MOD_TEX, f"{u}_hud_picture.png"), 265, 85, None),
            (os.path.join(MOD_TEX, f"{u}_hud_picture150.png"), 398, 128, None),
            (os.path.join(MOD_TEX, f"{u}_hud_picture200.png"), 530, 170, None),
            (os.path.join(MOD_TEX, f"{u}_hud_icon.png"), 85, 40, None),
            (os.path.join(MOD_TEX, f"{u}_hud_icon150.png"), 128, 60, None),
            (os.path.join(MOD_TEX, f"{u}_hud_icon200.png"), 170, 80, None),
        ])
        save_resized(top_png, [
            (os.path.join(MOD_TEX, f"{u}_main_view_icon.png"), 40, 26, (0.92, 0.96, 1.0)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon150.png"), 60, 39, (0.92, 0.96, 1.0)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon200.png"), 80, 52, (0.92, 0.96, 1.0)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon_selected.png"), 50, 33, (0.35, 0.85, 1.0)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon_selected150.png"), 75, 50, (0.35, 0.85, 1.0)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon_selected200.png"), 100, 66, (0.35, 0.85, 1.0)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon_sub_selected.png"), 60, 39, (1.0, 0.85, 0.35)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon_sub_selected150.png"), 90, 59, (1.0, 0.85, 0.35)),
            (os.path.join(MOD_TEX, f"{u}_main_view_icon_sub_selected200.png"), 120, 78, (1.0, 0.85, 0.35)),
        ])


def convert_one(job, out_mesh_dir=MOD_MESHES, render_icons=True, icons_only=False):
    tmp_dir = tempfile.mkdtemp(prefix="sgr_eaw_")
    try:
        # 1. Read original mesh (if replacing) for exact target size & meshpoints!
        orig_mps = None
        target_extent = job.get("target_size")
        if job.get("ref_mesh"):
            ref_path = os.path.join(MOD_MESHES, job["ref_mesh"] + ".mesh")
            if not os.path.isfile(ref_path):
                ref_path = os.path.join(L2, "meshes", job["ref_mesh"] + ".mesh")
            if os.path.isfile(ref_path):
                rd = BinaryReader.initialize_from(ref_path)
                orig_mps = rd.mesh_data["meshpoints"]
                vs = [v["p"] for v in rd.mesh_data["vertices"]]
                if vs:
                    dx = max(p[0] for p in vs) - min(p[0] for p in vs)
                    dy = max(p[1] for p in vs) - min(p[1] for p in vs)
                    dz = max(p[2] for p in vs) - min(p[2] for p in vs)
                    target_extent = max(dx, dy, dz)

        # 2. Parse ALO
        alo_path = os.path.join(EAW_MODELS, job["alo"])
        meshes, world_mats, connections = alo_lib.parse_alo(alo_path)

        # Find any _Light.dds texture in ALO additive submeshes to pair as emissive mask!
        light_tex_fallback = None
        for m in meshes:
            for sm in m["submeshes"]:
                if "additive" in (sm["shader"] or "").lower():
                    for v in sm["tex_params"].values():
                        p = alo_lib.resolve_texture(v)
                        if p:
                            light_tex_fallback = p
                            break

        alo_lib.clear_scene()
        scene = bpy.context.scene

        created_parts = []
        mat_key_to_slot = {}
        mat_registry = {}  # full_mat_name (<mesh_name>_m0) -> (diffuse_path, light_path, force_emissive)

        for mi, m in enumerate(meshes):
            bidx = connections.get(mi, 0)
            wmat = world_mats[bidx] if 0 <= bidx < len(world_mats) else Matrix.Identity(4)
            for si, sm in enumerate(m["submeshes"]):
                if not sm["verts"] or not sm["faces"]:
                    continue
                if alo_lib.should_skip_submesh(m["name"], sm["shader"]):
                    continue
                sh = (sm["shader"] or "").lower()
                is_add = "additive" in sh
                if is_add and not job.get("keep_additive"):
                    continue

                bdata = bpy.data.meshes.new(f"{m['name']}_{si}")
                bdata.from_pydata(sm["verts"], [], sm["faces"])
                uv_layer = bdata.uv_layers.new(name="UVMap")
                uvs = sm["uvs"] if len(sm["uvs"]) == len(sm["verts"]) else [(0.0, 0.0)] * len(sm["verts"])
                for poly in bdata.polygons:
                    for li in poly.loop_indices:
                        uv_layer.data[li].uv = uvs[bdata.loops[li].vertex_index]
                bdata.polygons.foreach_set("use_smooth", [True] * len(bdata.polygons))
                bdata.update()

                # Keep ALO native winding (CCW) so Blender & meshbuilder produce outward normals!
                bm_fix = bmesh.new()
                bm_fix.from_mesh(bdata)
                bmesh.ops.reverse_faces(bm_fix, faces=bm_fix.faces)
                bm_fix.to_mesh(bdata)
                bm_fix.free()
                bdata.update()

                # Pick diffuse texture
                diff_path = None
                for k, v in sm["tex_params"].items():
                    kl, vl = k.lower(), v.lower()
                    if "normal" in kl or "_normal" in vl or "_nrm" in vl:
                        continue
                    if "base" in kl or "texturemap" in kl or "diffuse" in vl or "light" in vl:
                        p = alo_lib.resolve_texture(v)
                        if p:
                            diff_path = p
                            break

                is_emissive = is_add or ("stargate" in sh) or ("horizon" in m["name"].lower())
                tex_key = (diff_path or "__default__", is_emissive)
                if tex_key not in mat_key_to_slot:
                    slot_idx = len(mat_key_to_slot)
                    short_mat = f"m{slot_idx}"
                    full_mat = f"{job['mesh_name']}_{short_mat}"
                    mat_key_to_slot[tex_key] = short_mat
                    mat_registry[full_mat] = (diff_path, None if is_emissive else light_tex_fallback, is_emissive)
                else:
                    short_mat = mat_key_to_slot[tex_key]

                bmat = bpy.data.materials.get(short_mat)
                if bmat is None:
                    bmat = alo_lib.make_material(short_mat, sm["shader"], sm["tex_params"])
                    bmat.name = short_mat
                bdata.materials.append(bmat)

                obj = bpy.data.objects.new(f"part_{mi}_{si}", bdata)
                obj.matrix_world = wmat
                scene.collection.objects.link(obj)
                created_parts.append(obj)

        if not created_parts:
            raise RuntimeError(f"No visible geometry in {job['alo']}")

        # Join all parts into one single mesh object with multiple material slots
        bpy.ops.object.select_all(action="DESELECT")
        for o in created_parts:
            o.select_set(True)
        bpy.context.view_layer.objects.active = created_parts[0]
        if len(created_parts) > 1:
            bpy.ops.object.join()
        main_obj = bpy.context.view_layer.objects.active
        main_obj.name = job["mesh_name"]
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

        # Center at origin and scale to target_extent
        verts_co = [v.co for v in main_obj.data.vertices]
        min_x = min(v.x for v in verts_co); max_x = max(v.x for v in verts_co)
        min_y = min(v.y for v in verts_co); max_y = max(v.y for v in verts_co)
        min_z = min(v.z for v in verts_co); max_z = max(v.z for v in verts_co)
        cx, cy, cz = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5, (min_z + max_z) * 0.5
        alo_max = max(max_x - min_x, max_y - min_y, max_z - min_z, 1e-4)
        scale_f = (target_extent / alo_max) if target_extent else 1.0

        for v in main_obj.data.vertices:
            v.co.x = (v.co.x - cx) * scale_f
            v.co.y = (v.co.y - cy) * scale_f
            v.co.z = (v.co.z - cz) * scale_f
        main_obj.data.update()

        # Render crisp transparent UI icons BEFORE decimation/GAME_MATRIX!
        if render_icons:
            render_ui_icons(job, [main_obj], tmp_dir)
        if icons_only:
            print(f"ICONS OK: {job['mesh_name']} -> {job['icon_units']}")
            return True

        # Remove camera/lights before glTF export
        for o in list(scene.collection.objects):
            if o != main_obj:
                bpy.data.objects.remove(o, do_unlink=True)

        # Smart decimation if tri count exceeds max_tris (keeps UVs!)
        tri_count = sum(max(1, len(p.vertices) - 2) for p in main_obj.data.polygons)
        max_tris = job.get("max_tris", 28000)
        if tri_count > max_tris:
            ratio = max(0.15, float(max_tris) / float(tri_count))
            mod = main_obj.modifiers.new("Decimate", "DECIMATE")
            mod.ratio = ratio
            mod.use_collapse_triangulate = True
            bpy.context.view_layer.objects.active = main_obj
            bpy.ops.object.modifier_apply(modifier=mod.name)

        # Ensure triangulated & clean normals & UV0
        bm = bmesh.new()
        bm.from_mesh(main_obj.data)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.to_mesh(main_obj.data)
        bm.free()
        main_obj.data.update()

        # Generate PBR BC7 .dds textures & .mesh_material files
        for mat_name, (dp, lp, fe) in mat_registry.items():
            ensure_pbr_material_and_textures(mat_name, dp, lp, fe, tmp_dir=tmp_dir)

        # Attach meshpoints (original from ref_mesh, or synthetic!)
        if orig_mps:
            mps_to_use = orig_mps
        else:
            half_x = (max_x - min_x) * 0.5 * scale_f
            half_y = (max_y - min_y) * 0.5 * scale_f
            half_z = (max_z - min_z) * 0.5 * scale_f
            mps_to_use = build_synthetic_meshpoints(job.get("synth_mp", "cruiser"), half_x, half_y, half_z)
        attach_meshpoints(main_obj, mps_to_use)

        # Apply GAME_MATRIX & MESHPOINT_MATRIX exactly like Sins II Blender Extension!
        bpy.ops.object.select_all(action="DESELECT")
        main_obj.select_set(True)
        bpy.context.view_layer.objects.active = main_obj
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        main_obj.matrix_world = GAME_MATRIX @ main_obj.matrix_world
        for mp in main_obj.children:
            mp.matrix_local = mp.matrix_basis @ MESHPOINT_MATRIX
            mp.select_set(True)

        # Separate by material if multi-material (required by Sins II meshbuilder!)
        used_mats = set(p.material_index for p in main_obj.data.polygons)
        if len(used_mats) > 1:
            bpy.ops.object.select_all(action="DESELECT")
            main_obj.select_set(True)
            bpy.context.view_layer.objects.active = main_obj
            bpy.ops.object.mode_set(mode="EDIT")
            bpy.ops.mesh.separate(type="MATERIAL")
            bpy.ops.object.mode_set(mode="OBJECT")
            for o in scene.collection.objects:
                o.select_set(True)

        gltf_base = os.path.join(tmp_dir, job["mesh_name"])
        bpy.ops.export_scene.gltf(
            filepath=gltf_base,
            export_format="GLTF_SEPARATE",
            export_yup=False,
            use_selection=True,
            export_apply=False,
            export_image_format="NONE",
        )
        # Sanitize glTF (remove doubleSided, restore duplicate meshpoint names & clean material names!)
        gltf_file = gltf_base + ".gltf"
        with open(gltf_file, "r+", encoding="utf-8") as f:
            doc = json.load(f)
            for mat in doc.get("materials", []):
                mat.pop("doubleSided", None)
                if "name" in mat:
                    mat["name"] = re.sub(r"\.\d+$", "", mat["name"]).lower()
            for node in doc.get("nodes", []):
                if "mesh" not in node and "name" in node:
                    # Strip Blender unique suffix (-1, -2, .001) so meshbuilder sees exact valid Sins II meshpoint names!
                    node["name"] = re.sub(r"(-\d+|\.\d{3})$", "", node["name"])
            f.seek(0)
            json.dump(doc, f)
            f.truncate()

        # Run meshbuilder.exe! (Note: returns 1 when optional run-beautify.py is absent even on success)
        res = subprocess.run(
            [MESHBUILDER_EXE, f"--input_path={gltf_file}", f"--output_folder_path={tmp_dir}", "--mesh_output_format=binary"],
            capture_output=True, encoding="latin-1", errors="replace"
        )
        out_mesh = os.path.join(tmp_dir, f"{job['mesh_name']}.mesh")
        if not os.path.isfile(out_mesh) or os.path.getsize(out_mesh) < 64:
            tail = "\n".join((res.stdout or "").splitlines()[-25:])
            raise RuntimeError(f"meshbuilder failed for {job['mesh_name']}:\n{tail}\n{res.stderr}")

        # Verify output with BinaryReader!
        vr = BinaryReader.initialize_from(out_mesh)
        # Ensure every material referenced inside the binary .mesh has its .mesh_material file!
        for bm_name in vr.mesh_data["materials"]:
            if bm_name not in mat_registry:
                # Fallback match by suffix _mN
                fallback = next(iter(mat_registry.values()))
                ensure_pbr_material_and_textures(bm_name, fallback[0], fallback[1], fallback[2], tmp_dir=tmp_dir)
        os.makedirs(out_mesh_dir, exist_ok=True)
        final_mesh = os.path.join(out_mesh_dir, f"{job['mesh_name']}.mesh")
        shutil.copy2(out_mesh, final_mesh)

        f_kb = os.path.getsize(final_mesh) // 1024
        vs = [v["p"] for v in vr.mesh_data["vertices"]]
        ns = [v["n"] for v in vr.mesh_data["vertices"]]
        # Check average outward dot product (p · n > 0 means outward normals!)
        dots = [p[0]*n[0] + p[1]*n[1] + p[2]*n[2] for p, n in zip(vs, ns)]
        avg_dot = sum(dots) / max(len(dots), 1)
        dx = max(p[0] for p in vs) - min(p[0] for p in vs)
        dy = max(p[1] for p in vs) - min(p[1] for p in vs)
        dz = max(p[2] for p in vs) - min(p[2] for p in vs)
        print(
            f"CONVERTED OK: {job['mesh_name']:32s} | {f_kb:5d} KB | v={len(vs):6d} | "
            f"size=({dx:6.1f},{dy:6.1f},{dz:6.1f}) | mats={len(vr.mesh_data['materials'])} | "
            f"mps={len(vr.mesh_data['meshpoints'])} | dot={avg_dot:+.1f}"
        )
        return True
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    argv = sys.argv
    args = argv[argv.index("--") + 1 :] if "--" in argv else []
    only_ids = None
    out_dir = MOD_MESHES
    do_icons = True
    icons_only = "--icons-only" in args
    if "--test" in args:
        idx = args.index("--test")
        only_ids = {args[idx + 1]}
        out_dir = os.path.join(REPO, "scripts", "import_eaw", "_test_mesh_out")
        do_icons = False
    elif "--only" in args:
        idx = args.index("--only")
        only_ids = set(args[idx + 1].split(","))

    ok = 0
    fail = 0
    for j in MODEL_JOBS:
        if only_ids and j["id"] not in only_ids:
            continue
        try:
            convert_one(j, out_mesh_dir=out_dir, render_icons=do_icons, icons_only=icons_only)
            ok += 1
        except Exception as e:
            print(f"CONVERT FAIL {j['id']}: {e}")
            import traceback
            traceback.print_exc()
            fail += 1
    print(f"SUMMARY: ok={ok}, fail={fail}")
    if fail > 0:
        sys.exit(1)
