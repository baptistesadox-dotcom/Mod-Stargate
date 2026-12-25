"""Pieces des grandes bases stellaires : etages polygonaux blindes, fuselages par sections, gueules de hangar, dans le style acier."""
from armement import *


def reg(n, r, ph=.5, c=(0, 0)): return [(c[0] + r * math.cos(2 * math.pi * (i + ph) / n), c[1] + r * math.sin(2 * math.pi * (i + ph) / n)) for i in range(n)]
def debout(A, F): return Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900))


def vetir(F, g=1, fen=(), t=1.5, plein=.5, n=None):
    """Blindage et rangs de fenetres (hauteurs 0-1) sur une paroi."""
    if F.L < 30 or F.H < 14: return
    L = [F.H * h for h in fen] if F.L > 70 else []; peau2(F, g, sauf=tuple((8, F.L - 8, y - 5.5 * t, y + 5.5 * t) for y in L), n=n, t=t); [fenetres(F, 14, F.L - 14, y, 4.6 * t, 9.5 * t, g * 3 + int(y), plein) for y in L]


def etage(A, P, z0, z1, ret=0, mat=CLAIR, g=1, fen=(.5,), t=1.5, plein=.5, sauf=()):
    """Etage polygonal, retreci de ret vers le haut (ou vers z1). Rend ses parois, x le long du bord, y vers z1."""
    Q = rentrer(P, ret) if ret else P; A.empiler([[(*p, z0) for p in P], [(*q, z1) for q in Q]], mat, 1); n = len(P); s = 1 if sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)) > 0 else -1; R = []
    for i in range(n):
        a, b, c, d = P[i], P[(i + 1) % n], Q[(i + 1) % n], Q[i]; m = Vector(((a[0] + b[0]) / 2 + (b[1] - a[1]) * s * 99, (a[1] + b[1]) / 2 - (b[0] - a[0]) * s * 99, (z0 + z1) / 2)); F = Paroi(A, (*a, z0), (*b, z0), (*c, z1), (*d, z1), m); R.append(F); i in sauf or vetir(F, g + i, fen, t, plein)
    return R


def sec(x, *d, y=0): return (x, [(y + a, b) for a, b in sym(list(d))])


def fuselage(A, S, mat=CLAIR, g=1, t=1.5, fen={}, sauf=(), plein=.5, mats=None):
    """Volume par sections (x, [(y, z)]), blinde partout. fen = {numero de cote: hauteurs}. sauf = {(troncon, cote)}."""
    A.enfilade(S, mat, 1); n = len(S[0][1])
    for k, ((x0, P), (x1, Q)) in enumerate(zip(S, S[1:])):
        cy = sum(p[0] for p in P) / n; cz = sum(p[1] for p in P) / n
        for i in range(n):
            j = (i + 1) % n; a, b, c, d = P[i], Q[i], Q[j], P[j]; ny, nz = -(d[1] - a[1]), d[0] - a[0]; my, mz = (a[0] + d[0]) / 2, (a[1] + d[1]) / 2; q = 1 if ny * (my - cy) + nz * (mz - cz) > 0 else -1
            if (k, i) in sauf or math.dist(a, d) < 24: continue
            vetir(Paroi(A, (x0, *a), (x1, *b), (x1, *c), (x0, *d), ((x0 + x1) / 2, my + ny * q * 99, mz + nz * q * 99)), g + k * 17 + i, fen.get(i, ()), t, plein)


def gueule(A, x, w, z0, z1, pont=130, k=1.0, volets=4):
    """Entree de hangar dans un plan x, ouverte vers -X (repere local) : cadre, volets, eclairage, avancee."""
    F = bout(A, x, -1); F.cadre(-w, w, z0, z1, 24 * k, 18 * k, MOYEN, SOMBRE, 0); F.plaque(-w + 22 * k, w - 22 * k, z0 + 18 * k, z0 + 28 * k, 20 * k, ORANGE, 0); p = 2 * w / volets; [F.plaque(-w + (i + .18) * p, -w + (i + .82) * p, z1 - 36 * k, z1 - 29 * k, 22 * k, JAUNE, 0) for i in range(volets)]; [F.plaque(-w + i * p - 3 * k, -w + i * p + 3 * k, z0 + 22 * k, z1 - 38 * k, 11 * k, METAL, 0) for i in range(1, volets)]; [projecteur(A, (x - 18 * k, y, z1 + 18 * k), (-1, 0, -.4), 8 * k) for y in (-w * .6, w * .6)]
    if pont: A.boite(x - pont, x, -w * .94, w * .94, z0 - 20 * k, z0 - 4 * k, MOYEN, .8); T = plan(A, z0 - 4 * k, 1); [T.plaque(x - pont + 8, x - 10, y - 2, y + 2, 1.6, BLANC, 0) for y in (-w * .62, w * .62)]; [feu(A, (x - pont + 6, y, z0 - 2 * k), 6 * k) for y in (-w * .9, w * .9)]


def cellules(A, x0, y0, z, nx=3, ny=5, c=50, j=6):
    """Champ de cellules de missiles sur un toit."""
    A.boite(x0 - 16, x0 + nx * (c + j) + 10, y0 - 16, y0 + ny * (c + j) + 10, z - 6, z + 24, MOYEN, .8); T = plan(A, z + 24, 1)
    for a in range(nx):
        for b in range(ny): x, y = x0 + a * (c + j), y0 + b * (c + j); T.plaque(x, x + c, y, y + c, 7, CLAIR if (a + b) % 4 else MOYEN, .6); T.plaque(x + c * .18, x + c * .82, y + c * .18, y + c * .82, 10, FONCE if (a * b) % 3 == 1 else CLAIR, .4)


def dome_radar(A, p, a, mat=BLANC, s=1): A.tour(p, (0, 0, s), [(0, a), (a * .5, a), (a * 1.1, a * .85), (a * 1.6, a * .45), (a * 1.72, a * .1)], mat, 18)


def passerelle(A, c, r, z0, h=52, n=8, g=1):
    """Etage vitre d'une tour de commandement."""
    x, y = c; A.empiler([[(*p, z) for p in reg(n, q, .5, c)] for z, q in ((z0, r * .9), (z0 + h * .24, r), (z0 + h, r * 1.06), (z0 + h * 1.3, r * .96))], CLAIR, 1); P = reg(n, r * 1.03, .5, c)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; m = ((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y); F = Paroi(A, (*a, z0 + h * .3), (*b, z0 + h * .3), (*b, z0 + h * .92), (*a, z0 + h * .92), (x + m[0] * 99, y + m[1] * 99, z0)); F.plaque(4, F.L - 4, 0, F.H, 3, SOMBRE, 0); q = max(2, int(F.L / 26)); [F.plaque(6 + k * (F.L - 12) / q + 2, 6 + (k + 1) * (F.L - 12) / q - 2, F.H * .16, F.H * .84, 4.4, VITRE if (k * 3 + i * 5 + g) % 4 else FONCE, 0) for k in range(q)]
