"""Chantier de croiseurs lourds : deux quais fortifies face a face, portiques d acier, plancher de tins, deux ponts roulants, ilot de commandement sur le quai babord. Cale ouverte aux deux bouts."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
HABIT = {**HABIT, 'tuile': 560}
JEU = {'unites': ['tauri_orbital_factory_capital'], 'k': .19, 'cy': 0, 'armes': [], 'points': {'ship_build': [[-2300, 0, 0]]}}
L = 1900


def quai(A, s):
    """Un quai : s = 1 tribord, -1 babord. Trois corps separes par des coupures ou passent les reseaux."""
    f, d = ('g', 'd') if s > 0 else ('d', 'g'); Y = lambda a, b: (a, b) if s > 0 else (-b, -a)
    for k, (x0, x1, y1, z0, z1) in enumerate(((-1880, -760, 1560, -330, 210), (-690, 560, 1640, -380, 260), (630, 1880, 1560, -330, 210))):
        bloc(A, x0, x1, *Y(1090, y1), z0, z1, 44, CLAIR, 10 * k + (5 if s > 0 else 0), 'hb' + f + d + 'av', {}, ((f, .24, .45), (f, .78, .5), (d, .9, .5)), 1.75)
        F = paroi(A, s * (y1 + 1), s)
        for x in range(x0 + 170, x1 - 80, 300): A.enfilade([(x - 15, [(s * y1, z0 - 26), (s * (y1 + 46), z0 + 60), (s * (y1 + 46), z1 - 90), (s * y1, z1 + 22)]), (x + 15, [(s * y1, z0 - 26), (s * (y1 + 46), z0 + 60), (s * (y1 + 46), z1 - 90), (s * y1, z1 + 22)])], MOYEN, 0)
        G = paroi(A, s * 1090, -s); a, b = x0 + 220, x1 - 220; G.plaque(a, b, z0 + 70, z1 - 130, 5, FONCE, 0); n = int((b - a) / 150); w = (b - a) / n
        for i in range(n): G.cadre(a + i * w + 6, a + (i + 1) * w - 6, z0 + 80, z1 - 140, 12, 9, MOYEN, SOMBRE, 0); [G.plaque(a + i * w + 18, a + (i + 1) * w - 18, z0 + 96 + j * 68, z0 + 96 + j * 68 + (50 if (i + j) % 3 else 24), 9, (MOYEN, METAL, FONCE)[(i * 2 + j) % 3], 0) for j in range(int((z1 - 140 - z0 - 100) / 68))]; projecteur(A, (a + (i + .5) * w, s * 1078, z1 - 122), (0, -s, -.4), 7)
    for x in (-725, 595):
        A.boite(x - 40, x + 40, *Y(1130, 1500), -300, 160, SOMBRE, 0); [tuyau(A, [(x + dx, s * y, -330), (x + dx, s * y, 190)], q, m, 6, 110) for dx, y, q, m in ((-18, 1508, 9, BLANC), (4, 1510, 6, METAL), (22, 1506, 8, ORANGE))]
    # quai d amarrage bas : passerelle, bras d acces
    chemin(A, -1860, 1860, *Y(1020, 1088), -70, 9 + s, 1 if s < 0 else -1, 64, 95); [A.boite(x, x + 8, *Y(1020, 1088), -86, -75, METAL, 0) for x in range(-1850, 1850, 230)]
    for i, x in enumerate((-1400, -500, 400, 1300)): poutre(A, (x, s * 1090, 40), (x, s * (760 - 60 * (i % 2)), 40), 40, 62, 3.6); A.boite(x - 26, x + 26, *Y(720 - 60 * (i % 2), 764 - 60 * (i % 2)), 14, 66, MOYEN, 1); garde(A, (x - 18, s * 1080, 60), (x - 18, s * 770, 60), 14, 70, 1.1)
    for i, x in enumerate((-1650, -1130, -960, -240, 130, 850, 1060, 1600)): z = 150 if i % 2 else -120; bras_fin(A, [(x, s * 1086, z), (x + 60, s * 940, z + (90 if i % 2 else -60)), (x - 50, s * 740, z - 40), (x - 10, s * 640, z - 110 if i % 2 else z + 40)], 17)
    # toit : reseaux, cuves, conteneurs, radomes
    [tuyau(A, [(-1800, s * y, 226), (-780, s * y, 226), (-660, s * y, 276), (530, s * y, 276), (650, s * y, 226), (1800, s * y, 226)], q, m, 6, 240) for y, q, m in ((1140, 8, METAL), (1160, 6, ORANGE), (1184, 10, BLANC))]


def cale(A):
    A.miroir = True; P = [(-1, -560), (780, -560), (1010, -480), (1090, -330)]
    for i, x in enumerate(range(-1750, 1751, 500)): membrure(A, x, P, 104, 64, 170, CLAIR if i % 2 else MOYEN); A.prisme([(x - 30, 1086, -340), (x + 30, 1086, -340), (x + 30, 1500, -370), (x - 30, 1500, -370)], (0, 0, -40), MOYEN, 0)
    # portiques superieurs
    for x in (-1500, 0, 1500):
        membrure(A, x, [(1240, 200), (1240, 470), (1060, 640), (-1, 640)], 96, 70, 170, CLAIR); A.boite(x - 60, x + 60, 1196, 1286, 200, 250, MOYEN, 1); [A.boite(x - 38, x + 38, y - 5, y + 5, 540, 646, MOYEN, 0) for y in (400, 800)]; [feu(A, (x, y, 644), 5) for y in (1040,)]
    for y, z in ((900, 588), (380, 588)): poutre(A, (-1560, y, z), (1560, y, z), 60, 200, 6)
    A.boite(-1840, 1840, 720, 744, 500, 536, MOYEN, 1); A.boite(-1840, 1840, 726, 738, 492, 500, METAL, 0); [A.boite(x - 8, x + 8, 700, 764, 536, 560, METAL, 0) for x in range(-1500, 1501, 500)]
    # plancher
    A.boite(-1860, 1860, 330, 470, -470, -458, FONCE, 0); T = plan(A, -458, 1); T.grille(-1850, 1850, 336, 464, 12, 'u', 1.8, .35, METAL, SOMBRE); semer(T, -1820, 1820, 350, 456, 54, 9, (14, 54), (7, 34), (MOYEN, CLAIR, FONCE, ORANGE, METAL)); garde(A, (-1860, 472, -458), (1860, 472, -458), 16, 120, 1.3); A.boite(-1860, 1860, 180, 290, -482, -458, MOYEN, 1)
    [A.prisme([(x - 22, 196, -458), (x + 22, 196, -458), (x + 22, 276, -458), (x - 22, 276, -458)], (0, 0, 110), MOYEN, 1, haut=[(x - 13, 170, -310), (x + 13, 170, -310), (x + 13, 216, -310), (x - 13, 216, -310)]) for x in range(-1650, 1700, 250)]; [feu(A, (x, 480, -440), 4, JAUNE) for x in range(-1850, 1851, 185)]; [feu(A, (x, 1000, -470), 5) for x in (-1750, 1750)]
    A.miroir = False
    for x, y, h in ((-760, 210, 330), (760, -260, 420)):
        for q in (-1, 1): poutre(A, (x + 60 * q, -730, 440), (x + 60 * q, 730, 440), 50, 104, 5, ORANGE, 72)
        [A.boite(x - 110, x + 110, a - 20, a + 20, 470, 500, MOYEN, 1) for a in (-732, 732)]; volume(A, x - 84, x + 84, y - 60, y + 60, 476, 530, 8, MOYEN, 40 + int(x > 0), 'hgdav'); A.boite(x - 52, x + 52, y - 34, y + 34, 360, 480, FONCE, 1); [barre(A, (x + a, y + b, 360), (x + a, y + b, 360 - h), 1.8, METAL, 3) for a in (-14, 14) for b in (-10, 10)]; A.boite(x - 26, x + 26, y - 18, y + 18, 330 - h, 362 - h, ORANGE, 1); A.boite(x + 86, x + 126, y - 80, y - 30, 360, 412, CLAIR, 1); feu(A, (x, y, 534), 5)


def superstructure(A):
    A.miroir = False
    # ilot de commandement a babord
    for k, (x0, x1, y0, y1, z0, z1, m, n) in enumerate(((-300, 420, -1590, -1290, 260, 350, CLAIR, 2), (-230, 330, -1560, -1320, 350, 432, CLAIR, 1), (-180, 200, -1540, -1340, 432, 520, MOYEN, 1), (-120, 90, -1520, -1360, 520, 590, CLAIR, 1))):
        bloc(A, x0, x1, y0, y1, z0, z1, 13, m, 60 + k, 'hgdav', {}, tuple((c, h, .62) for c in 'gdav' for h in ((.3, .72) if n > 1 else (.55,))), 1.3); garde(A, (x0 + 14, y1 - 4, z1), (x1 - 14, y1 - 4, z1), 14, 90, 1.3); garde(A, (x0 + 14, y0 + 4, z1), (x1 - 14, y0 + 4, z1), 14, 90, 1.3)
    A.boite(-100, 70, -1364, -1350, 540, 566, SOMBRE, 0); [A.boite(x, x + 22, -1352, -1346, 542, 564, VITRE, 0) for x in range(-96, 60, 27)]
    for x, y, z, h, r in ((-20, -1440, 590, 330, 6), (40, -1480, 590, 190, 4), (-80, -1410, 590, 140, 3.4), (150, -1440, 520, 240, 4.4), (300, -1500, 432, 190, 4), (1700, -1500, 210, 300, 5), (-1760, 1500, 210, 340, 5), (1740, 1480, 210, 220, 4.4), (-1720, -1480, 210, 200, 4.4)): mat_radio(A, (x, y, z), (x, y, z + h), r)
    [barre(A, (-20, -1466, 590 + a), (-20, -1414, 590 + a), 2, METAL, 3) for a in (120, 165, 210)]; parabole(A, (110, -1440, 588), (.4, .5, .75), 70, 24, 26, nerv=10); A.tour((110, -1440, 520), (0, 0, 1), [(0, 24), (50, 12)], MOYEN, 10); parabole(A, (-1300, -1330, 300), (-.6, -.3, .7), 96, 33, 28, nerv=12); A.tour((-1300, -1330, 210), (0, 0, 1), [(0, 40), (60, 20)], MOYEN, 12)
    # tribord : cuves, conteneurs, aire technique ; radomes a babord
    [cuve(A, (x, 1360, 262), 50) for x in (-1700, -1580, -1460)]; tuyau(A, [(-1700, 1360, 312), (-1700, 1360, 326), (-1460, 1360, 326), (-1460, 1360, 312)], 6); conteneurs(A, -1300, 1290, 212, 4, 4, 2, (96, 40, 40), 5, (CLAIR, MOYEN, FONCE, ORANGE, BLANC), 6); conteneurs(A, 760, 1300, 212, 5, 3, 2, (96, 40, 40), 8, (CLAIR, MOYEN, FONCE, CLAIR, BLANC), 6)
    [A.tour((x, y, 210), (0, 0, 1), [(0, a), (a * .5, a), (a * 1.1, a * .85), (a * 1.6, a * .45), (a * 1.72, a * .1)], BLANC, 18) for x, y, a in ((900, -1350, 56), (1060, -1400, 38), (-1600, -1340, 44))]; bloc(A, 1240, 1640, -1500, -1260, 210, 290, 14, MOYEN, 71, 'hgdav', {}, (('g', .6, .6), ('d', .6, .6)), 1.5); bloc(A, -200, 330, 1320, 1570, 260, 340, 14, CLAIR, 72, 'hgdav', {}, (('g', .6, .6), ('d', .6, .6)), 1.5); [radiateur(A, (x, 1610, 150), (0, .5, 1), (1, 0, 0), 330, 150, 12, 6, BLANC) for x in (-560, -390, -220, 330)]
    for s in (1, -1): texte(A, 'SGC', (-s * 500 + (0 if s > 0 else -0), s * 1642, 120) if False else ((-420, -1643, 150) if s < 0 else (-210, 1643, 150)), (1, 0, 0) if s < 0 else (-1, 0, 0), 66, 210, 2, BLANC); texte(A, 'HEAVY YARD 02', (-420, -1643, 118) if s < 0 else (-210, 1643, 118), (1, 0, 0) if s < 0 else (-1, 0, 0), 19, 210, 1.6, BLANC)
    # propulseurs de maintien sous les quais
    for x in (-1500, 1500):
        for s in (1, -1): A.boite(x - 90, x + 90, min(s * 1230, s * 1420), max(s * 1230, s * 1420), -380, -328, MOYEN, 1); [A.tour((x + d, s * 1325, -376), (0, 0, -1), [(0, 32), (14, 32), (20, 24), (64, 42), (64, 36), (26, 15)], METAL, 18) for d in (-44, 44)]


def construire():
    A = Acier(); cale(A); A.miroir = False; [quai(A, s) for s in (1, -1)]; superstructure(A); return A
