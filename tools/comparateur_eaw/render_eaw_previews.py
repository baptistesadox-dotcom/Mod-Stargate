import os
import sys
import math
import struct
import json
import bpy
from mathutils import Matrix, Vector

EAW_DATA = r"D:\SteamLibrary\steamapps\workshop\content\32470\1145741406\Data"
EAW_MODELS = os.path.join(EAW_DATA, "Art", "Models")
EAW_TEXTURES = os.path.join(EAW_DATA, "Art", "Textures")

# Build case-insensitive texture index
TEX_INDEX = {}
if os.path.isdir(EAW_TEXTURES):
    for fn in os.listdir(EAW_TEXTURES):
        TEX_INDEX[fn.lower()] = os.path.join(EAW_TEXTURES, fn)


def resolve_texture(name):
    if not name:
        return None
    base = os.path.basename(name.strip().replace("\\", "/")).lower()
    if base in TEX_INDEX:
        return TEX_INDEX[base]
    stem, _ = os.path.splitext(base)
    for ext in (".dds", ".tga", ".png"):
        if (stem + ext) in TEX_INDEX:
            return TEX_INDEX[stem + ext]
    return None


def iter_chunks(buf, start, end):
    off = start
    while off + 8 <= end:
        ctype, raw_size = struct.unpack_from("<II", buf, off)
        is_container = (raw_size & 0x80000000) != 0
        size = raw_size & 0x7FFFFFFF
        ds = off + 8
        de = min(ds + size, end)
        yield ctype, is_container, ds, de
        off = de


def parse_mini_chunks(buf, start, end):
    res = {}
    p = start
    while p + 2 <= end:
        mt = buf[p]
        ml = buf[p + 1]
        if p + 2 + ml > end:
            break
        res[mt] = buf[p + 2 : p + 2 + ml]
        p += 2 + ml
    return res


