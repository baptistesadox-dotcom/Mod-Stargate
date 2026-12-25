"""Bastion flak : tour blindee, bloc de quatre longs railguns, pont superieur a six defenses rapprochees, passerelle."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 480}
PD = [(560 * math.cos(math.radians(a)), 560 * math.sin(math.radians(a)), 852, a + 180) for a in (0, 60, 120, 180, 240, 300)]
JEU = {'unites': ['tauri_orbital_turret_heavy'], 'k': .14, 'armes': [[(-1580, y, z)] for y, z in ((-150, 90), (150, 90), (-150, -90), (150, -90))] + [[bouche_pd(p[:3], 1, p[3], 1.7)] for p in PD]}


def construire():
    A = Acier(); A.miroir = False; W = lambda F: Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900))
    # socle et fut inferieur
    B = pile(A, (0, 0, -1330), (0, 0, 1), [(0, 330), (50, 490), (190, 490), (230, 420)], 8, CLAIR, .9); [(peau2(W(B[1][i]), 600 + i), feu(A, (490 * math.cos(math.pi / 4 * i), 490 * math.sin(math.pi / 4 * i), -1140), 6)) for i in range(8)]; [A.tour((150 * a, 150 * b, -1326), (0, 0, -1), [(0, 52), (18, 52), (26, 38), (90, 70), (90, 62), (32, 24)], METAL, 20) for a in (1, -1) for b in (1, -1)]
    A.tour((0, 0, -1110), (0, 0, 1), [(0, 300), (250, 300)], SOMBRE, 16); [tuyau(A, [(314 * math.cos(t), 314 * math.sin(t), -1105), (314 * math.cos(t), 314 * math.sin(t), -870)], 15 if i % 4 == 0 else 9, (METAL, MOYEN, METAL, BLANC)[i % 4], 8, 90) for i, t in enumerate(math.pi / 9 * j for j in range(18))]
    for i in range(8): A.poser(22.5 + 45 * i); A.prisme([(-440, -20, -1110), (-390, -20, -1110), (-500, -20, -860), (-560, -20, -860)], (0, 40, 0), MOYEN, .8)
    A.libre(); B = pile(A, (0, 0, -880), (0, 0, 1), [(0, 480), (60, 600), (440, 600), (500, 540)], 8, CLAIR, .9)
    for i in range(8):
        F = W(B[1][i]); L = (F.H * .14, F.H * .86); peau2(F, 610 + i, sauf=((F.L * .14, F.L * .86, F.H * .24, F.H * .76),) + tuple((8, F.L - 8, y - 6, y + 6) for y in L)); [fenetres(F, 14, F.L - 14, y, graine=i * 5 + int(y), plein=.5) for y in L]
        if i % 2: F.plaque(F.L * .15, F.L * .85, F.H * .25, F.H * .75, 5, FONCE, 0); [F.plaque(F.L * .17 + a * 64, F.L * .17 + a * 64 + 56, F.H * .28 + b * 62, F.H * .28 + b * 62 + 54, 10, CLAIR if (a + b) % 4 else MOYEN, .6) for a in range(int(F.L * .66 / 64)) for b in range(int(F.H * .44 / 62))]
        else: F.cadre(F.L * .15, F.L * .85, F.H * .26, F.H * .74, 12, 10, MOYEN, SOMBRE, 0); [F.plaque(F.L * .19 + a * 30, F.L * .19 + a * 30 + 18, F.H * .31, F.H * .69, 9, METAL, 0) for a in range(int(F.L * .62 / 30))]
        peau2(W(B[0][i]), 630 + i, n=2)
    # bloc railgun
    A.tour((0, 0, -390), (0, 0, 1), [(0, 470), (24, 470), (30, 440), (70, 440)], MOYEN, 36, .8); A.tour((0, 0, -324), (0, 0, 1), [(0, 400), (40, 400)], SOMBRE, 32)
    bloc(A, -470, 470, -370, 370, -290, 290, 90, CLAIR, 640, 'gdv', {'g': ((230, 640, 130, 330),), 'd': ((230, 640, 130, 330),), 'v': ((90, 460, 130, 330),)}, (('g', .1, .45), ('d', .1, .45), ('v', .9, .5)))
    for s in (1, -1): F = paroi(A, 371 * s, s); F.cadre(-240, 170, -70, 130, 18, 12, MOYEN, SOMBRE, 0); [A.tour((-190 + j * 62, 370 * s, 30), (0, s, 0), [(0, 26), (26, 26), (30, 20)], METAL, 16) for j in range(6)]; tuyau(A, [(-400, 382 * s, -110), (300, 382 * s, -110), (300, 382 * s, 190)], 12, MOYEN, 8, 100); tuyau(A, [(-400, 380 * s, -134), (330, 380 * s, -134), (330, 380 * s, 200)], 7, ORANGE, 6, 100)
    G = bout(A, 471, 1); G.cadre(-190, 190, -160, 50, 14, 14, MOYEN, SOMBRE, 0); [G.plaque(-172, 172, z, z + 16, 12, METAL, 0) for z in range(-140, 34, 32)]
    A.enfilade([(-560, octo(-290, 290, -210, 210, 60)), (-466, octo(-340, 340, -260, 260, 80))], MOYEN, 1); F = bout(A, -560, -1); F.plaque(-270, 270, -190, 190, 4, FONCE, 1)
    for y, z in ((-150, 90), (150, 90), (-150, -90), (150, -90)):
        A.boite(-760, -540, y - 74, y + 74, z - 66, z + 66, CLAIR, 1); [blindage(Paroi(A, (-756, y + 74 * s, z - 62), (-566, y + 74 * s, z - 62), (-566, y + 74 * s, z + 62), (-756, y + 74 * s, z + 62), (-600, y + 9000 * s, z)), 2, 186, 2, 120, 660 + int(y + z), (30, 80), (20, 50), (1.5, 5)) for s in (1, -1)]; [A.boite(-1370, -750, y - 46, y + 46, z + a, z + b, CLAIR, 1) for a, b in ((22, 44), (-44, -22))]; A.boite(-1350, -750, y - 30, y + 30, z - 20, z + 20, SOMBRE, 0); [A.boite(x - 13, x + 13, y - 54, y + 54, z - 52, z + 52, MOYEN, .8) for x in range(-1360, -780, 96)]; [A.boite(x - 26, x + 26, y + 30 * s if s > 0 else y - 34, y + 34 if s > 0 else y - 30, z - 5, z + 5, BLEU, 0) for x in range(-1312, -780, 96) for s in (1, -1)]; A.tour((-1360, y, z), (-1, 0, 0), [(0, 20), (120, 19), (122, 28), (150, 28), (152, 21), (164, 21), (166, 28), (212, 28), (212, 13), (150, 11)], FONCE, 16)
    # colonne et pont superieur
    B = pile(A, (0, 0, 280), (0, 0, 1), [(0, 330), (50, 300), (330, 300), (380, 330)], 8, MOYEN, .9)
    for i in range(8): F = W(B[1][i]); peau2(F, 670 + i, sauf=((8, F.L - 8, F.H * .5 - 6, F.H * .5 + 6),)); fenetres(F, 12, F.L - 12, F.H * .5, graine=i, plein=.6)
    for i in range(6): A.poser(30 + 60 * i); poutre(A, (-320, 0, 420), (-600, 0, 720), 40, 66, 4)
    A.libre(); B = pile(A, (0, 0, 690), (0, 0, 1), [(0, 560), (40, 700), (130, 720), (150, 712)], 12, CLAIR, .8); [(peau2(W(B[1][i]), 690 + i, n=2, sauf=((30, W(B[1][i]).L - 30, 34, 54),)), fenetres(W(B[1][i]), 36, W(B[1][i]).L - 36, 44, graine=i + 3, plein=.55), peau2(W(B[0][i]), 710 + i, n=2)) for i in range(12)]
    T = plan(A, 840, 1); [garde(A, (704 * math.cos(math.pi / 6 * (i + .5)), 704 * math.sin(math.pi / 6 * (i + .5)), 840), (704 * math.cos(math.pi / 6 * (i + 1.5)), 704 * math.sin(math.pi / 6 * (i + 1.5)), 840), 16, 90, 1.5) for i in range(12)]
    for i in range(6): A.poser(60 * i); T.plaque(-650, -470, -90, 90, 10, MOYEN, 1); A.poser(60 * i + 30); T.cadre(-640, -430, -60, 60, 5, 5, MOYEN, FONCE, 0); semer(T, -620, -420, 70, 140, 5, i + 9, (18, 50), (10, 34), (MOYEN, CLAIR, FONCE, METAL, ORANGE))
    A.libre(); [tourelle_pd(A, p[:3], 1, p[3], 1.7) for p in PD]
    for k, (a, z0, z1, m) in enumerate(((330, 840, 920, CLAIR), (250, 920, 1000, CLAIR), (170, 1000, 1080, MOYEN))): bloc(A, -a, a, -a * .8, a * .8, z0, z1, 26, m, 730 + k, 'hgdav', {}, tuple((c, .56, .62) for c in 'gdav'))
    parabole(A, (90, 0, 1140), (-.6, .1, .75), 120, 40, 28, nerv=12); A.tour((90, 0, 1080), (0, 0, 1), [(0, 40), (50, 20)], MOYEN, 12); [mat_radio(A, p, q, 5) for p, q in (((-90, 70, 1080), (-100, 80, 1430)), ((-60, -80, 1080), (-60, -90, 1290)), ((200, 160, 920), (210, 180, 1180)))]; [A.tour((x, y, 920), (0, 0, 1), [(0, 26), (14, 26), (30, 20), (42, 6)], BLANC, 14) for x, y in ((290, -190), (-290, 190))]
    texte(A, 'SGC', (-330, -374, 170), (1, 0, 0), 60, 190, 2.4, BLANC); return A
