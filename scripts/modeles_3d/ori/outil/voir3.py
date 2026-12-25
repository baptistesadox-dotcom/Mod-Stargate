# voir3.py -- <sortie> <suffixe> <dossier de textures neuves|-> <vues> <mesh>[=prefixe] ... : modele .mesh du jeu avec couleur, metal, relief et lumieres, meme eclairage pour avant et apres.
import bpy, sys, os, math, json; from mathutils import Vector, Matrix
ICI = os.path.dirname(os.path.abspath(__file__)); V = ICI + '/../vn/'; T = 'C:/Users/baptiste/Mod-Stargate/mod/SGR2_Lore_Overhaul/textures/'; sys.path.insert(0, os.path.join(os.environ['APPDATA'], 'Blender Foundation', 'Blender', '5.2', 'scripts', 'addons', 'sins2-blender-extension-master')); from src.lib.binary_reader import BinaryReader
a = sys.argv[sys.argv.index('--') + 1:]; OUT, SUF, NEUF, VUES = a[:4]; os.makedirs(OUT, exist_ok=True)
def mat(nom, d, pre):
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    def img(k, c=False):
        f = f'{NEUF}/{pre}_{k}.png' if pre else (f"{V}{d[k]}.tga" if k == 'nrm' else f"{T}{d[k]}.dds") if d.get(k) else ''
        if not os.path.isfile(f): return None, None
        i = bpy.data.images.load(f, check_existing=True)
        if not i.size[0]: return None, None
        i.colorspace_settings.name = 'sRGB' if c else 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; t = nt.nodes.new('ShaderNodeTexImage'); t.image = i; s = nt.nodes.new('ShaderNodeSeparateColor'); L(t.outputs[0], s.inputs[0]); return t, s
    def mul(x, v): q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = v; L(x, q.inputs[0]); return q.outputs[0]
    c, _ = img('clr', True); _, o = img('orm'); _, k = img('msk'); _, n = img('nrm'); f = d.get('f') or [1, 1, 1, 1]
    if c:
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*f[:3], 1); L(c.outputs[0], x.inputs[6]); q = x.outputs[2]
        if o: y = nt.nodes.new('ShaderNodeMix'); y.data_type = 'RGBA'; y.blend_type = 'MULTIPLY'; y.inputs[0].default_value = .75; g = nt.nodes.new('ShaderNodeCombineColor'); [L(o.outputs[0], g.inputs[i]) for i in range(3)]; L(q, y.inputs[6]); L(g.outputs[0], y.inputs[7]); L(y.outputs[2], b.inputs['Base Color'])
        else: L(q, b.inputs['Base Color'])
        if k: L(q, b.inputs['Emission Color']); L(mul(k.outputs[2], 2.2 * (d.get('e') or 0)), b.inputs['Emission Strength'])
    if o: L(o.outputs[1], b.inputs['Roughness']); L(mul(o.outputs[2], .8 * (1 if d.get('m') is None else d['m'])), b.inputs['Metallic'])
    if n:
        X, Y = [mul(n.outputs[i], 1) for i in (0, 1)]; s = nt.nodes.new('ShaderNodeMath'); s.operation = 'SUBTRACT'; s.inputs[0].default_value = 1; L(Y, s.inputs[1]); g = nt.nodes.new('ShaderNodeCombineColor'); L(X, g.inputs[0]); L(s.outputs[0], g.inputs[1])
        u = [nt.nodes.new('ShaderNodeMath') for _ in range(5)]                      # z = racine(1 - x2 - y2)
        for q, w in ((0, X), (1, Y)): u[q].operation = 'MULTIPLY_ADD'; L(w, u[q].inputs[0]); u[q].inputs[1].default_value = 2; u[q].inputs[2].default_value = -1
        h = [mm(nt, u[0].outputs[0]), mm(nt, u[1].outputs[0])]; u[2].operation = 'ADD'; L(h[0], u[2].inputs[0]); L(h[1], u[2].inputs[1]); u[3].operation = 'SUBTRACT'; u[3].inputs[0].default_value = 1; u[3].use_clamp = True; L(u[2].outputs[0], u[3].inputs[1]); u[4].operation = 'SQRT'; L(u[3].outputs[0], u[4].inputs[0]); z = nt.nodes.new('ShaderNodeMath'); z.operation = 'MULTIPLY_ADD'; z.inputs[1].default_value = .5; z.inputs[2].default_value = .5; L(u[4].outputs[0], z.inputs[0]); L(z.outputs[0], g.inputs[2]); k = nt.nodes.new('ShaderNodeNormalMap'); k.uv_map = 'uv0'; L(g.outputs[0], k.inputs[1]); L(k.outputs[0], b.inputs['Normal'])
    return m
