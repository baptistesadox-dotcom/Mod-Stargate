"""Projette les plans de l'artiste sur la coque : chaque point de la texture va lire le plan de la vue qui le regarde en face, si rien ne le cache.
forme.PLANS = [{'image': chemin, 'vue': dessus|dessous|cote|avant|arriere, 'o': (px, py) du point x=0,z=0 (ou y=0), 'k': pixels par unite, 'cadre': (x0, y0, x1, y1)}]"""
import bpy, os, math, subprocess, tempfile
import numpy as np
from mathutils import Vector, Matrix
VUES = {'dessus': ((0, 0, 1), (0, 1, 0)), 'dessous': ((0, 0, -1), (0, -1, 0)), 'cote': ((0, -1, 0), (0, 0, 1)), 'avant': ((-1, 0, 0), (0, 0, 1)), 'arriere': ((1, 0, 0), (0, 0, 1))}
def pixel(p, q):
    """Position dans le plan (px, py) des points q (n, 3)."""
    k, (ox, oy), v = p['k'], p['o'], p['vue']; x, y, z = q[..., 0], q[..., 1], q[..., 2]
    if v == 'dessus': return ox + x * k, oy - y * k
    if v == 'dessous': return (ox - x * k, oy - y * k) if p.get('tourne') else (ox + x * k, oy + y * k)   # tourne : nez a droite sur la planche
    if v == 'cote': return ox + x * k, oy - z * k
    return (ox - y * k if v == 'avant' else ox + y * k), oy - z * k
def flou(a, r):
    """Moyenne glissante carree, deux passages."""
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.concatenate([np.repeat(np.take(a, [0], ax), r + 1, ax), a, np.repeat(np.take(a, [-1], ax), r, ax)], ax), ax, dtype=np.float64); n = a.shape[ax]; a = ((np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, np.arange(0, n), ax)) / (2 * r + 1)).astype(np.float32)
    return a
def agrandir(p, dos):
    """Petit plan : agrandi avant lecture, sinon le bord des lumieres est en escalier."""
    n = 1 if p['k'] >= 1 else 2 if p['k'] >= .6 else 4
    if n == 1: return p
    x0, y0, x1, y1 = p['cadre']; f = os.path.join(dos, '%s_%s.png' % (p['vue'], abs(hash(p['image'])) % 9999)); subprocess.run([os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools/encyclopedie/outils/ffmpeg.exe'), '-v', 'error', '-y', '-i', p['image'], '-vf', 'crop=%d:%d:%d:%d,scale=iw*%d:ih*%d:flags=bicubic' % (x1 - x0, y1 - y0, x0, y0, n, n), f], check=True)
    return {**p, 'image': f, 'k': p['k'] * n, 'o': ((p['o'][0] - x0) * n, (p['o'][1] - y0) * n), 'cadre': (0, 0, (x1 - x0) * n, (y1 - y0) * n), 'effacer': [((a - x0) * n, (b - y0) * n, (c - x0) * n, (d - y0) * n) for a, b, c, d in p.get('effacer', ())]}
def lire(p):
    """Detail (1 = neutre), relief, lumieres et zone valable d'une vue."""
    i = bpy.data.images.load(p['image'], check_existing=True); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3]; x0, y0, x1, y1 = p['cadre']; a = a[y0:y1, x0:x1].copy(); L = a @ np.array([.3, .59, .11], np.float32); b = L > .965
    fond = np.zeros_like(b)
    for ax in (0, 1):
        for s in (1, -1): c = b[::s] if ax == 0 else b[:, ::s]; m = np.logical_and.accumulate(c, ax); fond |= m[::s] if ax == 0 else m[:, ::s]
    t = max(2, int(9 * p['k'])); fond |= (flou((flou(b.astype(np.float32), t) > .995).astype(np.float32), t + 2) > 0) & b   # trou entre deux pieces : le papier blanc n'est pas une fenetre
    n = max(1, int(round(p['k'] * 1.6))); f = flou(fond.astype(np.float32), n) > .02; ok = (~f).astype(np.float32); r = max(3, int(24 * p['k'])); R = r * 5; pr = np.maximum(flou(ok, r), 1e-3); PR = np.maximum(flou(ok, R), 1e-3); m = flou(L * ok, r) / pr; M = flou(L * ok, R) / PR
    d = np.clip(L / np.maximum(m, .06), 0, 1.6); mid = np.clip((m / np.maximum(M, .06)) ** .6, .62, 1.25); sat = a.max(2) - a.min(2); g = np.clip((sat - .16) * 7, 0, 1) * (a.max(2) > .3) * ok; g = np.maximum(g, np.clip((L - .88) * 12, 0, 1) * ok) if p.get('blanc') else g; g = g if p.get('lueurs', True) else g * 0   # blanc : sur une planche grise, le blanc pur est une fenetre
    D = np.clip(d ** p.get('force', .95) * mid, .22, 1.5) * (1 - g) + g
    for u0, v0, u1, v1 in p.get('effacer', ()): z = (slice(int(v0) - y0, int(v1) - y0), slice(int(u0) - x0, int(u1) - x0)); D[z] = 1; g[z] = 0   # noms ecrits sur la coque : faux ici, et a l'envers sur l'autre flanc
    return {'d': D, 'g': g, 'c': a, 'ok': ok, 'o': (x0, y0)}
def prendre(t, u, v):
    """Lecture lissee d'une image aux positions (u, v)."""
    h, w = t.shape[:2]; u = np.clip(u - .5, 0, w - 1.001); v = np.clip(v - .5, 0, h - 1.001); i, j = u.astype(np.int32), v.astype(np.int32); fu, fv = (u - i), (v - j)
    if t.ndim == 3: fu, fv = fu[..., None], fv[..., None]
    return (t[j, i] * (1 - fu) + t[j, i + 1] * fu) * (1 - fv) + (t[j + 1, i] * (1 - fu) + t[j + 1, i + 1] * fu) * fv
def emettre(source):
    for m in bpy.data.materials:
        if not m.name.startswith('at_'): continue
        m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); g = nt.nodes.new('ShaderNodeNewGeometry'); e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(g.outputs[source], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0])