def parse_alo(filepath):
    with open(filepath, "rb") as f:
        buf = f.read()

    bones = []  # list of dict: name, parent, mat (4x4)
    meshes = []  # list of dict: name, submeshes:[{shader, tex_params, verts, uvs, faces}]
    connections = {}  # mesh_idx -> bone_idx

    for ctype, is_c, ds, de in iter_chunks(buf, 0, len(buf)):
        if ctype == 0x200 and is_c:
            # Skeleton
            for s_type, s_c, s_ds, s_de in iter_chunks(buf, ds, de):
                if s_type == 0x202 and s_c:
                    bname = "bone"
                    parent = -1
                    mat = Matrix.Identity(4)
                    for b_type, _, b_ds, b_de in iter_chunks(buf, s_ds, s_de):
                        if b_type == 0x203:
                            bname = buf[b_ds:b_de].split(b"\x00")[0].decode("ascii", "ignore")
                        elif b_type in (0x205, 0x206):
                            # 0x206 has 3 ints (parent, visible, billboard) then 12 floats (3x4)
                            # 0x205 has 2 ints (parent, visible) then 12 floats (3x4)
                            sz = b_de - b_ds
                            if sz >= 60 and b_type == 0x206:
                                parent = struct.unpack_from("<i", buf, b_ds)[0]
                                fl = struct.unpack_from("<12f", buf, b_ds + 12)
                                mat = Matrix((
                                    (fl[0], fl[1], fl[2], fl[3]),
                                    (fl[4], fl[5], fl[6], fl[7]),
                                    (fl[8], fl[9], fl[10], fl[11]),
                                    (0.0, 0.0, 0.0, 1.0),
                                ))
                            elif sz >= 56:
                                parent = struct.unpack_from("<i", buf, b_ds)[0]
                                fl = struct.unpack_from("<12f", buf, b_ds + 8)
                                mat = Matrix((
                                    (fl[0], fl[1], fl[2], fl[3]),
                                    (fl[4], fl[5], fl[6], fl[7]),
                                    (fl[8], fl[9], fl[10], fl[11]),
                                    (0.0, 0.0, 0.0, 1.0),
                                ))
                    bones.append({"name": bname, "parent": parent, "local": mat})

        elif ctype == 0x400 and is_c:
            mname = f"mesh_{len(meshes)}"
            materials = []
            geoms = []
            for m_type, m_c, m_ds, m_de in iter_chunks(buf, ds, de):
                if m_type == 0x401:
                    mname = buf[m_ds:m_de].split(b"\x00")[0].decode("ascii", "ignore")
                elif m_type == 0x10100 and m_c:
                    shader = ""
                    tex_params = {}
                    for p_type, _, p_ds, p_de in iter_chunks(buf, m_ds, m_de):
                        if p_type == 0x10101:
                            shader = buf[p_ds:p_de].split(b"\x00")[0].decode("ascii", "ignore")
                        elif p_type == 0x10105:
                            mc = parse_mini_chunks(buf, p_ds, p_de)
                            if 1 in mc and 2 in mc:
                                k = mc[1].split(b"\x00")[0].decode("ascii", "ignore")
                                v = mc[2].split(b"\x00")[0].decode("ascii", "ignore")
                                tex_params[k] = v
                    materials.append({"shader": shader, "tex_params": tex_params})
                elif m_type == 0x10000 and m_c:
                    vc = 0
                    pc = 0
                    verts = []
                    uvs = []
                    faces = []
                    for g_type, _, g_ds, g_de in iter_chunks(buf, m_ds, m_de):
                        if g_type == 0x10001 and (g_de - g_ds) >= 8:
                            vc, pc = struct.unpack_from("<II", buf, g_ds)
                        elif g_type in (0x10005, 0x10007) and vc > 0:
                            sz = g_de - g_ds
                            stride = sz // vc
                            if stride >= 32:
                                for vi in range(vc):
                                    base = g_ds + vi * stride
                                    px, py, pz = struct.unpack_from("<3f", buf, base)
                                    u, v = struct.unpack_from("<2f", buf, base + 24)
                                    verts.append((px, py, pz))
                                    uvs.append((u, 1.0 - v))
                            elif stride >= 12:
                                for vi in range(vc):
                                    base = g_ds + vi * stride
                                    px, py, pz = struct.unpack_from("<3f", buf, base)
                                    verts.append((px, py, pz))
                                    uvs.append((0.0, 0.0))
                        elif g_type == 0x10004:
                            icount = (g_de - g_ds) // 2
                            if icount >= 3:
                                idxs = struct.unpack_from(f"<{icount}H", buf, g_ds)
                                for fi in range(0, icount - 2, 3):
                                    a, b, c = idxs[fi], idxs[fi + 1], idxs[fi + 2]
                                    if a != b and b != c and a != c and a < vc and b < vc and c < vc:
                                        # DirectX ALO uses CW winding; flip to CCW for Blender outward normals
                                        faces.append((a, c, b))
                    geoms.append({"verts": verts, "uvs": uvs, "faces": faces})

            submeshes = []
            for idx, g in enumerate(geoms):
                mat_info = materials[idx] if idx < len(materials) else (materials[0] if materials else {"shader": "", "tex_params": {}})
                submeshes.append({
                    "shader": mat_info["shader"],
                    "tex_params": mat_info["tex_params"],
                    "verts": g["verts"],
                    "uvs": g["uvs"],
                    "faces": g["faces"],
                })
            meshes.append({"name": mname, "submeshes": submeshes})

        elif ctype == 0x600 and is_c:
            for c_type, _, c_ds, c_de in iter_chunks(buf, ds, de):
                if c_type == 0x602:
                    mc = parse_mini_chunks(buf, c_ds, c_de)
                    if 2 in mc and 3 in mc and len(mc[2]) == 4 and len(mc[3]) == 4:
                        mi = struct.unpack("<I", mc[2])[0]
                        bi = struct.unpack("<I", mc[3])[0]
                        connections[mi] = bi

    # Compute world matrices for bones
    world_mats = []
    for i, b in enumerate(bones):
        p = b["parent"]
        if 0 <= p < len(world_mats):
            world_mats.append(world_mats[p] @ b["local"])
        else:
            world_mats.append(b["local"])

    return meshes, world_mats, connections


