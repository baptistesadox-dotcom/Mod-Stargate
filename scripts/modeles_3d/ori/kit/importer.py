# importer.py -- <mesh du jeu> <texture couleur .dds> <nom> <sortie.blend> <lumieres x,y,z,r;...> : modele deja dans le mod, a rehabiller sans toucher a sa forme.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
sys.path.insert(0, os.path.join(os.environ['APPDATA'], 'Blender Foundation', 'Blender', '5.2', 'scripts', 'addons', 'sins2-blender-extension-master')); from src.lib.binary_reader import BinaryReader
a = sys.argv[sys.argv.index('--') + 1:]; debut(); d = BinaryReader.initialize_from(mesh_file=a[0]).mesh_data; W = d['vertices']; V = [(-v['p'][0], -v['p'][2], v['p'][1]) for v in W]; I = d['indices']; F = [(I[i], I[i + 2], I[i + 1]) for i in range(0, len(I) - 2, 3) if len({I[i], I[i + 1], I[i + 2]}) == 3]
me = bpy.data.meshes.new(a[2]); me.from_pydata(V, [], F); [me.materials.append(bpy.data.materials[k]) for k in NOMS]; m = bpy.data.materials.new('eaw'); m.use_fake_user = True; me.materials.append(m); me.polygons.foreach_set('material_index', [8] * len(me.polygons)); u = me.uv_layers.new(name='src')
for l in me.loops: q = W[l.vertex_index]['uv0']; u.data[l.index].uv = (q[0], 1 - q[1])
b = bmesh.new(); b.from_mesh(me); n0 = len(b.verts); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.01); b.normal_update()
for f in b.faces: f.smooth = True
for e in b.edges: e.smooth = not (len(e.link_faces) != 2 or e.calc_face_angle(0) > math.radians(36))
b.to_mesh(me); b.free(); o = bpy.data.objects.new(a[2], me); bpy.context.scene.collection.objects.link(o); o['coeurs'] = [float(x) for q in a[4].split(';') if q for x in q.split(',')]; o['image'] = a[1]; print('IMPORT', a[2], len(me.polygons), 'triangles', n0, '->', len(me.vertices)); bpy.ops.wm.save_as_mainfile(filepath=a[3])
