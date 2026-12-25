"""Armes et equipements des structures de defense, dans le style acier."""
from acier import *


def poser(A, p, s=1, cap=0, k=1.0):
    """Repere local : canons vers -X, dessus vers +Z ; s = -1 pose tete en bas ; cap = rotation en degres."""
    A.T = Matrix.Translation(p) @ Matrix.Rotation(math.radians(cap), 4, 'Z') @ (Matrix.Rotation(math.pi, 4, 'X') if s < 0 else Matrix.Identity(4)) @ Matrix.Scale(k, 4)


def monde(p, s, cap, k, q):
    """Position dans le repere general d'un point q du repere local (bouches des armes)."""
    t = math.radians(cap); x, y, z = q[0] * k, q[1] * s * k, q[2] * s * k; return [round(p[0] + x * math.cos(t) - y * math.sin(t), 1), round(p[1] + x * math.sin(t) + y * math.cos(t), 1), round(p[2] + z, 1)]


def tube(A, x, y, z, L, r=9, frein=True):
    """Canon vers -X : berceau, manchon, tube, frein de bouche."""
    A.boite(x - L * .22, x + 10, y - r * 1.9, y + r * 1.9, z - r * 1.5, z + r * 1.7, MOYEN, 1); A.boite(x - L * .5, x - L * .2, y - r * 1.25, y + r * 1.25, z + r * .5, z + r * 1.35, METAL, 0); A.tour((x, y, z), (-1, 0, 0), [(0, r * 1.3), (L * .34, r * 1.3), (L * .36, r), (L * .62, r * .92), (L, r * .8)], METAL, 12)
    if frein: A.tour((x - L, y, z), (-1, 0, 0), [(-r * 2.6, r * 1.3), (-r * 1.7, r * 1.3), (-r * 1.6, r), (-r * 1.1, r), (-r, r * 1.3), (0, r * 1.3), (0, r * .55), (-r * 1.4, r * .5)], FONCE, 12)


def tourelle_lourde(A, p, s=1, cap=0, k=1.0, n=2, L=360, g=1):
    """Tourelle blindee a n tubes. Bouches : bouches(...)."""
    poser(A, p, s, cap, k); A.tour((0, 0, 0), (0, 0, 1), [(-6, 128), (10, 128), (12, 118), (20, 118)], MOYEN, 24, .5); A.tour((0, 0, 18), (0, 0, 1), [(0, 104), (8, 104)], FONCE, 24)
    B = [(-150, -62), (-86, -112), (84, -118), (150, -78), (150, 78), (84, 118), (-86, 112), (-150, 62)]; H = [(-104, -46), (-62, -84), (74, -92), (124, -60), (124, 60), (74, 92), (-62, 84), (-104, 46)]; M = [(-158, -66), (-90, -120), (86, -126), (158, -82), (158, 82), (86, 126), (-90, 120), (-158, 66)]
    A.empiler([[(x, y, 26) for x, y in B], [(x, y, 52) for x, y in M], [(x, y, 104) for x, y in H]], CLAIR, 1); T = plan(A, 104, 1); blindage(T, -56, 116, -56, 56, g, (24, 64), (16, 34), (1.4, 5)); A.boite(-58, 20, 44, 78, 100, 122, MOYEN, 1); A.boite(-62, -57, 50, 72, 106, 118, SOMBRE, 0); A.tour((86, -34, 104), (0, 0, 1), [(0, 20), (6, 20), (9, 14)], MOYEN, 12)
    for q in (1, -1): F = Paroi(A, (-86, q * 116, 50), (84, q * 122, 50), (76, q * 90, 104), (-64, q * 84, 104), (0, q * 900, 200)); F.plaque(8, F.L * .45, 6, F.H - 6, 4, CLAIR, .5); F.plaque(F.L * .5, F.L - 10, 6, F.H - 6, 3, MOYEN, .5); A.boite(20, 78, min(q * 116, q * 138), max(q * 116, q * 138), 34, 64, MOYEN, 1)
    A.enfilade([(-176, octo(-54 - 12 * (n > 2), 54 + 12 * (n > 2), 40, 84, 8)), (-96, octo(-70, 70, 34, 96, 10))], MOYEN, 1)
    for i in range(n): tube(A, -170, (i - (n - 1) / 2) * (96 / max(1, n - 1)), 62, L)
    A.boite(140, 168, -50, 50, 44, 88, FONCE, 1); A.libre()


