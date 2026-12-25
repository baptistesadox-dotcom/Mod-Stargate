"""Brouilleur subspatial : antenne plane a elements actifs, poutre centrale, bobines, alimentation arriere."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 480}
JEU = {'unites': ['tauri_orbital_jump_inhibitor'], 'k': .125, 'armes': []}


def construire():
    A = Acier(); A.miroir = False; W = lambda F: Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900))
    # antenne : disque a seize pans, tuiles hexagonales
    B = pile(A, (-1330, 0, 0), (1, 0, 0), [(0, 850), (20, 880), (110, 880), (150, 830)], 16, MOYEN, .9, mats=[CLAIR, CLAIR, CLAIR, FONCE, MOYEN]); [(B[1][i].plaque(8, B[1][i].L - 8, 8, B[1][i].H - 8, 4, CLAIR if i % 4 else MOYEN, .6), fenetres(W(B[1][i]), 30, W(B[1][i]).L - 30, 45, graine=i, plein=.4) if i % 2 else None, feu(A, (-1290, 884 * math.cos(math.pi / 8 * i), 884 * math.sin(math.pi / 8 * i)), 5)) for i in range(16)]
    F = bout(A, -1330, -1); r = 56; dx, dy = r * 1.5, r * math.sqrt(3); q = random.Random(7)
    for i in range(-10, 11):
        for j in range(-9, 10):
            y, z = i * dx, (j + (i % 2) * .5) * dy; d = math.hypot(y, z)
            if d > 778 or d < 150: continue
            H = lambda k: [(y + r * k * math.cos(math.pi / 3 * a), z + r * k * math.sin(math.pi / 3 * a)) for a in range(6)]; F.forme(H(.95), 8, CLAIR if q.random() < .75 else MOYEN, 0); F.forme(H(.7), 11, FONCE, 0); F.forme(H(.2), 14, BLEU if q.random() < .07 else METAL, 0)
    A.tour((-1330, 0, 0), (-1, 0, 0), [(0, 150), (24, 150), (30, 132), (30, 110), (10, 104)], CLAIR, 28, .8); A.tour((-1330, 0, 0), (-1, 0, 0), [(8, 105), (26, 76), (36, 34), (38, 6)], SOMBRE, 24); A.tour((-1330, 0, 0), (-1, 0, 0), [(33, 40), (44, 26), (48, 6)], BLEU, 18); [F.plaque(y - 4, y + 4, -790, 790, 18, MOYEN, 0) for y in ()]
    # dos de l antenne : nervures rayonnantes
    for i in range(16): A.poser(22.5 * i, axe='X'); A.prisme([(-1184, -7, 200), (-1184, -7, 820), (-1100, -7, 560), (-960, -7, 230)], (0, 14, 0), MOYEN, 0); i % 2 == 0 and barre(A, (-1170, 0, 760), (-760, 0, 236), 7, METAL, 6)
    A.libre(); [tore(A, (-1160, 0, 0), (1, 0, 0), a, 22, 20, 32, .2, METAL, 0) for a in (420, 660)]
    # corps
    B = pile(A, (-1190, 0, 0), (1, 0, 0), [(0, 230), (300, 230)], 8, CLAIR, .9); [peau2(F_, 850 + i) for i, F_ in enumerate(B[0])]; bloc(A, -890, -640, -260, 260, -260, 260, 80, CLAIR, 860, 'hbgdav', {}, (('g', .5, .5), ('d', .5, .5), ('h', .5, .4)))
    A.tour((-640, 0, 0), (1, 0, 0), [(0, 130), (980, 130)], SOMBRE, 16); [barre(A, (-640, 210 * a, 210 * b), (340, 210 * a, 210 * b), 11, METAL, 6) for a in (1, -1) for b in (1, -1)]
    for k, x in enumerate(range(-560, 300, 110)): A.tour((x, 0, 0), (1, 0, 0), [(0, 150), (0, 262), (10, 276), (52, 276), (62, 262), (62, 150)], MOYEN if k % 2 else CLAIR, 28, .8); [A.boite(x + 8, x + 54, min(y0, y1), max(y0, y1), min(z0, z1), max(z0, z1), METAL, .6) for y0, y1, z0, z1 in ((-30, 30, 268, 292), (-30, 30, -292, -268), (268, 292, -30, 30), (-292, -268, -30, 30))]; k % 2 == 0 and A.tour((x + 62, 0, 0), (1, 0, 0), [(2, 218), (2, 226), (10, 226), (10, 218)], BLEU, 28)
    [tuyau(A, [(-640, y, z), (340, y, z)], q_, m, 6, 110) for y, z, q_, m in ((292, 60, 9, BLANC), (296, 86, 6, METAL), (-292, -60, 9, METAL), (-292, 70, 7, ORANGE), (60, 296, 7, METAL), (-70, 296, 9, BLANC))]
    # bloc arriere
    bloc(A, 340, 900, -320, 320, -300, 300, 90, CLAIR, 870, 'hbgda', {'g': ((180, 430, 130, 300),), 'd': ((180, 430, 130, 300),)}, (('g', .12, .5), ('g', .9, .5), ('d', .12, .5), ('d', .9, .5), ('h', .5, .4))); bloc(A, 900, 1090, -240, 240, -220, 220, 60, MOYEN, 880, 'hbgdv', {'v': ((100, 380, 90, 330),)}, (('g', .5, .5), ('d', .5, .5)))
    for s in (1, -1): F = paroi(A, 321 * s, s); F.cadre(530, 770, -76, 96, 14, 11, MOYEN, SOMBRE, 0); [F.plaque(546 + j * 28, 562 + j * 28, -60, 80, 11, METAL, 0) for j in range(8)]
    G = bout(A, 1091, 1); G.plaque(-150, 150, -140, 140, 6, FONCE, 1); [A.tour((1094, y, z), (1, 0, 0), [(0, 48), (20, 48), (30, 34), (104, 68), (104, 60), (36, 22)], METAL, 20) for y in (-78, 78) for z in (-74, 74)]
    for s in (1, -1):
        [radiateur(A, (x, 150 * t, 300 * s), (0, .3 * t, s), (1, 0, 0), 420, 210, 13, 6, BLANC) for x in (500, 760) for t in (1, -1)]; poutre(A, (620, 318 * s, 0), (620, 470 * s, 0), 60, 76, 4.6); A.boite(420, 820, 470 * s - 12, 470 * s + 12, -14, 14, MOYEN, .8); [aile(A, x, 478 * s, s, 420, 330, 2, .3) for x in (520, 720) if False]; aile(A, 620, 478 * s, s, 430, 380, 2, .3); fusees(A, (440, 470 * s, -30), (0, 0, -1), 12); fusees(A, (800, 470 * s, -30), (0, 0, -1), 12)
    [mat_radio(A, p, q_, 5) for p, q_ in (((980, 200, 220), (1040, 330, 640)), ((980, -200, 220), (1040, -330, 560)), ((980, 200, -220), (1040, 330, -600)), ((980, -200, -220), (1040, -330, -520)))]; poutre(A, (420, 0, 300), (420, 0, 430), 44, 60, 3.4); parabole(A, (415, 0, 470), (-.3, .5, .8), 110, 37, 28, nerv=12); texte(A, 'SGC', (560, -324, 180), (1, 0, 0), 46, 150, 1.8, BLANC); return A
