# dds.py -- <dossier png> <dossier dds> <modele>... : les quatre images d'un modele -> dds du jeu, sous le meme nom (relief deja dans le sens du jeu)
import bpy, sys, os, struct, subprocess, tempfile, shutil, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; TC = os.path.join(os.environ['APPDATA'], 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools/texconv/texconv.exe'); os.makedirs(a[1], exist_ok=True); T = tempfile.mkdtemp()
for n in a[2:]:
    for c, fm in (('clr', 'BC7_UNORM'), ('orm', 'BC7_UNORM'), ('msk', 'BC7_UNORM'), ('nrm', 'BC5_SNORM')):
        i = bpy.data.images.load(f'{a[0]}/{n}_{c}.png'); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); bpy.data.images.remove(i); p = p.reshape(h, w, 4)[::-1].copy(); p[..., 3] = 1; b = (np.clip(p, 0, 1) * 255 + .5).astype(np.uint8)[..., [2, 1, 0, 3]]; f = f'{T}/{n}_{c}.tga'; open(f, 'wb').write(struct.pack('<BBBHHBHHHHBB', 0, 0, 2, 0, 0, 0, 0, 0, w, h, 32, 0x28) + b.tobytes()); e = subprocess.run([TC, '-nologo', '-m', '0', '-y', '-l', '-f', fm, '-o', a[1].replace('/', '\\'), f.replace('/', '\\')], capture_output=True, encoding='latin-1'); os.remove(f)
        if e.returncode: print('Error', n, c, e.stdout[-300:], flush=True)
    print('DDS', n, w, flush=True)
shutil.rmtree(T, ignore_errors=True)
