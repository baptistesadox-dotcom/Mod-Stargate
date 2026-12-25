"""Pieces communes aux structures orbitales tau'ri : modules, poutres en treillis, panneaux solaires, paraboles, anneaux, grues. Meme repere que les vaisseaux (avant vers -X)."""
from commun import *
from mathutils import Matrix
CELLULE, PEINTURE = VERT, ORANGE   # deux matieres detournees par TEINTES : cellules solaires et peinture de securite
TEINTES = {'vert': ((.012, .032, .105), .24, .55, .25, 0, 0), 'orange': ((.62, .33, .035), .5, .12, .3, 0, 0)}


class Station(Atelier):
    """Atelier avec un repere mobile T : la meme piece se pose a plusieurs endroits."""
    def __init__(self): super().__init__(); self.T = Matrix.Identity(4)
    def fermer(self, bm, *a, **k): bm.transform(self.T); super().fermer(bm, *a, **k)
    def poser(self, angle=0, c=(0, 0, 0), axe='Z', k=1): self.T = Matrix.Translation(c) @ Matrix.Rotation(math.radians(angle), 4, axe) @ Matrix.Scale(k, 4)
    def libre(self): self.T = Matrix.Identity(4)


def repere(axe, ref=None):
    a = Vector(axe).normalized(); u = Vector(ref) if ref else Vector((0, 0, 1)) if abs(a.z) < .9 else Vector((-1, 0, 0)); u = (u - a * u.dot(a)).normalized(); return a, u, a.cross(u)


def pile(A, c, axe, profil, n=8, mat=CLAIR, b=3, mats=None, ref=None, phase=.5, ton=.1):
    """Prisme a n pans empile le long d'un axe : profil = [(distance, rayon)], mats = une matiere par bande puis les 2 bouts. Rend, par bande, une paroi par pan (x le long de l'axe, y autour) ; le dernier pan regarde ref."""
    a, u, w = repere(axe, ref); c = Vector(c); an = [2 * math.pi * (i + phase) / n for i in range(n)]; N = [[c + a * d + (u * math.cos(t) + w * math.sin(t)) * r for t in an] for d, r in profil]; bm = bmesh.new(); R = [[bm.verts.new(p) for p in l] for l in N]
    for k, (p, q) in enumerate(zip(R, R[1:])):
        for i in range(n): bm.faces.new([p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]]).material_index = mats[k] if mats else 0
    bm.faces.new(R[0]).material_index = mats[-2] if mats else 0; bm.faces.new(R[-1][::-1]).material_index = mats[-1] if mats else 0; A.fermer(bm, None if mats else mat, b, ton); B = []
    for p, q in zip(N, N[1:]): B.append([Paroi(A, p[i], q[i], q[(i + 1) % n], p[(i + 1) % n], (p[i] + p[(i + 1) % n] + q[i] + q[(i + 1) % n]) / 4 + (u * math.cos((an[i] + an[(i + 1) % n] + (2 * math.pi if i == n - 1 else 0)) / 2) + w * math.sin((an[i] + an[(i + 1) % n] + (2 * math.pi if i == n - 1 else 0)) / 2)) * 9000 + a * (9000 if abs((q[i] - p[i]).dot(a)) < 1e-3 and (q[i] - c).length < (p[i] - c).length else -9000 if abs((q[i] - p[i]).dot(a)) < 1e-3 else 0) * 10) for i in range(n)])
    return B


def habille(F, g=1, m=4, l=(30, 90), t=(14, 40), h=(1.6, 3.8), **k): blindage(F, m, F.L - m, m, F.H - m, g, l, t, h, **k)


