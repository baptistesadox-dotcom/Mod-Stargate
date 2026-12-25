"""Base stellaire Hades : citadelle verticale (choisie le 25/12/2026). Fut central, quatre boucliers en ailes, plateau d appontage a mi-hauteur, petites tourelles au sommet des boucliers."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from bastion import *
import acier, bastion
# Base agrandie le 25/12/2026 : plaques, fenetres et chasseurs gares plus petits, pour garder l'echelle des vaisseaux.
FIN = .72
if not hasattr(acier, 'peau2_o'): acier.peau2_o, acier.fenetres_o = acier.peau2, acier.fenetres
def _peau(F, g=1, m=4, sauf=(), n=None, t=1): acier.peau2_o(F, g, m, sauf, n, t * FIN)
def _fen(F, x0, x1, y, g=4.6, pas=9.5, graine=1, plein=.5, groupe=7): acier.fenetres_o(F, x0, x1, y, g * FIN, pas * FIN, graine, plein, groupe)
for _m in (acier, bastion): _m.peau2, _m.fenetres = _peau, _fen
HABIT = {**HABIT, 'tuile': 640}
P = lambda a, r: (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)))
KT, LT = .74, 215   # tourelles lourdes : echelle, longueur des tubes
LOURD = [(*P(a, 838), 990, a - 180) for a in (135, 225, 45, 315)]; TOITS = (180, 0, 90, 270); PDH = [(*P(a, 905), 250, a - 180) for a in TOITS]
MISS = [[(*P(a, 660 + i * 112), 282) for i in (0, 1)] for a in (180, 0)]
JEU = {'unites': ['tauri_starbase_hades'], 'k': .775, 'points': {'above': [[0, 0, 1790]], 'aura': [[0, 0, -1790]], 'ship_build': [[-1560, 0, 0]]}, 'armes': [[(x, y + d, z) for x, y, z in L for d in (-56, 56)] for L in MISS] + [bouches(h[:3], 1, h[3], KT, 3, LT) for h in LOURD] + [[monde(p[:3], 1, p[3], 1.7, (-90, 0, 46))] for p in PDH], 'hangar': [{'p': [-1240, 0, 120], 'rot': [1, 0, 0, 0, 1, 0, 0, 0, 1]}, {'p': [0, 1240, 120], 'rot': [0, 0, -1, 0, 1, 0, 1, 0, 0]}, {'p': [0, -1240, 120], 'rot': [0, 0, 1, 0, 1, 0, -1, 0, 0]}, {'p': [1240, 0, 120], 'rot': [-1, 0, 0, 0, 1, 0, 0, 0, -1]}], 'garder': ['exhaust']}


def construire():
    A = Acier(); A.miroir = False; N = 8
    # fut
    for k, (z0, z1, r0, r1, m, f) in enumerate(((-1420, -1240, 90, 170, MOYEN, (.5,)), (-1240, -900, 230, 300, CLAIR, (.2, .5, .8)), (-900, -420, 330, 430, CLAIR, (.12, .32, .52, .72, .9)), (-420, -130, 480, 520, MOYEN, (.25, .6)), (-130, 160, 560, 560, CLAIR, (.2, .5, .8)), (160, 420, 520, 470, CLAIR, (.25, .6)), (420, 860, 400, 340, CLAIR, (.12, .32, .52, .72, .9)), (860, 1080, 280, 240, MOYEN, (.3, .7)), (1080, 1230, 210, 200, CLAIR, (.3, .7)))): etage(A, reg(N, r0), z0, z1, (r0 - r1) * math.cos(math.pi / N), m, 800 + k * 11, f, 1.5, .6)
    passerelle(A, (0, 0), 270, 1230, 80, 8, 4); etage(A, reg(N, 190), 1334, 1390, 50, MOYEN, 910, (), 1.2); parabole(A, (-40, 40, 1480), (-.6, .3, .75), 130, 44, 28, nerv=12); A.tour((-40, 40, 1388), (0, 0, 1), [(0, 44), (70, 22)], MOYEN, 12); [mat_radio(A, p, q, 8) for p, q in (((90, 0, 1390), (96, 0, 1720)), ((10, -100, 1390), (14, -106, 1600)), ((0, 0, -1420), (0, 0, -1740)))]
    # cerclages techniques
    for z, r in ((-900, 372), (-420, 528), (420, 500), (860, 366)): etage(A, reg(N, r), z - 22, z + 22, 0, MOYEN, 920, (), 1)
    # plateau d appontage
    Q = reg(16, 1080); etage(A, Q, -60, 40, 0, CLAIR, 930, (.5,), 1.4, .6); etage(A, reg(16, 1000), -60, -130, 90, MOYEN, 950, (), 1.4)
    for i in range(16):
        a, b, c, d = Q[i], Q[(i + 1) % 16], *[(p[0] * .54, p[1] * .54) for p in (Q[(i + 1) % 16], Q[i])]; F = Paroi(A, (*a, 40), (*b, 40), (*c, 40), (*d, 40), (0, 0, 9e4)); blindage(F, 6, F.L - 6, 6, F.H - 6, 970 + i, (60, 150), (40, 90), (1, 3), 1.6, .04, mat=MOYEN if i % 4 in (1, 2) else CLAIR); garde(A, (a[0] * .985, a[1] * .985, 40), (b[0] * .985, b[1] * .985, 40), 16, 90, 1.6)
    for a in (0, 90, 180, 270):
        A.poser(a - 180); bloc(A, -1010, -500, -230, 230, 40, 250, 60, CLAIR, 1000 + a, 'hgda', {'a': ((40, 420, 20, 170),)}, (('g', .5, .55), ('d', .5, .55)), 1.5); gueule(A, -1011, 170, 58, 206, 210, 1, 4); T = plan(A, 40, 1); T.plaque(-1060, -1030, -200, 200, 4, ORANGE, 0); [feu(A, (-1200, y, 58), 7) for y in (-150, 150)]
        [f302(A, (x, s * y, 48), 180 + s * 30, .95) for s in (1, -1) for x, y in ((-900, 300), (-850, 345), (-800, 390))]; [A.boite(-700, -620, s * 270 - 24, s * 270 + 24, 40, 84, (MOYEN, ORANGE)[a % 180 == 0], .8) for s in (1, -1)]
        if a % 180 == 0: cellules(A, -800, -138, 256, 4, 5, 50)
        else: bloc(A, -800, -590, -110, 110, 246, 300, 20, MOYEN, 1020 + a, 'hgda', {}, (('a', .5, .6),), 1.1); [dome_radar(A, (x, y, 300), 34) for x, y in ((-740, -50), (-650, 50))]
    A.libre()
    # quatre boucliers
    Z = [(-1120, 660, 760, 40), (-860, 700, 930, 90), (-300, 760, 1240, 116), (300, 760, 1240, 116), (740, 720, 1040, 112), (860, 712, 976, 112), (930, 730, 946, 96)]
    for i, a in enumerate((45, 135, 225, 315)):
        A.poser(a); L = [[(r0, -t, z), (r1 - 60, -t, z), (r1, -t * .35, z), (r1, t * .35, z), (r1 - 60, t, z), (r0, t, z)] for z, r0, r1, t in Z]; A.empiler(L, CLAIR, 1); n = 6
        for k, (p, q) in enumerate(zip(L, L[1:])):
            for j in range(n):
                b = (j + 1) % n; m = (Vector(p[j]) + Vector(p[b]) + Vector(q[j]) + Vector(q[b])) / 4; o = {0: (0, -1, 0), 1: (1, -.9, 0), 2: (1, 0, 0), 3: (1, .9, 0), 4: (0, 1, 0), 5: (-1, 0, 0)}[j]; F = Paroi(A, p[j], p[b], q[b], q[j], m + Vector(o) * 9000); vetir(F, 1040 + i * 40 + k * 7 + j, {0: (.25, .75), 4: (.25, .75)}.get(j, ()) if k in (1, 2, 3) else (), 1.6, .5)
        for z in (-560, 0, 560): A.boite(790 if z == 0 else 740, 1246 if z == 0 else 1130, -132, 132, z - 26, z + 26, MOYEN, .8)
        for z, r in ((-640, 380), (560, 380)): bloc(A, r - 30, 780, -60, 60, z - 60, z + 60, 26, MOYEN, 1200 + i * 9 + (z > 0), 'hbgd', {}, (('g', .5, .55), ('d', .5, .55)), 1.2); poutre(A, (r, 0, z + 130), (760, 0, z + 210), 44, 70, 4)
        [tuyau(A, [(r, y, 460), (760, y, 460)], 9, m, 6, 120) for r, y, m in ((400, -30, BLANC), (400, 30, METAL))]; feu(A, (1244, 0, 330), 8); A.tour((838, 0, 926), (0, 0, 1), [(0, 100), (22, 116), (50, 116), (58, 108)], CLAIR, 24, .8); [garde(A, (762, s * 84, 930), (912, s * 84, 930), 14, 50, 1.4) for s in (1, -1)]; [(texte(A, 'HADES', (1190, 117, 120), (-1, 0, 0), 84, 330, 4, BLANC), texte(A, 'HADES', (860, -117, 120), (1, 0, 0), 84, 330, 4, BLANC)) for _ in (0,) if a in (135, 225, 45, 315)]; [A.boite(676, 700, y - 10, y + 10, -780, 860, METAL, 0) for y in (-40, 40)]
        A.libre()
    A.libre(); [tourelle_pd(A, p[:3], 1, p[3], 1.7) for p in PDH]; [tourelle_lourde(A, h[:3], 1, h[3], KT, 3, LT, 7 + i) for i, h in enumerate(LOURD)]
    return A
