# restaurer2.py -- <sortie> <modele du mod 1>:<modele du mod>[:eclaircir] ... : meme teinte, meme brillance et memes couleurs de joueur que dans le mod,
# avec le dessin en pleine resolution, le relief dans les deux sens et les creux du mod 1. Le modele 3D ne change pas.
import bpy, sys, os, json, time, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); MOD = 'C:/Users/baptiste/Mod-Stargate/mod/SGR2_Lore_Overhaul/textures/'; OUT = a[0]; os.makedirs(OUT, exist_ok=True)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4).astype(np.float32); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055).astype(np.float32)
def lire(f):
    i = bpy.data.images.load(f); i.colorspace_settings.name = 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); bpy.data.images.remove(i); return p.reshape(h, w, 4)
def taille(x, n):
    if x.shape[0] == n: return x
    if x.shape[0] > n: q = x.shape[0] // n; return x.reshape(n, q, n, q, -1).mean((1, 3))
    q = n / x.shape[0]; H = x.shape[0]; t = (np.arange(n) + .5) / q - .5; i = np.clip(np.floor(t).astype(int), 0, H - 1); j = np.clip(i + 1, 0, H - 1); f = np.clip(t - i, 0, 1).astype(np.float32); y = x[i] * (1 - f)[:, None, None] + x[j] * f[:, None, None]; return y[:, i] * (1 - f)[None, :, None] + y[:, j] * f[None, :, None]
def flou(x, r):
    for ax in (0, 1):
        q = np.pad(x, [(r + 1, r) if k == ax else (0, 0) for k in range(3)], mode='edge').cumsum(ax, dtype=np.float64); n = x.shape[ax]; x = ((np.take(q, np.arange(2 * r + 1, n + 2 * r + 1), ax) - np.take(q, np.arange(0, n), ax)) / (2 * r + 1)).astype(np.float32)
    return x
def garder(nom, x): n = x.shape[0]; i = bpy.data.images.new(nom, n, n, alpha=False); i.colorspace_settings.name = 'Non-Color'; p = np.ones((n, n, 4), np.float32); p[..., :x.shape[2]] = np.clip(x, 0, 1); i.pixels.foreach_set(p.ravel()); i.filepath_raw = f'{OUT}/{nom}.png'; i.file_format = 'PNG'; i.save(); bpy.data.images.remove(i)
for s in a[1:]:
    q = s.split(':'); n, ref = q[:2]; gain = float(q[2]) if len(q) > 2 else 1; t0 = time.time(); J = json.load(open(f'{D}/g/{n}.json'))['mats'][0]; mt = json.load(open(f'{D}/vn/{ref}.json'))['mats'][ref + '_0']; cl, da, nm = (lire(f'{D}/sgr1/{J[k]}') for k in (0, 1, 2)); N = max(cl.shape[0], nm.shape[0]); K, da, nm = lin(taille(cl, N)[..., :3]), taille(da, N), taille(nm, N); feu = np.clip(da[..., 1:3].max(2) * 1.15, 0, 1); ao = np.clip(nm[..., 2], 0, 1)
    if ao.std() < .03: ao = np.ones_like(ao)
    # couleurs du mod gardees telles quelles ; seul le dessin plus fin que l'image actuelle vient du mod 1
    R = lin(lire(MOD + mt['clr'] + '.dds')[..., :3]); m = min(R.shape[0], N); r, k = taille(R, m), taille(K, m); T = np.clip((r + 3e-4) / (k + 3e-4), .01, 6); C = K * taille(T.astype(np.float32), N) * gain; C *= (1 - (1 - feu[..., None]) * .15 * (1 - ao[..., None])); garder(ref + '_clr', srgb(C))
    M = min(N, max(1024, N // 2)); om = taille(lire(MOD + mt['orm'] + '.dds'), M); garder(ref + '_orm', np.stack([.15 + .85 * taille(ao[..., None], M)[..., 0], om[..., 1], om[..., 2]], 2)); mk = lire(MOD + mt['msk'] + '.dds'); mb = mk[..., 2]; fb = taille(feu[..., None], mk.shape[0])[..., 0]; cor = float(np.corrcoef(fb.ravel(), mb.ravel())[0, 1]) if mb.std() > 1e-4 and fb.std() > 1e-4 else 0; mk2 = taille(mk, M); g = min(1.2, float(mb.sum() / max(fb.sum(), 1e-6))); garder(ref + '_msk', np.stack([mk2[..., 0], mk2[..., 1], taille(feu[..., None], M)[..., 0] * g if cor > .5 else mk2[..., 2]], 2))
    v = np.stack([nm[..., 3], nm[..., 1]], 2) * 2 - 1; z = np.sqrt(np.clip(1 - (v ** 2).sum(2), .05, 1)); garder(ref + '_nrm', np.concatenate([v * .5 + .5, (z * .5 + .5)[..., None]], 2)); print('FAIT %-34s %d -> %d  clarte %.3f -> %.3f  lueur accord %.2f gain %.2f  joueur %.3f  creux %.2f  relief %.3f' % (ref, R.shape[0], N, srgb(R)[R.max(2) > .001].mean(), srgb(C)[K.max(2) > .001].mean(), cor, g, mk[..., :2].max(2).mean(), ao.std(), v.std()), round(time.time() - t0, 1), 's', flush=True)