def cuire(S, o, N, source, uv):
    emettre(source); i = bpy.data.images.new('p_' + source, N, N, alpha=False, float_buffer=True); i.colorspace_settings.name = 'Non-Color'
    for m in o.data.materials: c = m.node_tree.nodes.new('ShaderNodeTexImage'); c.image = i; m.node_tree.nodes.active = c
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; S.cycles.samples = 1; bpy.ops.object.bake(type='EMIT', margin=3, margin_type='EXTEND', use_clear=True); a = np.empty(N * N * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(N, N, 4)[..., :3]
def profondeur(S, vue, lo, hi, tmp):
    """Position du premier point vu, sur une grille d'une unite."""
    k, h = VUES[vue]; z = Vector(k); y = Vector(h); x = y.cross(z); C = (Vector(lo) + Vector(hi)) / 2; D = [abs(hi[i] - lo[i]) for i in range(3)]; w = sum(abs(x[i]) * D[i] for i in range(3)) + 8; v = sum(abs(y[i]) * D[i] for i in range(3)) + 8; s = min(1.6, 3600 / max(w, v)); W, H = int(w * s), int(v * s)
    c = bpy.data.objects.new('cv', bpy.data.cameras.new('cv')); S.collection.objects.link(c); S.camera = c; c.data.type = 'ORTHO'; c.data.clip_end = 1e5; c.data.sensor_fit = 'HORIZONTAL'; c.data.ortho_scale = W / s; c.matrix_world = Matrix.Translation(C + z * 9000) @ Matrix((x, y, z)).transposed().to_4x4(); S.render.resolution_x, S.render.resolution_y = W, H; S.render.resolution_percentage = 100; S.render.film_transparent = True; S.cycles.samples = 1; S.cycles.pixel_filter_type = 'BOX'; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '32'; S.render.filepath = os.path.join(tmp, vue + '.exr'); bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(S.render.filepath); i.colorspace_settings.name = 'Non-Color'; a = np.empty(W * H * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(H, W, 4)[::-1]; d = np.where(a[..., 3] > .5, a[..., :3] @ np.array(k, np.float32), -1e9); bpy.data.images.remove(i); bpy.data.objects.remove(c); X, Y = np.array(x), np.array(y); cx, cy = float(X @ np.array(C)), float(Y @ np.array(C))
    return lambda q: d[np.clip((H / 2 - (q @ Y.astype(np.float32) - cy) * s).astype(np.int32), 0, H - 1), np.clip(((q @ X.astype(np.float32) - cx) * s + W / 2).astype(np.int32), 0, W - 1)]
def projeter(S, o, N, plans, dit, tolerance=6):
    """Rend (N, N, 4) detail / relief / poids / lumiere et (N, N, 3) couleur des lumieres. o = maillage a cuire (moitie +Y et pieces uniques)."""
    tmp = tempfile.mkdtemp(); P = cuire(S, o, N, 'Position', 'UV'); Q = cuire(S, o, N, 'True Normal', 'UV'); emettre('Position'); V = [w.co for x in S.objects if x.type == 'MESH' for w in x.data.vertices]; A = np.array([v[:] for v in V]); lo, hi = A.min(0), A.max(0); lo[1] = -max(abs(lo[1]), hi[1]); hi[1] = -lo[1]; sortie = np.zeros((N * N, 4), np.float32); sortie[:, 0] = 1 / 1.6; sortie[:, 1] = .5; coul = np.zeros((N * N, 3), np.float32); P = P.reshape(-1, 3); Q = Q.reshape(-1, 3); utile = np.abs(Q).sum(1) > .1; mieux = np.full(N * N, .47, np.float32); n = 0
    for p in plans:
        p = agrandir(p, tmp); t = lire(p); voit = profondeur(S, p['vue'], lo, hi, tmp); k = np.array(VUES[p['vue']][0], np.float32); mir = p['vue'] == 'cote'; f = np.abs(Q[:, 1]) if mir else Q @ k; idx = np.nonzero(utile & (f * p.get('poids', 1) > mieux))[0]
        for b in np.array_split(idx, max(1, len(idx) // 3000000)):
            q = P[b].copy()
            if mir: q[:, 1] = np.where(Q[b, 1] > 0, -q[:, 1], q[:, 1])
            vu = voit(q) - q @ k < tolerance; b, q = b[vu], q[vu]; u, v = pixel(p, q); u, v = u - t['o'][0], v - t['o'][1]; h, w = t['ok'].shape; bon = (u > 1) & (v > 1) & (u < w - 2) & (v < h - 2); b, u, v = b[bon], u[bon], v[bon]; ok = prendre(t['ok'], u, v) > .98; b, u, v = b[ok], u[ok], v[ok]; d = prendre(t['d'], u, v); sortie[b, 0] = d / 1.6; sortie[b, 1] = np.clip((d - .25) / 1.0, 0, 1); sortie[b, 2] = 1; sortie[b, 3] = prendre(t['g'], u, v); coul[b] = prendre(t['c'], u, v); mieux[b] = (f[b] * p.get('poids', 1)); n += len(b)
    dit('projection : part couverte', round(100 * sortie[utile, 2].mean()), '%'); return sortie.reshape(N, N, 4), coul.reshape(N, N, 3)
