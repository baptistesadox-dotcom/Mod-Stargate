"""Port commercial IOA : terminal central, quatre quais a conteneurs, portiques de dechargement, bras d amarrage, tour de regulation."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
HABIT = {**HABIT, 'tuile': 520}
JEU = {'unites': ['tauri_orbital_trade_port'], 'k': .17, 'armes': [], 'garder': ['hangar']}
CT = (CLAIR, MOYEN, BLANC, ORANGE, FONCE, CLAIR, MOYEN)


def portique_quai(A, x, y0, y1, z, h=210):
    """Portique de dechargement : quatre jambes, poutre a chariot."""
    for y in (y0, y1): [barre(A, (x + a, y, z), (x + a * .7, y, z + h), 7, ORANGE) for a in (-50, 50)]; barre(A, (x - 50, y, z + h * .45), (x + 50, y, z + h * .45), 5, ORANGE); barre(A, (x - 50, y, z), (x + 35, y, z + h * .45), 4, ORANGE); A.boite(x - 62, x + 62, y - 12, y + 12, z, z + 14, FONCE, .6)
    [poutre(A, (x + a, y0 - 60, z + h + 16), (x + a, y1 + 150, z + h + 16), 22, 44, 3, ORANGE, 32) for a in (-34, 34)]; y = lerp(y0, y1, .6); A.boite(x - 44, x + 44, y - 30, y + 30, z + h + 32, z + h + 62, MOYEN, .8); A.boite(x - 20, x + 20, y + 34, y + 62, z + h - 34, z + h, CLAIR, .8); [barre(A, (x + a, y + b, z + h + 30), (x + a, y + b, z + h - 110), 1.4, METAL, 3) for a in (-22, 22) for b in (-10, 10)]; A.boite(x - 38, x + 38, y - 15, y + 15, z + h - 146, z + h - 112, BLANC, 0); feu(A, (x, y1 + 150, z + h + 34), 4.4); garde(A, (x - 48, y0 - 50, z + h + 32), (x - 48, y1 + 140, z + h + 32), 11, 70, 1)


def construire():
    A = Acier(); A.miroir = False
    # terminal central
    bloc(A, -560, 560, -420, 420, -210, 120, 60, CLAIR, 1, 'hbgdav', {}, (('a', .22, .5), ('a', .5, .55), ('a', .8, .5), ('v', .22, .5), ('v', .5, .55), ('v', .8, .5)), 1.35); bloc(A, -430, 430, -330, 330, 120, 210, 26, CLAIR, 2, 'hgdav', {}, tuple((c, h, .62) for c in 'gdav' for h in (.3, .72)), 1.2); bloc(A, -480, 480, -340, 340, -310, -210, 40, MOYEN, 3, 'bgdav', {}, tuple((c, .5, .5) for c in 'gdav'), 1.2); bloc(A, -260, 260, -200, 200, -400, -310, 34, CLAIR, 4, 'bgdav', {}, tuple((c, .5, .45) for c in 'gdav'), 1.2)
    # verriere du hall : poutres et vitrages sombres
    A.boite(-300, 40, -240, 240, 208, 216, SOMBRE, 0); [A.boite(x, x + 7, -244, 244, 210, 236, METAL, 0) for x in range(-300, 44, 42)]; [A.boite(-302, 44, y, y + 6, 212, 240, MOYEN, 0) for y in range(-240, 240, 96)]; [A.boite(-298 + i * 42 + 9, -298 + i * 42 + 40, -234 + j * 96 + 8, -234 + j * 96 + 86, 214, 219, VITRE if (i * 5 + j * 3) % 7 == 0 else FONCE, 0) for i in range(8) for j in range(5)]
    # tour de regulation
    for k, (x0, x1, a, z0, z1, m) in enumerate(((120, 400, 150, 210, 300, CLAIR), (150, 370, 120, 300, 390, MOYEN), (175, 345, 96, 390, 480, CLAIR), (150, 370, 118, 480, 540, CLAIR), (190, 330, 80, 540, 590, MOYEN))): bloc(A, x0, x1, -a, a, z0, z1, 14, m, 20 + k, 'hbgdav' if k == 3 else 'hgdav', {}, tuple((c, .55, .62) for c in 'gdav') if k != 3 else ())
    [A.boite(*b, 500, 526, SOMBRE, 0) for b in ((144, 150, -106, 106), (370, 376, -106, 106), (162, 358, -124, -118), (162, 358, 118, 124))]; [A.boite(142, 147, y, y + 20, 503, 523, VITRE, 0) for y in range(-104, 90, 26)]; [A.boite(373, 378, y, y + 20, 503, 523, VITRE, 0) for y in range(-104, 90, 26)]; [A.boite(x, x + 20, s * 121 - 5, s * 121 + 5, 503, 523, VITRE, 0) for x in range(166, 340, 26) for s in (1, -1)]; garde(A, (152, -114, 540), (152, 114, 540), 12, 60, 1.1); garde(A, (368, -114, 540), (368, 114, 540), 12, 60, 1.1)
    parabole(A, (250, 0, 640), (-.5, .3, .8), 80, 27, 26, nerv=10); A.tour((250, 0, 590), (0, 0, 1), [(0, 26), (44, 12)], MOYEN, 10); [mat_radio(A, p, q, 5) for p, q in (((300, 50, 590), (310, 56, 820)), ((300, -50, 590), (306, -56, 740)), ((-380, 280, 210), (-390, 300, 420)), ((390, -290, 210), (400, -300, 400)))]; [A.tour((x, y, 210), (0, 0, 1), [(0, a), (a * .5, a), (a * 1.1, a * .85), (a * 1.6, a * .45), (a * 1.72, a * .1)], BLANC, 16) for x, y, a in ((-380, -240, 40), (340, 240, 46), (390, 180, 26))]
    A.miroir = True
    # epine dorsale vers les quais
    bloc(A, -130, 130, 420, 1700, -110, 60, 36, MOYEN, 30, 'hbav', {}, (('a', .6, .5), ('v', .6, .5)), 1.3); [A.boite(-142, 142, y - 11, y + 11, -122, 72, CLAIR, .6) for y in range(500, 1700, 200)]; [tuyau(A, [(x, 430, 74), (x, 1690, 74)], q, m, 6, 180) for x, q, m in ((-60, 8, BLANC), (-38, 6, METAL), (40, 9, METAL), (62, 5, ORANGE))]
    # quais : avant et arriere
    for s in (-1, 1):
        X = lambda a, b: (min(a * s, b * s), max(a * s, b * s)); A.boite(*X(130, 1230), 560, 900, -40, -28, MOYEN, .6); A.boite(*X(130, 1230), 1120, 1460, -40, -28, MOYEN, .6)
        for y0, g in ((560, 1), (1120, 2)):
            [A.boite(x - 7, x + 7, y0, y0 + 340, -82, -40, METAL, 0) for x in (s * v for v in range(200, 1230, 172))]; [A.boite(*X(130, 1230), y - 10, y + 10, -96, -40, CLAIR, .6) for y in (y0 + 12, y0 + 170, y0 + 328)]; T = plan(A, -28, 1); blindage(T, *X(140, 1224), y0 + 6, y0 + 334, 40 + g, (90, 220), (50, 120), (.8, 1.8), 1.5, .03, mat=FONCE); garde(A, (s * 1228, y0 + 4, -28), (s * 1228, y0 + 336, -28), 14, 68, 1.3); [garde(A, (s * 140, y, -28), (s * 1226, y, -28), 14, 120, 1.3) for y in (y0 + 3, y0 + 337)]
            for b, (a0, nx, nz) in enumerate(((210, 4, 3), (640, 3, 2), (930, 3, 3))): conteneurs(A, min(s * a0, s * (a0 + nx * 88)), y0 + 60, -26, nx, 6, nz, (82, 33, 34), 7 * g + b + (s > 0), CT, 5, .8)
            portique_quai(A, s * (600 if g == 1 else 840), y0 + 28, y0 + 312, -28); [feu(A, (s * 1222, y, -26), 4.4) for y in (y0 + 8, y0 + 332)]; [projecteur(A, (s * x, y0 - 4, -36), (0, -1, -.5), 5) for x in (300, 600, 900, 1150)]
        # bras d amarrage entre les deux quais
        for x in (520, 980): poutre(A, (s * x, 900, -62), (s * x, 1120, -62), 44, 55, 3.6); A.boite(s * x - 30, s * x + 30, 980, 1040, -70, -20, MOYEN, .8)
    # tete de quai : sas et baies des navettes
    bloc(A, -260, 260, 1700, 1880, -160, 130, 40, CLAIR, 50, 'hbgav', {'g': ((110, 410, 70, 210),)}, (('g', .88, .6), ('a', .6, .5), ('v', .6, .5)), 1.1); W = paroi(A, 1881); W.cadre(-160, -14, -96, 48, 16, 12, MOYEN, SOMBRE, 0); W.cadre(14, 160, -96, 48, 16, 12, MOYEN, SOMBRE, 0); [W.plaque(x, x + 100, 24, 28, 14, JAUNE, 0) for x in (-137, 37)]; [W.plaque(x, x + 112, z, z + 8, 10, METAL, 0) for x in (-143, 31) for z in range(-78, 20, 24)]; [projecteur(A, (x, 1890, 62), (0, 1, -.4), 6) for x in (-87, 87)]; mat_radio(A, (180, 1780, 130), (190, 1800, 360), 4.6); [A.tour((x, 1790, 130), (0, 0, 1), [(0, 26), (13, 26), (28, 22), (42, 12), (45, 3)], BLANC, 14) for x in (-150, -80)]
    # sous le quai : modules, cuves, radiateurs
    [module_vie(A, (x, y, -190), (x + 260, y, -190), 56, 60 + i, BLANC if i % 2 else CLAIR) for i, (x, y) in enumerate(((-300, 620), (30, 620), (-300, 760), (30, 760)))]; [A.boite(x - 12, x + 12, 600, 780, -146, -100, MOYEN, .6) for x in (-170, 160)]; [cuve(A, (x, 1220, -186), 62) for x in (-150, 0, 150)]; [A.boite(x - 8, x + 8, 1212, 1228, -130, -100, METAL, 0) for x in (-150, 0, 150)]; [radiateur(A, (x, 1420, -112), (0, .4, -1), (1, 0, 0), 330, 200, 12, 7, BLANC) for x in (-220, 0, 220)]
    A.miroir = False; texte(A, 'IOA', (-562, 160, -8), (0, -1, 0), 90, 320, 2.6, BLANC); texte(A, 'IOA', (562, -160, -8), (0, 1, 0), 90, 320, 2.6, BLANC); texte(A, 'TRADE PORT', (-562, 160, -64), (0, -1, 0), 24, 320, 2, BLANC); texte(A, 'TRADE PORT', (562, -160, -64), (0, 1, 0), 24, 320, 2, BLANC)
    [A.tour((x, y, -398), (0, 0, -1), [(0, 48), (18, 48), (26, 34), (94, 64), (94, 57), (34, 20)], METAL, 18) for x in (-120, 120) for y in (-90, 90)]; return A