def bouches(p, s, cap, k, n=2, L=360): return [monde(p, s, cap, k, (-170 - L - 6, (i - (n - 1) / 2) * (96 / max(1, n - 1)), 62)) for i in range(n)]


def tourelle_pd(A, p, s=1, cap=0, k=1.0):
    """Defense rapprochee : affut, canon rotatif, radome blanc."""
    poser(A, p, s, cap, k); A.tour((0, 0, 0), (0, 0, 1), [(-4, 30), (8, 30), (10, 24), (18, 22)], MOYEN, 14, .5); [A.prisme([(-14, y, 16), (16, y, 16), (10, y, 66), (-8, y, 66)], (0, 5, 0), CLAIR, 0) for y in (-24, 19)]; A.boite(-20, 26, -17, 17, 34, 62, MOYEN, 1); A.tour((4, 0, 62), (0, 0, 1), [(0, 16), (4, 17), (30, 17), (42, 12), (47, 4)], BLANC, 14); A.tour((-20, 0, 46), (-1, 0, 0), [(0, 10), (16, 10), (18, 7), (58, 6.4), (58, 8), (66, 8), (66, 3)], METAL, 10); A.boite(26, 40, -13, 13, 36, 58, FONCE, .6); A.libre()


def bouche_pd(p, s, cap, k): return monde(p, s, cap, k, (-90, 0, 46))


def fusees(A, p, d, r=9, n=4):
    """Bloc de petites fusees de controle."""
    p, d = Vector(p), Vector(d).normalized(); a, u, w = repere(d); A.boite(p.x - r * 1.6, p.x + r * 1.6, p.y - r * 1.6, p.y + r * 1.6, p.z - r * 1.6, p.z + r * 1.6, MOYEN, .8); [A.tour(p + v * r * 1.4, v, [(0, r * .4), (r * .3, r * .4), (r * 1.4, r * .8), (r * 1.4, r * .6), (r * .4, r * .25)], METAL, 10) for v in (u, -u, w, -w, a)[:n]]


def aile(A, x, y0, s, L, H, n=3, incl=.3, z=0, g=1):
    """Aile solaire : articulation, mat en treillis, n volets de cellules."""
    A.tour((x, y0, z), (0, s, 0), [(0, 24), (16, 24), (18, 17), (54, 17)], MOYEN, 14, .6); y = y0 + 54 * s; e = L / n
    for i in range(n): solaire(A, (x, y + s * (i * e + 10), z), (0, s, 0), (1, 0, incl), e - 16, H, 6, 6, 3.4); A.boite(x - H * .34, x + H * .34, min(y + s * i * e, y + s * (i * e + 10)), max(y + s * i * e, y + s * (i * e + 10)), z - 4 , z + 4, METAL, 0)
    barre(A, (x, y, z - 6), (x, y + s * L, z - 6), 3.2, METAL); feu(A, (x, y + s * L, z + 4), 3.4)


def panneau_radar(A, F, x0, x1, y0, y1): F.cadre(x0, x1, y0, y1, 7, 6, MOYEN, FONCE, 0); n = max(2, int((x1 - x0) / 16)); m = max(2, int((y1 - y0) / 16)); a, b = (x1 - x0 - 16) / n, (y1 - y0 - 16) / m; [F.plaque(x0 + 8 + i * a + 1, x0 + 8 + (i + 1) * a - 1, y0 + 8 + j * b + 1, y0 + 8 + (j + 1) * b - 1, 2.4, MOYEN, 0) for i in range(n) for j in range(m)]
