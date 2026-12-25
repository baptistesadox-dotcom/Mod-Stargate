# textures.py -- <dossier png> <sortie dds> <prefixe> <vaisseau>,... : png -> dds du jeu. Le relief du mod 1 est deja dans le sens du jeu.
import bpy, sys, os, struct, subprocess, tempfile, shutil, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; TC = os.path.join(os.environ['APPDATA'], 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools/texconv/texconv.exe'); os.makedirs(a[1], exist_ok=True); T = tempfile.mkdtemp()
def dds(src, nom, fmt, flip=False):
    i = bpy.data.images.load(src); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); bpy.data.images.remove(i); p = p.reshape(h, w, 4)[::-1].copy(); p[..., 3] = 1
    if flip: p[..., 1] = 1 - p[..., 1]
    b = (np.clip(p, 0, 1) * 255 + .5).astype(np.uint8)[..., [2, 1, 0, 3]]; f = f'{T}/{nom}.tga'; open(f, 'wb').write(struct.pack('<BBBHHBHHHHBB', 0, 0, 2, 0, 0, 0, 0, 0, w, h, 32, 0x28) + b.tobytes()); e = subprocess.run([TC, '-nologo', '-m', '0', '-y', '-l', '-f', fmt, '-o', a[1].replace('/', '\\'), f.replace('/', '\\')], capture_output=True, encoding='latin-1'); os.remove(f); print('DDS', nom, w, 'ok' if e.returncode == 0 else e.stdout[-300:], flush=True)
for n in a[3].split(','):
    for c, f in (('clr', 'BC7_UNORM'), ('orm', 'BC7_UNORM'), ('msk', 'BC7_UNORM'), ('nrm', 'BC5_SNORM')): dds(f'{a[0]}/{n}_{c}.png', f'{a[2]}{n[3:].lower()}_{c}', f)
shutil.rmtree(T, ignore_errors=True)