def module(A, p, q, r, n=12, g=1, mat=CLAIR, fen=True):
    """Module pressurise : cylindre a pans, cerclages, bouts coniques, hublots."""
    p, q = Vector(p), Vector(q); L = (q - p).length; k = min(L * .12, r * .5); B = pile(A, p, q - p, [(0, r * .62), (k, r), (L - k, r), (L, r * .62)], n, mat, 2)
    for i, F in enumerate(B[1]):
        if F.L < 40: continue
        [F.plaque(x, x + F.L * .05, -1, F.H + 1, 3.4, MOYEN, .5) for x in (0, F.L * .475, F.L * .95)]
        if fen and i % 3 == (g % 3): [F.plaque(F.L * (.1 + .09 * j), F.L * (.15 + .09 * j), F.H * .3, F.H * .7, 2.4, VITRE if (i * 7 + j * 5 + g) % 4 else FONCE, .4) for j in range(4)]
        else: F.plaque(F.L * .08, F.L * .44, F.H * .14, F.H * .86, 2, CLAIR, .6)
        F.plaque(F.L * .56, F.L * .92, F.H * .14, F.H * .86, 2, MOYEN if (i + g) % 4 == 0 else CLAIR, .6)
    return B


def treillis(A, p, q, w, pas=None, r=None, mat=METAL, h=None, haut=None):
    """Poutre a quatre membrures, croisillons en zigzag."""
    p, q = Vector(p), Vector(q); d = q - p; L = d.length; d /= L; s = Vector(haut) if haut else Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0)); v = (s - d * s.dot(d)).normalized(); u = d.cross(v); h = h or w; r = r or w * .06; m = max(1, round(L / (pas or w))); C = [u * a * w / 2 + v * b * h / 2 for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    for c in C: A.tige(p + c, q + c, r, mat, 5)
    for i in range(m + 1):
        o = p + d * L * i / m
        for j in range(4):
            A.tige(o + C[j], o + C[(j + 1) % 4], r * .75, mat, 4)
            if i < m: a, b = (j, (j + 1) % 4) if (i + j) % 2 else ((j + 1) % 4, j); A.tige(o + C[a], o + d * L / m + C[b], r * .6, mat, 4)


def solaire(A, o, u, v, L, H, nx=6, ny=2, e=7):
    """Panneau solaire double face, parti du milieu de son petit cote."""
    o, u = Vector(o), Vector(u).normalized(); v = Vector(v); v = (v - u * v.dot(u)).normalized(); n = u.cross(v); A.prisme([o + u * a + v * b - n * e / 2 for a, b in ((0, -H / 2), (L, -H / 2), (L, H / 2), (0, H / 2))], n * e, METAL, 1); m = min(L, H) * .02 + 2; pl, ph = (L - 2 * m) / nx, (H - 2 * m) / ny; j0 = min(pl, ph) * .04
    for s in (1, -1):
        F = Face(A, o + n * s * e / 2, u, v); F.n = n * s; [F.plaque(m + i * pl + j0, m + (i + 1) * pl - j0, -H / 2 + m + j * ph + j0, -H / 2 + m + (j + 1) * ph - j0, 1.2, CELLULE, 0) for i in range(nx) for j in range(ny)]; F.plaque(0, L, -H * .018, H * .018, 4, CLAIR, .4)


def radiateur(A, o, u, v, L, H, n=6, e=8, mat=BLANC):
    o, u = Vector(o), Vector(u).normalized(); v = Vector(v); v = (v - u * v.dot(u)).normalized(); w = u.cross(v); A.prisme([o + u * a + v * b - w * e / 2 for a, b in ((0, -H / 2), (L, -H / 2), (L, H / 2), (0, H / 2))], w * e, mat, 1.2)
    for s in (1, -1): F = Face(A, o + w * s * e / 2, u, v); F.n = w * s; p = (L - 8) / n; [F.plaque(4 + i * p + p * .1, 4 + (i + 1) * p - p * .1, -H / 2 + 5, H / 2 - 5, 2.4, mat if i % 4 != 2 else MOYEN, .6) for i in range(n)]


def parabole(A, c, axe, r, prof=None, n=30, mat=BLANC, eclat=ROUGE, nerv=12):
    """Antenne parabolique : coupe creuse, nervures, trepied et source."""
    a, u, w = repere(axe); c = Vector(c); prof = prof or r * .34; f = lambda t: prof * t * t; T = [.1, .3, .5, .7, .86, 1]; A.tour(c, a, [(f(t) - r * .035, r * t) for t in T] + [(prof + r * .015, r * 1.025), (prof + r * .04, r * 1.01)] + [(f(t) + r * .005, r * t * .985) for t in T[::-1]], mat, n, 0, 0); P = lambda t, x, h=0: c + (u * math.cos(t) + w * math.sin(t)) * r * x + a * (f(x) + h)
    for i in range(nerv):
        t = 2 * math.pi * (i + .5) / nerv
        for x, y in zip(T[:-1], T[1:]): A.tige(P(t, x * .985, r * .008), P(t, y * .985, r * .008), r * .009, MOYEN, 4)
        A.tige(P(t, .2, -r * .06), P(t, .95, -r * .05), r * .02, MOYEN, 4)
    for x in (.5, .8): A.tour(c + a * (f(x) + r * .004), a, [(0, r * x * .985), (r * .014, r * x * .985), (r * .014, r * x * .955), (0, r * x * .955)], MOYEN, n, 0, 0, ouvert=True)
    q = c + a * prof * 2.5; [A.tige(P(2 * math.pi * i / 3, .82), q, r * .018, METAL, 5) for i in range(3)]; A.tour(q, a, [(-r * .09, r * .03), (-r * .07, r * .08), (r * .03, r * .08), (r * .06, r * .04)], CLAIR, 12, .5); A.tour(q, a, [(r * .055, r * .03), (r * .085, r * .02)], eclat, 8); A.tour(c, a, [(-r * .2, r * .14), (-r * .02, r * .2), (r * .03, r * .14)], MOYEN, 14, .8)


def tore(A, c, axe, R, w, h, n=32, k=.28, mat=CLAIR, b=2, mats=None, phase=.5):
    """Anneau a section octogonale (w = epaisseur, h = hauteur). Rend les parois exterieures, hautes et interieures."""
    a, u, v = repere(axe); c = Vector(c); i, o = R - w / 2, R + w / 2; q = min(w, h) * k; S = [(-h / 2, i + q), (-h / 2, o - q), (-h / 2 + q, o), (h / 2 - q, o), (h / 2, o - q), (h / 2, i + q), (h / 2 - q, i), (-h / 2 + q, i)]; an = [2 * math.pi * (j + phase) / n for j in range(n)]; P = [[c + a * d + (u * math.cos(t) + v * math.sin(t)) * r for t in an] for d, r in S]; bm = bmesh.new(); V = [[bm.verts.new(p) for p in l] for l in P]
    for s in range(8):
        for j in range(n): bm.faces.new([V[s][j], V[s][(j + 1) % n], V[(s + 1) % 8][(j + 1) % n], V[(s + 1) % 8][j]]).material_index = mats[s] if mats else 0
    A.fermer(bm, None if mats else mat, b, .1); f = lambda s, dx: [Paroi(A, P[s][j], P[s][(j + 1) % n], P[(s + 1) % 8][(j + 1) % n], P[(s + 1) % 8][j], (P[s][j] + P[(s + 1) % 8][(j + 1) % n]) / 2 + dx((u * math.cos((an[j] + math.pi / n)) + v * math.sin(an[j] + math.pi / n))) * 900) for j in range(n)]
    return {'ext': f(2, lambda r: r), 'haut': f(4, lambda r: a), 'bas': f(0, lambda r: -a), 'int': f(6, lambda r: -r)}


def cerce(A, x, P, e, l, mat=CLAIR, b=2, mats=None):
    """Membrure plate qui suit une ligne brisee P = [(y, z)] dans un plan x ; e = epaisseur vers l'interieur (a gauche du parcours), l = largeur en X."""
    N = []
    for i, p in enumerate(P):
        d = [Vector((P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1])).normalized() for j in (i - 1, i) if 0 <= j < len(P) - 1]; m = [Vector((-t.y, t.x)) for t in d]; s = sum(m, Vector((0, 0))).normalized(); N.append((p[0] + s.x * e / max(.4, s.dot(m[0])), p[1] + s.y * e / max(.4, s.dot(m[0]))))
    A.empiler([[(x - l / 2, *o), (x + l / 2, *o), (x + l / 2, *q), (x - l / 2, *q)] for o, q in zip(P, N)], mat, b, .1, mats); return N


