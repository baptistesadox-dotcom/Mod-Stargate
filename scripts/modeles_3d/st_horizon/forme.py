"""Super-canon Horizon : deux rails geants, anneaux d acceleration, chambre blindee, condensateurs lateraux, ilot de tir."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 620}
PD = [(1150, 700, 262, 180), (1150, -700, 262, 180), (430, 700, 262, 0), (430, -700, 262, 0)]
JEU = {'unites': ['tauri_orbital_horizon_cannon'], 'k': .22, 'cz': 131, 'armes': [[bouche_pd(p[:3], 1, p[3], 1.8)] for p in PD], 'points': {'ability.0': [[-2430, 0, 40]], 'ability.1': [[-2430, 70, -20]], 'ability.2': [[-2430, -70, -20]]}}


def construire():
    A = Acier(); A.miroir = False
    # rails : deux poutres blindees haut et bas, vide au milieu
    for s in (1, -1):
        z0, z1 = (86, 236) if s > 0 else (-236, -86); bloc(A, -2300, 260, -210, 210, z0, z1, 46, CLAIR, 900 + 5 * (s > 0), 'gd' + ('h' if s > 0 else 'b'), {}, (('g', .5, .35), ('d', .5, .35)), 1.9); A.enfilade([(-2420, octo(-120, 120, z0 + 24, z1 - 24, 30)), (-2300, octo(-190, 190, z0 + 6, z1 - 6, 44))], MOYEN, 1)
        A.boite(-2290, 260, -120, 120, min(62 * s, 90 * s), max(62 * s, 90 * s), METAL, 0); T = plan(A, 238 * s, s); T.cadre(-2150, 60, -70, 70, 12, 12, MOYEN, SOMBRE, 0); [T.plaque(-2130 + i * 74, -2092 + i * 74, -54, 54, 10, METAL if i % 4 else MOYEN, 0) for i in range(29)]
    for y in (1, -1): [barre(A, (-2280, 176 * y, z), (260, 176 * y, z), 9, METAL, 6) for z in (50, -50)]; [A.boite(x - 14, x + 14, min(150 * y, 196 * y), max(150 * y, 196 * y), -88, 88, MOYEN, 0) for x in range(-2200, 260, 164)]
    # anneaux d acceleration
    for k, x in enumerate((-1980, -1560, -1140, -720, -300, 120)):
        P = octo(-300, 300, -320, 320, 110); I = octo(-216, 216, -242, 242, 60); f = lambda q, x_: [(x_, y, z) for y, z in q]; A.empiler([f(I, x - 62), f(P, x - 62), f(P, x + 62), f(I, x + 62), f(I, x - 62)][:4], CLAIR if k % 2 else MOYEN, 0, .1) if False else None
        for (a, b), (c, d) in zip(zip(P, P[1:] + P[:1]), zip(I, I[1:] + I[:1])): A.prisme([(x - 62, *a), (x - 62, *b), (x - 62, *d), (x - 62, *c)], (124, 0, 0), CLAIR if k % 2 else MOYEN, .9); G = facette(A, x - 58, x + 58, a, b, (0, 0)); G.L > 60 and G.H > 60 and (G.plaque(8, G.L - 8, 10, G.H - 10, 6, CLAIR, .8), G.plaque(G.L * .475, G.L * .525, G.H * .24, G.H * .76, 9, BLEU if k % 2 == 0 else FONCE, 0))
        [feu(A, (x, 0, 328), 7)]
    # reseaux le long des rails
    [tuyau(A, [(-2200, y, z), (280, y, z)], q, m, 6, 210) for y, z, q, m in ((226, 196, 13, BLANC), (226, 160, 9, METAL), (-226, 196, 13, METAL), (-226, 164, 9, ORANGE), (226, -180, 13, METAL), (-226, -180, 13, BLANC))]
    # chambre et culasse
    bloc(A, 240, 1500, -470, 470, -360, 360, 130, CLAIR, 920, 'hbgda', {'h': ((330, 900, 200, 560),)}, (('g', .16, .45), ('g', .86, .5), ('d', .16, .45), ('d', .86, .5), ('a', .9, .5)), 1.9); bloc(A, 1500, 1900, -360, 360, -280, 280, 100, MOYEN, 930, 'hbgdv', {'v': ((130, 430, 120, 440),)}, (('g', .5, .5), ('d', .5, .5), ('h', .3, .4)), 1.7); bloc(A, 1900, 2130, -230, 230, -190, 190, 60, CLAIR, 935, 'hbgdv', {}, (('g', .5, .5), ('d', .5, .5)), 1.4)
    [A.tour((2126, y, z), (1, 0, 0), [(0, 74), (30, 74), (44, 52), (150, 104), (150, 93), (54, 32)], METAL, 22) for y in (-110, 110) for z in (-90, 90)]; [A.tour((1900, y, z), (1, 0, 0), [(0, 46), (40, 46), (50, 34), (110, 66), (110, 58), (56, 22)], METAL, 18) for y in (-300, 300) for z in (-190, 190)]
    # condensateurs et nacelles laterales
    for s in (1, -1):
        d, e = ('g', 'd') if s > 0 else ('d', 'g'); Y = lambda a, b: (min(a * s, b * s), max(a * s, b * s))
        [A.boite(x - 60, x + 60, *Y(460, 600), -90, 90, MOYEN, 1) for x in (430, 860, 1290)]; bloc(A, 300, 1420, *Y(590, 960), -250, 210, 90, CLAIR, 940 + s, 'hbav' + d, {d: ((190, 760, 130, 330),)}, ((d, .1, .45), (d, .92, .5), ('a', .6, .5), ('v', .6, .5)), 1.7); F = paroi(A, 961 * s, s); F.cadre(480, 1080, -120, 90, 26, 16, MOYEN, SOMBRE, 0); [A.tour((540 + j * 80, 958 * s, -15), (0, s, 0), [(0, 34), (40, 34), (46, 25)], METAL, 16) for j in range(7)]; [F.plaque(504 + j * 80, 508 + j * 80, -100, 74, 22, METAL, 0) for j in range(8)]
        A.boite(-220, 310, *Y(640, 780), -70, 60, MOYEN, 1); tourelle_lourde(A, (120, 710 * s, 60), 1, 0, .001, 2) if False else None; [radiateur(A, (x, 960 * s, -170), (0, s, -.5), (1, 0, 0), 260, 250, 12, 9, BLANC) for x in (480, 780, 1080)]; tuyau(A, [(300, 480 * s, 200), (240, 480 * s, 200), (200, 300 * s, 200), (160, 236 * s, 200)], 16, MOYEN, 8); poutre(A, (-220, 710 * s, 0), (-700, 330 * s, 0), 60, 104, 6)
        [A.boite(p[0] - 80, p[0] + 80, p[1] - 80, p[1] + 80, 206, 262, MOYEN, 1) for p in PD if p[1] * s > 0]
    [tourelle_pd(A, p[:3], 1, p[3], 1.8) for p in PD]
    # ilot de tir
    for k, (x0, x1, y, z0, z1, m) in enumerate(((560, 1180, 250, 360, 440, CLAIR), (640, 1100, 200, 440, 510, MOYEN), (700, 1010, 150, 510, 575, CLAIR))): bloc(A, x0, x1, -y, y, z0, z1, 18, m, 950 + k, 'hgdav', {}, tuple((c, .56, .62) for c in 'gdav'), 1.3)
    parabole(A, (930, 40, 640), (-.6, .2, .75), 130, 44, 28, nerv=12); A.tour((930, 40, 575), (0, 0, 1), [(0, 46), (56, 22)], MOYEN, 12); [mat_radio(A, p, q, 6.4) for p, q in (((760, -80, 575), (770, -90, 900)), ((820, -110, 575), (820, -110, 760)), ((1700, 220, 280), (1740, 300, 640)), ((1700, -220, 280), (1740, -300, 560)))]
    texte(A, 'HORIZON', (1090, -964, 118), (1, 0, 0), 46, 260, 2.6, BLANC) if False else None; texte(A, 'HORIZON', (470, -965, 130), (1, 0, 0), 52, 330, 2.6, BLANC); texte(A, 'HORIZON', (800, 965, 130), (-1, 0, 0), 52, 330, 2.6, BLANC); return A