def should_skip_submesh(mesh_name, shader):
    sh = (shader or "").lower()
    mn = (mesh_name or "").lower()
    if any(k in sh for k in ("collision", "shadowvolume", "shield")):
        return True
    if any(k in mn for k in ("collision", "shadow", "shield", "muzzle", "hp_", "damage", "bbox", "proxy", "hit_")):
        return True
    if sh == "aldefault.fx" and ("glow" in mn or "box" in mn or "dummy" in mn):
        return True
    return False


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(name, shader, tex_params):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    sh = (shader or "").lower()
    is_additive = "additive" in sh
    is_stargate = "stargate" in sh or "horizon" in name.lower()

    # Find base texture & normal texture
    base_tex = None
    norm_tex = None
    for k, v in tex_params.items():
        kl = k.lower()
        vl = v.lower()
        if "normal" in kl or "_normal" in vl or "_nrm" in vl:
            if not norm_tex:
                norm_tex = resolve_texture(v)
        elif "base" in kl or "texturemap" in kl or "diffuse" in vl or "light" in vl:
            if not base_tex:
                base_tex = resolve_texture(v)

    if base_tex:
        img = bpy.data.images.load(base_tex, check_existing=True)
        img.alpha_mode = "NONE"
        tex_node = nt.nodes.new("ShaderNodeTexImage")
        tex_node.image = img
        if is_additive:
            # In EEVEE 4.2+/5.x, transparent/additive shaders MUST use BLENDED surface method
            # and no shadow casting, otherwise Transparent BSDF renders as opaque black!
            if hasattr(mat, "surface_render_method"):
                mat.surface_render_method = "BLENDED"
            if hasattr(mat, "blend_method"):
                mat.blend_method = "BLEND"
            if hasattr(mat, "shadow_method"):
                mat.shadow_method = "NONE"
            trans = nt.nodes.new("ShaderNodeBsdfTransparent")
            add_sh = nt.nodes.new("ShaderNodeAddShader")
            emis = nt.nodes.new("ShaderNodeEmission")
            emis.inputs["Strength"].default_value = 2.0
            nt.links.new(tex_node.outputs["Color"], emis.inputs["Color"])
            nt.links.new(trans.outputs["BSDF"], add_sh.inputs[0])
            nt.links.new(emis.outputs["Emission"], add_sh.inputs[1])
            nt.links.new(add_sh.outputs["Shader"], out.inputs["Surface"])
        else:
            nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
            if is_stargate:
                nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Emission Color"])
                bsdf.inputs["Emission Strength"].default_value = 1.8
    else:
        bsdf.inputs["Base Color"].default_value = (0.52, 0.56, 0.62, 1.0)

    bsdf.inputs["Roughness"].default_value = 0.45
    bsdf.inputs["Metallic"].default_value = 0.12

    # Note: Petroglyph Alamo _Normal.dds often uses swizzled DXT5nm (G+A channels only),
    # which turns Blender NormalMap black if plugged directly; omit for clean studio previews.

    return mat


def setup_studio(scene, width=640, height=400):
    # Use EEVEE (fast GPU/CPU in Blender 5.x)
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
        try:
            scene.render.engine = eng
            break
        except Exception:
            pass

    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False

    # Deep space backdrop for camera, soft bright studio fill for lighting the hull!
    world = bpy.data.worlds.new("SpaceWorld")
    scene.world = world
    wnt = world.node_tree
    wnt.nodes.clear()
    w_out = wnt.nodes.new("ShaderNodeOutputWorld")
    lp = wnt.nodes.new("ShaderNodeLightPath")
    mix = wnt.nodes.new("ShaderNodeMixShader")
    bg_cam = wnt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.015, 0.022, 0.042, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_lit = wnt.nodes.new("ShaderNodeBackground")
    bg_lit.inputs["Color"].default_value = (0.65, 0.72, 0.85, 1.0)
    bg_lit.inputs["Strength"].default_value = 0.9
    wnt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    wnt.links.new(bg_lit.outputs["Background"], mix.inputs[1])
    wnt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    wnt.links.new(mix.outputs["Shader"], w_out.inputs["Surface"])

    scene.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
    scene.view_settings.exposure = 0.25

    # 3-point space lighting (Sun lights don't depend on model scale!)
    def add_sun(name, rot_deg, energy, color):
        ldata = bpy.data.lights.new(name=name, type="SUN")
        ldata.energy = energy
        ldata.color = color
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        lobj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        scene.collection.objects.link(lobj)

    add_sun("KeySun", (48, 12, 35), 4.2, (1.0, 0.96, 0.90))
    add_sun("FillSun", (60, 0, -120), 2.0, (0.72, 0.84, 1.0))
    add_sun("BottomFill", (-55, 0, 145), 1.4, (0.60, 0.76, 1.0))


