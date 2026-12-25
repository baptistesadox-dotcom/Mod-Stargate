"""Chantier Dreadnought : quatre pylones d angle, poutres maitresses, grand portique double, bras lourds, ilot de commandement sur la poutre babord. Cale ouverte aux deux bouts."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
HABIT = {**HABIT, 'tuile': 640}
JEU = {'unites': ['tauri_orbital_factory_titan'], 'k': .3, 'armes': [], 'points': {'ship_build': [[-2673, 0, 0]]}}


def pylone(A, sx, sy, g):
    X = lambda a, b: (a, b) if sx > 0 else (-b, -a); Y = lambda a, b: (a, b) if sy > 0 else (-b, -a); ext, dedans = ('g', 'd') if sy > 0 else ('d', 'g')
    bloc(A, *X(1420, 2060), *Y(1080, 1600), -420, 420, 60, CLAIR, g, 'hbgdav', {}, ((ext, .3, .45), (ext, .7, .5), ('a', .74, .5), ('v', .74, .5), (dedans, .86, .5)), 2.2); bloc(A, *X(1500, 1980), *Y(1140, 1540), 420, 560, 40, MOYEN, g + 1, 'hgdav', {}, ((ext, .5, .55), ('a', .5, .55), ('v', .5, .55)), 1.8); bloc(A, *X(1500, 1980), *Y(1140, 1540), -600, -420, 40, MOYEN, g + 2, 'bgdav', {}, ((ext, .5, .5),), 1.8); bloc(A, *X(1580, 1880), *Y(1200, 1480), -700, -600, 30, CLAIR, g + 3, 'bgdav', {}, (), 1.6)
    F = paroi(A, sy * 1601, sy)
    for x in (1500, 1740, 1980): A.prisme([(sx * x - 16, sy * 1596, -440), (sx * x - 16, sy * 1660, -330), (sx * x - 16, sy * 1660, 330), (sx * x - 16, sy * 1596, 440)], (32, 0, 0), MOYEN, 0)
    G = paroi(A, sy * 1079, -sy); a, b = X(1500, 1980); G.plaque(a, b, -300, 180, 6, SOMBRE, 0); [G.plaque(x, x + 14, -310, 190, 20, MOYEN, 0) for x in (a - 7, (a + b) / 2 - 7, b - 7)]; q = random.Random(g)
    for i in range(2):
        for j in range(7): z = -290 + j * 66; w = (b - a) / 2 - 30; c = a + 14 + i * (b - a) / 2; u = q.uniform(.3, .7); [G.plaque(c + w * s0, c + w * s1 - 5, z, z + q.uniform(34, 60), q.uniform(6, 22), q.choice((MOYEN, METAL, FONCE, CLAIR)), 0) for s0, s1 in ((0, u), (u, 1))]
    [projecteur(A, (sx * x, sy * 1066, 206), (0, -sy, -.4), 10) for x in (1580, 1740, 1900)]; [feu(A, (sx * x, sy * y, 562), 8) for x, y in ((1520, 1520), (1960, 1520))]


def structure(A):
    A.miroir = True
    for z0, z1, g in ((250, 400, 200), (-400, -250, 210)):
        bloc(A, -1440, 1440, 1180, 1420, z0, z1, 34, CLAIR, g, 'hbgd', {}, (('g', .5, .5), ('d', .5, .5)), 2.0)
        for x in range(-1200, 1201, 300): A.boite(x - 20, x + 20, 1166, 1434, z0 - 14, z1 + 14, MOYEN, 0)
    # croix de contreventement entre les poutres maitresses
    for i in range(4):
        x0, x1 = -1420 + i * 710, -1420 + (i + 1) * 710
        for a, b in (((x0 + 40, -250), (x1 - 40, 250)), ((x0 + 40, 250), (x1 - 40, -250))): poutre(A, (a[0], 1300, a[1]), (b[0], 1300, b[1]), 74, 120, 7.5)
        A.boite((x0 + x1) / 2 - 60, (x0 + x1) / 2 + 60, 1244, 1356, -60, 60, MOYEN, 1)
        if i < 3: bloc(A, x1 - 50, x1 + 50, 1220, 1380, -252, 252, 20, MOYEN, 220 + i, 'gdav', {}, (('g', .5, .5),), 1.6)
    # plancher de cale
    P = [(-1, -560), (820, -560), (1130, -470), (1240, -300)]
    for i, x in enumerate(range(-1600, 1601, 400)): membrure(A, x, P, 130, 84, 200, CLAIR if i % 2 else MOYEN)
    for y in (380, 860): poutre(A, (-1800, y, -500), (1800, y, -500), 84, 225, 8)
    A.boite(-1840, 1840, 470, 640, -446, -430, FONCE, 0); T = plan(A, -430, 1); T.grille(-1830, 1830, 478, 632, 12, 'u', 2.4, .35, METAL, SOMBRE); semer(T, -1800, 1800, 500, 620, 56, 9, (20, 80), (10, 50), (MOYEN, CLAIR, FONCE, ORANGE, METAL)); garde(A, (-1840, 642, -430), (1840, 642, -430), 20, 160, 1.8); A.boite(-1840, 1840, 250, 400, -462, -430, MOYEN, 1)
    [A.prisme([(x - 34, 270, -430), (x + 34, 270, -430), (x + 34, 384, -430), (x - 34, 384, -430)], (0, 0, 150), MOYEN, 1, haut=[(x - 20, 230, -240), (x + 20, 230, -240), (x + 20, 300, -240), (x - 20, 300, -240)]) for x in range(-1640, 1700, 328)]; [feu(A, (x, 652, -410), 6, JAUNE) for x in range(-1820, 1821, 260)]
    # quais interieurs : passerelles, bras lourds, acces
    for z, g in ((-120, 5), (180, 6)): chemin(A, -1420, 1420, 1080, 1176, z, g, -1, 46, 140); [A.boite(x, x + 12, 1080, 1180, z - 26, z - 6, METAL, 0) for x in range(-1400, 1400, 280)]
    for i, x in enumerate((-1180, -640, 60, 700, 1240)): z = 184 if i % 2 else -116; bras_fin(A, [(x, 1090, z), (x + 90, 860, z + (170 if i % 2 else -120)), (x - 70, 560, z + (40 if i % 2 else -60)), (x - 20, 420, z - (120 if i % 2 else -70))], 28)
    for x in (-900, 380): poutre(A, (x, 1180, 40), (x, 760, 40), 60, 96, 5.4); A.boite(x - 44, x + 44, 700, 768, 0, 84, MOYEN, 1); garde(A, (x - 28, 1170, 72), (x - 28, 770, 72), 20, 100, 1.7)
    # reseaux
    [tuyau(A, [(-1440, y, z), (1440, y, z)], q, m, 6, 300) for y, z, q, m in ((1436, 440, 13, BLANC), (1436, 470, 9, METAL), (1240, 414, 12, METAL), (1210, 414, 8, ORANGE), (1300, -414, 12, METAL))]


def portiques(A):
    A.miroir = False
    for s in (1, -1): A.boite(-1500, 1500, min(s * 1040, s * 1078), max(s * 1040, s * 1078), 330, 392, MOYEN, 1); A.boite(-1500, 1500, min(s * 1050, s * 1068), max(s * 1050, s * 1068), 392, 402, METAL, 0); [A.boite(x - 12, x + 12, min(s * 1060, s * 1200), max(s * 1060, s * 1200), 300, 340, METAL, 0) for x in range(-1400, 1401, 280)]
    for x, y, h in ((-760, 260, 330), (640, -300, 430)):
        for q in (-1, 1): membrure(A, x + 130 * q, [(-1090, 420), (-1030, 640), (1030, 640), (1090, 420)][::-1], 110, 56, 190, CLAIR)
        for y0 in (-900, -450, 0, 450, 900): poutre(A, (x - 110, y0, 590), (x + 110, y0, 590), 60, 74, 5.5)
        [A.boite(x - 220, x + 220, a - 34, a + 34, 400, 446, MOYEN, 1) for a in (-1060, 1060)]; volume(A, x - 170, x + 170, y - 110, y + 110, 640, 730, 14, MOYEN, 240 + int(x > 0), ''); [peau2(F, 250 + i, t=1.6) for i, F in enumerate((plan(A, 730, 1),)) if False]; bloc(A, x - 120, x + 120, y - 80, y + 80, 730, 780, 10, CLAIR, 244 + int(x > 0), 'hgdav', {}, (), 1.5); A.boite(x - 84, x + 84, y - 60, y + 60, 440, 640, FONCE, 1); [barre(A, (x + a, y + b, 440), (x + a, y + b, 440 - h), 3, METAL, 3) for a in (-26, 26) for b in (-18, 18)]; A.boite(x - 48, x + 48, y - 32, y + 32, 384 - h, 442 - h, ORANGE, 1); A.boite(x + 122, x + 190, y - 130, y - 40, 470, 556, CLAIR, 1); [garde(A, (x + q * 154, -1000, 642), (x + q * 154, 1000, 642), 20, 170, 1.8) for q in (1, -1)]; feu(A, (x, y, 784), 9)


def superstructure(A):
    A.miroir = False
    for k, (x0, x1, y0, y1, z0, z1, m, n) in enumerate(((-420, 520, -1480, -1150, 400, 510, CLAIR, 2), (-330, 420, -1450, -1180, 510, 600, CLAIR, 1), (-260, 260, -1430, -1210, 600, 690, MOYEN, 1), (-190, 130, -1400, -1230, 690, 760, CLAIR, 1))):
        bloc(A, x0, x1, y0, y1, z0, z1, 18, m, 260 + k, 'hgdav', {}, tuple((c, h, .62) for c in 'gdav' for h in ((.3, .72) if n > 1 else (.55,))), 1.5); [garde(A, (x0 + 18, y, z1), (x1 - 18, y, z1), 18, 130, 1.7) for y in (y0 + 5, y1 - 5)]
    A.boite(-160, 100, -1236, -1222, 710, 742, SOMBRE, 0); [A.boite(x, x + 30, -1224, -1216, 712, 740, VITRE, 0) for x in range(-154, 80, 37)]
    for x, y, z, h, r in ((-40, -1320, 760, 300, 8), (50, -1350, 760, 190, 5.4), (200, -1330, 690, 230, 6), (1740, -1340, 560, 330, 8), (-1740, 1340, 560, 360, 8), (1800, 1420, 560, 210, 6), (-1650, -1250, 560, 230, 6)): mat_radio(A, (x, y, z), (x, y, z + h), r)
    [barre(A, (-40, -1360, 760 + a), (-40, -1280, 760 + a), 3, METAL, 3) for a in (110, 160, 205)]; parabole(A, (340, -1310, 690), (.4, -.5, .75), 100, 34, 28, nerv=12); A.tour((340, -1310, 600), (0, 0, 1), [(0, 36), (70, 18)], MOYEN, 10); parabole(A, (-1740, -1380, 670), (-.5, -.4, .75), 130, 44, 30, nerv=12); A.tour((-1740, -1380, 560), (0, 0, 1), [(0, 50), (80, 26)], MOYEN, 12)
    [A.tour((x, y, 560), (0, 0, 1), [(0, a), (a * .5, a), (a * 1.1, a * .85), (a * 1.6, a * .45), (a * 1.72, a * .1)], BLANC, 18) for x, y, a in ((1620, 1300, 70), (1780, 1240, 46), (1640, -1420, 56))]; [cuve(A, (x, 1300, 476), 74) for x in (-900, -730, -560)]; tuyau(A, [(-900, 1300, 550), (-900, 1300, 574), (-560, 1300, 574), (-560, 1300, 550)], 9); conteneurs(A, 0, 1200, 404, 6, 3, 2, (130, 54, 54), 5, (CLAIR, MOYEN, FONCE, ORANGE, BLANC), 8)
    # flanc tribord : modules de vie, radiateurs, panneaux solaires ; babord : radiateurs
    for i, (x0, x1) in enumerate(((-1120, -760), (-730, -370), (250, 610), (640, 1000))): module_vie(A, (x0, 1530, 0), (x1, 1530, 0), 78, 270 + i, BLANC if i % 2 else CLAIR); A.boite((x0 + x1) / 2 - 30, (x0 + x1) / 2 + 30, 1330, 1470, -26, 26, MOYEN, 1)
    for x in (-180, 80): poutre(A, (x, 1400, -325), (x, 1660, -325), 44, 60, 4); A.boite(x - 190, x + 190, 1656, 1668, -331, -319, METAL, 0); [solaire(A, (x + s * 100, 1668, -325), (0, 1, 0), (1, 0, .4), 480, 176, 12, 5, 4) for s in (-1, 1)]
    [radiateur(A, (x, -1424, 360), (0, -.6, 1), (1, 0, 0), 300, 210, 12, 8, BLANC) for x in (-1240, -1000, -760, 760, 1000, 1240)]
    for sx in (1, -1):
        for s in (1, -1): x = sx * 1730; A.boite(x - 100, x + 100, s * 1340 - 100, s * 1340 + 100, -748, -696, MOYEN, 1); [A.tour((x + a, s * 1340 + b, -744), (0, 0, -1), [(0, 38), (18, 38), (26, 28), (70, 48), (70, 41), (30, 18)], METAL, 18) for a in (-48, 48) for b in (-48, 48)]
    texte(A, 'SGC', (1560, -1604, 170), (1, 0, 0), 96, 330, 3, BLANC); texte(A, 'TITAN YARD 03', (1560, -1604, 112), (1, 0, 0), 26, 330, 2.4, BLANC); texte(A, 'SGC', (-1560, 1604, 170), (-1, 0, 0), 96, 330, 3, BLANC); texte(A, 'TITAN YARD 03', (-1560, 1604, 112), (-1, 0, 0), 26, 330, 2.4, BLANC)


def construire():
    A = Acier(); structure(A); A.miroir = False; [pylone(A, sx, sy, 300 + i * 12) for i, (sx, sy) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1)))]; portiques(A); superstructure(A); return A