def danger(F, x0, x1, y0, y1, h=1.4, n=None):
    """Bande de securite jaune et noire."""
    g = y1 - y0; n = n or max(2, round((x1 - x0) / g / 1.1)); p = (x1 - x0) / n; F.plaque(x0, x1, y0, y1, h * .6, FONCE, 0); d = min(p * .5, g * .6); [F.forme([(x0 + i * p, y0), (x0 + i * p + p * .5, y0), (min(x1, x0 + i * p + p * .5 + d), y1), (x0 + i * p + d, y1)], h, PEINTURE, 0, 0) for i in range(n)]


def grue(A, p, h, L, cap=0, k=1.0, mat=PEINTURE):
    """Grue a tour : mat, fleche, contrepoids, cable. cap = angle de la fleche en degres."""
    p = Vector(p); d = Vector((math.cos(math.radians(cap)), math.sin(math.radians(cap)), 0)); z = Vector((0, 0, 1)); w = 16 * k; A.tour(p, z, [(-2, 18 * k), (8 * k, 18 * k), (10 * k, 14 * k)], MOYEN, 10, .8); treillis(A, p, p + z * h, w, w * 1.5, 1.7 * k, mat); t = p + z * h; A.tour(t, z, [(-3 * k, 14 * k), (7 * k, 14 * k)], FONCE, 10); q = t + z * 16 * k; treillis(A, q - d * L * .28, q + d * L, w * .8, w * 1.6, 1.5 * k, mat, haut=(0, 0, 1)); s = t + z * 52 * k; A.tige(q, s, 2.4 * k, mat, 5); A.tige(s, q + d * L * .8 + z * 5 * k, 1 * k, METAL, 4); A.tige(s, q - d * L * .26 + z * 5 * k, 1 * k, METAL, 4)
    F = Face(A, q - d * L * .24 - z * 14 * k, d, z.cross(d)); F.n = z; F.plaque(-16 * k, 16 * k, -12 * k, 12 * k, 20 * k, FONCE, 1); G = Face(A, t + d * 16 * k + z * 2 * k, d, z.cross(d)); G.n = z; G.plaque(-8 * k, 10 * k, -20 * k, -7 * k, 14 * k, CLAIR, 1); G.plaque(-3 * k, 10.6 * k, -20.6 * k, -6.4 * k, 9 * k, VITRE, 0); c = q + d * L * .72 - z * 5 * k; A.tige(c, c - z * h * .42, .9 * k, METAL, 4); A.tour(c - z * h * .42, z, [(-9 * k, 3 * k), (0, 5 * k), (6 * k, 3 * k)], mat, 8)


