"""
Generate exact-fit, centered, conformal shield bubble meshes (.mesh via meshbuilder.exe),
shield materials (.mesh_material), and .shield_effect files for SOL and all new/replaced
large EAW ships whose inherited shield bubble was misplaced or mis-sized!
"""
import os
import sys
import math
import json
import re
import shutil
import tempfile
import subprocess
from pathlib import Path

import bpy
import bmesh
import numpy as np

ADDON_ROOT = r"C:\Users\baptiste\AppData\Roaming\Blender Foundation\Blender\5.2\scripts\addons\sins2-blender-extension-master"
sys.path.insert(0, ADDON_ROOT)

from src.lib.binary_reader import BinaryReader
from constants import GAME_MATRIX, MESHBUILDER_EXE

REPO = Path(r"C:\Users\baptiste\Mod-Stargate")
MOD = REPO / "mod" / "SGR2_Lore_Overhaul"
MOD_MESHES = MOD / "meshes"
MOD_MATS = MOD / "mesh_materials"
MOD_EFFECTS = MOD / "effects"
MOD_ENTITIES = MOD / "entities"

SHIELD_JOBS = [
    # (unit_skin_id, hull_mesh, shield_id, color, impact_anim, fps, dur, super_exp)
    ("tauri_titan_sol", "sgr_eaw_tauri_titan_sol", "sgr_eaw_tauri_titan_sol_shield", "ff68b5ff", "advent_normal_shield_impact", 32, 1.55, 0.72),
    ("tauri_starbase_hades", "tauri_starbase", "sgr_eaw_tauri_starbase_shield", "ff68b5ff", "advent_normal_shield_impact", 32, 1.55, 0.85),
    ("ori_titan_sanctuary", "sgr_eaw_ori_titan_sanctuary", "sgr_eaw_ori_titan_sanctuary_shield", "ffffbc56", "trader_normal_shield_impact", 60, 1.72, 0.82),
    ("ori_mothership", "ori_mothership", "sgr_eaw_ori_mothership_shield", "ffffbc56", "trader_normal_shield_impact", 60, 1.72, 0.82),
    ("ori_cruiser_purifier", "sgr_eaw_ori_cruiser_purifier", "sgr_eaw_ori_cruiser_purifier_shield", "ffffbc56", "trader_normal_shield_impact", 60, 1.55, 0.85),
    ("ori_starbase", "ori_starbase", "sgr_eaw_ori_starbase_shield", "ffffbc56", "trader_normal_shield_impact", 60, 1.72, 0.95),
    ("asurans_capital_antaeus", "asurans_capital_antaeus", "sgr_eaw_asurans_antaeus_shield", "ff59eed0", "trader_normal_shield_impact", 32, 1.45, 0.82),
    ("npc_tollan_ion_cannon", "sgr_eaw_npc_tollan_ion_cannon", "sgr_eaw_npc_tollan_shield", "ff68c8ff", "trader_normal_shield_impact", 32, 1.45, 0.90),
    ("npc_pegasus_cyborg_mothership", "sgr_eaw_npc_pegasus_cyborg", "sgr_eaw_npc_cyborg_shield", "ff68c8ff", "trader_normal_shield_impact", 32, 1.50, 0.82),
]


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def build_shield_mesh(hull_mesh_name: str, shield_id: str, super_exp: float, tmp_dir: Path):
    hull_path = MOD_MESHES / f"{hull_mesh_name}.mesh"
    rd = BinaryReader.initialize_from(str(hull_path))
    vs = np.array([v["p"] for v in rd.mesh_data["vertices"]], dtype=np.float64)

    # Exact center & half-extents in Sins II space (X=width, Y=height, Z=length)
    vmin = vs.min(axis=0)
    vmax = vs.max(axis=0)
    center_sins = (vmin + vmax) * 0.5
    half_sins = np.maximum((vmax - vmin) * 0.5, 10.0)

    # Compute exact superellipsoid scale factor so 100% of hull vertices sit strictly INSIDE the shield with +8% margin!
    # Superellipsoid surface: |x/rx|^(2/e) + |y/ry|^(2/e) + |z/rz|^(2/e) = 1
    p_pow = 2.0 / super_exp
    rel = np.abs((vs - center_sins) / half_sins)
    max_norm = float(np.max(np.power(np.sum(np.power(rel, p_pow), axis=1), 1.0 / p_pow)))
    # Margin: 1.06x beyond the tightest bounding superellipsoid (guaranteed zero hull clipping, snug fit!)
    rx, ry, rz = half_sins * max(max_norm * 1.06, 1.08)

    # Convert Sins II axes to Blender pre-GAME_MATRIX axes:
    # Check GAME_MATRIX mapping: Blender (x, y, z) -> GAME_MATRIX -> Sins II (X, Y, Z)
    # In our converter: Sins X = Blender X, Sins Y = Blender Z, Sins Z = -Blender Y (or +Blender Y)
    # Let's compute exact inverse of GAME_MATRIX on center & basis vectors so there is ZERO sign/axis guesswork!
    inv_gm = GAME_MATRIX.inverted()
    from mathutils import Vector
    c_bl = inv_gm @ Vector((center_sins[0], center_sins[1], center_sins[2]))
    ex_bl = (inv_gm.to_3x3() @ Vector((rx, 0.0, 0.0)))
    ey_bl = (inv_gm.to_3x3() @ Vector((0.0, ry, 0.0)))
    ez_bl = (inv_gm.to_3x3() @ Vector((0.0, 0.0, rz)))

    clear_scene()
    scene = bpy.context.scene

    # Create smooth UV sphere (36 segments x 24 rings) and deform into exact superellipsoid!
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=24, radius=1.0, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = shield_id

    for v in obj.data.vertices:
        # Unit sphere point (ux, uy, uz) -> superellipsoid point
        ux, uy, uz = v.co.x, v.co.y, v.co.z
        sx = math.copysign(abs(ux) ** super_exp, ux)
        sy = math.copysign(abs(uy) ** super_exp, uy)
        sz = math.copysign(abs(uz) ** super_exp, uz)
        # Map into Blender space using exact GAME_MATRIX inverse basis!
        pos_bl = c_bl + ex_bl * sx + ey_bl * sy + ez_bl * sz
        v.co = pos_bl
    obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
    obj.data.update()

    # Ensure triangulated & outward normals
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()

    # Material name matching meshbuilder convention: <shield_id>_shd
    bmat = bpy.data.materials.new("shd")
    obj.data.materials.append(bmat)

    # Apply GAME_MATRIX just like convert_eaw_models.py!
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    obj.matrix_world = GAME_MATRIX @ obj.matrix_world

    gltf_base = str(tmp_dir / shield_id)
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
        f.seek(0)
        json.dump(doc, f)
        f.truncate()

    res = subprocess.run(
        [MESHBUILDER_EXE, f"--input_path={gltf_file}", f"--output_folder_path={tmp_dir}", "--mesh_output_format=binary"],
        capture_output=True, encoding="latin-1", errors="replace",
    )
    out_mesh = tmp_dir / f"{shield_id}.mesh"
    if not out_mesh.is_file() or out_mesh.stat().st_size < 64:
        raise RuntimeError(f"meshbuilder failed for {shield_id}:\n{res.stdout}\n{res.stderr}")

    vr = BinaryReader.initialize_from(str(out_mesh))
    shutil.copy2(out_mesh, MOD_MESHES / f"{shield_id}.mesh")

    # Create .mesh_material for every material referenced in the binary shield mesh
    for mat_name in vr.mesh_data["materials"]:
        with open(MOD_MATS / f"{mat_name}.mesh_material", "w", encoding="utf-8") as f:
            json.dump({"version": 1}, f, indent=4)

    svs = np.array([v["p"] for v in vr.mesh_data["vertices"]])
    sns = np.array([v["n"] for v in vr.mesh_data["vertices"]])
    sc = (svs.min(axis=0) + svs.max(axis=0)) * 0.5
    sext = svs.max(axis=0) - svs.min(axis=0)
    dots = ((svs - sc) * sns).sum(axis=1)
    max_dim = float(max(sext))
    print(
        f"SHIELD OK: {shield_id:36s} | hull={(vmax-vmin).round(0)} -> shield={sext.round(0)} | "
        f"center={sc.round(1)} | mats={vr.mesh_data['materials']} | outward={(dots>0).mean()*100:.0f}%"
    )
    return max_dim


