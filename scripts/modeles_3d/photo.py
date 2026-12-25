# blender -b -P photo.py -- <dossier prepare par photo.cjs> <sortie> <modele>[:angle]... : portrait transparent d'un modele du jeu, nez a gauche, eclairage de studio. Fichier <sortie>/<modele>/portrait.png et silhouette.png (vide).
import bpy, sys, os, math, json; import numpy as np; from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index('--') + 1:]; D, OUT = a[:2]
for q in a[2:]:
    n, _, ang = q.partition(':'); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.obj_import(filepath=f'{D}/{n}.obj', forward_axis='Z', up_axis='Y'); S = bpy.context.scene; o = S.objects[0]; T = json.load(open(f'{D}/{n}.json')); o.data.transform(o.matrix_world); o.matrix_world = Matrix()
    for s in o.material_slots:
        m = s.material; t = T[m.name.split('.')[0] if m.name not in T else m.name]; m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); L = nt.links.new
        def img(k, srgb=False):
            f = f"{D}/{t[k]}.png"
            if not os.path.exists(f): return None
            i = bpy.data.images.load(f); i.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
            if k == 'nrm': p = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(p); p = p.reshape(-1, 4); x = p[:, 0] * 2 - 1; y = -(p[:, 1] * 2 - 1); p[:, 1] = y * .5 + .5; p[:, 2] = np.sqrt(np.clip(1 - x * x - y * y, 0, 1)) * .5 + .5; i.pixels.foreach_set(p.ravel()); i.update()
            x = nt.nodes.new('ShaderNodeTexImage'); x.image = i; return x
        def sep(x): r = nt.nodes.new('ShaderNodeSeparateColor'); L(x.outputs[0], r.inputs[0]); return r
        c, r, k, nr = img('clr', True), img('orm'), img('msk'), img('nrm'); L(c.outputs[0], b.inputs['Base Color'])
        if r: s2 = sep(r); L(s2.outputs[1], b.inputs['Roughness']); z = nt.nodes.new('ShaderNodeMath'); z.operation = 'MULTIPLY'; z.inputs[1].default_value = .6; L(s2.outputs[2], z.inputs[0]); L(z.outputs[0], b.inputs['Metallic'])
        if k: s3 = sep(k); z = nt.nodes.new('ShaderNodeMath'); z.operation = 'MULTIPLY'; z.inputs[1].default_value = 2.6; L(s3.outputs[2], z.inputs[0]); L(z.outputs[0], b.inputs['Emission Strength']); L(c.outputs[0], b.inputs['Emission Color'])
        if nr: g = nt.nodes.new('ShaderNodeNormalMap'); L(nr.outputs[0], g.inputs[1]); L(g.outputs[0], b.inputs['Normal'])
    P = [v.co for v in o.data.vertices]; o.data.transform(Matrix.Rotation(math.radians(float(ang or 90)), 4, 'Z')); S.render.engine = 'CYCLES'; S.cycles.samples = 64; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in p.devices]; S.cycles.device = 'GPU'
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = next(x for x in W.node_tree.nodes if x.type == 'BACKGROUND'); b.inputs[0].default_value = (.74, .78, .84, 1); b.inputs[1].default_value = .62; S.view_settings.view_transform = 'Standard'
    for e, r, c in ((4.4, (38, -30, -40), (1, .97, .92)), (1.6, (-60, 15, 140), (.75, .82, 1))): l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = e; l.data.color = c; l.data.angle = .05; l.rotation_euler = [math.radians(v) for v in r]; S.collection.objects.link(l)
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(c); S.camera = c; c.data.clip_end = 1e6; c.data.type = 'ORTHO'; w, h = 1600, 900; z = Vector((-1.0, -1.22, .74)).normalized(); x = Vector((0, 0, 1)).cross(z).normalized(); y = z.cross(x); Q = Matrix((x, y, z)); P = [Q @ v.co for v in o.data.vertices]; A = [(min(v[i] for v in P), max(v[i] for v in P)) for i in (0, 1)]; m = [(u + v) / 2 for u, v in A]; H = max(v[2] for v in P); c.data.ortho_scale = max(A[0][1] - A[0][0], (A[1][1] - A[1][0]) * w / h) * 1.03
    c.matrix_world = Matrix.Translation(x * m[0] + y * m[1] + z * (H + 5000)) @ Q.transposed().to_4x4(); S.render.resolution_x, S.render.resolution_y = w, h; os.makedirs(f'{OUT}/{n}', exist_ok=True); S.render.filepath = f'{OUT}/{n}/portrait.png'; bpy.ops.render.render(write_still=True); print('PORTRAIT', n, flush=True)