def bras(A, P, r, outil=JAUNE):
    """Bras robot articule passant par les points P."""
    P = [Vector(p) for p in P]; A.tour(P[0] - (P[1] - P[0]).normalized() * r, P[1] - P[0], [(0, r * 1.7), (r * 1.2, r * 1.7), (r * 1.8, r * 1.2)], MOYEN, 12, .6)
    for i, (p, q) in enumerate(zip(P, P[1:])):
        d = (q - p).normalized(); A.tour(p, d, [(r * .4, r * .9), ((q - p).length * .15, r * 1.05), ((q - p).length * .82, r * .75), ((q - p).length - r * .3, r * .6)], CLAIR if i % 2 == 0 else PEINTURE, 8, .6)
        if i < len(P) - 2: s = d.cross(P[i + 2] - q); s = s.normalized() if s.length > 1e-3 else d.orthogonal().normalized(); A.tour(q - s * r * 1.25, s, [(0, r * 1.05), (r * .2, r * 1.2), (r * 2.3, r * 1.2), (r * 2.5, r * 1.05)], MOYEN, 12, .5)
    d = (P[-1] - P[-2]).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); A.tour(P[-1] - d * r * .4, d, [(0, r * .9), (r * .8, r * .9), (r * 1.1, r * .5)], FONCE, 10); [A.tige(P[-1] + (u * math.cos(t) + w * math.sin(t)) * r * .7, P[-1] + d * r * 2.2 + (u * math.cos(t) + w * math.sin(t)) * r * .45, r * .2, METAL, 4) for t in (0, 2.09, 4.19)]; A.tour(P[-1] + d * r * .9, d, [(0, r * .4), (r * .6, r * .2)], outil, 8)