def mm(nt, x): q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; nt.links.new(x, q.inputs[0]); nt.links.new(x, q.inputs[1]); return q.outputs[0]
for s in a[4:]:
    n, _, pre = s.partition('='); J = json.load(open(V + n + '.json')); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; d = BinaryReader.initialize_from(mesh_file=J['mesh']).mesh_data; W = d['vertices']; I = d['indices']; P = [(-v['p'][0], -v['p'][2], v['p'][1]) for v in W]; F = []; Mi = []
    for p in d['primitives']:
        for i in range(p['vertex_index_start'], p['vertex_index_start'] + p['vertex_index_count'], 3):
            q = I[i], I[i + 2], I[i + 1]
            if len(set(q)) == 3: F.append(q); Mi.append(p['material_index'])
    me = bpy.data.meshes.new(n); me.from_pydata(P, [], F); u = me.uv_layers.new(name='uv0')
    for l in me.loops: q = W[l.vertex_index]['uv0']; u.data[l.index].uv = (q[0], 1 - q[1])
    N = [(m if isinstance(m, str) else m.get('name', str(m))).replace('\x00', '') for m in d['materials']]
    for i, x in enumerate(N): me.materials.append(mat(x, J['mats'].get(x.lower(), {}), pre if i == 0 else ''))
    me.polygons.foreach_set('material_index', Mi); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.normals_split_custom_set_from_vertices([(-v['n'][0], -v['n'][2], v['n'][1]) for v in W]); me.update(); o = bpy.data.objects.new(n, me); S.collection.objects.link(o)
    S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in p.devices]; S.cycles.device = 'GPU'
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(x for x in w.node_tree.nodes if x.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .46, .55, 1); bg.inputs[1].default_value = .55; S.view_settings.view_transform = 'Standard'; S.render.film_transparent = True
    for e, r, cc in ((4.6, (48, -25, -30), (1, .95, .88)), (1.4, (-60, 20, 150), (.6, .75, 1)), (1.2, (50, 0, 150), (.8, .85, 1))): l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = e; l.data.color = cc; l.rotation_euler = [math.radians(v) for v in r]; S.collection.objects.link(l)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam; cam.data.type = 'ORTHO'; cam.data.clip_end = 1e6; uv = sorted({i for f in F for i in f})
    for v in VUES.split(','):
        D, zo, cx, cy = {'av': ((-1, -1.1, .75), 1, .5, .5), 'ar': ((1.1, 1, .6), 1, .5, .5), 'g': ((-1, -1.1, .75), 3, .6, .5), 'st': ((1.1, -1, .75), 1, .5, .5), 'sg': ((1.1, -1, .75), 3, .5, .45)}[v]; z = Vector(D).normalized(); x = Vector((0, 0, 1)).cross(z).normalized(); y = z.cross(x); q = Matrix((x, y, z)); Q = [q @ Vector(P[i]) for i in uv]; lo = [min(t[i] for t in Q) for i in range(3)]; hi = [max(t[i] for t in Q) for i in range(3)]; WW, HH = 960, 560
        cam.data.ortho_scale = max(hi[0] - lo[0], (hi[1] - lo[1]) * WW / HH) * 1.05 / zo; cam.matrix_world = Matrix.Translation(x * (lo[0] + (hi[0] - lo[0]) * cx) + y * (lo[1] + (hi[1] - lo[1]) * cy) + z * (hi[2] + 1000)) @ q.transposed().to_4x4(); S.render.resolution_x, S.render.resolution_y = WW, HH; S.render.filepath = f'{OUT}/{n}_{v}{SUF}.png'; bpy.ops.render.render(write_still=True)
    print('VU', n, len(F), N, flush=True)