def render_alo_to_png(alo_name, out_png, width=640, height=400, cam_elev_deg=24, cam_azim_deg=38):
    alo_path = os.path.join(EAW_MODELS, alo_name)
    if not os.path.isfile(alo_path):
        print(f"MISSING ALO: {alo_path}")
        return False

    meshes, world_mats, connections = parse_alo(alo_path)
    if not any(sm["faces"] and not should_skip_submesh(m["name"], sm["shader"])
               for m in meshes for sm in m["submeshes"]):
        # A standalone shield can be the entire model, unlike a hull's shield overlay.
        for mesh in meshes:
            for sub in mesh["submeshes"]:
                if "shield" in (sub["shader"] or "").lower() or "shield" in mesh["name"].lower():
                    if not any(k in (sub["shader"] or "").lower() for k in ("collision", "shadow")):
                        sub["standalone_shield"] = True
    clear_scene()
    scene = bpy.context.scene
    setup_studio(scene, width, height)

    created_objs = []
    # Pass 1: non-skipped meshes
    for mi, m in enumerate(meshes):
        bidx = connections.get(mi, 0)
        wmat = world_mats[bidx] if 0 <= bidx < len(world_mats) else Matrix.Identity(4)
        for si, sm in enumerate(m["submeshes"]):
            if not sm["verts"] or not sm["faces"]:
                continue
            if not sm.get("standalone_shield") and should_skip_submesh(m["name"], sm["shader"]):
                continue
            bmesh_data = bpy.data.meshes.new(f"{m['name']}_{si}")
            bmesh_data.from_pydata(sm["verts"], [], sm["faces"])
            if sm["uvs"] and len(sm["uvs"]) == len(sm["verts"]):
                uv_layer = bmesh_data.uv_layers.new(name="UVMap")
                for poly in bmesh_data.polygons:
                    for li in poly.loop_indices:
                        vi = bmesh_data.loops[li].vertex_index
                        uv_layer.data[li].uv = sm["uvs"][vi]
            bmesh_data.update()
            obj = bpy.data.objects.new(f"{m['name']}_{si}", bmesh_data)
            obj.matrix_world = wmat
            mat = make_material(f"mat_{mi}_{si}_{m['name']}", sm["shader"], sm["tex_params"])
            obj.data.materials.append(mat)
            if "additive" in (sm["shader"] or "").lower():
                obj.visible_shadow = False
                # Tiny normal push (0.001 scale) avoids z-fighting on duplicate LightMesh hulls
                obj.scale = (1.001, 1.001, 1.001)
            scene.collection.objects.link(obj)
            created_objs.append(obj)

    if not created_objs:
        print(f"NO VISIBLE GEOMETRY in {alo_name}")
        return False

    # Compute combined world bounding box
    min_v = Vector((1e18, 1e18, 1e18))
    max_v = Vector((-1e18, -1e18, -1e18))
    for obj in created_objs:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)

    center = (min_v + max_v) * 0.5
    dims = max_v - min_v
    radius = max(dims.length * 0.5, 1.0)

    # Smart camera orientation: view broadside / hero 3/4 angle
    azim = math.radians(cam_azim_deg)
    elev = math.radians(cam_elev_deg)
    if dims.y < dims.x * 0.35 and dims.y < dims.z * 0.35:
        azim = math.radians(72)
        elev = math.radians(14)
    elif dims.x < dims.y * 0.35 and dims.x < dims.z * 0.35:
        azim = math.radians(24)
        elev = math.radians(14)

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 38.0
    cam_data.clip_start = max(radius * 0.01, 0.1)
    cam_data.clip_end = max(radius * 30.0, 50000.0)
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    dist = radius * 2.85
    cam_pos = center + Vector((
        dist * math.cos(elev) * math.cos(azim),
        -dist * math.cos(elev) * math.sin(azim),
        dist * math.sin(elev),
    ))
    cam_obj.location = cam_pos
    direction = center - cam_pos
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    os.makedirs(os.path.dirname(out_png), exist_ok=True)
    scene.render.filepath = out_png
    bpy.ops.render.render(write_still=True)
    print(f"RENDERED OK: {alo_name} -> {out_png} (objs={len(created_objs)}, r={radius:.1f})")
    return True


def convert_dds_to_png(dds_path, out_png, max_w=640):
    try:
        img = bpy.data.images.load(dds_path, check_existing=False)
        w, h = img.size[0], img.size[1]
        if w > max_w and w > 0:
            nh = max(1, int(h * max_w / w))
            img.scale(max_w, nh)
        img.filepath_raw = out_png
        img.file_format = "PNG"
        img.save()
        bpy.data.images.remove(img)
        return True
    except Exception as e:
        print(f"DDS ERR {dds_path}: {e}")
        return False


if __name__ == "__main__":
    argv = sys.argv
    if "--" in argv:
        args = argv[argv.index("--") + 1 :]
    else:
        args = []

    if not args:
        print("Usage: blender -b -P render_eaw_previews.py -- <jobs.json>")
        sys.exit(1)

    with open(args[0], "r", encoding="utf-8-sig") as f:
        jobs = json.load(f)

    for j in jobs.get("models", []):
        if os.path.isfile(j["out"]) and not j.get("force"):
            print(f"SKIP EXISTING: {j['out']}")
            continue
        try:
            render_alo_to_png(
                j["alo"],
                j["out"],
                width=j.get("width", 560),
                height=j.get("height", 350),
                cam_elev_deg=j.get("elev", 24),
                cam_azim_deg=j.get("azim", 38),
            )
        except Exception as e:
            print(f"ERR {j['alo']}: {e}")

    for s in jobs.get("textures", []):
        if os.path.isfile(s["out"]) and not s.get("force"):
            continue
        convert_dds_to_png(s["dds"], s["out"], max_w=s.get("max_w", 640))
