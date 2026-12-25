"""Texture de la superarme (2048) : A cylindre eclaire, B grille, C plaques sombres, D bandes a hublots, E cou nervure. Tons mesures sur la texture d'origine du titan."""
import numpy as np, os, bpy
W = os.environ['W']; N = 2048; g = np.random.default_rng(22)
def lire(k): i = bpy.data.images.load(W + f'/tex/GoauldTitanAnubis_{k}.PNG'); i.colorspace_settings.name = 'Non-Color'; q = np.empty(N * N * 4, np.float32); i.pixels.foreach_get(q); return q.reshape(N, N, 4)[::-1]
c, o = lire('clr'), lire('orm'); plein = c[..., 0] > .1; coque = plein & (c[..., 0] < .35); med = np.median(c[coque][:, :3], 0); mo = np.median(o[coque][:, :3], 0); print('coque', med, 'orm', mo, 'part', coque.mean().round(2))
H = np.zeros((N, N), np.float32); K = np.ones((N, N, 3), np.float32) * med; E = np.zeros((N, N), np.float32); R = np.full((N, N), mo[1], np.float32); Mt = np.full((N, N), mo[2], np.float32)
def plaques(y0, y1, x0, x1, nb, l, h=(.3, 1)):
    for _ in range(nb):
        w, t = int(g.integers(*l)), int(g.integers(*l)); (w, t) = (w * 2, t) if g.random() < .6 else (w, t * 2); x, y = int(g.integers(x0, max(x0 + 1, x1 - w))), int(g.integers(y0, max(y0 + 1, y1 - t))); y2, x2 = min(y1, y + t), min(x1, x + w); H[y:y2, x:x2] = g.uniform(*h); K[y:y2, x:x2] = med * g.uniform(.72, 1.3); R[y:y2, x:x2] = np.clip(mo[1] * g.uniform(.8, 1.25), .1, .9)
plaques(0, N, 0, N, 2600, (14, 90)); plaques(0, N, 0, N, 5200, (6, 26), (.2, 1))
# A : 8 panneaux terre cuite, briques et motifs sombres en L (vue de l'episode)
H[0:512] = .8; K[0:512] = med * .45; TERRE = np.array((.98, .56, .43), np.float32)   # le jeu eleve la teinte a la puissance 1.8 : ce ton clair donne la terre cuite de la serie
for i in range(8):
    a, b = i * 256 + 6, i * 256 + 250; y = 4
    while y < 508:
        h = int(g.integers(9, 17)); x = a + int(g.integers(0, 30))
        while x < b:
            w_ = int(g.integers(26, 110)); x2, y2 = min(b, x + w_), min(508, y + h); s = g.random() > .12; v = g.uniform(.26, .5) if s else 0
            if s: E[y:y2 - 2, x:x2 - 2] = v; K[y:y2 - 2, x:x2 - 2] = TERRE; H[y:y2 - 2, x:x2 - 2] = .55
            x += w_
        y += h
    for _ in range(9): x, y0, l, c = int(g.integers(a, b - 60)), int(g.integers(10, 420)), int(g.integers(40, 110)), int(g.integers(8, 16)); [(E.__setitem__(z, 0), K.__setitem__(z, med * .4), H.__setitem__(z, .9)) for z in ((slice(y0, y0 + l), slice(x, x + c)), (slice(y0 + l - c, y0 + l), slice(x, x + int(g.integers(30, 60)))))]
# B : grille du puits, 15 colonnes, cases arrondies couleur peche, montant double toutes les 5 colonnes
PECHE = np.array((1., .71, .51), np.float32); yy, xx = np.mgrid[0:1024, 0:1024]; q = 1024 / 15; fx, fy = (xx % q) / q - .5, (yy % q) / q - .5; col = (xx // q).astype(int); fx = fx + np.where(col % 5 == 0, -.07, 0); r_ = np.maximum(np.maximum(np.abs(fx) - np.where(col % 5 == 0, .17, .22), np.abs(fy) - .24), 0) + 0; dist = np.hypot(np.maximum(np.abs(fx) - np.where(col % 5 == 0, .17, .22), 0), np.maximum(np.abs(fy) - .24, 0)); lu = np.clip((.11 - dist) / .035, 0, 1) * (1 - .25 * np.clip(np.hypot(fx, fy) * 2, 0, 1)); lu *= np.where(yy > 640, .45, 1 - .35 * yy / 640)
H[512:1536, 0:1024] = 1 - .85 * (lu > .02); E[512:1536, 0:1024] = lu * .8; K[512:1536, 0:1024] = np.where(lu[..., None] > .02, PECHE, med * .5)
# D : tirets clairs irreguliers, par grappes
H[1536:1664] = .5; K[1536:1664] = med * .55; E[1536:1664] = 0
for x0 in range(0, N, 46):
    if g.random() < .25: continue
    for _ in range(int(g.integers(5, 13))): y, x, l = int(g.integers(1546, 1650)), x0 + int(g.integers(0, 44)), int(g.integers(8, 24)); v = g.uniform(.3, .65); E[y:y + 6, x:min(N, x + l)] = v; K[y:y + 6, x:min(N, x + l)] = np.array((1, .9, .8))
# E : montants noirs ; F : margelle a fines nervures metalliques
H[1664:2048] = .6; K[1664:2048] = med * .2; E[1664:2048] = 0
for x in range(0, 1504, 40): H[1664:2048, x:x + 14] = 1; K[1664:2048, x:x + 14] = med * .3
for x in range(1506, 2048, 9): v = g.uniform(.7, 1.9); H[1664:2048, x:x + 6] = 1; H[1664:2048, x + 6:x + 9] = .1; K[1664:2048, x:x + 6] = med * v; R[1664:2048, x:x + 9] = .28
bruit = g.normal(0, 1, (N, N)).astype(np.float32); [bruit := (bruit + np.roll(bruit, 1, 0) + np.roll(bruit, 1, 1) + np.roll(bruit, (1, 1), (0, 1))) / 2.2 for _ in range(3)]; K *= (1 + .035 * np.clip(bruit, -3, 3) * (E < .02))[..., None]
gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * 1.1; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * 1.1; L = np.sqrt(gx ** 2 + gy ** 2 + 1); nx, ny = -gx / L * .5 + .5, -gy / L * .5 + .5   # vert vers le bas (jeu) : y image descend
ao = np.clip(.62 + .38 * H, 0, 1); lum = E > .02; Mt[lum] = 0; R[lum] = .95; Mt[1664:2048, :1500] = .1; R[1664:2048, :1500] = .85   # pas de reflet blanc sur les panneaux ni sur les montants
def ecrire(k, a):
    q = np.ones((N, N, 4), np.float32); q[..., :3] = a; i = bpy.data.images.new(k, N, N); i.colorspace_settings.name = 'Non-Color'; i.pixels.foreach_set(q[::-1].ravel()); i.filepath_raw = W + f'/anubis/tex/arme_{k}.PNG'; i.file_format = 'PNG'; i.save()
Z = np.zeros_like(E); ecrire('clr', np.clip(K, 0, 1)); ecrire('orm', np.stack([ao, R, Mt], -1)); ecrire('nrm', np.stack([nx, ny, Z], -1)); ecrire('msk', np.stack([Z, Z, E], -1)); print('texture ok')
