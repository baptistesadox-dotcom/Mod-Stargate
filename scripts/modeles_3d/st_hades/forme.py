"""Base stellaire Hades : citadelle centrale, quatre bastions relies par des poutres blindees, batteries lourdes, hangars, soubassement."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 640}
LOURD = [(1320, 1), (1320, -1), (-1320, 1), (-1320, -1)]; HB = [(x, y * 1320, 352, 0 if x < 0 else 180) for x, y in LOURD]; MISS = [(-1040, 0, 236), (1040, 0, 236)]; PDH = [(math.cos(math.radians(a)) * 1780, math.sin(math.radians(a)) * 1780, -196, a + 180) for a in (45, 135, 225, 315)]
JEU = {'unites': ['tauri_starbase_hades'], 'k': .27, 'armes': [[(-1040 + i * 60, y, 262) for i in range(2) for y in (-90, 90)], [(1040 - i * 60, y, 262) for i in range(2) for y in (-90, 90)]] + [bouches(h[:3], 1, h[3], 1.6, 3, 340) for h in HB] + [[monde(p[:3], -1, p[3], 2.0, (-90, 0, 46))] for p in PDH], 'hangar': [{'p': [-1200, 0, 40], 'rot': [1, 0, 0, 0, 1, 0, 0, 0, 1]}, {'p': [0, 1200, 40], 'rot': [0, 0, -1, 0, 1, 0, 1, 0, 0]}, {'p': [0, -1200, 40], 'rot': [0, 0, 1, 0, 1, 0, -1, 0, 0]}, {'p': [1200, 0, 40], 'rot': [-1, 0, 0, 0, 1, 0, 0, 0, -1]}], 'garder': ['exhaust']}


def construire():
    A = Acier(); A.miroir = False; W = lambda F: Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900))
    # citadelle
    B = pile(A, (0, 0, -200), (0, 0, 1), [(0, 760), (70, 860), (330, 860), (420, 720)], 8, CLAIR, 1)
    for i in range(8): F = W(B[1][i]); L = (F.H * .24, F.H * .76); peau2(F, 1200 + i, sauf=tuple((8, F.L - 8, y - 9, y + 9) for y in L), t=1.6); [fenetres(F, 14, F.L - 14, y, 7, 14, i * 3 + int(y), .5) for y in L]; peau2(W(B[0][i]), 1220 + i, n=2, t=1.5); peau2(W(B[2][i]), 1230 + i, n=3, t=1.5)
    for k, (r, z0, z1, m) in enumerate(((560, 220, 330, CLAIR), (440, 330, 430, CLAIR), (320, 430, 530, MOYEN), (230, 530, 610, CLAIR))):
        Q = pile(A, (0, 0, z0), (0, 0, 1), [(0, r), (z1 - z0 - 14, r), (z1 - z0, r - 14)], 8, m, .9)
        for i in range(8): F = W(Q[0][i]); peau2(F, 1240 + k * 9 + i, sauf=((8, F.L - 8, F.H * .55 - 8, F.H * .55 + 8),), t=1.3); fenetres(F, 12, F.L - 12, F.H * .55, 6.4, 13, k * 9 + i, .6)
        [garde(A, ((r - 18) * math.cos(math.pi / 4 * (i + .5)), (r - 18) * math.sin(math.pi / 4 * (i + .5)), z1), ((r - 18) * math.cos(math.pi / 4 * (i + 1.5)), (r - 18) * math.sin(math.pi / 4 * (i + 1.5)), z1), 16, 110, 1.6) for i in range(8)]
    A.tour((0, 0, 566), (0, 0, 1), [(0, 236), (26, 236)], SOMBRE, 8); [(A.poser(360 / 28 * i), A.boite(-228, -219, -17, 17, 569, 589, VITRE, 0)) for i in range(28)]; A.libre()
    parabole(A, (-90, 60, 700), (-.6, .3, .75), 150, 50, 30, nerv=14); A.tour((-90, 60, 610), (0, 0, 1), [(0, 54), (74, 26)], MOYEN, 12); [mat_radio(A, p, q, 8) for p, q in (((90, 0, 610), (90, 0, 830)), ((40, -120, 610), (44, -130, 780)), ((120, 100, 610), (130, 110, 740)), ((380, 120, 330), (390, 130, 600)), ((-380, -120, 330), (-390, -130, 560)))]; [A.tour((x, y, 330), (0, 0, 1), [(0, a), (a * .5, a), (a * 1.1, a * .85), (a * 1.6, a * .45), (a * 1.72, a * .1)], BLANC, 18) for x, y, a in ((480, -60, 46), (-480, 70, 40), (60, 485, 44))]
    # soubassement
    for k, (r, z0, z1, m) in enumerate(((620, -330, -200, MOYEN), (430, -480, -330, CLAIR), (270, -620, -480, MOYEN))):
        Q = pile(A, (0, 0, z1), (0, 0, -1), [(0, r), (z1 - z0 - 40, r), (z1 - z0, r - 50)], 8, m, .9)
        for i in range(8): F = W(Q[0][i]); peau2(F, 1280 + k * 9 + i, sauf=((8, F.L - 8, F.H * .5 - 8, F.H * .5 + 8),), t=1.4); fenetres(F, 12, F.L - 12, F.H * .5, 6.4, 13, 40 + k * 9 + i, .45)
    A.tour((0, 0, -620), (0, 0, -1), [(0, 150), (40, 150), (56, 110), (150, 190), (150, 172), (64, 70)], METAL, 26); mat_radio(A, (120, 0, -620), (150, 0, -840), 7)
    # quatre baies de hangar dans l axe, batteries de missiles
    for i in range(4):
        A.poser(90 * i); bloc(A, -1180, -760, -300, 300, -150, 210, 60, CLAIR, 1310 + i * 3, 'hbgda', {'a': ((90, 510, 60, 270),)}, (('a', .9, .55), ('g', .3, .5), ('g', .75, .5), ('d', .3, .5), ('d', .75, .5)), 1.5); F = bout(A, -1181, -1); F.cadre(-190, 190, -84, 110, 26, 18, MOYEN, SOMBRE, 0); F.plaque(-168, 168, -66, -56, 22, ORANGE, 0); [F.plaque(y, y + 80, 74, 80, 24, JAUNE, 0) for y in (-150, -40, 70)]; [F.plaque(y - 3, y + 3, -60, 74, 12, METAL, 0) for y in (-84, 0, 84)]; [projecteur(A, (-1200, y, 128), (-1, 0, -.4), 8) for y in (-120, 120)]; A.boite(-1330, -1180, -170, 170, -104, -88, MOYEN, .8); T = plan(A, -88, 1); [T.plaque(-1322, -1190, y - 2, y + 2, 1.6, BLANC, 0) for y in (-120, 120)]; [feu(A, (-1324, y, -86), 6) for y in (-164, 164)]
        if i % 2 == 0:
            A.boite(-1130, -950, -150, 150, 206, 232, MOYEN, .8); T = plan(A, 232, 1)
            for a in range(3):
                for b in range(5): x, y = -1112 + a * 56, -140 + b * 57; T.plaque(x, x + 50, y, y + 51, 7, CLAIR if (a + b) % 4 else MOYEN, .6); T.plaque(x + 9, x + 41, y + 9, y + 42, 10, FONCE if (a * b) % 3 == 1 else CLAIR, .4)
        else: conteneurs(A, -1120, -120, 212, 3, 4, 2, (74, 32, 32), i, (CLAIR, MOYEN, FONCE, ORANGE, BLANC), 5)
    # bastions
    for i in range(4):
        A.poser(45 + 90 * i); poutre(A, (-840, 0, 130), (-1560, 0, 130), 120, 144, 9); bloc(A, -1560, -820, -110, 110, -130, 60, 36, MOYEN, 1330 + i * 3, 'hbgd', {}, (('g', .55, .5), ('d', .55, .5)), 1.5); [tuyau(A, [(-840, y, 78), (-1560, y, 78)], q, m, 6, 150) for y, q, m in ((-70, 13, BLANC), (-40, 9, METAL), (50, 12, METAL), (76, 7, ORANGE))]
        A.poser(0); sx, sy = ((-1, -1), (1, -1), (1, 1), (-1, 1))[i]; X, Y = sorted((sx * 1010, sx * 1700)), sorted((sy * 1010, sy * 1700)); e, n = ('a' if sx < 0 else 'v'), ('d' if sy < 0 else 'g')
        bloc(A, *X, *Y, -150, 230, 90, CLAIR, 1350 + i * 5, 'hbgdav', {}, ((e, .22, .5), (e, .8, .5), (n, .22, .5), (n, .8, .5)), 1.8); bloc(A, X[0] + 110, X[1] - 110, Y[0] + 110, Y[1] - 110, 230, 300, 50, MOYEN, 1370 + i * 5, 'hgdav', {}, tuple((c, .5, .55) for c in 'gdav'), 1.4); bloc(A, X[0] + 90, X[1] - 90, Y[0] + 90, Y[1] - 90, -230, -150, 50, MOYEN, 1390 + i * 5, 'bgdav', {}, (), 1.5)
        F = paroi(A, sy * 1701, sy); [A.prisme([(x - 14, sy * 1698, -170), (x - 14, sy * 1752, -100), (x - 14, sy * 1752, 170), (x - 14, sy * 1698, 250)], (28, 0, 0), MOYEN, 0) for x in (sx * 1130, sx * 1355, sx * 1580)]; [A.prisme([(sx * 1698, y - 14, -170), (sx * 1752, y - 14, -100), (sx * 1752, y - 14, 170), (sx * 1698, y - 14, 250)], (0, 28, 0), MOYEN, 0) for y in (sy * 1130, sy * 1355, sy * 1580)]
        h = HB[LOURD.index((1320 * sx, sy))]; A.tour((h[0], h[1], 298), (0, 0, 1), [(0, 236), (54, 236)], CLAIR, 28, .8); tourelle_lourde(A, h[:3], 1, h[3], 1.6, 3, 340, 7 + i); mat_radio(A, (sx * 1640, sy * 1640, 230), (sx * 1650, sy * 1650, 520), 6); feu(A, (sx * 1660, sy * 1060, 232), 7); [A.tour((sx * 1355 + a * 90, sy * 1355 + b * 90, -228), (0, 0, -1), [(0, 46), (18, 46), (26, 32), (92, 62), (92, 55), (32, 20)], METAL, 18) for a in (1, -1) for b in (1, -1)]
    for p in PDH: A.boite(p[0] - 90, p[0] + 90, p[1] - 90, p[1] + 90, -196, -150, MOYEN, .8); tourelle_pd(A, p[:3], -1, p[3], 2.0)
    # noms, quais exterieurs
    texte(A, 'HADES', (-1300, -1704, 40), (1, 0, 0), 84, 330, 3, BLANC) if False else texte(A, 'HADES', (-1540, -1704, 20), (1, 0, 0), 74, 170 * 1.0, 3, BLANC); texte(A, 'HADES', (1540, 1704, 20), (-1, 0, 0), 74, 170, 3, BLANC)
    for s in (1, -1): poutre(A, (1700, s * 1355, 40), (1880, s * 1355, 40), 60, 60, 5); A.boite(1860, 1900, s * 1355 - 60, s * 1355 + 60, 0, 80, MOYEN, .8); poutre(A, (-1700, s * 1355, 40), (-1880, s * 1355, 40), 60, 60, 5); A.boite(-1900, -1860, s * 1355 - 60, s * 1355 + 60, 0, 80, MOYEN, .8)
    return A
