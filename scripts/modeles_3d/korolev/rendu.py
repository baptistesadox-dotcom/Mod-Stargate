# blender -b -P korolev/rendu.py -- <dossier prepare par photo.cjs> <sortie> : la piece finie posee sur la vraie coque, telle que le jeu la montre (repere du jeu inverse : on retourne l'image pour lire les textes a l'endroit).
import bpy, os, sys, json; ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); a = sys.argv[sys.argv.index('--') + 1:]
src = open(ICI + '/photo.py', encoding='utf8').read().split("    P = [v.co for v in o.data.vertices]; o.data.transform(Matrix.Rotation")
tete, suite = src; C, K = 'tauri_bc304_daedalus', 'sgr98_bc304_korolev'
tete = tete.replace("S = bpy.context.scene; o = S.objects[0]; T = json.load(open(f'{D}/{n}.json'));", f"S = bpy.context.scene; bpy.ops.wm.obj_import(filepath=D + '/{K}.obj', forward_axis='Z', up_axis='Y'); bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active = S.objects[0]; bpy.ops.object.join(); o = S.objects[0]; T = {{**json.load(open(f'{{D}}/{{n}}.json')), **json.load(open(D + '/{K}.json'))}};")
vues = '''
    o.data.transform(Matrix.Scale(-1, 4, (1, 0, 0))); o.data.flip_normals()
    B = [(min(v.co[i] for v in o.data.vertices), max(v.co[i] for v in o.data.vertices)) for i in range(3)]; print('BOITE', B, flush=True)
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in p.devices]; S.render.engine = 'CYCLES'; S.cycles.device = 'GPU'; S.cycles.samples = 48; S.cycles.use_denoising = True
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; b = next(x for x in W.node_tree.nodes if x.type == 'BACKGROUND'); b.inputs[0].default_value = (.3, .36, .46, 1); b.inputs[1].default_value = .9; S.view_settings.view_transform = 'Standard'
    for e, r in ((4.4, (38, -30, -40)), (1.8, (-20, 40, 140))): l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = e; l.rotation_euler = [math.radians(v) for v in r]; S.collection.objects.link(l)
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(c); S.camera = c; c.data.clip_end = 1e6; c.data.type = 'ORTHO'; m0 = Vector([sum(x) / 2 for x in B]); L = max(x[1] - x[0] for x in B); S.render.resolution_x, S.render.resolution_y = 1100, 700
    for q, z, f in (('1', (-.9, -1.1, .9), 1.15), ('2', (.9, 1.1, .8), 1.15), ('3', (0, 0, 1), 1.55), ('4', (1, .15, .45), 1.15)):
        z = Vector(z).normalized(); x = Vector((0, 1, 0) if q == '3' else (0, 0, 1)).cross(z).normalized(); y = z.cross(x); c.data.ortho_scale = L * f; c.matrix_world = Matrix.Translation(m0 + z * 3000) @ Matrix((x, y, z)).transposed().to_4x4(); S.render.filepath = f'{OUT}/r{q}.png'; bpy.ops.render.render(write_still=True); print('VUE', q, flush=True)
'''
sys.argv = ['x', '--', a[0], a[1], C]; exec(compile(tete + vues, 'rendu', 'exec'))
