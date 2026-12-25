# blender -b -P essai.py -- <vaisseau> <dossier> : construit et rend en argile, memes vues que la planche.
import bpy, sys, os, math, importlib, time
ICI = os.path.dirname(os.path.abspath(__file__)); a = sys.argv[sys.argv.index('--') + 1:]; sys.path.insert(0, ICI); sys.path.insert(0, os.path.join(ICI, a[0])); from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); import formes, forme; t = time.time(); A = forme.construire(); d, s = formes.objets(A, a[0])
r = d.copy(); r.data = d.data; r.scale = (1, -1, 1); r.name = 'reflet'; bpy.context.scene.collection.objects.link(r)
tri = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons); print('PIECES', A.n, 'TRIANGLES', tri(d) * 2 + tri(s), 'en', round(time.time() - t, 1), 's')
G = {'clair': .5, 'moyen': .36, 'sombre': .08, 'metal': .3, 'fonce': .16, 'blanc': .8, 'rouge': (1, .01, .01), 'bleu': (.1, .5, 1), 'jaune': (1, .85, .1), 'orange': (1, .4, .02), 'vert': (.1, 1, .2), 'vitre': (1, .9, .6)}
for n, c in G.items():
    m = bpy.data.materials['at_' + n]; m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF') or next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); q = (*c, 1) if isinstance(c, tuple) else (c, c, c, 1); b.inputs['Base Color'].default_value = q; b.inputs['Roughness'].default_value = .7
    if isinstance(c, tuple): b.inputs['Emission Color'].default_value = q; b.inputs['Emission Strength'].default_value = 1.2
for o in (d, s): o.modifiers.new('n', 'WEIGHTED_NORMAL').keep_sharp = True
S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True
P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'OPTIX'; P.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in P.devices]; S.cycles.device = 'GPU'
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; next(x for x in W.node_tree.nodes if x.type == 'BACKGROUND').inputs[0].default_value = (1, 1, 1, 1); next(x for x in W.node_tree.nodes if x.type == 'BACKGROUND').inputs[1].default_value = .75; S.view_settings.view_transform = 'Standard'
L = bpy.data.objects.new('soleil', bpy.data.lights.new('soleil', 'SUN')); L.data.energy = 1.6; L.rotation_euler = (math.radians(35), math.radians(-25), 0); S.collection.objects.link(L)
c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(c); S.camera = c; c.data.clip_end = 1e5; VU = getattr(forme, 'VUES', {}); C = Vector(VU.get('centre', (1039, 0, 60))); KD = VU.get('recul', 1)
V = VU.get('orto') or {'dessus': ((0, 0, 1), (0, 1, 0), 2076, 930), 'cote': ((0, -1, 0), (0, 0, 1), 2076, 435), 'dessous': ((0, 0, -1), (0, -1, 0), 2076, 930), 'avant': ((-1, 0, 0), (0, 0, 1), 960, 435), 'arriere': ((1, 0, 0), (0, 0, 1), 960, 435)}
def tourner(o, dir, haut): z = Vector(dir).normalized(); x = Vector(haut).cross(z).normalized(); from mathutils import Matrix; o.matrix_world = Matrix.Translation(o.location) @ Matrix((x, z.cross(x), z)).transposed().to_4x4()
liste = a[2].split(',') if len(a) > 2 else ['dessus', 'cote', 'dessous', 'avant', 'arriere', 'p1', 'p2', 'p3', 'p4']
for n in liste:
    if n in V:
        k, h, w, hh = V[n]; c.data.type = 'ORTHO'; c.data.ortho_scale = w; S.render.resolution_x, S.render.resolution_y = w, hh; c.location = C + Vector(k) * 4000; bpy.context.view_layer.update(); tourner(c, k, h)
    else:
        k, h = {'p1': (-1.05, -1.25, -.1), 'p2': (1.3, -1.15, -.16), 'p3': (1.3, -1.15, .34), 'p4': (-1.05, -1.25, .3), 'zoom1': (-1.2, -.9, .5), 'zoom2': (1, -1, .3)}[n], (0, 0, 1); c.data.type = 'PERSP'; c.data.lens = 60; S.render.resolution_x, S.render.resolution_y = 1500, 620; c.location = C + Vector(k).normalized() * 3900 * KD; bpy.context.view_layer.update(); tourner(c, k, h)
    S.render.filepath = os.path.join(a[1], n + '.png'); bpy.ops.render.render(write_still=True)
print('RENDU', round(time.time() - t, 1), 's')
