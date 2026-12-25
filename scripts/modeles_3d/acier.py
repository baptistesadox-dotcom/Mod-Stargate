"""Structures orbitales realistes : acier fin, aretes vives, details a la meme echelle que les vaisseaux (k = .14 : une fenetre fait environ une unite de jeu)."""
from station import *
import commun
def texte(A, mot, o, u, haut, large, relief, mat=BLANC, v=(0, 0, 1)):
    """Nom peint sur une plaque a peine plus haute que le blindage ; courbes lisses."""
    u = Vector(u).normalized(); v = Vector(v).normalized(); n = u.cross(v); m = 3 + haut * .16; h = (5 if haut > 30 else 4.6) * max(1, haut / 56); F = Face(A, Vector(o), u, v); F.n = n; F.plaque(-m, large + m, -m, haut + m, h, MOYEN, .5, coupe=m * .5); commun.texte(A, mot, Vector(o) + n * h, u, haut, large, max(.6, relief * .4), mat, v=v, res=5)
s_ = lambda *c: tuple((v / 255 / 12.92) if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4 for v in c)
TEINTES = {'clair': (s_(150, 152, 155), .56, .34, 1, .8, 0), 'moyen': (s_(108, 111, 116), .58, .4, 1, .6, 0), 'fonce': (s_(56, 58, 63), .6, .42, .6, 0, 0), 'sombre': (s_(26, 27, 31), .7, .4, .7, 0, 0), 'metal': (s_(88, 89, 92), .46, .78, .15, 0, 0), 'blanc': (s_(182, 183, 180), .6, .08, .6, 0, 0), 'orange': (s_(98, 78, 46), .72, .1, .5, 0, 0), 'vert': (s_(17, 25, 48), .3, .5, .3, 0, 0), 'jaune': (s_(255, 206, 140), .5, 0, 0, 0, .8), 'vitre': (s_(255, 214, 156), .35, 0, 0, 0, .7)}
HABIT = {'teintes': TEINTES, 'tuile': 520, 'salete': .3, 'reduits': {METAL: .4, ORANGE: .45}}


class Acier(Station):
    """Aretes vives : biseau minuscule, aucune surface arrondie entre deux pans."""
    def __init__(self): super().__init__(); self.vif = 28
    def fermer(self, bm, mat, biseau=0.0, ton=None, *a, **k): super().fermer(bm, mat, min(biseau, .7) if k.get('oriente') else min(biseau, 1.1), ton, *a, **k)


def barre(A, p, q, r, mat=METAL, n=4): p, q = Vector(p), Vector(q); A.tour(p, q - p, [(0, r), ((q - p).length, r)], mat, n, 0, None, True)


def poutre(A, p, q, w=40, pas=80, r=2.6, mat=METAL, h=None, haut=None, croix=2):
    """Poutre treillis fine : 4 membrures carrees, montants, diagonales sur 2 ou 4 faces."""
    p, q = Vector(p), Vector(q); d = q - p; L = d.length; d /= L; s = Vector(haut) if haut else Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0)); v = (s - d * s.dot(d)).normalized(); u = d.cross(v); h = h or w; m = max(1, round(L / pas)); C = [u * a * w / 2 + v * b * h / 2 for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]; [barre(A, p + c, q + c, r, mat) for c in C]
    for i in range(m + 1):
        o = p + d * L * i / m
        for j in range(4):
            barre(A, o + C[j], o + C[(j + 1) % 4], r * .62, mat)
            if i < m and (croix == 4 or j % 2): a, b = (j, (j + 1) % 4) if (i + j) % 2 else ((j + 1) % 4, j); barre(A, o + C[a], o + d * L / m + C[b], r * .55, mat)


