"""Ecrit chaque piece en .mesh avec l'outil officiel. Meme transformation qu'exporter.py. Matieres : <mesh>_0 titan d'origine, <mesh>_1 superarme."""
import sys, os, json, subprocess, tempfile, shutil; sys.path.insert(0, os.environ['W'] + '/scripts'); from monter import *
bpy.ops.wm.read_factory_settings(use_empty=True); OUT = os.path.join(os.environ['APPDATA'], 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools'); D = W + '/anubis/jeu'; [os.makedirs(D + '/' + k, exist_ok=True) for k in ('meshes', 'mesh_materials', 'textures', 'entities')]; PRE = 'sgr97_anubis_'
vers = Matrix(((0, 1, 0, 0), (0, 0, 1, 0), (-1, 0, 0, 0), (0, 0, 0, 1))); M = Matrix.Diagonal((1, 1, -1, 1)) @ vers; info = {}
L = {'corps': Q.corps, 'dome': Q.dome, 'anneau_ferme': Q.anneau_seul, 'bras_fermes': Q.bras_tous}
for n, (V, I, mi) in Q.toutes().items():   # une seule matiere par piece : avec deux, meshbuilder retourne les faces de la premiere
    for k in sorted(set(mi.tolist())): L[n + ('_b' if k and 0 in mi else '')] = (V, I[mi == k], mi[mi == k])
shutil.rmtree(D); [os.makedirs(D + '/' + k, exist_ok=True) for k in ('meshes', 'mesh_materials', 'textures', 'entities')]
for n, (V, I, mi) in L.items():
    nom = PRE + n; us = sorted(set(int(x) for x in mi)); ms = [bpy.data.materials.new(f'{nom}_0')]; o = objet(nom, V, I, ms, [us.index(int(x)) for x in mi], np.asarray(mi) == 0); me = o.data; nn = [M.to_3x3() @ Vector(l.vector) for l in me.corner_normals]; me.transform(M)
    if M.to_3x3().determinant() < 0: raise SystemExit('determinant')
    me.normals_split_custom_set(nn); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; T_ = tempfile.mkdtemp(); g = os.path.join(T_, nom)
    bpy.ops.export_scene.gltf(filepath=g, export_format='GLTF_SEPARATE', export_yup=False, use_selection=True, export_apply=False, export_image_format='NONE', export_tangents=False); j = json.load(open(g + '.gltf', encoding='utf-8')); [x.pop('doubleSided', None) for x in j['materials']]; [x.__setitem__('name', x['name'].rsplit('_', 1)[1]) for x in j['materials']]; json.dump(j, open(g + '.gltf', 'w', encoding='utf-8'))
    r = subprocess.run([os.path.join(OUT, 'meshbuilder/meshbuilder.exe'), f'--input_path={g}.gltf', f'--output_folder_path={T_}', '--mesh_output_format=binary'], capture_output=True, encoding='latin-1', errors='replace'); f = g + '.mesh'
    if not os.path.isfile(f): print('ECHEC', n, r.stdout[-400:], r.stderr[-300:]); continue
    b = open(f, 'rb').read(); print('MESH', n, len(I), 'tris', len(b) // 1024, 'Ko', 'ok' if f'{nom}_0'.encode() in b else 'NOM'); shutil.copy2(f, D + '/meshes/'); shutil.rmtree(T_, ignore_errors=True)
    for k in us: tx = 'GoauldTitanAnubis' if k == 0 else 'sgr97_anubis_arme'; json.dump({'version': 1, 'base_color_texture': tx + '_clr', 'occlusion_roughness_metallic_texture': tx + '_orm', 'normal_texture': tx + '_nrm', 'mask_texture': tx + '_msk', 'base_color_factor': [1, 1, 1, 1], 'roughness_factor': 1, 'metallic_factor': 1, 'emissive_factor': 1 if k == 0 else 1.4, 'emissive_hue_strength': 1 if k == 0 else 0, 'parallax_factor': 0}, open(D + f'/mesh_materials/{nom}_0.mesh_material', 'w'), indent=2)
json.dump({k: {n: [[round(float(x), 6) for x in R.ravel()], [round(float(x), 4) for x in p]] for n, (R, p) in Q.poses(k).items()} for k in Q.ETATS}, open(D + '/poses.json', 'w'))
