"""Outils communs : charge le titan (binaire de lire.cjs) dans Blender, matieres, eclairage, camera. Repere Blender = (-z, x, y) du jeu, comme exporter.py (k = 1)."""
import bpy, os, math, numpy as np
from mathutils import Vector, Matrix
W = os.environ['W']; T = W + '/tex/'
def lire(f):
    b = open(f, 'rb').read(); n, t = np.frombuffer(b, np.uint32, 2); V = np.frombuffer(b, np.float32, n * 8, 8).reshape(-1, 8); I = np.frombuffer(b, np.uint32, t * 3, 8 + n * 32).reshape(-1, 3); P = np.frombuffer(b, np.uint32, t, 8 + n * 32 + t * 12); return V, I, P
def versB(p): p = np.asarray(p, float); return np.stack([-p[..., 2], p[..., 0], p[..., 1]], -1)
def objet(nom, V, I, mats, idx=None, orig=None):
    """V : pos, normale, uv (repere du jeu)."""
    u, inv = np.unique(I.ravel(), return_inverse=True); Q = V[u]; J = inv.reshape(-1, 3); p = versB(Q[:, :3]); nn = versB(Q[:, 3:6]); fn = np.cross(p[J[:, 1]] - p[J[:, 0]], p[J[:, 2]] - p[J[:, 0]]); s = (fn * nn[J].sum(1)).sum(1) < 0
    orig = np.asarray(idx) == 0 if orig is None and idx is not None and len(mats) > 1 else orig
    if orig is not None: s[np.asarray(orig)] = True   # triangles d'origine : garder leur sens (le changement de repere les retourne tous)
    J = J.copy(); J[s] = J[s][:, ::-1]
    me = bpy.data.meshes.new(nom); me.from_pydata(p.tolist(), [], J.tolist()); [me.materials.append(m) for m in mats]; l = me.uv_layers.new(name='UVMap'); uv = Q[J.ravel(), 6:8].copy(); uv[:, 1] = 1 - uv[:, 1]; l.data.foreach_set('uv', uv.astype(np.float32).ravel())
    if idx is not None: me.polygons.foreach_set('material_index', np.asarray(idx, np.int32))
    me.polygons.foreach_set('use_smooth', np.ones(len(J), bool)); me.update(); me.normals_split_custom_set([tuple(x) for x in nn[J.ravel()] / np.maximum(1e-9, np.linalg.norm(nn[J.ravel()], axis=1, keepdims=True))]); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); return o
def img(f, lin=True):
    i = bpy.data.images.load(f, check_existing=True); i.colorspace_settings.name = 'Non-Color' if lin else 'sRGB'; return i
def matiere(nom, pre, lueur=6, force=1, puissance=1.8):
    m = bpy.data.materials.new(nom); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; t = lambda k, lin=True: (lambda x: (setattr(x, 'image', img(pre + k + '.PNG', lin)), x)[1])(N.new('ShaderNodeTexImage'))
    c, o, n, k = t('clr', False), t('orm'), t('nrm'), t('msk'); L.new(c.outputs[0], b.inputs['Base Color']); s = N.new('ShaderNodeSeparateColor'); L.new(o.outputs[0], s.inputs[0]); L.new(s.outputs[1], b.inputs['Roughness']); L.new(s.outputs[2], b.inputs['Metallic'])
    # relief BC5 (deux canaux, vert vers le bas) : z recalcule
    sn = N.new('ShaderNodeSeparateColor'); L.new(n.outputs[0], sn.inputs[0]); cn = N.new('ShaderNodeCombineColor'); iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L.new(sn.outputs[1], iv.inputs[1]); L.new(sn.outputs[0], cn.inputs[0]); L.new(iv.outputs[0], cn.inputs[1]); cn.inputs[2].default_value = 1; nm = N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = force; L.new(cn.outputs[0], nm.inputs[1]); L.new(nm.outputs[0], b.inputs['Normal'])
    sk = N.new('ShaderNodeSeparateColor'); L.new(k.outputs[0], sk.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = lueur; L.new(sk.outputs[2], mu.inputs[0]); L.new(mu.outputs[0], b.inputs['Emission Strength']); e = N.new('ShaderNodeTexImage'); e.image = bpy.data.images.load(pre + 'clr.PNG'); e.image.colorspace_settings.name = 'Non-Color'; ga = N.new('ShaderNodeGamma'); ga.inputs[1].default_value = puissance; L.new(e.outputs[0], ga.inputs[0]); L.new(ga.outputs[0], b.inputs['Emission Color']); return m   # formule du jeu : teinte ^ 1.8 (^ 3.6 avec emissive_hue_strength = 1) x masque x facteur
def scene(X=1200, Y=675, ech=48):
    S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = ech; S.cycles.use_denoising = True; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in p.devices]; S.cycles.device = 'GPU'
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = next(x for x in w.node_tree.nodes if x.type == 'BACKGROUND'); b.inputs[0].default_value = (.012, .018, .03, 1); b.inputs[1].default_value = 6; S.view_settings.view_transform = 'AgX'
    for n, e, r, c in (('cle', 15, (50, 0, -48), (1, .95, .88)), ('contre', 7, (-62, 0, 150), (.55, .75, 1))): l = bpy.data.objects.new(n, bpy.data.lights.new(n, 'SUN')); l.data.energy = e; l.data.color = c; l.rotation_euler = [math.radians(v) for v in r]; S.collection.objects.link(l)
    S.render.resolution_x, S.render.resolution_y = X, Y; c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(c); S.camera = c; c.data.clip_end = 1e6; c.data.lens = 50; return S, c
def vise(c, de, vers): de, vers = Vector(de), Vector(vers); c.location = de; c.rotation_euler = (vers - de).to_track_quat('-Z', 'Y').to_euler()
