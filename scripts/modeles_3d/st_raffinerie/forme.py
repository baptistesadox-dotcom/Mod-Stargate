"""Raffinerie de naquadria : enceinte de confinement en cage, trains de traitement, radiateurs, parc de cuves protege."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'st_extracteur'))
from armement import *
HABIT = {**HABIT, 'tuile': 480}
JEU = {'unites': ['tauri_orbital_factory_exotic'], 'k': .14, 'armes': []}


def construire():
    A = Acier(); A.miroir = False; W = lambda F: Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900))
    # enceinte : sphere blindee dans une cage d acier
    R = 330; A.tour((0, 0, -R), (0, 0, 1), [(R - R * math.cos(t), max(3, R * math.sin(t))) for t in (math.pi * i / 16 for i in range(17))], FONCE, 32); A.tour((0, 0, -46), (0, 0, 1), [(0, R - 4), (6, R + 3), (86, R + 3), (92, R - 4)], SOMBRE, 40); A.tour((0, 0, -9), (0, 0, 1), [(0, R + 4), (2, R + 6), (16, R + 6), (18, R + 4)], JAUNE, 40)
    for i in range(16):
        t = math.pi / 8 * i; A.poser(math.degrees(t))
        for s in (1, -1):
            for k in range(3): a, b = .24 + k * .4, .24 + (k + 1) * .4 - .05; p = lambda e, h, y: (-(R + h) * math.cos(e), y, s * (R + h) * math.sin(e)); w = lambda e: (R * math.cos(e)) * math.tan(math.pi / 16) * .9; A.empiler([[p(a, 1, -w(a)), p(a, 1, w(a)), p(b, 1, w(b)), p(b, 1, -w(b))], [p(a, 11, -w(a) * .97), p(a, 11, w(a) * .97), p(b, 11, w(b) * .97), p(b, 11, -w(b) * .97)]], CLAIR if (i + k) % 5 else MOYEN, 0, .1)
        i % 2 == 0 and [cerce(A, 0, [((R + 74) * math.cos(e), (R + 74) * math.sin(e)) for e in (math.radians(q) for q in range(-84, 85, 24))], 22, 26, CLAIR, 0) for _ in (0,)]
    A.libre(); [tore(A, (0, 0, z), (0, 0, 1), r, 34, 34, 32, .2, MOYEN, 0) for z, r in ((0, R + 78), (230, 320), (-230, 320))]
    for s in (1, -1): bloc(A, -150, 150, -150, 150, *sorted((376 * s, 470 * s)), 40, CLAIR, 5 + s, ('h' if s > 0 else 'b') + 'gdav', {}, tuple((c, .55, .55) for c in 'gdav')); A.tour((0, 0, 320 * s), (0, 0, s), [(0, 120), (70, 120)], MOYEN, 20)
    A.tour((0, 0, 470), (0, 0, 1), [(0, 84), (20, 84), (26, 60), (70, 60), (74, 72), (90, 72), (90, 54), (76, 50)], METAL, 20, .8); [mat_radio(A, p, q, 5) for p, q in (((110, 110, 470), (120, 120, 780)), ((-110, 110, 470), (-120, 120, 640)), ((110, -110, 470), (120, -120, 590)))]; A.tour((0, 0, -470), (0, 0, -1), [(0, 90), (30, 90), (40, 64), (130, 110), (130, 100), (46, 40)], METAL, 22)
    # trains de traitement de part et d autre
    for s in (1, -1):
        Y = lambda a, b: (min(a * s, b * s), max(a * s, b * s)); d = 'g' if s > 0 else 'd'
        bloc(A, -130, 130, *Y(400, 980), -120, 90, 34, CLAIR, 20 + s, 'hbav', {}, (('a', .22, .5), ('a', .8, .5), ('v', .22, .5), ('v', .8, .5)), 1.1); [A.boite(-146, 146, y - 12, y + 12, -134, 104, MOYEN, .8) for y in (s * v for v in (450, 620, 790, 950))]; [tuyau(A, [(x, s * 360, z), (x, s * 990, z)], q, m, 8, 120) for x, z, q, m in ((-70, 116, 15, BLANC), (-30, 112, 10, METAL), (6, 118, 17, METAL), (54, 112, 9, ORANGE), (90, 114, 12, METAL), (-60, -146, 13, METAL), (40, -146, 16, BLANC))]
        # echangeurs et colonnes
        for i, x in enumerate((-250, 250)):
            for j, y in enumerate((500, 660, 820)): A.tour((x, s * y, -190), (0, 0, 1), [(0, 20), (14, 50), (30, 62), (300, 62), (316, 50), (330, 20)], (BLANC, CLAIR, BLANC)[(i + j) % 3], 20, .6); [A.tour((x, s * y, z), (0, 0, 1), [(0, 64.5), (5, 64.5)], MOYEN, 20) for z in (-140, -20, 90)]; A.boite(*sorted((x - math.copysign(130, x), x - math.copysign(52, x))), s * y - 16, s * y + 16, -30, 0, METAL, 0); tuyau(A, [(x, s * y, 140), (x, s * y, 168), (x * .3, s * y, 168), (x * .3, s * y, 100)], 8, METAL, 6)
            poutre(A, (x, s * 420, -210), (x, s * 900, -210), 50, 80, 4); garde(A, (x + (70 if x > 0 else -70), s * 440, 40), (x + (70 if x > 0 else -70), s * 890, 40), 13, 70, 1.2); A.boite(x - 76, x + 76, *Y(430, 900), 34, 38, FONCE, 0)
        # bloc terminal : commande, radiateurs, cuves
        bloc(A, -330, 330, *Y(990, 1290), -210, 180, 60, MOYEN, 30 + s, 'hbav' + d, {d: ((210, 450, 110, 280),)}, ((d, .1, .5), (d, .9, .5), ('a', .5, .5), ('v', .5, .5)), 1.25); F = paroi(A, 1291 * s, s); F.cadre(-114, 114, -90, 66, 16, 12, MOYEN, SOMBRE, 0); [F.plaque(-98 + j * 28, -82 + j * 28, -74, 50, 12, METAL, 0) for j in range(7)]
        for k, (a, y0, y1, z0, z1) in enumerate(((210, 1040, 1250, 180, 250), (150, 1070, 1220, 250, 310))): bloc(A, -a, a, *Y(y0, y1), z0, z1, 12, CLAIR if k == 0 else MOYEN, 40 + 3 * k + s, 'hgdav', {}, tuple((c, .56, .62) for c in 'gdav'))
        [radiateur(A, (x, s * 1140, 178 * u), (.0, .5 * s, u), (1, 0, 0), 420, 130, 14, 6, BLANC) for x in (-262, 262) for u in (1, -1)]
        poutre(A, (0, s * 1290, 0), (0, s * 1500, 0), 80, 70, 5); A.boite(-260, 260, *Y(1500, 1520), -16, 16, CLAIR, .8); [cuve(A, (x, s * 1590, 0), 74) for x in (-180, 0, 180)]; [tore(A, (x, s * 1590, 0), (0, 0, 1), 86, 14, 14, 20, .2, METAL, 0) for x in (-180, 0, 180)]; [barre(A, (x, s * 1516, a), (x, s * 1560, a * .8), 6, METAL) for x in (-180, 0, 180) for a in (40, -40)]; feu(A, (0, s * 1668, 10), 5); mat_radio(A, (90, s * 1150, 310), (96, s * 1160, 560), 5)
        poutre(A, (-340, s * 1080, -80), (-560, s * 1080, -80), 46, 55, 3.6); aile(A, -640, s * 1000, -s, 560, 200, 4, .3) if False else None
    # avant et arriere : quai de chargement, tour de controle
    A.boite(-620, -380, -130, 130, -40, -26, MOYEN, .6); T = plan(A, -26, 1); garde(A, (-618, -128, -26), (-618, 128, -26), 14, 60, 1.2); [garde(A, (-618, y, -26), (-410, y, -26), 14, 60, 1.2) for y in (-128, 128)]; conteneurs(A, -600, -110, -24, 2, 5, 2, (72, 30, 30), 5, (CLAIR, MOYEN, FONCE, ORANGE, BLANC), 5); [barre(A, (-600, y, -40), (-390, y, -170), 7, METAL) for y in (-110, 110)]; [feu(A, (-616, y, -24), 4.4) for y in (-124, 124)]
    bloc(A, 390, 620, -150, 150, -130, 130, 34, CLAIR, 60, 'hbgdv', {}, (('v', .3, .5), ('v', .7, .55), ('g', .6, .5), ('d', .6, .5))); bloc(A, 430, 590, -100, 100, 130, 200, 12, MOYEN, 61, 'hgdav', {}, tuple((c, .56, .65) for c in 'gdav')); parabole(A, (510, 0, 258), (.6, .2, .75), 80, 27, 24, nerv=10); A.tour((510, 0, 200), (0, 0, 1), [(0, 28), (44, 12)], MOYEN, 10); texte(A, 'SGC', (-134, -760, 0) if False else (623, -80, -20), (0, 1, 0), 46, 160, 2, BLANC); return A