def portique(A, x, P, e=84, l=56, r=4.4, pas=88, mat=METAL):
    """Membrure en treillis qui suit P = [(y, z)] ; e = epaisseur vers l'interieur, l = largeur en X. Rend la ligne interieure."""
    N = []
    for i, p in enumerate(P):
        d = [Vector((P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1])).normalized() for j in (i - 1, i) if 0 <= j < len(P) - 1]; m = [Vector((-t.y, t.x)) for t in d]; s = sum(m, Vector((0, 0))).normalized(); N.append((p[0] + s.x * e / max(.5, s.dot(m[0])), p[1] + s.y * e / max(.5, s.dot(m[0]))))
    for a, b, c, d in zip(P, P[1:], N, N[1:]):
        for sx in (-l / 2, l / 2): barre(A, (x + sx, *a), (x + sx, *b), r, mat); barre(A, (x + sx, *c), (x + sx, *d), r, mat)
        n = max(1, round(math.dist(a, b) / pas)); f = lambda u, v, t: (lerp(u[0], v[0], t), lerp(u[1], v[1], t))
        for i in range(n):
            t, w = i / n, (i + 1) / n; o0, i0, o1, i1 = f(a, b, t), f(c, d, t), f(a, b, w), f(c, d, w)
            for sx in (-l / 2, l / 2): barre(A, (x + sx, *o0), (x + sx, *i0), r * .55, mat); barre(A, (x + sx, *(o0 if i % 2 else i0)), (x + sx, *(i1 if i % 2 else o1)), r * .5, mat)
            barre(A, (x - l / 2, *o0), (x + l / 2, *o0), r * .55, mat); barre(A, (x - l / 2, *i0), (x + l / 2, *i0), r * .55, mat)
    return N


def garde(A, p, q, h=13, pas=44, r=.8, mat=METAL):
    """Garde-corps."""
    p, q = Vector(p), Vector(q); z = Vector((0, 0, h)); n = max(1, round((q - p).length / pas)); [barre(A, p + z * k, q + z * k, r, mat, 3) for k in (1, .55)]; [barre(A, p.lerp(q, i / n), p.lerp(q, i / n) + z, r, mat, 3) for i in range(n + 1)]


def tuyau(A, P, r=4, mat=METAL, n=6, colliers=0):
    P = [Vector(p) for p in P]; [barre(A, p, q, r, mat, n) for p, q in zip(P, P[1:])]
    if colliers: [A.tour(p.lerp(q, (i + .5) / m), q - p, [(-r * .4, r * 1.35), (r * .4, r * 1.35)], MOYEN, n) for p, q in zip(P, P[1:]) for m in (max(1, int((q - p).length / colliers)),) for i in range(m)]


def projecteur(A, p, d, r=5):
    p, d = Vector(p), Vector(d).normalized(); A.tour(p, d, [(-r * 1.6, r * .6), (0, r)], FONCE, 6); A.tour(p, d, [(0, r * .8), (r * .12, r * .7)], JAUNE, 6)


def feu(A, p, r=2.6, mat=ROUGE): A.tour(p, (0, 0, 1), [(-r * .5, r * 1.3), (0, r), (r, r * .5)], mat, 6)


def fenetres(F, x0, x1, y, g=4.6, pas=9.5, graine=1, plein=.5, groupe=7):
    """Ligne de petites fenetres par groupes, certaines eteintes."""
    r = random.Random(graine); x = x0; F.plaque(x0 - 3, x1 + 3, y - g * .95, y + g * .95, .8, FONCE, 0)
    while x < x1 - pas:
        allume = r.random() < plein
        for i in range(r.randint(2, groupe)):
            if x > x1 - pas: break
            if r.random() < .88: F.plaque(x + 1, x + pas * .66, y - g * .42, y + g * .42, 1.3, VITRE if allume and r.random() < .85 else SOMBRE, 0)
            x += pas
        x += pas * r.choice((1, 1, 2, 4))


def peau(F, g=1, m=3, l=(26, 92), t=(12, 38), h=(.8, 3.2), sauf=(), n=0, **k):
    """Blindage fin et petits equipements."""
    blindage(F, m, F.L - m, m, F.H - m, g, l, t, h, 1.1, .1, sauf, **k); semer(F, m + 4, F.L - m - 4, m + 4, F.H - m - 4, n or int(F.L * F.H / 5200), g + 77, (4, 17), (2, 7), (MOYEN, FONCE, CLAIR, METAL)) if F.L > 60 and F.H > 26 else None


def volume(A, x0, x1, y0, y1, z0, z1, k=14, mat=CLAIR, g=1, faces='hbgdav', sauf={}, sym=False):
    """Bloc a pans coupes, habille sur les faces demandees (h haut, b bas, g +Y, d -Y, a avant, v arriere). Rend les reperes."""
    A.enfilade([(x0, octo(y0, y1, z0, z1, k)), (x1, octo(y0, y1, z0, z1, k))], mat, 1); R = {'h': Paroi(A, (x0, y0 + k, z1), (x1, y0 + k, z1), (x1, y1 - k, z1), (x0, y1 - k, z1), (x0, y0, 9e4)), 'b': Paroi(A, (x0, y0 + k, z0), (x1, y0 + k, z0), (x1, y1 - k, z0), (x0, y1 - k, z0), (x0, y0, -9e4)), 'g': Paroi(A, (x0, y1, z0 + k), (x1, y1, z0 + k), (x1, y1, z1 - k), (x0, y1, z1 - k), (x0, 9e4, z0)), 'd': Paroi(A, (x0, y0, z0 + k), (x1, y0, z0 + k), (x1, y0, z1 - k), (x0, y0, z1 - k), (x0, -9e4, z0)), 'a': Paroi(A, (x0, y0 + k, z0), (x0, y1 - k, z0), (x0, y1 - k, z1), (x0, y0 + k, z1), (-9e4, y0, z0)), 'v': Paroi(A, (x1, y0 + k, z0), (x1, y1 - k, z0), (x1, y1 - k, z1), (x1, y0 + k, z1), (9e4, y0, z0))}
    [peau(R[f], g * 13 + i, sauf=sauf.get(f, ())) for i, f in enumerate(faces)]; return R


