# coque.py -- <type> <blend|vaisseau> <textures png> <prefixe png> <nom du mesh> <sortie> <echelle...> : modele neuf -> .mesh, .dds, matiere.
# type sgr : modele du mod 1 (relief deja DirectX) ; type blend : modele cuit dans Blender (relief a inverser). Repere : nez vers -Y, dessus +Z.
import bpy, sys, os, json, subprocess, tempfile, shutil; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'outil')); from sgr1 import *; from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index('--') + 1:]; TYPE, SRC, PNG, PRE, NOM, OUT = a[:6]; ech = [float(x) for x in a[6].split(',')]; dec = [float(x) for x in a[7].split(',')] if len(a) > 7 else [0, 0, 0]; AXE = a[8] if len(a) > 8 else '-Y'
if TYPE == 'sgr': bpy.ops.wm.read_factory_settings(use_empty=True); o = maillage(SRC); o.data.uv_layers.remove(o.data.uv_layers['uv1']); m = bpy.data.materials.new('x'); o.data.materials.append(m)
else: bpy.ops.wm.open_mainfile(filepath=SRC); o = next(x for x in bpy.context.scene.objects if x.type == 'MESH'); [bpy.data.objects.remove(x) for x in list(bpy.context.scene.objects) if x != o]
AD = os.path.join(os.environ['APPDATA'], 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools'); T = tempfile.mkdtemp(); [os.makedirs(os.path.join(OUT, k), exist_ok=True) for k in ('meshes', 'textures', 'mesh_materials')]; me = o.data
# vers le jeu : x = -X, y = Z, z = -Y (nez -Y) ; structures : x = Y, y = Z, z = -X. L'outil attend z oppose.
V = Matrix(((-ech[0], 0, 0, dec[0]), (0, 0, ech[2], dec[1]), (0, -ech[1], 0, dec[2]), (0, 0, 0, 1))) if AXE == '-Y' else Matrix(((0, ech[1], 0, dec[0]), (0, 0, ech[2], dec[1]), (-ech[0], 0, 0, dec[2]), (0, 0, 0, 1)))
M = Matrix.Diagonal((1, 1, -1, 1)) @ V; me.transform(M); print('DET', round(M.to_3x3().determinant(), 6)); me.materials[0].name = NOM; o.name = NOM
if M.to_3x3().determinant() < 0: me.flip_normals()
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
if TYPE != 'sgr': m = o.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 75; bpy.ops.object.modifier_apply(modifier='n')
m = o.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); g = os.path.join(T, NOM); bpy.ops.export_scene.gltf(filepath=g, export_format='GLTF_SEPARATE', export_yup=False, use_selection=True, export_apply=False, export_image_format='NONE', export_tangents=False)
j = json.load(open(g + '.gltf', encoding='utf-8')); [x.pop('doubleSided', None) for x in j['materials']]; j['materials'][0]['name'] = '0'; json.dump(j, open(g + '.gltf', 'w', encoding='utf-8')); r = subprocess.run([os.path.join(AD, 'meshbuilder/meshbuilder.exe'), f'--input_path={g}.gltf', f'--output_folder_path={T}', '--mesh_output_format=binary'], capture_output=True, encoding='latin-1', errors='replace'); f = g + '.mesh'
if not os.path.isfile(f) or os.path.getsize(f) < 1000: print('ECHEC', r.stdout[-1500:], r.stderr[-500:]); sys.exit(1)
shutil.copy2(f, f'{OUT}/meshes/{NOM}.mesh'); print('MESH', NOM, os.path.getsize(f) // 1024, 'Ko', 'matiere', 'ok' if (NOM + '_0').encode() in open(f, 'rb').read() else 'NOM INATTENDU', flush=True)
import struct, numpy as np
for cle, fmt in (('clr', 'BC7_UNORM'), ('orm', 'BC7_UNORM'), ('msk', 'BC7_UNORM'), ('nrm', 'BC5_SNORM')):
    i = bpy.data.images.load(f'{PNG}/{PRE}_{cle}.png'); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); p = p.reshape(h, w, 4)[::-1].copy(); p[..., 3] = 1
    if cle in ('orm', 'msk') and w > 2048: p = p.reshape(h // 2, 2, w // 2, 2, 4).mean((1, 3)); w //= 2; h //= 2
    if cle == 'nrm' and TYPE != 'sgr': p[..., 1] = 1 - p[..., 1]
    b = (np.clip(p, 0, 1) * 255 + .5).astype(np.uint8)[..., [2, 1, 0, 3]]; t = f'{T}/{NOM}_{cle}.tga'; open(t, 'wb').write(struct.pack('<BBBHHBHHHHBB', 0, 0, 2, 0, 0, 0, 0, 0, w, h, 32, 0x28) + b.tobytes()); e = subprocess.run([os.path.join(AD, 'texconv/texconv.exe'), '-nologo', '-m', '0', '-y', '-l', '-f', fmt, '-o', f'{OUT}/textures'.replace('/', '\\'), t.replace('/', '\\')], capture_output=True, encoding='latin-1'); print('DDS', cle, w, 'ok' if e.returncode == 0 else e.stdout[-300:], flush=True)
json.dump({'version': 1, 'base_color_texture': NOM + '_clr', 'occlusion_roughness_metallic_texture': NOM + '_orm', 'normal_texture': NOM + '_nrm', 'mask_texture': NOM + '_msk', 'base_color_factor': [1, 1, 1, 1], 'roughness_factor': 1, 'metallic_factor': 1, 'emissive_factor': 1.0, 'emissive_hue_strength': 0.5}, open(f'{OUT}/mesh_materials/{NOM}_0.mesh_material', 'w', encoding='utf-8'), indent=4); shutil.rmtree(T, ignore_errors=True)
