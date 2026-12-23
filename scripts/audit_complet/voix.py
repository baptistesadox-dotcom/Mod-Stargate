# blender -b --factory-startup -P voix.py -- <sortie> <part> <nb> : refait les voix stereo d'Empire at War en mono, sans doubler le volume.
import sys, os, re
import numpy as np, aud
a = sys.argv[sys.argv.index('--') + 1:]; OUT, k0, n0 = a[0], int(a[1]), int(a[2])
SRC = r'D:\SteamLibrary\steamapps\workshop\content\32470\1145741406\Data\Audio\Speech'
MOD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'mod', 'SGR2_Lore_Overhaul', 'sounds')
slug = lambda s: re.sub(r'^_+|_+$', '', re.sub(r'[^a-z0-9]+', '_', s.lower())); I = {}
for v in sorted(os.listdir(SRC)):  # memes noms que encode_eaw_audio.mjs
    p = os.path.join(SRC, v)
    if not os.path.isdir(p): continue
    for f in sorted(os.path.join(d, x) for d, _, L in os.walk(p) for x in L if x.lower().endswith('.wav') and not re.search(r'_ger(\b|_|\d|\.)', x, re.I)):
        i = j = 'sgr_eaw_vox_' + slug(v) + '_' + slug(re.sub(r'_ENG$', '', os.path.splitext(os.path.basename(f))[0], flags=re.I)); k = 2
        while j in I: j = i + '_' + str(k); k += 1
        I[j] = f
V = sorted(f[:-4] for f in os.listdir(MOD) if f.startswith('sgr_eaw_vox_') and f.endswith('.ogg'))[k0::n0]; n = sat = 0; miss = []
for i in V:
    if i not in I: miss.append(i); continue
    s = aud.Sound.file(I[i]); rate, ch = s.specs
    if ch < 2: continue
    d = s.data().reshape(-1, int(ch)).mean(1); pk = float(np.abs(d).max())
    if pk > .9: d = d * (.9 / pk)
    o = os.path.join(OUT, i + '.ogg'); aud.Sound.buffer(d.astype('f4').reshape(-1, 1), rate).write(o, rate=44100, channels=1, format=aud.FORMAT_FLOAT32, container=aud.CONTAINER_OGG, codec=aud.CODEC_VORBIS, bitrate=96000)
    r = aud.Sound.file(o).data(); n += 1; sat += float((np.abs(r) >= .999).mean()) > .001
print('FINI', k0, 'refaites', n, 'encore saturees', sat, 'sans original', miss)