def mat_radio(A, p, q, r=4, feu=True):
    p, q = Vector(p), Vector(q); d = q - p; L = d.length; d /= L; A.tour(p, d, [(0, r * 1.6), (L * .06, r), (L * .4, r * .7), (L * .41, r * .4), (L, r * .2)], METAL, 6); feu and A.tour(q - d * r, d, [(0, r * .3), (r * .4, r * .8), (r * 1.4, r * .8), (r * 1.8, r * .3)], ROUGE, 6)


def feux(A, L, r=5, mat=ROUGE, n=(0, 0, 1)): [(A.tour(p, n, [(-1, r * 1.5), (r * .5, r * 1.3)], FONCE, 8), A.tour(p, n, [(r * .4, r), (r * 1.1, r * .75), (r * 1.4, r * .25)], mat, 8)) for p in L]


def tour_controle(A, c, k=1.0, g=1, n=8):
    """Tour de controle vitree a etages."""
    B = pile(A, c, (0, 0, 1), [(0, 52 * k), (60 * k, 44 * k), (70 * k, 66 * k), (78 * k, 70 * k), (104 * k, 76 * k), (112 * k, 72 * k), (120 * k, 40 * k)], n, CLAIR, 1.2 * k, mats=[CLAIR, MOYEN, CLAIR, VITRE, CLAIR, CLAIR, CLAIR, CLAIR]); [[F.plaque(F.L * .1, F.L * .9, F.H * .1, F.H * .9, 2 * k, CLAIR if i % 3 else MOYEN, .5), F.plaque(F.L * .55, F.L * .68, F.H * .2, F.H * .8, 2.8 * k, VITRE, 0)] for i, F in enumerate(B[0])]; [F.plaque(0, F.L, -2 * k, 2 * k, 2.5 * k, CLAIR, .3) for F in B[3]]; z = c[2] + 120 * k; mat_radio(A, (c[0], c[1], z), (c[0], c[1], z + 90 * k), 4 * k); A.tour((c[0] + 22 * k, c[1] - 14 * k, z), (0, 0, 1), [(0, 9 * k), (6 * k, 9 * k), (16 * k, 6 * k), (20 * k, 2 * k)], BLANC, 12)


def couloir(A, p, q, w=26, h=26, mat=CLAIR, g=1):
    """Passerelle fermee avec ses fenetres."""
    B = pile(A, p, Vector(q) - Vector(p), [(0, w * .71), ((Vector(q) - Vector(p)).length, w * .71)], 8, mat, 1); [hublots(F, 6, F.L - 6, F.H * .5, 12, F.H * .3, 2, g + i, .7) for i, F in enumerate(B[0]) if i % 4 == 1 and F.L > 30]; return B[0]


def f302(A, p, cap=180, k=1.0):
    """F-302 pose : fuselage, ailes en croissant, derives. cap = angle du nez."""
    T0 = A.T.copy(); A.T = T0 @ Matrix.Translation(p) @ Matrix.Rotation(math.radians(cap), 4, 'Z') @ Matrix.Scale(k, 4); A.enfilade([(34, [(-1, 3), (1, 3), (1, 4), (-1, 4)]), (14, [(-4, 1), (4, 1), (3, 8), (-3, 8)]), (-16, [(-7, 0), (7, 0), (5, 8), (-5, 8)]), (-26, [(-5, 1), (5, 1), (4, 6), (-4, 6)])], MOYEN, .5); A.enfilade([(16, [(-2, 7), (2, 7), (1, 9), (-1, 9)]), (2, [(-3, 7), (3, 7), (2, 11), (-2, 11)])], VITRE, 0); [(A.prisme([(8, 5 * s, 3), (-4, 20 * s, 3), (6, 36 * s, 3), (0, 37 * s, 3), (-20, 22 * s, 3), (-18, 5 * s, 3)], (0, 0, 2.4), CLAIR, .4), A.prisme([(-16, 8 * s, 6), (-26, 9 * s, 14), (-22, 9 * s, 14), (-8, 8 * s, 6)], (0, 1.2, 0), MOYEN, 0)) for s in (1, -1)]; A.T = T0


