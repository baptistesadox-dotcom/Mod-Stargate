# blender -b <structure>.blend -P scene.py -- <dossier> <vues> [<vaisseau.blend> <k> <x> <y> <z>] : structure finie, eclairage spatial, cadrage automatique ; vaisseau facultatif pour montrer la taille (k = rapport d'echelle, x y z = position). Vues : a avant, b arriere, c dessous, z:<x>,<y>,<z>,<dist>,<dx>,<dy>,<dz> gros plan.
import bpy, sys, os, math; from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index('--') + 1:]; S = bpy.context.scene; o = next(x for x in S.objects if x.type == 'MESH'); P = [o.matrix_world @ v.co for v in o.data.vertices]
if len(a) > 2:
    with bpy.data.libraries.load(a[2]) as (src, dst): dst.objects = src.objects
    for q in dst.objects:
        if q and q.type == 'MESH': S.collection.objects.link(q); q.matrix_world = Matrix.Translation([float(v) for v in a[4:7]]) @ Matrix.Scale(float(a[3]), 4)
S.render.engine = 'CYCLES'; S.cycles.samples = 64; S.cycles.use_denoising = True; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in p.devices]; S.cycles.device = 'GPU'
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = next(x for x in W.node_tree.nodes if x.type == 'BACKGROUND'); b.inputs[0].default_value = (.012, .02, .036, 1); b.inputs[1].default_value = 1.6; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.render.image_settings.color_depth = '8'
for n, e, r, c in (('cle', 5.2, (42, -18, -35), (1, .95, .88)), ('contre', 2.6, (-62, 20, 150), (.55, .75, 1)), ('dessous', .55, (170, 0, 0), (.6, .75, 1))): l = bpy.data.objects.new(n, bpy.data.lights.new(n, 'SUN')); l.data.energy = e; l.data.color = c; l.data.angle = .02; l.rotation_euler = [math.radians(v) for v in r]; S.collection.objects.link(l)
c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(c); S.camera = c; c.data.clip_end = 1e6; c.data.lens = 60; X, Y = 1600, 900; S.render.resolution_x, S.render.resolution_y = X, Y; tx, ty = 18 / 60 * .95, 18 / 60 * Y / X * .95; V = {'a': (-1, -.95, .5), 'b': (1, .8, .42), 'c': (-.9, .9, -.6), 'd': (-.25, -1, .12)}
for i, n in enumerate(a[1].split('/')):
    if n[0] == 'z': cx, cy, cz, D, *k = [float(v) for v in n[2:].split(',')]; z = Vector(k).normalized(); C = Vector((cx, cy, cz)) + z * D; x = Vector((0, 0, 1)).cross(z).normalized(); y = z.cross(x); nom = f'z{i}'
    else:
        z = Vector(V[n]).normalized(); x = Vector((0, 0, 1)).cross(z).normalized(); y = z.cross(x); Q = [(p.dot(x), p.dot(y), p.dot(z)) for p in P[::7]]; mx = my = 0; nom = n
        for _ in range(3): D = max(max(abs(u - mx) / tx, abs(v - my) / ty) + w for u, v, w in Q); X_ = [(u - mx) / (D - w) for u, v, w in Q]; Y_ = [(v - my) / (D - w) for u, v, w in Q]; k = D - sum(w for *_, w in Q) / len(Q); mx += (min(X_) + max(X_)) / 2 * k; my += (min(Y_) + max(Y_)) / 2 * k
        D = max(max(abs(u - mx) / tx, abs(v - my) / ty) + w for u, v, w in Q); C = x * mx + y * my + z * D
    for q in S.objects:
        if q.type == 'LIGHT': q.delta_rotation_euler = (0, 0, 0); q.rotation_euler = [math.radians(v) for v in {'cle': (42, -18, -35 if z.x < 0 else 125), 'contre': (-62, 20, 150 if z.x < 0 else -30), 'dessous': (170, 0, 0)}[q.name.split('.')[0]]]
    c.matrix_world = Matrix.Translation(C) @ Matrix((x, y, z)).transposed().to_4x4(); S.render.filepath = os.path.join(a[0], nom + '.png'); bpy.ops.render.render(write_still=True)