def main():
    tmp_dir = Path(tempfile.mkdtemp(prefix="sgr_shields_"))
    try:
        for skin_id, hull_mesh, shield_id, color, impact_anim, fps, dur, super_exp in SHIELD_JOBS:
            max_dim = build_shield_mesh(hull_mesh, shield_id, super_exp, tmp_dir)

            # Scale shield impact ripple nicely to ship size
            max_r = round(max(110.0, min(320.0, max_dim * 0.13)), 2)
            min_r = round(max_r * 0.18, 2)
            se_json = {
                "primary": {
                    "mesh": shield_id,
                    "impact_texture_animation": impact_anim,
                    "color": color,
                    "max_radius": max_r,
                    "duration": dur,
                    "fps": fps,
                    "min_radius": min_r,
                }
            }
            with open(MOD_EFFECTS / f"{shield_id}.shield_effect", "w", encoding="utf-8") as f:
                json.dump(se_json, f, indent=2)

            # Bind to unit_skin
            sp = MOD_ENTITIES / f"{skin_id}.unit_skin"
            skin = json.load(open(sp, encoding="utf-8-sig"))
            skin["skin_stages"][0].setdefault("effects", {})["shield_effect"] = shield_id
            with open(sp, "w", encoding="utf-8") as f:
                json.dump(skin, f, indent=2)

        print(f"ALL {len(SHIELD_JOBS)} EXACT-FIT CONFORMAL SHIELDS BUILT & WIRED!")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