def arc(A, c, R, w, h, t0, t1, n=16, mat=CLAIR, b=3, mats=None):
    """Plate-forme en arc de cercle (degres, 0 = arriere). Rend les parois exterieures, du dessus et du dessous."""
    c = Vector(c); an = [math.radians(lerp(t0, t1, i / n)) for i in range(n + 1)]; S = [(R - w / 2, -h / 2), (R + w / 2, -h / 2), (R + w / 2, h / 2), (R - w / 2, h / 2)]; N = [[c + Vector((r * math.cos(t), r * math.sin(t), z)) for r, z in S] for t in an]; A.empiler(N, mat, b, .1, mats); f = lambda i, j, d: [Paroi(A, p[i], q[i], q[j], p[j], (p[i] + q[j]) / 2 + d(((p[1] + q[1]) / 2 - (p[0] + q[0]) / 2).normalized()) * 900) for p, q in zip(N, N[1:])]
    return {"ext": f(1, 2, lambda r: r), "int": f(0, 3, lambda r: -r), "haut": f(3, 2, lambda r: Vector((0, 0, 1))), "bas": f(0, 1, lambda r: Vector((0, 0, -1)))}


def patte(A, p, q, r, pied=None, mat=CLAIR):
    """Jambe d appui avec verin et semelle."""
    p, q = Vector(p), Vector(q); A.tige(p, p.lerp(q, .55), r, mat, 8); A.tige(p.lerp(q, .5), q, r * .6, METAL, 8); A.tour(p.lerp(q, .5), q - p, [(-r * .4, r * 1.25), (r * .4, r * 1.25)], MOYEN, 10, .6); k = pied or r * 2.4; A.tour(q, (0, 0, 1), [(-r * .3, k), (r * .25, k), (r * .9, k * .4)], MOYEN, 10, .8)


def conteneurs(A, x0, y0, z0, nx, ny, nz, l=(62, 26, 26), g=1, mats=(BLANC, PEINTURE, CLAIR, FONCE), j=3, plein=.86):
    """Pile de conteneurs, avec nervures."""
    r = random.Random(g)
    for i in range(nx):
        for k in range(ny):
            h = nz if r.random() < plein else max(0, nz - r.randint(1, nz))
            for m in range(h):
                x, y, z = x0 + i * (l[0] + j), y0 + k * (l[1] + j), z0 + m * (l[2] + .6); c = r.choice(mats); A.boite(x, x + l[0], y, y + l[1], z, z + l[2], c, 0, r.uniform(-1, 1)); F = plan(A, z + l[2], 1); m == h - 1 and [F.plaque(x + l[0] * a, x + l[0] * (a + .1), y + 1.5, y + l[1] - 1.5, .9, c, 0) for a in (.1, .45, .8)]


def aire(A, c, r, n=12, lettre="H"):
    """Aire de poser : disque, couronne, lettre et feux."""
    x, y, z = c; A.tour(c, (0, 0, 1), [(-14, r * .86), (-4, r), (4, r)], CLAIR, 24, 1); F = plan(A, z + 4, 1); F.pilule(x, y, r * 1.84, r * 1.84, 1, FONCE, 0, 6); A.tour((x, y, z + 4), (0, 0, 1), [(0, r * .74), (2, r * .74), (2, r * .66), (0, r * .66)], PEINTURE, 28, ouvert=True); k = r * .3; [F.plaque(x + a, x + b, y + c0, y + d, 2, BLANC, 0) for a, b, c0, d in ((-k, k, -k * .8, -k * .45), (-k, k, k * .45, k * .8), (-k * .18, k * .18, -k * .5, k * .5))]; feux(A, [(x + r * .95 * math.cos(t), y + r * .95 * math.sin(t), z + 4) for t in (2 * math.pi * i / 8 for i in range(8))], max(2.5, r * .025), JAUNE)
