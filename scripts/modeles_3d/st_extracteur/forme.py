"""Extracteur orbital, facon plate-forme petroliere : derrick, deux raffineries sur pattes en treillis, ponts de tuyaux, quartier de vie, aire de poser."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
HABIT = {**HABIT, 'tuile': 460}
JEU = {'unites': ['tauri_orbital_extractor_metal', 'tauri_orbital_extractor_crystal'], 'k': .1, 'armes': []}


def pied(A, x, y, z0, k=1.0):
    """Patte en treillis avec sa semelle."""
    poutre(A, (x, y, z0), (x * 1.0, y, -430), 54 * k, 76 * k, 5.4 * k, haut=(1, 0, 0)); A.tour((x, y, -452), (0, 0, 1), [(0, 74 * k), (10, 74 * k), (24, 40 * k), (40, 34 * k)], MOYEN, 12, .8); [A.tour((x + a * 27 * k, y + b * 27 * k, z0 - 50), (0, 0, 1), [(0, 11 * k), (60, 11 * k)], METAL, 8) for a in (1, -1) for b in (1, -1)]


def plateau(A, x0, x1, y0, y1, z, g):
    """Pont a deux niveaux : tole, poutraison, garde-corps."""
    A.boite(x0, x1, y0, y1, z - 10, z, MOYEN, .5); [A.boite(x - 5, x + 5, y0, y1, z - 44, z - 10, METAL, 0) for x in range(int(x0) + 30, int(x1), 118)]; [A.boite(x0, x1, y - 6, y + 6, z - 50, z - 10, CLAIR, 0) for y in (y0 + 6, (y0 + y1) / 2, y1 - 6)]; A.boite(x0 + 40, x1 - 40, y0 + 40, y1 - 40, z - 112, z - 104, FONCE, .5); T = plan(A, z, 1); blindage(T, x0 + 6, x1 - 6, y0 + 6, y1 - 6, g, (60, 160), (40, 110), (.8, 2), 1.4, .03, mat=MOYEN); q = random.Random(g)
    for i in range(16): x, y = q.uniform(x0 + 60, x1 - 120), q.uniform(y0 + 60, y1 - 120); A.boite(x, x + q.uniform(30, 80), y, y + q.uniform(24, 60), z - 104, z - 104 + q.uniform(20, 48), q.choice((MOYEN, CLAIR, FONCE, METAL)), 0)
    for p, r in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))): garde(A, (*p, z), (*r, z), 15, 64, 1.2); garde(A, (p[0] * .0 + p[0], p[1], z - 104), (r[0], r[1], z - 104), 13, 90, 1.1) if False else None
    return T


def colonne(A, x, y, z, r, h, g=1, mat=BLANC):
    """Colonne de distillation avec paliers et tuyau de tete."""
    A.tour((x, y, z), (0, 0, 1), [(0, r * 1.25), (12, r * 1.25), (14, r), (h * .55, r), (h * .57, r * .86), (h - r, r * .86), (h - r * .4, r * .66), (h, r * .2)], mat, 18); [(A.tour((x, y, z + h * t), (0, 0, 1), [(0, r * 1.62), (3, r * 1.62)], FONCE, 14), A.tour((x, y, z + h * t + 14), (0, 0, 1), [(0, r * 1.6), (1.6, r * 1.6), (1.6, r * 1.52), (0, r * 1.52)], METAL, 14, 0, None, True)) for t in (.3, .54, .8)]; barre(A, (x + r * 1.15, y, z), (x + r * 1.15, y, z + h * .8), 2.4, METAL); tuyau(A, [(x, y, z + h), (x, y, z + h + 16), (x - r * 1.9, y, z + h + 16), (x - r * 1.9, y, z)], 5.4, METAL, 6); feu(A, (x, y, z + h + 20), 4)


def reservoir(A, x0, x1, y, z, r, mat=BLANC): A.tour((x0, y, z + r * 1.25), (1, 0, 0), [(0, r * .3), (r * .2, r * .74), (r * .5, r), (x1 - x0 - r * .5, r), (x1 - x0 - r * .2, r * .74), (x1 - x0, r * .3)], mat, 18); [A.boite(x - 6, x + 6, y - r * .8, y + r * .8, z, z + r * .7, MOYEN, 0) for x in (lerp(x0, x1, .2), lerp(x0, x1, .8))]; [A.tour((lerp(x0, x1, t), y, z + r * 1.25), (1, 0, 0), [(-2, r * 1.03), (2, r * 1.03)], MOYEN, 18) for t in (.25, .5, .75)]


def construire():
    A = Acier(); A.miroir = False
    # plate-forme centrale et derrick
    T = plateau(A, -330, 330, -330, 330, 0, 5); [pied(A, x, y, -44, 1.15) for x in (-270, 270) for y in (-270, 270)]; q = lambda t: (lerp(118, 30, t), lerp(6, 400, t)); K = [(1, 1), (-1, 1), (-1, -1), (1, -1)]; [barre(A, (118 * s, 118 * u, 6), (30 * s, 30 * u, 400), 5.4, CLAIR) for s, u in K]
    for i in range(9):
        a, z = q(i / 8)
        for j in range(4):
            p, n = K[j], K[(j + 1) % 4]; barre(A, (a * p[0], a * p[1], z), (a * n[0], a * n[1], z), 3, METAL)
            if i < 8: b, y = q((i + 1) / 8); s = (p, n) if (i + j) % 2 else (n, p); barre(A, (a * s[0][0], a * s[0][1], z), (b * s[1][0], b * s[1][1], y), 2.6, METAL)
    A.boite(-40, 40, -40, 40, 398, 412, MOYEN, .8); [garde(A, (40 * a[0], 40 * a[1], 412), (40 * b[0], 40 * b[1], 412), 12, 40, 1) for a, b in zip(K, K[1:] + K[:1])]; A.tour((0, 0, 412), (0, 0, 1), [(0, 16), (18, 16), (22, 9)], ORANGE, 12); mat_radio(A, (20, 20, 412), (20, 20, 460), 3); A.boite(-24, 24, -18, 18, 190, 236, ORANGE, 1); [barre(A, (a, b, 236), (a * .4, b * .4, 398), 1.3, METAL, 3) for a in (-16, 16) for b in (-10, 10)]
    A.tour((0, 0, 230), (0, 0, -1), [(0, 9), (30, 12), (32, 7), (250, 7)], METAL, 10); A.tour((0, 0, 0), (0, 0, 1), [(0, 62), (16, 62), (18, 50), (34, 50)], FONCE, 18, .6)
    A.tour((0, 0, -10), (0, 0, -1), [(0, 74), (90, 74), (94, 60), (190, 60), (194, 82), (230, 82), (234, 52), (330, 48)], METAL, 20, .6); [A.tour((0, 0, -30 - i * 26), (0, 0, -1), [(0, 80), (9, 80)], MOYEN, 20) for i in range(3)]; A.tour((0, 0, -340), (0, 0, -1), [(0, 70), (30, 78), (52, 60), (88, 34), (112, 10)], FONCE, 14, .6); [A.tour((78 * math.cos(t), 78 * math.sin(t), -120), (0, 0, -1), [(0, 9), (150, 9)], METAL, 8) for t in (math.pi / 3 * i for i in range(6))]
    bloc(A, 150, 310, -300, -160, 2, 74, 8, CLAIR, 11, 'hgdav', {}, tuple((c, .6, .6) for c in 'gdav')); bloc(A, 150, 310, 170, 300, 2, 60, 8, MOYEN, 12, 'hgdav'); [A.boite(x, x + 70, y, y + 34, 2, 30 + (i % 3) * 8, (ORANGE, CLAIR, MOYEN, FONCE)[i % 4], .6) for i, (x, y) in enumerate(((-300, 180), (-300, 226), (-300, 272), (-210, 270), (-290, -300), (-290, -250), (-200, -300)))]; semer(T, -300, 140, -230, -150, 14, 7, (14, 46), (10, 34), (MOYEN, CLAIR, FONCE, METAL, ORANGE))
    # avant : aire de poser ; arriere : quartier de vie
    poutre(A, (-330, 0, -30), (-520, 0, -30), 70, 64, 4.4); A.boite(-520, -330, -26, 26, 2, 8, MOYEN, .5); garde(A, (-520, 26, 8), (-330, 26, 8), 13, 48, 1.1); garde(A, (-520, -26, 8), (-330, -26, 8), 13, 48, 1.1); A.tour((-680, 0, -8), (0, 0, 1), [(0, 150), (6, 168), (16, 168)], MOYEN, 16, .8); F = plan(A, 8, 1); F.pilule(-680, 0, 310, 310, 1, FONCE, 0, 6); A.tour((-680, 0, 8), (0, 0, 1), [(0, 112), (1.6, 112), (1.6, 104), (0, 104)], BLANC, 32, 0, None, True); [F.plaque(-680 + a, -680 + b, c, d, 1.8, BLANC, 0) for a, b, c, d in ((-40, 40, -34, -25), (-40, 40, 25, 34), (-5, 5, -25, 25))]; [feu(A, (-680 + 160 * math.cos(t), 160 * math.sin(t), 9), 3, JAUNE) for t in (math.pi / 6 * i for i in range(12))]; [pied(A, -680, y, -14, .8) for y in (-86, 86)]
    poutre(A, (330, 0, -30), (450, 0, -30), 90, 60, 4.6); plateau(A, 450, 860, -250, 250, 0, 21); [pied(A, x, y, -44, .95) for x in (500, 810) for y in (-200, 200)]
    for k, (x0, x1, y0, y1, z0, z1, m) in enumerate(((480, 780, -220, 120, 2, 76, CLAIR), (500, 760, -200, 90, 76, 146, CLAIR), (520, 700, -180, 20, 146, 210, MOYEN))): bloc(A, x0, x1, y0, y1, z0, z1, 7, m, 30 + k, 'hgdav', {}, tuple((c, .58, .62) for c in 'gdav')); garde(A, (x0 + 4, y0 + 4, z1), (x1 - 4, y0 + 4, z1), 11, 56, 1)
    conteneurs(A, 480, 134, 2, 5, 3, 2, (60, 25, 25), 5, (CLAIR, MOYEN, FONCE, ORANGE, BLANC), 4); parabole(A, (740, -60, 190), (.4, -.4, .8), 60, 20, 24, nerv=10); A.tour((740, -60, 146), (0, 0, 1), [(0, 18), (36, 9)], MOYEN, 10); mat_radio(A, (560, -100, 210), (560, -100, 420), 4.4); mat_radio(A, (600, -140, 210), (600, -140, 330), 3)
    # raffineries
    A.miroir = True; T = plateau(A, -420, 420, 720, 1420, 0, 41); [pied(A, x, y, -44, 1.1) for x in (-350, 350) for y in (790, 1350)]
    for i, (x, y, r, h) in enumerate(((-300, 830, 34, 330), (-190, 830, 28, 270), (-90, 830, 24, 380))): colonne(A, x, y, 2, r, h, i, (BLANC, CLAIR, BLANC)[i])
    [reservoir(A, -360, -90, y, 2, 44, (BLANC, CLAIR)[i % 2]) for i, y in enumerate((1120, 1230, 1340))]; [(A.tour((x, y, 2), (0, 0, 1), [(0, 86), (6, 86), (8, 82), (104, 82), (112, 74), (126, 30)], BLANC if x < 200 else CLAIR, 26, .6), A.tour((x, y, 100), (0, 0, 1), [(0, 84), (3, 84)], METAL, 26), garde(A, (x - 58, y - 58, 112), (x + 58, y - 58, 112), 10, 60, 1)) for x, y in ((100, 1320), (300, 1320))]
    bloc(A, 60, 390, 760, 960, 2, 92, 10, CLAIR, 50, 'hgdav', {}, (('d', .7, .5), ('g', .7, .5), ('a', .7, .5), ('v', .7, .5))); [A.tour((120 + i * 74, 860, 92), (0, 0, 1), [(0, 28), (10, 28), (12, 24), (30, 24), (32, 28), (40, 28), (40, 22), (14, 20)], METAL, 16) for i in range(4)]
    # portique de tuyauteries
    for x in range(-400, 420, 100): A.boite(x - 5, x + 5, 1000, 1008, 2, 86, METAL, 0); A.boite(x - 5, x + 5, 1072, 1080, 2, 86, METAL, 0); A.boite(x - 5, x + 5, 1000, 1080, 80, 88, METAL, 0); A.boite(x - 5, x + 5, 1000, 1080, 46, 52, METAL, 0)
    [tuyau(A, [(-410, 1012 + i * 11, z + 6), (410, 1012 + i * 11, z + 6)], q_, m, 6) for z in (52, 88) for i, (q_, m) in enumerate(((5, METAL), (4, ORANGE), (5, BLANC), (3.4, METAL), (4.6, MOYEN), (4, METAL)))]; [tuyau(A, [(x, 1040, 94), (x, 1040, 120), (x, y, 120), (x, y, z)], 4.6, m, 6) for x, y, z, m in ((-250, 870, 60, METAL), (-140, 1100, 60, BLANC), (200, 1230, 110, METAL), (40, 1230, 100, ORANGE))]
    # torchere en treillis, grue
    poutre(A, (380, 1380, 2), (380, 1380, 400), 30, 48, 2.6, haut=(1, 0, 0)); A.tour((380, 1380, 2), (0, 0, 1), [(0, 7), (412, 7), (414, 12), (430, 12), (430, 8), (416, 5)], METAL, 10); A.tour((380, 1380, 428), (0, 0, 1), [(0, 6), (8, 7), (22, 2)], JAUNE, 8); feu(A, (366, 1366, 400), 3.4)
    A.tour((-380, 1390, 2), (0, 0, 1), [(0, 20), (90, 18), (94, 26), (110, 26)], ORANGE, 12, .6); A.boite(-404, -356, 1366, 1404, 112, 150, ORANGE, 1); A.boite(-398, -374, 1362, 1368, 122, 144, VITRE, 0); poutre(A, (-370, 1380, 140), (-190, 1200, 270), 20, 30, 2, ORANGE); barre(A, (-194, 1204, 262), (-194, 1204, 170), 1, METAL, 3); A.boite(-200, -188, 1198, 1210, 158, 172, ORANGE, .5)
    # ponts de liaison
    for x in (-120, 130): poutre(A, (x, 330, -40), (x, 720, -40), 64, 78, 4.8)
    A.boite(-150, -90, 330, 720, -6, 0, FONCE, .5); garde(A, (-150, 330, 0), (-150, 720, 0), 14, 65, 1.2); garde(A, (-90, 330, 0), (-90, 720, 0), 14, 65, 1.2); [tuyau(A, [(x, 300, 14), (x, 330, 14), (x, 720, 14), (x, 1000, 14)], q_, m, 8, 130) for x, q_, m in ((104, 9, BLANC), (128, 7, METAL), (146, 7, METAL), (164, 5, ORANGE))]; [feu(A, (x, y, 2), 4) for x, y in ((-414, 1414), (414, 1414), (-414, 726), (414, 726))]
    A.miroir = False; return A
