"""Chantier de fregates : cale ouverte en treillis, passerelles, bras de soudage, ponts roulants, modules de vie a tribord, poste de commandement accole a babord ; cale ouverte aux deux bouts. Meme echelle de detail que les vaisseaux."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
JEU = {'unites': ['tauri_orbital_factory_frigate'], 'k': .14, 'x0': -270, 'armes': [], 'points': {'ship_build': [[-1970, 0, 0]]}}
XS = [-1260 + i * 330 for i in range(7)]


def cale(A):
    A.miroir = True; P = [(0, -640), (700, -640), (950, -440), (1020, -120), (1020, 160), (950, 440), (790, 580), (600, 610)]
    for i, x in enumerate(XS): membrure(A, x, P, 84, 46, 104, CLAIR if i % 2 == 0 else MOYEN)
    for y, z, w in ((985, -10, 44), (900, -470, 44), (905, 455, 44), (330, -598, 50)): poutre(A, (XS[0] - 60, y - 34, z), (XS[-1] + 60, y - 34, z), w, 165, 5)
    # rail des ponts roulants
    A.boite(-1400, 800, 588, 612, 612, 640, MOYEN, 1); A.boite(-1400, 800, 594, 606, 640, 646, METAL, 0); W = paroi(A, 612); [W.plaque(x, x + 5, 612, 640, 3, METAL, 0) for x in range(-1390, 800, 55)]
    # blindages partiels entre membrures
    for i, (a, b, zz) in enumerate(((0, 1, (180, 420)), (1, 2, (-420, -150)), (2, 3, (180, 420)), (3, 4, (180, 420)), (3, 4, (-420, -150)), (5, 6, (-420, -150)), (4, 5, (180, 420)))):
        up = zz[0] > 0; p0, p1 = ((1032, 170), (962, 436)) if up else ((962, -436), (1032, -130)); F = facette(A, XS[a] + 34, XS[b] - 34, p0, p1, (0, 0)); F.plaque(0, F.L, 0, F.H, 3, MOYEN, 1); G = Paroi(A, *[F.pt(x, y, 3) for x, y in ((0, 0), (F.L, 0), (F.L, F.H), (0, F.H))], F.pt(F.L / 2, F.H / 2, 900)); peau2(G, 90 + i * 3, sauf=((40, 250, F.H * .4, F.H * .56),)); fenetres(G, 48, 242, F.H * .48, graine=i + 2)
    # passerelles et garde-corps, deux niveaux
    for z, y0, y1 in ((-30, 852, 926), (330, 822, 880)): chemin(A, -1300, 760, y0, y1, z, 5 + int(z > 0), -1, 44); [A.boite(x, x + 6, y0, y1, z - 14, z - 5, METAL, 0) for x in range(-1290, 760, 165)]; [projecteur(A, (x, y0 - 2, z - 12), (0, -1, -.35), 4.6) for x in range(-1210, 760, 330)]
    [tuyau(A, [(-1290, y, z), (700, y, z), (760, y - 30, z), (830, y - 30, z)], r, m, 6, 330) for y, z, r, m in ((944, 60, 5, METAL), (944, 78, 5, METAL), (944, 98, 7, MOYEN), (940, -150, 8, BLANC), (940, -172, 5, ORANGE))]
    # bras d acces vers le vaisseau
    for i, x in enumerate((-930, -270, 390)): poutre(A, (x + 60, 860, 20), (x + 60, 640, 20), 28, 44, 2.6); A.boite(x + 44, x + 76, 612, 644, 2, 38, MOYEN, 1); G = bout(A, x + 44, -1); fenetres(G, 616, 640, 24, graine=i); garde(A, (x + 48, 640, 34), (x + 48, 860, 34), 11, 50); projecteur(A, (x + 60, 610, 12), (0, -1, -.1), 4)
    for i, (x, z, s) in enumerate(((-1095, 330, -1), (-600, 330, -1), (-105, 330, -1), (560, 330, -1), (-820, -30, 1), (-160, -30, 1), (330, -30, 1))): bras_fin(A, [(x, 835 if s < 0 else 862, z + 4), (x + 40 * s, 760, z + 130 * (1 if s < 0 else -1) * .4 + 60 * s), (x - 60, 610, z - 50 if s < 0 else z - 90), (x - 30, 520 + 18 * (i % 3), z - 120 if s < 0 else z - 60)], 11)
    # plancher : berceau, tins, caillebotis
    for x in XS: None
    A.boite(-1330, 760, 300, 420, -548, -540, FONCE, .5); T = plan(A, -540, 1); T.grille(-1320, 750, 306, 414, 14, 'u', 1.6, .35, METAL, SOMBRE); garde(A, (-1330, 422, -540), (760, 422, -540), 14, 90, 1.1); semer(T, -1300, 740, 318, 404, 34, 9, (10, 40), (5, 26), (MOYEN, CLAIR, FONCE, ORANGE, METAL)); [A.prisme([(x - 14, 196, -540), (x + 14, 196, -540), (x + 14, 250, -540), (x - 14, 250, -540)], (0, 0, 70), MOYEN, 1, haut=[(x - 8, 176, -430), (x + 8, 176, -430), (x + 8, 206, -430), (x - 8, 206, -430)]) for x in range(-1160, 700, 165)]; A.boite(-1330, 760, 188, 260, -556, -540, MOYEN, 1); [feu(A, (x, 430, -526), 2.6, JAUNE) for x in range(-1320, 760, 130)]
    [feu(A, (x, 1030, 166), 3.2) for x in XS]; [feu(A, (x, 602, 652), 3) for x in (-1398, 798)]


def ponts(A):
    A.miroir = False
    for x, y, h in ((-760, 130, 150), (180, -170, 230)):
        for s in (-1, 1): poutre(A, (x + 46 * s, -600, 690), (x + 46 * s, 600, 690), 38, 75, 3.8, ORANGE, 56)
        [(A.boite(x - 86, x + 86, a - 14, a + 14, 646, 668, MOYEN, 1), [A.tour((x + b, a - 9, 654), (0, 1, 0), [(0, 9), (18, 9)], FONCE, 10) for b in (-70, 70)]) for a in (-600, 600)]
        V = volume(A, x - 62, x + 62, y - 44, y + 44, 720, 762, 6, MOYEN, 40 + int(x > 0), 'hgdav'); A.boite(x - 40, x + 40, y - 26, y + 26, 640, 722, FONCE, 1); A.tour((x - 30, y, 700), (1, 0, 0), [(0, 20), (60, 20)], METAL, 14); [barre(A, (x + a, y + b, 640), (x + a, y + b, 640 - h), 1.1, METAL, 3) for a in (-9, 9) for b in (-7, 7)]; A.boite(x - 16, x + 16, y - 12, y + 12, 618 - h, 640 - h, ORANGE, 1); A.tour((x, y, 618 - h), (0, 0, -1), [(0, 3), (12, 4), (20, 8), (24, 3)], METAL, 8); A.boite(x + 66, x + 96, y - 60, y - 24, 640, 676, CLAIR, 1); F = Face(A, (x + 66, y - 60, 640), (0, 1, 0), (0, 0, 1)); F.n = Vector((-1, 0, 0)); F.plaque(4, 32, 14, 30, 1.4, VITRE, 0); garde(A, (x - 62, -590, 718), (x - 62, 590, 718), 12, 80); feu(A, (x, y, 766), 3.4)


def flancs(A):
    A.miroir = False
    poutre(A, (-1100, 1180, 0), (640, 1180, 0), 60, 124, 5, croix=2); [poutre(A, (x, 1000, 0), (x, 1150, 0), 40, 50, 3.6) for x in (-930, -270, 390)]
    for i, (x0, x1, y, z) in enumerate(((-1080, -840, 1270, 40), (-810, -600, 1270, 40), (-1040, -820, 1290, -66), (-160, 90, 1270, 40), (120, 330, 1270, 40), (-120, 120, 1290, -66))): module_vie(A, (x0, y, z), (x1, y, z), 48, 20 + i, BLANC if i % 3 != 2 else CLAIR); A.boite((x0 + x1) / 2 - 16, (x0 + x1) / 2 + 16, 1206, 1236, z - 14, z + 14, MOYEN, 1)
    [A.boite(x - 22, x + 22, 1248, 1292, 18, 62, CLAIR, 1.1) for x in (-825, 105)]
    # cuves dans leur bati
    for x in (-520, -420, -320): cuve(A, (x, 1262, 28), 42); [barre(A, (x + a, 1212, -20), (x + a * .7, 1262 , -8), 2.4, METAL) for a in (-34, 34)]
    tuyau(A, [(-520, 1262, 72), (-520, 1262, 84), (-320, 1262, 84), (-320, 1262, 72)], 3.4); conteneurs(A, 420, 1214, -30, 3, 3, 2, (58, 24, 25), 6, (CLAIR, MOYEN, FONCE, ORANGE, BLANC), 4)
    [radiateur(A, (x, 1192, -40), (0, .34, -1), (1, 0, 0), 250, 110, 12, 4, BLANC) for x in (-700, -570, -440)]
    for x in (-600, 260):
        poutre(A, (x, 1330 if x > 0 else 1216, 0), (x, 1400, 0), 22, 30, 1.6); A.tour((x, 1392, 0), (0, 1, 0), [(0, 13), (22, 13)], MOYEN, 10); [(poutre(A, (x + s * 6, 1420, 0), (x + s * 6, 1424, 0), 8, 8, 1) if False else None, solaire(A, (x + s * 66, 1416, 0), (0, 1, 0), (1, 0, .4), 300, 112, 14, 5, 2.4)) for s in (-1, 1)]; A.boite(x - 128, x + 128, 1408, 1416, -4, 4, METAL, 0)
    [mat_radio(A, (x, 1180, 32), (x, 1180 + d, 32 + h), 3) for x, d, h in ((-1090, 0, 210), (-1070, 30, 130), (630, 0, 260))]; F = paroi(A, 1212); feu(A, (-1104, 1180, 34), 3.4); feu(A, (644, 1180, 34), 3.4)


def commandement(A):
    """Dessine face arriere vers +X, puis tourne d'un quart de tour : cette face regarde babord."""
    A.miroir = False; A.T = Matrix.Translation((-270, -206, 60)) @ Matrix.Rotation(math.radians(-90), 4, 'Z')
    # corps principal : trois tranches decalees, separees par des tranchees techniques
    bloc(A, 870, 1080, -600, 600, -40, 262, 34, CLAIR, 3, 'hgdv', {'v': ((330, 870, 0, 400),)}, (('v', .3, .5), ('v', .8, .55)))
    A.boite(890, 1050, -570, 570, -92, -38, SOMBRE, 0); [tuyau(A, [(1052, -560, z), (1052, 560, z)], q, m, 6, 90) for z, q, m in ((-52, 6, METAL), (-66, 8, MOYEN), (-80, 5, ORANGE))]; [A.boite(1050, 1072, y - 9, y + 9, -94, -36, MOYEN, 0) for y in range(-540, 541, 135)]
    bloc(A, 880, 1110, -640, 640, -330, -92, 30, CLAIR, 4, 'bgdhv', {'v': ((400, 850, 0, 400),)}, (('v', .24, .4), ('v', .62, .5)))
    # noyau arriere en saillie, avec sa baie de machines
    bloc(A, 1060, 1168, -236, 236, -372, 214, 30, MOYEN, 5, 'hbgdv', {'v': ((96, 316, 130, 420),)}, (('v', .84, .6), ('v', .9, .5), ('g', .7, .5), ('d', .7, .5)))
    A.boite(1166, 1170, -124, 124, -238, 46, SOMBRE, 0); [A.boite(1168, 1186, a, b, c, d, CLAIR, 1) for a, b, c, d in ((-134, -122, -248, 56), (122, 134, -248, 56), (-134, 134, 46, 58), (-134, 134, -250, -238), (-5, 5, -238, 46))]; q = random.Random(12)
    for a, b in ((-118, -8), (8, 118)):
        for m in range(6): z = -230 + m * 46; [A.boite(1168, 1168 + q.uniform(5, 17), y + 2, y + w - 2, z + 2, z + q.uniform(26, 42), q.choice((MOYEN, METAL, FONCE, CLAIR)), 0) for y, w in ((a, (b - a) * .4), (a + (b - a) * .4, (b - a) * .34), (a + (b - a) * .74, (b - a) * .26))]
    [tuyau(A, [(1174, y, -238), (1174, y, 46)], 5, m, 6, 60) for y, m in ((-100, METAL), (62, ORANGE), (74, METAL))]; [A.boite(1168, 1180, -110 + i * 44, -104 + i * 44, -234, 42, METAL, 0) for i in (1, 4)]
    # soubassement
    bloc(A, 900, 1060, -430, 430, -470, -330, 24, MOYEN, 7, 'bgdv', {}, (('v', .5, .45),)); bloc(A, 930, 1030, -250, 250, -560, -470, 16, CLAIR, 8, 'bgdv')
    # contreforts et propulseurs de maintien
    [A.prisme([(1080, y, -300), (1140, y, -300), (1080, y, 180)], (0, 18, 0), MOYEN, 0) for y in (330, 470, -348, -488)]
    for s in (1, -1): A.boite(940, 1010, min(596 * s, 636 * s), max(596 * s, 636 * s), 40, 120, MOYEN, 1); [A.tour((x, 634 * s, 80), (0, s, 0), [(0, 20), (10, 20), (14, 15), (42, 26), (42, 22), (18, 9)], METAL, 16) for x in (955, 996)]
    # pont superieur : ilot de commandement a babord, radomes, cuves et conteneurs a tribord
    for k, (x0, x1, y0, y1, z0, z1, m, f) in enumerate(((890, 1064, -420, 40, 262, 316, CLAIR, .55), (904, 1046, -380, -40, 316, 368, CLAIR, .5), (916, 1030, -340, -110, 368, 424, MOYEN, .5), (908, 1020, -300, -140, 424, 470, CLAIR, .55))):
        bloc(A, x0, x1, y0, y1, z0, z1, 9, m, 20 + k, 'hgdav', {}, tuple((c, f, .62) for c in 'gdav')); garde(A, (x0 + 3, y0 + 10, z1), (x0 + 3, y1 - 10, z1), 10, 60, 1); garde(A, (x1 - 3, y0 + 10, z1), (x1 - 3, y1 - 10, z1), 10, 60, 1)
    A.boite(900, 910, -290, -150, 440, 458, SOMBRE, 0); [A.boite(897, 901, y, y + 15, 442, 456, VITRE, 0) for y in range(-287, -160, 18)]
    [A.tour((x, y, 262), (0, 0, 1), [(0, a), (a * .5, a), (a * 1.1, a * .85), (a * 1.6, a * .45), (a * 1.72, a * .1)], BLANC, 16) for x, y, a in ((950, 130, 30), (1030, 150, 20), (960, 520, 24))]; [cuve(A, (x, y, 292), 26, BLANC) for x, y in ((930, 330), (990, 330), (1050, 330))]; tuyau(A, [(930, 330, 318), (930, 330, 326), (1050, 330, 326), (1050, 330, 318)], 3); conteneurs(A, 920, 400, 264, 2, 3, 2, (58, 24, 24), 5, (CLAIR, MOYEN, FONCE, ORANGE, BLANC), 4); garde(A, (884, 60, 262), (884, 570, 262), 12, 60, 1); garde(A, (1066, 60, 262), (1066, 570, 262), 12, 60, 1)
    for x, y, z, h, r in ((960, -190, 470, 200, 4), (980, -240, 470, 120, 3), (940, -270, 470, 90, 2.4), (1040, -90, 368, 150, 3), (1040, 20, 316, 120, 3), (1040, 560, 262, 210, 4), (1010, 580, 262, 120, 3)): mat_radio(A, (x, y, z), (x, y, z + h), r)
    [barre(A, (960, -206, 470 + a), (960, -174, 470 + a), 1.4, METAL, 3) for a in (76, 104, 132)]; parabole(A, (1000, -170, 512), (.5, -.4, .75), 44, 15, 24, nerv=8); A.tour((1000, -170, 470), (0, 0, 1), [(0, 15), (32, 8)], MOYEN, 10); parabole(A, (930, 230, 312), (-.6, .3, .7), 40, 14, 24, nerv=8); A.tour((930, 230, 262), (0, 0, 1), [(0, 14), (40, 7)], MOYEN, 10)
    texte(A, 'SGC', (1085, 356, 186), (0, 1, 0), 40, 130, 1.6, BLANC); texte(A, 'ORBITAL YARD 01', (1085, 356, 164), (0, 1, 0), 12, 130, 1.4, BLANC)
    # liaisons avec la cale
    for y in (-165, 165): bloc(A, 780, 890, y - 60, y + 60, -150, -20, 14, MOYEN, 31 + int(y > 0), 'hb'); couloir(A, (800, y, -90), (650, y, -90), 44, 44); fenetres(bout(A, 868, -1), y - 200, y - 70, 40, graine=4); fenetres(bout(A, 868, -1), y + 70, y + 200, 40, graine=5)
    [poutre(A, (880, y, z), (800, y, z), 44, 40, 5) for y in (-495, 495) for z in (150, -250)]; [tuyau(A, [(880, y, -240), (840, y, -240), (840, y, -480), (640, y, -560)], 7, m, 8, 90) for y, m in ((-340, BLANC), (-316, METAL), (340, BLANC), (316, METAL))]; [projecteur(A, (862, y, 210), (-1, 0, -.4), 5.5) for y in range(-495, 496, 330)]
    A.libre()


VUES = {}


def construire():
    A = Acier(); [f(A) for f in (cale, ponts, flancs, commandement)]; return A
