# dds1.py -- <cuit> <sortie> nom:cle ... : refait seulement les textures manquantes (relief Blender : vert inverse)
import bpy, sys, os, struct, subprocess, tempfile, shutil, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; TC = os.path.join(os.environ['APPDATA'], 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools/texconv/texconv.exe'); T = tempfile.mkdtemp()
for s in a[2:]:
    n, c = s.split(':'); i = bpy.data.images.load(f'{a[0]}/{n}_{c}.png'); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); bpy.data.images.remove(i); p = p.reshape(h, w, 4)[::-1].copy(); p[..., 3] = 1
    if c in ('orm', 'msk') and w > 2048: p = p.reshape(h // 2, 2, w // 2, 2, 4).mean((1, 3)); w //= 2; h //= 2
    if c == 'nrm': p[..., 1] = 1 - p[..., 1]
    b = (np.clip(p, 0, 1) * 255 + .5).astype(np.uint8)[..., [2, 1, 0, 3]]; f = f'{T}/sgr96_ori_{n}_{c}.tga'; open(f, 'wb').write(struct.pack('<BBBHHBHHHHBB', 0, 0, 2, 0, 0, 0, 0, 0, w, h, 32, 0x28) + b.tobytes()); e = subprocess.run([TC, '-nologo', '-m', '0', '-y', '-l', '-f', 'BC5_SNORM' if c == 'nrm' else 'BC7_UNORM', '-o', a[1].replace('/', '\\'), f.replace('/', '\\')], capture_output=True, encoding='latin-1'); os.remove(f); print('DDS', n, c, w, 'ok' if e.returncode == 0 else e.stdout[-300:], flush=True)
shutil.rmtree(T, ignore_errors=True)
