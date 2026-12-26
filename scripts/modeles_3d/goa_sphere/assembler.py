# blender -b -P goa_sphere/assembler.py -- <cuit> <poses.json> <sortie.blend> [bleu] : coque, boule de plasma, bagues et tourelles reunies en un seul maillage, pour les images. poses.json : node scripts/heruur/build.cjs --poses <fichier>
import bpy, sys, json; from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index('--') + 1:]; CU, POSES, OUT = a[:3]; VAR = a[3] if len(a) > 3 else ''; bpy.ops.wm.open_mainfile(filepath=f'{CU}/goa_sphere.blend'); S = bpy.context.scene; J = json.load(open(POSES)); K, Z0 = J['k'], J['z0']; o = next(x for x in S.objects if x.type == 'MESH')
def charger(n, var=''):
    with bpy.data.libraries.load(f'{CU}/{n}.blend') as (src, dst): dst.objects = src.objects
    q = next(x for x in dst.objects if x and x.type == 'MESH' and len(x.data.polygons)); S.collection.objects.link(q); m = q.data.materials[0]; m.name = n + var
    if var:
        for t in m.node_tree.nodes:
            if t.type == 'TEX_IMAGE' and t.image.name.split('.')[0][-3:] != 'nrm': c = t.image.name.split('.')[0][-3:]; i = bpy.data.images.load(f'{CU}/{n}_{var}_{c}.png'); i.colorspace_settings.name = 'sRGB' if c == 'clr' else 'Non-Color'; t.image = i
    return q
sol = charger('goa_soleil', VAR); sol.data.transform(Matrix.Translation((0, 0, .06 * 2800))); L = [o, sol, charger('goa_flux', VAR)]
socle, canon = charger('goa_tourelle_socle'), charger('goa_tourelle_canon'); canon.data.transform(Matrix.Translation((-6, 0, 27))); V = lambda v: Vector((-v[2], v[0], v[1]))
for n, p, *d in J['points']:
    if 'heruur_tourelle_mount' in n:
        d = d[0]; r, u, f = V(d[0:3]), V(d[3:6]), V(d[6:9]); q = V(p) / K; q.z += Z0; M = Matrix.Translation(q) @ Matrix((-f, r, u)).transposed().to_4x4()
        for s in (socle, canon): c = s.copy(); c.data = s.data.copy(); c.data.transform(M); S.collection.objects.link(c); L.append(c)
for s in (socle, canon): bpy.data.objects.remove(s)
bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in L]; bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); [bpy.data.objects.remove(x) for x in list(S.objects) if x != o]
# le jeu rougit les lueurs : meme calcul que dans rendu.py
for m in o.data.materials:
    nt = m.node_tree; b = next((x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'), None)
    if b and b.inputs['Emission Color'].links: s = b.inputs['Emission Color'].links[0].from_socket; g = nt.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value = 1.7; nt.links.new(s, g.inputs[0]); nt.links.new(g.outputs[0], b.inputs['Emission Color'])
for m in o.data.materials:
    for n in m.node_tree.nodes:
        if n.type == 'MATH' and n.operation == 'MULTIPLY': n.inputs[1].default_value = 1.35 if 'soleil' in m.name or 'flux' in m.name else 2.2
print('ASSEMBLE', len(L), 'pieces, triangles', sum(len(p.vertices) - 2 for p in o.data.polygons), 'matieres', [m.name for m in o.data.materials]); bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=OUT)
