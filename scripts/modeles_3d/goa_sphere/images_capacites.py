# blender -b -t 12 <assemble_or|assemble_bleu>.blend -P images_capacites.py -- <sortie> <or|bleu> [image...] : fonds des images de capacites (918 x 432), avec halo. Puis images_capacites.ps1 decoupe toutes les tailles.
import bpy, sys, math, os, tempfile; import numpy as np; from mathutils import Vector, Matrix
OUT, MODE, *SEUL = sys.argv[sys.argv.index('--') + 1:]; S = bpy.context.scene; X, Y = 918, 432
TEX = os.path.join(tempfile.gettempdir(), 'tx', 'T_Ring.PNG')
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 40; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.denoising_use_gpu = False; S.cycles.max_bounces = 3; S.render.resolution_x, S.render.resolution_y = X, Y; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '16'; S.cycles.transparent_max_bounces = 12
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; wt = w.node_tree; bg = next(x for x in wt.nodes if x.type == 'BACKGROUND'); no = wt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.2; no.inputs['Detail'].default_value = 7; rp = wt.nodes.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = .42; e[1].position = .78; C0, C1 = ((.006, .007, .014, 1), (.10, .045, .02, 1)) if MODE == 'or' else ((.004, .008, .018, 1), (.02, .06, .14, 1)); e[0].color, e[1].color = C0, C1; tc = wt.nodes.new('ShaderNodeTexCoord'); wt.links.new(tc.outputs['Generated'], no.inputs['Vector']); wt.links.new(no.outputs[0], rp.inputs[0]); wt.links.new(rp.outputs[0], bg.inputs[0])
L = []
for en, c in ((6.0, (1, .94, .85)), (5.0, (1, .55, .25) if MODE == 'or' else (.35, .62, 1)), (.8, (.8, .88, 1))): l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = en; l.data.color = c; S.collection.objects.link(l); L.append(l)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.data.clip_end = 1e6
def vue(z, vise, dist, lens):
    z = Vector(z).normalized(); x = Vector((0, 0, 1)).cross(z).normalized(); y = z.cross(x); cam.data.lens = lens; cam.matrix_world = Matrix.Translation(Vector(vise) + z * dist) @ Matrix((x, y, z)).transposed().to_4x4()
    for l, d in zip(L, (x * -.75 + y + z * .5, x * .8 + y * .5 - z, z)): l.rotation_euler = d.normalized().to_track_quat('Z', 'Y').to_euler()
def lumiere(nom, coul, force, alpha=None):
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (*coul, 1); em.inputs[1].default_value = force; t = nt.nodes.new('ShaderNodeBsdfTransparent'); ad = nt.nodes.new('ShaderNodeAddShader'); nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(t.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], o.inputs[0]); return m, nt, em
def flou(a, s):
    n = max(1, int(s)); k = np.exp(-np.arange(-3 * n, 3 * n + 1) ** 2 / (2 * n * n)); k /= k.sum(); a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 3 * n, 'edge'), k, 'valid'), 0, a); return np.apply_along_axis(lambda v: np.convolve(np.pad(v, 3 * n, 'edge'), k, 'valid'), 1, a)
def finir(nom, seuil=1.0, halo=.55):
    if SEUL and nom not in SEUL: return
    f = f'{OUT}/{nom}.exr'; S.render.filepath = f; bpy.ops.render.render(write_still=True); i = bpy.data.images.load(f); p = np.empty(X * Y * 4, np.float32); i.pixels.foreach_get(p); p = p.reshape(Y, X, 4)[..., :3]; v = np.clip(p - seuil, 0, 6); g = sum(np.stack([flou(v[..., c], s) for c in range(3)], -1) * q for s, q in ((5, .5), (16, .35), (44, .3))); p = p + g * halo * 2; p = p * 1.15; p = np.clip((p * (2.51 * p + .03)) / (p * (2.43 * p + .59) + .14), 0, 1); q = np.ones((Y, X, 4), np.float32); q[..., :3] = np.where(p <= .0031308, p * 12.92, 1.055 * p ** (1 / 2.4) - .055)
    o = bpy.data.images.new(nom, X, Y, alpha=True); o.colorspace_settings.name = 'Non-Color'; o.pixels.foreach_set(q.ravel()); o.filepath_raw = f'{OUT}/{nom}.png'; o.file_format = 'PNG'; o.save(); print('IMAGE', nom, flush=True)
# 1. sphere de pres, meme cadrage dans les deux modes : les deux moities de l'Oeil d'Horus
vue((-.62, .9, .62), (-60, 90, 470), 2500, 62); finir('oeil_' + MODE)
if MODE == 'or':
    # 2. lance solaire : un rayon part de la lentille du sommet
    a, b = Vector((0, 0, 700)), Vector((-5200, 2300, 1500)); d = b - a
    for r_, f_, c in ((20, 5.5, (1, .82, .45)), (50, .75, (1, .42, .08))): bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r_, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(lumiere('rayon', c, f_)[0]); o.name = 'rayon'
    bpy.ops.mesh.primitive_uv_sphere_add(radius=78, location=a); bpy.context.object.data.materials.append(lumiere('depart', (1, .74, .34), 4)[0]); bpy.context.object.name = 'rayon'
    vue((-1, -.72, .16), (-560, 160, 330), 3700, 50); finir('lance', 1.0, .5); [bpy.data.objects.remove(o) for o in list(S.objects) if o.name.startswith('rayon')]
    # 4. zenith : anneau de feu a plat autour du vaisseau
    bpy.ops.mesh.primitive_plane_add(size=11500, location=(0, 0, 120)); o = bpy.context.object; m, nt, em = lumiere('feu', (1, .42, .08), 0); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TEX); uv = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(uv.outputs['UV'], t.inputs[0]); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 5.5; nt.links.new(t.outputs[0], mu.inputs[0]); nt.links.new(mu.outputs[0], em.inputs[1]); o.data.materials.append(m)
    vue((-.85, .62, .52), (0, 0, 60), 7800, 46); finir('zenith', 1.1, .6)
else:
    # 3. rempart : la bulle bleue autour du vaisseau
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=2050, location=(0, 0, 160)); o = bpy.context.object; bpy.ops.object.shade_smooth(); m, nt, em = lumiere('bulle', (.10, .36, 1), 0); lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .22; vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = .0032; tc2 = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc2.outputs['Object'], vo.inputs['Vector']); lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = .018; nt.links.new(vo.outputs[0], lt.inputs[0]); m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = .30; nt.links.new(lt.outputs[0], m1.inputs[0]); m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY_ADD'; m2.inputs[1].default_value = .62; nt.links.new(lw.outputs['Facing'], m2.inputs[0]); nt.links.new(m1.outputs[0], m2.inputs[2]); nt.links.new(m2.outputs[0], em.inputs[1]); o.data.materials.append(m)
    vue((-.9, -.75, .42), (0, 0, 130), 7600, 58); finir('rempart', .9, .6)
