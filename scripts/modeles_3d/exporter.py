# blender -b <fichier.blend> -P exporter.py -- <reglages.json> : ecrit le .mesh, les quatre textures DDS et la matiere, dans le dossier demande (jamais directement dans le mod).
import bpy, sys, os, json, re, struct, subprocess, math, tempfile, shutil
import numpy as np
from mathutils import Matrix, Vector
G = json.load(open(sys.argv[sys.argv.index('--') + 1], encoding='utf-8')); AD = os.path.join(os.environ['APPDATA'], 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master'); OUT = os.path.join(AD, 'src/lib/tools')
o = next(x for x in bpy.context.scene.objects if x.type == 'MESH'); nom = G['mesh']; D = G['dossier']; T = tempfile.mkdtemp(); [os.makedirs(os.path.join(D, k), exist_ok=True) for k in ('meshes', 'textures', 'mesh_materials')]
# Plans -> jeu : nez vers +Z, dessus vers +Y. (x, y, z) des plans devient (y*k, (z-z0)*k+cy, (x0-x)*k+cz).
k, x0, z0, cy, cz = (G[c] for c in ('echelle', 'x0', 'z0', 'cy', 'cz')); vers = Matrix(((0, k, 0, 0), (0, 0, k, cy - z0 * k), (-k, 0, 0, x0 * k + cz), (0, 0, 0, 1)))
P = lambda p: (vers @ Vector(p)).to_tuple()
me = o.data; me.materials[0].name = nom; o.name = nom; n0 = [Vector(l.vector) for l in me.corner_normals]
# L'outil du jeu attend (x, y, -z) : le jeu compte Z dans l'autre sens que Blender.
M = Matrix.Diagonal((1, 1, -1, 1)) @ vers; me.transform(M); R = M.to_3x3().normalized(); neg = M.to_3x3().determinant() < 0
if neg: me.flip_normals()
print('DETERMINANT', round(M.to_3x3().determinant(), 6), 'faces retournees', neg)
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; m = o.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 75; bpy.ops.object.modifier_apply(modifier='n'); m = o.modifiers.new('t', 'TRIANGULATE'); m.keep_custom_normals = True if hasattr(m, 'keep_custom_normals') else None; bpy.ops.object.modifier_apply(modifier='t')
print('BOITE', [round(min(v.co[i] for v in me.vertices), 2) for i in range(3)], [round(max(v.co[i] for v in me.vertices), 2) for i in range(3)])
g = os.path.join(T, nom); bpy.ops.export_scene.gltf(filepath=g, export_format='GLTF_SEPARATE', export_yup=False, use_selection=True, export_apply=False, export_image_format='NONE', export_tangents=False)
j = json.load(open(g + '.gltf', encoding='utf-8')); [x.pop('doubleSided', None) for x in j['materials']]; j['materials'][0]['name'] = '0'; json.dump(j, open(g + '.gltf', 'w', encoding='utf-8'))
r = subprocess.run([os.path.join(OUT, 'meshbuilder/meshbuilder.exe'), f'--input_path={g}.gltf', f'--output_folder_path={T}', '--mesh_output_format=binary'], capture_output=True, encoding='latin-1', errors='replace'); f = g + '.mesh'
if not os.path.isfile(f) or os.path.getsize(f) < 1000: print('ECHEC meshbuilder', r.stdout[-1500:], r.stderr[-500:]); sys.exit(1)
shutil.copy2(f, os.path.join(D, 'meshes', nom + '.mesh')); print('MESH', os.path.getsize(f) // 1024, 'Ko', 'matiere', 'ok' if (nom + '_0').encode() in open(f, 'rb').read() else 'NOM INATTENDU')
# Textures : relief en convention du jeu (vert inverse, comme les fichiers d'origine).
for cle, fmt in (('clr', 'BC7_UNORM'), ('orm', 'BC7_UNORM'), ('msk', 'BC7_UNORM'), ('nrm', 'BC5_SNORM')):
    src = os.path.join(G['cuit'], f"{G['vaisseau']}{'_' + G['variante'] if G.get('variante') and cle != 'nrm' else ''}_{cle}.png"); i = bpy.data.images.load(src); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; px = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(px); px = px.reshape(h, w, 4)[::-1]
    t = G.get('taille_' + cle, w)
    if t < w: q = w // t; px = px.reshape(h // q, q, w // q, q, 4).mean((1, 3)); w = h = t
    if cle == 'nrm': px[..., 1] = 1 - px[..., 1]
    b = (np.clip(px, 0, 1) * 255 + .5).astype(np.uint8)[..., [2, 1, 0, 3]]; tga = os.path.join(T, f'{nom}_{cle}.tga'); open(tga, 'wb').write(struct.pack('<BBBHHBHHHHBB', 0, 0, 2, 0, 0, 0, 0, 0, w, h, 32, 0x28) + b.tobytes())
    dds = os.path.join(D, 'textures', f'{nom}_{cle}.dds'); os.path.exists(dds) and os.remove(dds)
    for essai in range(6):   # la conversion utilise la carte graphique : elle echoue parfois quand celle-ci est occupee
        e = subprocess.run([os.path.join(OUT, 'texconv/texconv.exe'), '-nologo', '-m', '0', '-y', '-l', '-gpu', str((essai + 1) % 2), '-f', fmt, '-o', os.path.join(D, 'textures').replace('/', '\\'), tga.replace('/', '\\')], capture_output=True, encoding='latin-1'); bon = e.returncode == 0 and os.path.exists(dds) and os.path.getsize(dds) > w * h
        if bon: break
        import time; time.sleep(5)
    print('TEXTURE', cle, w, 'ok' if bon else 'ECHEC ' + e.stdout[-200:].replace('\n', ' '))
json.dump({'version': 1, 'base_color_texture': nom + '_clr', 'occlusion_roughness_metallic_texture': nom + '_orm', 'normal_texture': nom + '_nrm', 'mask_texture': nom + '_msk', 'base_color_factor': [1, 1, 1, 1], 'roughness_factor': 1, 'metallic_factor': 1, 'emissive_factor': G.get('eclat', 1.5), 'emissive_hue_strength': G.get('teinte', 0.5)}, open(os.path.join(D, 'mesh_materials', nom + '_0.mesh_material'), 'w', encoding='utf-8'), indent=4)
print('POINTS', json.dumps({c: [[round(v, 2) for v in P(p)] for p in l] for c, l in G['points'].items()})); shutil.rmtree(T, ignore_errors=True)
