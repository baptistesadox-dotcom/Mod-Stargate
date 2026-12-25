"""Laboratoire Zone 51 : tour de recherche blindee, deux corps en etages, chambre de confinement centrale entre quatre piliers, aucun hublot au niveau du coeur."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 480}
JEU = {'unites': ['tauri_orbital_lab_military'], 'k': .13, 'armes': []}


def construire():
    A = Acier(); A.miroir = False; W = lambda F: Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900)); q = random.Random(51)
    for s in (1, -1):
        # corps : anneau large entre deux retraits
        B = pile(A, (0, 0, 470 * s), (0, 0, s), [(0, 360), (70, 560), (200, 700), (460, 700), (580, 560), (760, 520), (820, 440)], 8, CLAIR, .9)
        for i in range(8):
            F = W(B[2][i]); L = (F.H * .16, F.H * .42, F.H * .84); axe = i % 2; peau2(F, 1000 + i + 20 * s, sauf=tuple((8, F.L - 8, y - 6, y + 6) for y in L) + (((F.L * .3, F.L * .7, F.H * .5, F.H * .78),) if axe else ())); [fenetres(F, 14, F.L - 14, y, graine=i * 3 + int(y) + s, plein=.5) for y in L]
            if axe: F.cadre(F.L * .3, F.L * .7, F.H * .5, F.H * .78, 14, 10, MOYEN, SOMBRE, 0); [F.plaque(F.L * .33 + j * 26, F.L * .33 + j * 26 + 15, F.H * .54, F.H * .74, 11, METAL, 0) for j in range(int(F.L * .34 / 26))]
            peau2(W(B[1][i]), 1030 + i + s, n=2, t=1.2); peau2(W(B[3][i]), 1050 + i + s, n=2, t=1.2); F = W(B[4][i]); peau2(F, 1070 + i + s, sauf=((8, F.L - 8, F.H * .5 - 6, F.H * .5 + 6),), n=3); fenetres(F, 12, F.L - 12, F.H * .5, graine=i + s, plein=.55); F = W(B[0][i]); F.plaque(12, F.L - 12, 10, F.H - 10, 4, MOYEN, .5)
        for i in range(8): A.poser(45 * i + 22.5); A.boite(-760, -640, -22, 22, *sorted((690 * s, 910 * s)), MOYEN, 1); feu(A, (-752, 0, 912 * s if s > 0 else -688), 6); i % 2 == 0 and fusees(A, (-772, 0, 760 * s), (-1, 0, 0), 11)
        A.libre()
    # sommet : pont technique, radomes, antennes, parabole
    T = plan(A, 1290, 1); [garde(A, (430 * math.cos(math.pi / 4 * (i + .5)), 430 * math.sin(math.pi / 4 * (i + .5)), 1290), (430 * math.cos(math.pi / 4 * (i + 1.5)), 430 * math.sin(math.pi / 4 * (i + 1.5)), 1290), 16, 80, 1.4) for i in range(8)]
    for k, (a, z0, z1, m) in enumerate(((230, 1290, 1370, CLAIR), (170, 1370, 1440, MOYEN))): bloc(A, -a, a, -a, a, z0, z1, 22, m, 1100 + k, 'hgdav', {}, tuple((c, .58, .6) for c in 'gdav'))
    [A.tour((x, y, 1290), (0, 0, 1), [(0, a), (a * .5, a), (a * 1.1, a * .85), (a * 1.6, a * .45), (a * 1.72, a * .1)], BLANC, 16) for x, y, a in ((320, 120, 44), (300, -190, 30), (-310, -200, 38))]; parabole(A, (-300, 170, 1390), (-.6, .4, .7), 110, 37, 28, nerv=12); A.tour((-300, 170, 1290), (0, 0, 1), [(0, 34), (80, 16)], MOYEN, 12); [mat_radio(A, p, r, 5) for p, r in (((0, 0, 1440), (0, 0, 1810)), ((110, 90, 1440), (120, 100, 1640)), ((-110, -80, 1440), (-120, -90, 1570)))]; [barre(A, (-30 + 6 * i, 0, 1540 + 60 * i), (30 - 6 * i, 0, 1540 + 60 * i), 2, METAL, 3) for i in range(4)]; semer(T, -120, 260, -400, -270, 12, 5, (18, 60), (12, 44), (MOYEN, CLAIR, FONCE, METAL, ORANGE)); semer(T, -160, 200, 270, 390, 12, 6, (18, 60), (12, 44), (MOYEN, CLAIR, FONCE, METAL, ORANGE))
    # base : ponton d amarrage et propulseurs
    bloc(A, -200, 200, -200, 200, -1400, -1290, 40, MOYEN, 1110, 'bgdav', {}, tuple((c, .5, .5) for c in 'gdav')); A.tour((0, 0, -1400), (0, 0, -1), [(0, 130), (50, 130), (56, 104), (120, 104), (124, 118), (150, 118), (150, 90), (130, 84)], METAL, 24, .8); [A.tour((290 * a, 290 * b, -1286), (0, 0, -1), [(0, 46), (18, 46), (26, 32), (90, 62), (90, 55), (32, 20)], METAL, 18) for a in (1, -1) for b in (1, -1)]; mat_radio(A, (60, 60, -1400), (80, 80, -1800), 5)
    # chambre de confinement : coeur, blindage a lames, quatre piliers
    A.tour((0, 0, -470), (0, 0, 1), [(0, 330), (60, 330), (90, 250), (850, 250), (880, 330), (940, 330)], MOYEN, 24, .8); A.tour((0, 0, -300), (0, 0, 1), [(0, 262), (600, 262)], SOMBRE, 24); A.tour((0, 0, -46), (0, 0, 1), [(0, 266), (4, 272), (88, 272), (92, 266)], BLEU, 32)
    for i in range(24): t = math.pi / 12 * i; A.poser(math.degrees(t)); A.boite(-292, -258, -9, 9, -300, 300, CLAIR if i % 3 else MOYEN, .5)
    A.libre(); [A.tour((0, 0, z), (0, 0, 1), [(0, 300), (22, 300)], METAL, 32, .6) for z in (-300, -110, 88, 278)]
    for i in range(4):
        A.poser(45 + 90 * i); bloc(A, -660, -440, -130, 130, -430, 430, 50, CLAIR, 1120 + i, 'gda', {'a': ((330, 530, 60, 200),)}, (('g', .1, .4), ('d', .1, .4))); A.boite(-672, -656, -64, 64, -96, 96, SOMBRE, 0); [A.boite(-684, -654, a, b, c, d, MOYEN, .8) for a, b, c, d in ((-78, -62, -110, 110), (62, 78, -110, 110), (-78, 78, 96, 110), (-78, 78, -110, -96))]; [A.boite(-678, -670, -60, 60, z, z + 14, METAL, 0) for z in range(-86, 80, 28)]; [A.boite(-446, -286, -36, 36, z - 24, z + 24, MOYEN, .8) for z in (-240, 240)]; [tuyau(A, [(-450, y, z), (-300, y, z)], 11, m, 8, 50) for y, z, m in ((-60, 60, METAL), (60, -60, BLANC))]; [A.boite(-600, -500, -80, 80, *sorted((430 * s, 500 * s)), MOYEN, .8) for s in (1, -1)]; feu(A, (-560, 0, 432), 5)
        A.poser(90 * i); [tuyau(A, [(-330, y, -470), (-330, y, 470)], r, m, 8, 90) for y, r, m in ((-40, 15, METAL), (0, 20, BLANC), (40, 12, ORANGE))]
    A.libre(); texte(A, 'AREA 51', (-104, -706, 830), (1, 0, 0), 38, 208, 2, BLANC) if False else None; [texte(A, 'SGC', o, u, 60, 190, 2.4, BLANC) for o, u in (((-95, -650, 742), (1, 0, 0)), ((95, 650, 742), (-1, 0, 0)))]; return A