def module_vie(A, p, q, r=46, g=1, mat=BLANC):
    """Module pressurise de type station : virole, cerclages, sas aux bouts, protections, deux rangs de hublots."""
    p, q = Vector(p), Vector(q); L = (q - p).length; d = (q - p) / L; A.tour(p, d, [(0, r * .42), (r * .2, r * .46), (r * .22, r * .8), (r * .4, r), (L - r * .4, r), (L - r * .22, r * .8), (L - r * .2, r * .46), (L, r * .42)], mat, 18); n = max(2, int(L / (r * 1.1))); [A.tour(p + d * lerp(r * .5, L - r * .5, i / n), d, [(-1.6, r * 1.035), (1.6, r * 1.035)], MOYEN, 18) for i in range(n + 1)]; a, u, w = repere(d); R = random.Random(g)
    for i in range(n):
        for j in range(6):
            t = 2 * math.pi * (j + R.random() * .4) / 6; o = p + d * lerp(r * .5, L - r * .5, (i + .5) / n); e = u * math.cos(t) + w * math.sin(t); F = Face(A, o + e * r * .985, d, e.cross(d)); F.n = e; m = R.random(); s = L / n * .3
            if m < .4: F.plaque(-s, s, -r * .2, r * .2, 2, R.choice((mat, MOYEN, FONCE)), .4)
            elif m < .66: [F.plaque(x - 2.6, x + 2.6, -2.2, 2.2, 1.6, VITRE if R.random() < .7 else SOMBRE, 0) for x in (-9, 0, 9)]
            elif m < .8: F.plaque(-s * .6, s * .2, -r * .12, r * .16, 6, METAL, .5)


def cuve(A, c, r, mat=BLANC):
    A.tour((c[0], c[1], c[2] - r), (0, 0, 1), [(r - r * math.cos(t), max(.6, r * math.sin(t))) for t in (math.pi * i / 10 for i in range(11))], mat, 18); A.tour((c[0], c[1], c[2] - 2), (0, 0, 1), [(0, r * 1.03), (4, r * 1.03)], METAL, 18)


def bras_fin(A, P, r=8, outil=JAUNE):
    """Bras de soudage mince, deux tubes paralleles par segment."""
    P = [Vector(p) for p in P]
    for i, (p, q) in enumerate(zip(P, P[1:])):
        d = (q - p).normalized(); s = d.cross(Vector((1, 0, 0))); s = (s if s.length > .1 else d.cross(Vector((0, 0, 1)))).normalized(); w = d.cross(s); k = r * (1 - .22 * i); [barre(A, p + w * a * k * .7, q + w * a * k * .7, k * .32, METAL if i else ORANGE) for a in (1, -1)]; m = max(2, int((q - p).length / (k * 4))); [barre(A, p.lerp(q, j / m) + w * k * .7 * (1 if j % 2 else -1), p.lerp(q, (j + 1) / m) - w * k * .7 * (1 if j % 2 else -1), k * .16, METAL, 3) for j in range(m)]; A.tour(p - w * k * 1.1, w, [(0, k * .85), (k * 2.2, k * .85)], FONCE, 10); barre(A, p.lerp(q, .1) + s * k * .5, p.lerp(q, .6) + s * k * .3, k * .3, MOYEN, 6)
    d = (P[-1] - P[-2]).normalized(); A.tour(P[-1], d, [(-r * .3, r * .55), (r * .7, r * .5), (r * 1.2, r * .16), (r * 2, r * .12)], FONCE, 8); outil is not None and A.tour(P[-1] + d * r * 2, d, [(0, r * .12), (r * .2, r * .06)], outil, 5)


