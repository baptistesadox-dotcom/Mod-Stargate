# blender -b -P convertir.py -- <dossier> <style> <vaisseau>,... : textures du mod 1 -> textures Sins II, pleine resolution. Style : ivoire ou pierre.
import bpy, sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from sgr1 import *
a = sys.argv[sys.argv.index('--') + 1:]; OUT, STYLE = a[0], a[1]; os.makedirs(OUT, exist_ok=True)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def lire(f):
    i = bpy.data.images.load(f); i.colorspace_settings.name = 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); bpy.data.images.remove(i); return p.reshape(h, w, 4)
def taille(x, n):
    if x.shape[0] == n: return x
    if x.shape[0] > n: q = x.shape[0] // n; return x.reshape(n, q, n, q, -1).mean((1, 3))
    q = n // x.shape[0]; H = x.shape[0]; t = (np.arange(n) + .5) / q - .5; i = np.clip(np.floor(t).astype(int), 0, H - 1); j = np.clip(i + 1, 0, H - 1); f = np.clip(t - i, 0, 1).astype(np.float32); y = x[i] * (1 - f)[:, None, None] + x[j] * f[:, None, None]; return y[:, i] * (1 - f)[None, :, None] + y[:, j] * f[None, :, None]
def flou(x, r):
    for ax in (0, 1):
        for _ in range(2):
            p = np.pad(x, [(r + 1, r) if k == ax else (0, 0) for k in range(2)], mode='edge').astype(np.float64); c = np.cumsum(p, ax); n = x.shape[ax]; x = ((np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, np.arange(0, n), ax)) / (2 * r + 1)).astype(np.float32)
    return x
def enregistrer(nom, x):
    n = x.shape[0]; i = bpy.data.images.new(nom, n, n, alpha=False); i.colorspace_settings.name = 'Non-Color'; p = np.ones((n, n, 4), np.float32); p[..., :x.shape[2]] = np.clip(x, 0, 1); i.pixels.foreach_set(p.ravel()); i.filepath_raw = f'{OUT}/{nom}.png'; i.file_format = 'PNG'; i.save(); bpy.data.images.remove(i)
def cuire(o, n, taille_px):
    """Lumiere interieure (grille uv1) et salissures en 3D, rapportees sur la grille principale."""
    S = bpy.context.scene; S.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in p.devices]; S.cycles.device = 'GPU'; S.cycles.samples = 4; m = bpy.data.materials.new('c'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o.data.materials.append(m)
    il = tex(nt, f'{D}/sgr1/{n}-il.dds', 'uv1'); L = max(o.dimensions); co = nt.nodes.new('ShaderNodeTexCoord'); g = []
    for ech, det in ((9 / L, 5), (34 / L, 6)): t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech; t.inputs['Detail'].default_value = det; nt.links.new(co.outputs['Object'], t.inputs['Vector']); g.append(t.outputs[0])
    c = nt.nodes.new('ShaderNodeCombineColor'); nt.links.new(g[0], c.inputs[1]); nt.links.new(g[1], c.inputs[2])
    if il: k = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(il[0].outputs[0], k.inputs[0]); nt.links.new(k.outputs[0], c.inputs[0])
    else: c.inputs[0].default_value = 0
    e = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(c.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], out.inputs[0]); i = bpy.data.images.new('b', taille_px, taille_px, float_buffer=True, alpha=False); i.colorspace_settings.name = 'Non-Color'; b = nt.nodes.new('ShaderNodeTexImage'); b.image = i; nt.nodes.active = b; o.data.uv_layers.active = o.data.uv_layers['uv0']; o.data.uv_layers['uv0'].active_render = True; bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.bake(type='EMIT', margin=8, margin_type='EXTEND'); q = np.empty(taille_px ** 2 * 4, np.float32); i.pixels.foreach_get(q); return q.reshape(taille_px, taille_px, 4)[..., :3]
for n in a[2].split(','):
    t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); o = maillage(n); T = f'{D}/sgr1/{n}-'; cl, da, nm = lire(T + 'cl.dds'), lire(T + 'da.dds'), lire(T + 'nm.dds'); N = cl.shape[0]; da, nm = taille(da, N), taille(nm, N); B = taille(cuire(o, n, 2048), N); lum, g1, g2 = B[..., 0], B[..., 1], B[..., 2]
    C = lin(cl[..., :3]); ao = nm[..., 2]; claire = np.clip((nm[..., 0] - .12) / .1, 0, 1); k = N // 2048
    # Nervures : sombres dans « da » (rouge) et dans la couleur. Leur flou fait la patine, claire au milieu de chaque ecaille, comme sur le Delivrance.
    gris = cl[..., :3].mean(2); base = flou(gris, 24 * k); ner = np.clip((base - gris) * 3.2, 0, 1) * claire; halo = np.clip(flou(ner, 7 * k) * 2.2, 0, 1); large = np.clip(flou(ner, 26 * k) * 3., 0, 1); sale = np.clip(.62 * g1 + .38 * g2, 0, 1); sale = np.clip((sale - .36) / .3, 0, 1)
    if STYLE == 'ivoire': teinte = np.array((.70, .655, .585)); pat = (1 - .30 * halo - .16 * large) * (.86 + .14 * sale); vein = .55
    else: teinte = np.array((.425, .370, .303)) * (1 - sale[..., None]) + np.array((.530, .484, .420)) * sale[..., None]; pat = (1 - .40 * halo - .26 * large) * (.74 + .28 * sale); vein = .72
    coque = C * teinte * (pat * (1 - vein * ner))[..., None]; metal = C * np.array((.56, .54, .535)) * (.8 + .2 * sale)[..., None]
    if claire.mean() < .02: metal = C * np.array((.80, .78, .77)) * (.82 + .18 * sale)[..., None]          # fregates : pas de coque ivoire, on garde leurs couleurs
    X = coque * claire[..., None] + metal * (1 - claire[..., None]); X *= (.42 + .58 * ao)[..., None]; feu = np.clip(da[..., 1:3].max(2) * 1.15, 0, 1); X = X * (1 - feu[..., None]) + C * feu[..., None]
    enregistrer(n + '_clr', srgb(X)); enregistrer(n + '_haut', taille(np.stack([1 - np.clip(ner * 1.6, 0, 1)] * 3, 2), min(N, 2048)))
    refl = da[..., 3]; rug = np.clip(.74 - .34 * refl + .10 * halo, .3, .85) * claire + np.clip(.60 - .30 * refl, .28, .8) * (1 - claire); met = .12 * claire + .62 * (1 - claire)
    enregistrer(n + '_orm', taille(np.stack([.12 + .88 * ao, rug, met * (1 - feu)], 2), N // 2))
    enregistrer(n + '_msk', taille(np.stack([0 * feu, 0 * feu, np.clip(feu * .9 + np.clip(lum - .02, 0, 1) * .30, 0, 1)], 2), N // 2))
    v = np.stack([nm[..., 3], nm[..., 1]], 2) * 2 - 1; v *= 1.0; z = np.sqrt(np.clip(1 - (v ** 2).sum(2), .05, 1)); enregistrer(n + '_nrm', np.concatenate([v * .5 + .5, (z * .5 + .5)[..., None]], 2))
    print('FAIT', n, N, 'coque %.2f' % claire.mean(), 'clr moyen', srgb(X[ao > .3]).mean().round(3), 'lueur', round(float((feu > .1).mean()), 4), round(time.time() - t0, 1), 's', flush=True)
