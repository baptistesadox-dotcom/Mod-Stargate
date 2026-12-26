# blender -b -t <fils> <assemble.blend> -P goa_sphere/rendu.py -- - <sortie> <vues> [suffixe] [echelle %] [echantillons] : images finies du vaisseau assemble (assembler.py), au processeur.
# Vues : d = camera du dessin, t = trois quarts avant, h = dessus, b = dessous, o = ouverture de pres, r = ras de coque, k = sphere de pres. Suffixe : ajoute au nom des images.
import bpy, sys, os, math; from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index('--') + 1:]; _, OUT, VUES = a[:3]; VAR = a[3] if len(a) > 3 and a[3] != 'soleil' else ''; PC = int(a[4]) if len(a) > 4 else 100; ECH = int(a[5]) if len(a) > 5 else 40; W = 2800.0; S = bpy.context.scene; os.makedirs(OUT, exist_ok=True)
o = next(x for x in S.objects if x.type == 'MESH')
for m in o.data.materials:   # fichier assemble (assembler.py) : la teinte des lueurs est deja celle du jeu, on regle seulement leur force
    for n in m.node_tree.nodes:
        if n.type == 'MATH' and n.operation == 'MULTIPLY': n.inputs[1].default_value = float(os.environ.get('SGR_ECLAT', 1.9)) * (1.15 if 'soleil' in m.name or 'flux' in m.name else 1)
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = ECH; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .03; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.denoising_use_gpu = False; S.cycles.max_bounces = 3; S.cycles.diffuse_bounces = 1; S.cycles.glossy_bounces = 2
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; wt = w.node_tree; bg = next(x for x in wt.nodes if x.type == 'BACKGROUND'); bg.inputs[1].default_value = 1
tc = wt.nodes.new('ShaderNodeTexCoord'); no = wt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 6; wt.links.new(tc.outputs['Generated'], no.inputs['Vector']); rp = wt.nodes.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = .35; e[0].color = (.020, .028, .045, 1); e[1].position = .75; e[1].color = (.085, .115, .165, 1); wt.links.new(no.outputs[0], rp.inputs[0]); wt.links.new(rp.outputs[0], bg.inputs[0])
S.view_settings.view_transform = 'Filmic'; S.view_settings.look = 'Medium High Contrast'; S.view_settings.exposure = .3; S.render.image_settings.file_format = 'PNG'
L = []
for n, en, c in (('cle', 6.5, (1, .95, .87)), ('contre', 4.2, (.55, .74, 1)), ('appoint', 1.1, (.8, .88, 1))): l = bpy.data.objects.new(n, bpy.data.lights.new(n, 'SUN')); l.data.energy = en; l.data.color = c; l.data.angle = .03; S.collection.objects.link(l); L.append(l)
def eclairer(z, x, y):
    """Lumieres reglees par rapport a la camera : cle en haut a gauche, contre-jour froid derriere, appoint de face."""
    for l, d in zip(L, (x * -.75 + y * 1.0 + z * .55, x * .8 + y * .55 - z * 1.0, x * .5 + y * .1 + z * 1.0)): l.rotation_euler = d.normalized().to_track_quat('Z', 'Y').to_euler()
c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(c); S.camera = c; c.data.clip_start = 5; c.data.clip_end = 1e6
def persp(z, vise, dist, lens, X=1600, Y=900):
    z = Vector(z).normalized(); up = Vector((0, 0, 1)) if abs(z.z) < .98 else Vector((-1, 0, 0)); x = up.cross(z).normalized(); y = z.cross(x); c.data.lens = lens; c.data.shift_x = c.data.shift_y = 0; c.matrix_world = Matrix.Translation(Vector(vise) + z * dist) @ Matrix((x, y, z)).transposed().to_4x4(); S.render.resolution_x, S.render.resolution_y = X, Y; eclairer(z, x, y)
S.render.resolution_percentage = PC
for n in VUES:
    if n == 'd':
        e_, D = math.radians(22.54), 2.4879 * W; v = Vector((0, math.cos(e_), -math.sin(e_))); up = Vector((0, math.sin(e_), math.cos(e_))); x = Vector((1, 0, 0)); R = Matrix.Rotation(math.radians(-127.52), 4, 'Z'); c.data.lens = 1588.99 / 1000 * 36; c.data.shift_x, c.data.shift_y = .03256, -.01056; c.matrix_world = R @ (Matrix.Translation(-v * D) @ Matrix((x, up, -v)).transposed().to_4x4()); S.render.resolution_x, S.render.resolution_y = 1500, 981; q = R.to_3x3(); eclairer(q @ -v, q @ x, q @ up)
    elif n == 't': persp((-1, -.62, .62), (0, 0, 60), 6100, 62)
    elif n == 'h': persp((0, 0, 1), (0, 0, 0), 8600, 90, 1200, 1100)
    elif n == 'b': persp((-.9, .55, -.62), (0, 0, 0), 6100, 62)
    elif n == 'o': persp((-.22, 1, .30), (-430, 745, 130), 2500, 62)
    elif n == 'r': persp((-1, .42, .26), (-820, 330, 190), 2300, 52)
    elif n == 'k': persp((-.75, .9, .85), (-120, 160, 420), 2600, 62)
    S.render.filepath = f'{OUT}/{n}{"_" + VAR if VAR else ""}.png'; bpy.ops.render.render(write_still=True); print('VUE', n, VAR, flush=True)