def decaler(P, e):
    """Ligne brisee decalee de e vers sa gauche."""
    N = []
    for i, p in enumerate(P): d = [Vector((P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1])).normalized() for j in (i - 1, i) if 0 <= j < len(P) - 1]; m = [Vector((-t.y, t.x)) for t in d]; s = sum(m, Vector((0, 0))).normalized(); k = e / max(.5, s.dot(m[0])); N.append((p[0] + s.x * k, p[1] + s.y * k))
    return N


def ruban(A, x, O, I, l, mat): A.empiler([[(x - l / 2, *o), (x + l / 2, *o), (x + l / 2, *q), (x - l / 2, *q)] for o, q in zip(O, I)], mat, 0, .1)


def membrure(A, x, P, e=84, l=48, pas=104, mat=CLAIR):
    """Poutre pleine en I qui suit P : deux semelles, ame evidee, raidisseurs."""
    a, b, c = decaler(P, 8), decaler(P, e - 8), decaler(P, e); ruban(A, x, P, a, l, mat); ruban(A, x, b, c, l, mat); ruban(A, x, a, b, 11, MOYEN)
    for p, q, r, s in zip(a, a[1:], b, b[1:]):
        n = max(1, round(math.dist(p, q) / pas)); f = lambda u, v, t: Vector((x, lerp(u[0], v[0], t), lerp(u[1], v[1], t)))
        for i in range(n):
            t, w = i / n, (i + 1) / n; o0, i0, o1, i1 = f(p, q, t), f(r, s, t), f(p, q, w), f(r, s, w); d = (o1 - o0).normalized() * 3; X = Vector((l / 2 - 4, 0, 0)); A.prisme([o0 - d - X, o0 + d - X, i0 + d - X, i0 - d - X], X * 2, MOYEN, 0); g = lambda u, v: o0.lerp(o1, u).lerp(i0.lerp(i1, u), v)
            if (o1 - o0).length > 40: [A.prisme([y + Vector((sx * 5.4, 0, 0)) for y in (g(.2, .22), g(.8, .22), g(.8, .78), g(.2, .78))], (sx * .7, 0, 0), SOMBRE, 0) for sx in (1, -1)]
    return c


def chemin(A, x0, x1, y0, y1, z, g=1, cote=-1, n=30, pas=70, long='x'):
    """Passerelle : platelage, longerons, garde-corps, equipements."""
    A.boite(x0, x1, y0, y1, z - 5, z, FONCE, 0); A.boite(x0, x1, y0, y0 + 4, z - 11, z + 1, METAL, 0); A.boite(x0, x1, y1 - 4, y1, z - 11, z + 1, METAL, 0); y = y0 + 2 if cote < 0 else y1 - 2; garde(A, (x0, y, z), (x1, y, z), 14, pas, 1.1); T = plan(A, z, 1); a, b = (y0 + 20, y1 - 3) if cote < 0 else (y0 + 3, y1 - 20); semer(T, x0 + 10, x1 - 10, a, b, n, g, (9, 32), (6, 24), (MOYEN, CLAIR, FONCE, METAL, ORANGE))


def peau2(F, g=1, m=4, sauf=(), n=None, t=1):
    """Blindage moyen ; t agrandit les plaques des grandes structures."""
    blindage(F, m, F.L - m, m, F.H - m, g, (44 * t, 140 * t), (20 * t, 58 * t), (1.2, 4.2 * t ** .5), 1.3, .1, sauf); semer(F, m + 6, F.L - m - 6, m + 6, F.H - m - 6, int(F.L * F.H / 9000 / t ** 2) if n is None else n, g + 77, (5 * t, 20 * t), (3, 9 * t ** .5), (MOYEN, FONCE, CLAIR, METAL)) if F.L > 60 and F.H > 26 else None


def bloc(A, x0, x1, y0, y1, z0, z1, k=14, mat=CLAIR, g=1, faces='hgdav', sauf={}, fen=(), t=1):
    """Volume a pans coupes, blinde. fen = [(face, hauteur 0-1, remplissage)] : lignes de fenetres."""
    R = volume(A, x0, x1, y0, y1, z0, z1, k, mat, g, '')
    for i, f in enumerate(faces):
        F = R[f]; L = [(F.H * h, p) for c, h, p in fen if c == f]; peau2(F, g * 13 + i, sauf=tuple(sauf.get(f, ())) + tuple((10, F.L - 10, y - 5.5 * t, y + 5.5 * t) for y, p in L), t=t); [fenetres(F, 14, F.L - 14, y, 4.6 * t, 9.5 * t, graine=g * 7 + i + int(y), plein=p) for y, p in L]
    return R
