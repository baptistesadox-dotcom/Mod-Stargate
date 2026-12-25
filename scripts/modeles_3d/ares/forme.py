"""Croiseur Ares, d'apres la planche de RJB Mallacore (2020). X : 14 (canons) a 2064 (moteurs). Y : 0 au centre. Z : 0 = ligne y=300 de la vue de cote."""
import sys, os, math, bpy, bmesh
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from formes import *


def lerp(a, b, t): return a + (b - a) * t
def suite(x, pts):
    """Valeur interpolee dans une liste [(x, v), ...]."""
    if x <= pts[0][0]: return pts[0][1]
    for (a, v), (b, w) in zip(pts, pts[1:]):
        if x <= b: return lerp(v, w, (x - a) / (b - a))
    return pts[-1][1]


def echine(A):
    """Longue poutre centrale, identique dessus et dessous."""
    A.miroir = False
    A.enfilade([(437, sym([(30, 78), (30, -60)])), (482, sym([(46, 101), (53, 92), (53, -74), (46, -83)])[:0] or sym([(53, 98), (53, -80)])), (1306, sym([(53, 98), (53, -80)])), (1352, sym([(34, 88), (34, -72)]))], MOYEN, 3)
    for s, z in ((1, 98), (-1, -80)):
        F = Face(A, (0, 0, z), (1, 0, 0), (0, 1, 0)).vers((0, 0, z + s * 50))
        def pl(x0, x1, y0, y1, h, mat=CLAIR, b=.9, **k):
            y0, y1 = (y0, y1) if F.v.y > 0 else (-y1, -y0); F.plaque(x0, x1, y0, y1, h, mat, b, **k)
        for x0, x1 in ((478, 612), (789, 1034), (1125, 1308)):
            pl(x0, x1, -52, 52, 5, MOYEN, 1.5, ton=.1)
            for y in (-10.5, 4.5): pl(x0 + 3, x1 - 3, y, y + 6, 12, CLAIR, 1)
            pl(x0 + 3, x1 - 3, -4, 4, 6, SOMBRE, 0)
        for x in (505, 560, 925, 981, 1015, 1143, 1186, 1233, 1284):
            for y in (-30, 30): pl(x - 14, x + 14, y - 14, y + 14, 8, CLAIR, 1.2, coupe=0); pl(x - 8, x + 8, y - 8, y + 8, 12, MOYEN, 1)
        for x in (814, 870):
            for y in (-31, 31): pl(x - 20, x + 20, y - 17, y + 17, 9.5, CLAIR, 1.4); pl(x - 15, x + 15, y - 12, y + 12, 10.6, MOYEN, .4)
        for x0, x1 in ((617, 661), (668, 697), (704, 741), (748, 784), (1039, 1077), (1084, 1119)): pl(x0, x1, -53, 53, 9, CLAIR, 2.2)


def sym(d):
    """Section symetrique : points du cote +Y, de haut en bas -> contour complet."""
    return d + [(-y, z) for y, z in d[::-1]]


HAUT_CEINTURE = [(450, 139), (720, 140), (900, 142), (990, 165), (1172, 215)]


def milieu(A):
    """Corps central : noyau sombre, blocs a persiennes, ceinture laterale."""
    A.miroir = False
    A.enfilade([(606, sym([(58, 62), (58, -52)])), (1312, sym([(58, 62), (58, -52)]))], SOMBRE, 1)
    A.miroir = True
    for x0, x1 in ((633, 718), (767, 851), (900, 986)):
        for z0, z1 in ((29, 69), (-59, -19)):
            A.boite(x0, x1, 48, 85, z0, z1, CLAIR, 2.2)
            F = Face(A, (x0, 85, (z0 + z1) / 2), (1, 0, 0), (0, 0, 1)).vers((x0, 300, 0)); l = x1 - x0
            F.grille(8, l - 8, 4, 15, 3, 'u', 2.4); F.grille(8, l - 8, -15, -3, 7, 'v', 2.2)
            T = Face(A, (x0, 48, z1 if z1 > 0 else z0), (1, 0, 0), (0, 1, 0)).vers((x0, 48, 500 if z1 > 0 else -500)); w = 37 if T.v.y > 0 else -37
            for i in range(3): T.plaque(4 + i * (l - 8) / 3, 1 + (i + 1) * (l - 8) / 3, min(5, w + (5 if w < 0 else 0)) if w > 0 else w + 4, w - 4 if w > 0 else -5, 2.2, MOYEN, .8)
        for x in (x0 - 14, x1 + 14):
            if x < 1000: A.boite(x - 5, x + 5, 60, 80, -52, 62, MOYEN, 1.5)
    # Ceinture : large bande laterale qui s'evase vers l'arriere.
    X = [446, 600, 720, 900, 990, 1080, 1172]; A.enfilade([(x, [(58, 26), (suite(x, HAUT_CEINTURE) - 4, 26), (suite(x, HAUT_CEINTURE), 22), (suite(x, HAUT_CEINTURE), -8), (suite(x, HAUT_CEINTURE) - 4, -12), (58, -12)]) for x in X], MOYEN, 1.6)
    # Decor du dessus et du dessous de la ceinture.
    for z, s in ((26, 1), (-12, -1)):
        F = Face(A, (0, 0, z), (1, 0, 0), (0, 1, 0)).vers((0, 0, z + 99 * s)); y = (lambda a, b: (a, b)) if F.v.y > 0 else (lambda a, b: (-b, -a))
        for x0, x1, a, b in ((640, 672, 112, 134), (690, 744, 112, 132), (905, 926, 118, 138), (936, 984, 116, 142)): F.cadre(x0, x1, *y(a, b), 2.2, 2.6, CLAIR, SOMBRE)
        for x in [648 + 17 * i for i in range(5)] + [908 + 16 * i for i in range(5)]: F.plaque(x, x + 9, *y(84, 106), 9, MOYEN, 2)
    for a, b in zip(X[2:], X[3:]) if False else ((446, 720), (900, 1172)):
        ya, yb = suite(a, HAUT_CEINTURE), suite(b, HAUT_CEINTURE)
        if a == 446:
            F = Face(A, (a, ya, 7), (b - a, yb - ya, 0), (0, 0, 1)).vers((a, 500, 7)); F.plaque(8, 142, -13, 13, 2.4, CLAIR, 1.2); F.cadre(20, 98, -5, 5, 4, 1.8, CLAIR, SOMBRE); F.grille(106, 134, -7, 7, 4, 'u', 3.6); F.plaque(152, 166, -11, 11, 2.2, CLAIR, 1)
            F.pilule(193, 0, 44, 20, 3, CLAIR); F.pilule(193, 0, 34, 11, 4, MOYEN)
            for i in range(4): F.pilule(226 + i * 13, 0, 8, 21, 3.4, CLAIR)
        else:
            for p, q in ((900, 990), (990, 1172)):
                yp, yq = suite(p, HAUT_CEINTURE), suite(q, HAUT_CEINTURE); F = Face(A, (p, yp, 7), (q - p, yq - yp, 0), (0, 0, 1)).vers((p, 900, 7)); l = math.hypot(q - p, yq - yp)
                if p == 900: F.pilule(27, 0, 42, 21, 3, CLAIR); F.pilule(27, 0, 30, 11, 4, MOYEN); [F.pilule(58 + i * 15, 0, 9, 22, 3.4, CLAIR) for i in range(3)]
                else: [F.pilule(12 + i * 15.5, 0, 9, 22, 3.4, CLAIR) for i in range(7)]; F.pilule(148, 0, 46, 22, 3, CLAIR); F.pilule(148, 0, 34, 12, 4, MOYEN)


def col(A):
    """Raccord evase entre le corps et le bloc arriere."""
    A.miroir = True
    A.enfilade([(986, [(56, 50), (118, 50), (118, -36), (56, -36)]), (1230, [(56, 58), (176, 58), (176, -44), (56, -44)])], SOMBRE, 1)
    A.enfilade([(1168, [(60, 40), (196, 40), (206, 26), (206, -14), (196, -26), (60, -26)]), (1300, [(60, 60), (200, 60), (214, 40), (214, -20), (200, -42), (60, -42)])], MOYEN, 2)
    for s, za, zb in ((1, 63, 31), (-1, -47, -17)):          # plaques blindees dessus et dessous
        base = [(989, 92, za), (1222, 155, za), (1222, 205, zb), (989, 142, zb)]
        A.prisme(base, (0, 0, -9 * s), CLAIR, 1.8)
        F = Face(A, base[0], Vector(base[1]) - Vector(base[0]), Vector(base[3]) - Vector(base[0])).vers((1100, 130, 500 * s)); L = (Vector(base[1]) - Vector(base[0])).length; w = 54 if (F.pt(100, 30) - Vector(base[0])).y > 20 else 54
        for i in range(5): F.plaque(6 + i * (L - 12) / 5, 2 + (i + 1) * (L - 12) / 5, 6, w - 6, 1.8, CLAIR, .7)
        G = Face(A, (989, 143, (zb + 7 * (1 if s > 0 else -1))), (233, 62, 0), (0, 0, 1)).vers((1100, 900, 0))
        T = Face(A, (0, 0, 52 if s > 0 else -38), (1, 0, 0), (0, 1, 0)).vers((0, 0, 500 * s)); y = (lambda a, b: (a, b)) if T.v.y > 0 else (lambda a, b: (-b, -a))
        for i in range(7): T.plaque(1004 + i * 16, 1013 + i * 16, *y(60, 88), 12, MOYEN, 2)
        T.plaque(1128, 1226, *y(60, 122), 10, MOYEN, 2); T.plaque(1140, 1218, *y(98, 116), 13, CLAIR, 1.2)
        tourelle(A, (1177, 84, (62 if s > 0 else -48)), s, (0, 1, 0), .92)
    # Conduites chaudes entre la ceinture et la prise d'air.
    for i in range(5): A.tige((1170, 178 + i * 7, 20 - i * 6), (1246, 206 + i * 7, 20 - i * 6), 2.4, FONCE, 6)


def proue(A):
    A.miroir = False
    S = {140: (10, 58, 92, 0, -34, 60, -50), 176: (25, 60, 110, 4, -44, 60, -58), 246: (46, 62, 135, 12, -48, 62, -62), 402: (76, 98, 137, 30, -48, 64, -64), 408: (84, 108, 138, 40, -48, 66, -64), 452: (84, 112, 138, 48, -48, 90, -62), 598: (70, 112, 138, 44, -48, 108, -60), 630: (62, 86, 112, 40, -40, 84, -54)}
    def sec(v): zt, yt, ym, zs, zl, yb, zb = v; return sym([(yt, zt), (ym, zs), (ym, zl), (yb, zb)])
    # Sections intermediaires : les flancs vrilles restent lisses et portent bien leurs details.
    K = list(S.items()); X = []
    for (x0, v0), (x1, v1) in zip(K, K[1:]):
        n = max(1, round((x1 - x0) / 26)); X += [(x0 + (x1 - x0) * i / n, [lerp(p, q, i / n) for p, q in zip(v0, v1)]) for i in range(n)]
    X.append(K[-1]); A.enfilade([(x, sec(v)) for x, v in X], CLAIR, 2.2, .2)
    A.miroir = True
    def paroi(x0, x1, haut):                                   # repere sur le flanc (vertical) ou l'epaule (inclinee)
        a, b = S[x0], S[x1]
        if haut: q = ((x0, a[2], a[3]), (x1, b[2], b[3]), (x1, b[1], b[0]), (x0, a[1], a[0]))
        else: q = ((x0, a[2], a[4]), (x1, b[2], b[4]), (x1, b[2], b[3]), (x0, a[2], a[3]))
        return Paroi(A, *q, (x0, 900, 300 if haut else 0))
    # Flanc avant : hublots et trappes.
    F = paroi(246, 402, False); k = 1; y = (lambda a, b: (a, b) if k > 0 else (-b, -a))
    F.plaque(2, 154, *y(3, 55), 1.6, CLAIR, .8)
    for x0, x1 in ((8, 37), (43, 70)): F.cadre(x0, x1, *y(14, 42), 3.4, 3, CLAIR, FONCE)
    for x0, x1 in ((80, 108), (114, 142)): F.cadre(x0, x1, *y(10, 44), 3.6, 3.4, CLAIR, FONCE)
    F.plaque(6, 148, *y(46, 51), 2.6, MOYEN, .5)
    F = paroi(176, 246, False); k = 1 if F.v.z > 0 else -1; F.plaque(4, 66, *y(6, 40), 1.8, CLAIR, 1, coupe=0); F.plaque(10, 34, *y(12, 30), 2.8, MOYEN, .6)
    F = paroi(408, 452, False); k = 1 if F.v.z > 0 else -1; F.cadre(-3, 38, *y(4, 38), 4, 3.4, CLAIR, FONCE); F.cadre(-3, 38, *y(48, 88), 4, 3.4, CLAIR, FONCE)
    F = paroi(452, 598, False); k = 1 if F.v.z > 0 else -1
    for i in range(6): F.pilule(16 + i * 23, (47) * k, 15, 84, 3, CLAIR, 1)
    F.plaque(142, 150, *y(2, 90), 4, MOYEN, 1)
    # Epaules : longues trappes et rangee de nervures.
    F = paroi(246, 402, True); k = 1 if F.v.z > 0 else -1
    F.plaque(3, 156, *y(4, 26), 1.6, CLAIR, .6)
    for i in range(9): F.pilule(12 + i * 16, 15 * k, 9, 19, 3.2, CLAIR, .8)
    F.cadre(6, 76, *y(31, F.H - 5), 3, 2.8, CLAIR, FONCE); F.cadre(82, 150, *y(31, F.H - 5), 3, 2.8, CLAIR, FONCE)
    F = paroi(176, 246, True); F.plaque(4, 36, 5, F.H - 6, 1.8, CLAIR, .8); F.plaque(40, 78, 5, F.H - 6, 1.8, CLAIR, .8)
    F = paroi(452, 598, True); F.plaque(4, 60, 4, F.H - 4, 1.8, CLAIR, .8); F.plaque(66, 140, 4, F.H - 4, 1.8, CLAIR, .8)
    # Dessous de la proue : poches, trappes et socles.
    def dessous(x0, x1): a, b = S[x0], S[x1]; return Paroi(A, (x0, a[2], a[4]), (x1, b[2], b[4]), (x1, b[5], b[6]), (x0, a[5], a[6]), (x0, 60, -900))
    F = dessous(246, 402)
    for i in range(4): F.cadre(8 + i * 37, 38 + i * 37, 4, 22, 2.8, 2.6, CLAIR, FONCE)
    F.plaque(4, 154, 26, F.H - 16, 1.8, CLAIR, .8)
    F = dessous(452, 598); F.plaque(4, 66, 3, F.H - 3, 1.8, CLAIR, .8); F.plaque(72, 142, 3, F.H - 3, 1.8, CLAIR, .8); F.cadre(20, 50, 8, F.H - 8, 3, 2.4, CLAIR, FONCE)
    B = Face(A, (0, 0, -61), (1, 0, 0), (0, 1, 0)).vers((0, 0, -900)); yb = (lambda a, b: (a, b)) if B.v.y > 0 else (lambda a, b: (-b, -a))
    for x0, x1, a, b in ((456, 520, 58, 92), (526, 594, 58, 96)): B.plaque(x0, x1, *yb(a, b), 4, MOYEN, 1.6)
    for x in (150,): tourelle(A, (x, 35, -64), -1, (-1, 0, 0), .55)
    # Dessus de la proue : deux socles de tourelles.
    for x0, x1 in ((411, 470), (505, 590)):
        T = Face(A, (0, 0, 80 if x0 < 500 else 73), (1, 0, 0), (0, 1, 0)).vers((0, 0, 500)); y2 = (lambda a, b: (a, b)) if T.v.y > 0 else (lambda a, b: (-b, -a)); T.plaque(x0, x1, *y2(66, 118), 6, MOYEN, 2.5, coupe=0)
        T.pilule((x0 + x1) / 2 + 22, y2(74, 74)[0], 12, 12, 8, CLAIR)
    for x, z in ((437, 82), (546, 76)): tourelle(A, (x, 112, z), 1, (0, 1, 0), .9); tourelle(A, (x, 112, -50), -1, (0, 1, 0), .9)
    A.boite(584, 626, 98, 116, 20, 70, CLAIR, 3); F = Face(A, (605, 116, 45), (1, 0, 0), (0, 0, 1)).vers((605, 900, 45)); F.cadre(-14, 14, -18, 18, 2.6, 2.4, CLAIR, SOMBRE)
    # Passerelle avant et sa grille.
    A.miroir = False
    A.prisme([(193, -53, 28), (352, -53, 50), (352, 53, 50), (193, 53, 28)], (0, 0, 1), CLAIR, 2.4, haut=[(212, -41, 74), (338, -45, 77), (338, 45, 77), (212, 41, 74)])
    T = Face(A, (212, 0, 74.3), (126, 0, 3), (0, 1, 0)).vers((270, 0, 500)); T.plaque(8, 118, -34, 34, 3, MOYEN, 1.4)
    for i in range(3):
        for j in (-10, 10): T.cadre(14 + i * 18, 28 + i * 18, j - 7, j + 7, 5, 1.8, CLAIR, VITRE)
    for i in range(6): T.plaque(72 + i * 7.5, 76 + i * 7.5, -28, 28, 4.6, CLAIR, .5)
    F = Face(A, (202, 0, 51), (0, 1, 0), (19, 0, 46)).vers((0, 0, 60)); F.cadre(-32, 32, -10, 10, 2.4, 2.4, CLAIR, FONCE); [F.plaque(x - 4, x + 4, 1, 5, 2, VITRE, 0) for x in (-22, -11, 0, 11, 22)]
    A.miroir = True
    for i in range(8): x = 200 + i * 19; A.boite(x, x + 11, 50, 60, suite(x, [(200, 24), (350, 52)]), suite(x, [(200, 48), (350, 70)]), MOYEN, 1.6)
    A.miroir = False
    T = Face(A, (362, 0, 69), (34, 0, 7), (0, 1, 0)).vers((370, 0, 500)); T.plaque(-2, 34, -62, 62, 3, MOYEN, 1.2); T.grille(5, 27, -56, 56, 22, 'v' if abs(T.u.y) > .5 else 'u', 5.5, .5, CLAIR)
    # Rampe entre la passerelle et la poutre centrale.
    A.prisme([(404, -40, 74), (470, -52, 74), (470, 52, 74), (404, 40, 74)], (0, 0, 1), CLAIR, 2, haut=[(424, -30, 92), (478, -46, 101), (478, 46, 101), (424, 30, 92)])
    # Menton.
    A.enfilade([(200, sym([(40, -48), (40, -72)])), (216, sym([(56, -48), (56, -85)])), (402, sym([(56, -48), (56, -87)])), (420, sym([(40, -48), (40, -76)]))], MOYEN, 2.4)
    T = Face(A, (216, 0, -86), (1, 0, 0), (0, 1, 0)).vers((216, 0, -500)); [T.plaque(4, 144, y, y + 25, 3, CLAIR, 1.6) for y in (-42, -12.5, 17)]; [T.plaque(150, 184, y, y + 40, 3, CLAIR, 1.4) for y in (-42, 2)]
    # Caissons lance-missiles du nez.
    A.miroir = True
    A.enfilade([(114, [(16, 22), (24, 30), (46, 30), (54, 22), (54, -58), (46, -66), (24, -66), (16, -58)]), (188, [(16, 22), (24, 30), (46, 30), (54, 22), (54, -58), (46, -66), (24, -66), (16, -58)])], CLAIR, 1.8)
    for z in (10, -18, -46): A.tour((115.5, 35, z), (-1, 0, 0), [(0, 13.5), (3.4, 13.5), (3.4, 10.5), (.6, 10.2)], MOYEN, 14); A.tour((115, 35, z), (-1, 0, 0), [(0, 9.8), (1.4, 9.8), (3, 6)], SOMBRE, 12)
    F = Face(A, (150, 54, -18), (1, 0, 0), (0, 0, 1)).vers((150, 900, 0)); F.cadre(-26, 26, -34, 30, 3, 3.4, CLAIR, SOMBRE); [F.plaque(-20, 20, -28 + i * 15, -19 + i * 15, 2.4, MOYEN, .8) for i in range(4)]
    T = Face(A, (150, 35, 30), (1, 0, 0), (0, 1, 0)).vers((150, 35, 500)); T.cadre(-24, -4, -12, 12, 3, 2.4, CLAIR, SOMBRE); T.cadre(2, 24, -12, 12, 3, 2.4, CLAIR, SOMBRE)
    for z in (-20, -31): A.tige((52, 35 if False else 98, z), (150, 98, z), 1.7, METAL, 6)
    # Sabords hexagonaux du nez.
    h = [(140 - 0, 98 + 20 * math.cos(t), -25 + 19 * math.sin(t)) for t in (math.pi / 6 + i * math.pi / 3 for i in range(6))]; A.prisme(h, (34, 0, 0), CLAIR, 2); A.prisme([(138.4, 98 + (y - 98) * .66, -25 + (z + 25) * .66) for _, y, z in h], (4, 0, 0), SOMBRE, 0)
    # Longs canons sous la proue.
    for i in range(4): A.boite(250 + i * 38, 284 + i * 38, 79, 104, -87, -58, CLAIR, 4)
    A.tour((262, 91, -71), (-1, 0, 0), [(0, 10), (60, 10), (66, 7), (118, 7), (122, 5)], METAL, 10); A.boite(178, 196, 80, 102, -84, -46, MOYEN, 2.4)
    for y in (86.5, 95.5): A.tour((150, y, -71), (-1, 0, 0), [(0, 3.4), (60, 3.4), (62, 2.2), (134, 2.2), (134, 3), (136, 3)], METAL, 8)


def ailes(A):
    """Petites ailes tombantes a quatre lames."""
    A.miroir = True
    def z(y): return suite(y, [(128, 24), (322, -52)])
    S = [(118, 718, 901, 9), (150, 724, 900, 9), (186, 741, 893, 9), (322, 808, 890, 8)]
    bm = bmesh.new(); R = []
    for y, a, b, e in S: R.append([bm.verts.new(p) for p in ((a, y, z(y) - 1), (a + 9, y, z(y) + e), (b, y, z(y) + e), (b, y, z(y) - e), (a + 9, y, z(y) - e))])
    for p, q in zip(R, R[1:]):
        for i in range(5): bm.faces.new([p[i], p[(i + 1) % 5], q[(i + 1) % 5], q[i]])
    bm.faces.new(R[0]); bm.faces.new(R[-1][::-1]); A.fermer(bm, CLAIR, 1.8, .1)
    for i, x in enumerate((818, 836, 854, 872)):              # lames du dessus et pointes
        for s in (1, -1):
            ya = 148 if s > 0 else 152; A.prisme([(x - 5, ya, z(ya) + 7 * s), (x + 5, ya, z(ya) + 7 * s), (x + 5, 321, z(321) + 7 * s), (x - 5, 321, z(321) + 7 * s)], (0, 0, 6.5 * s), CLAIR if s > 0 else MOYEN, 1.6)
        A.prisme([(x - 2.4, 320, -55), (x + 2.4, 320, -55), (x + 2.4, 320, -49), (x - 2.4, 320, -49)], (0, 20, -7), METAL, .4, haut=[(x - .6, 340, -60), (x + .6, 340, -60), (x + .6, 340, -58.6), (x - .6, 340, -58.6)])
    A.prisme([(790, 192, z(192) + 7), (798, 192, z(192) + 7), (798, 296, z(296) + 7), (790, 296 - 12, z(284) + 7)], (0, 0, 5), CLAIR, 1.4)
    F = Face(A, (850, 322, -52), (1, 0, 0), (0, 0, 1)).vers((850, 900, -52)); F.cadre(-36, 38, -7.4, 7.4, 1.6, 2, CLAIR, SOMBRE)
    n = Vector((0, -76, -194)).normalized()                    # caissons du dessous
    G = Face(A, (850, 200, z(200) - 9), (1, 0, 0), (0, 122, -48)).vers((850, 200, -500)); k = 1 if G.v.y > 0 else -1; y = (lambda a, b: (a, b) if k > 0 else (-b, -a))
    G.plaque(-66, 22, *y(16, 46), 9, MOYEN, 1.6); G.plaque(-60, 16, *y(21, 41), 10.4, CLAIR, .8); G.plaque(-46, 24, *y(-40, -18), 9, CLAIR, 4, coupe=6); G.plaque(-104, -52, *y(-34, -22), 8, CLAIR, 2, coupe=4); G.pilule(-42, 82 * k, 14, 36, 9, CLAIR); G.pilule(13, 100 * k, 14, 34, 9, CLAIR)
    # Carenage a la racine.
    A.enfilade([(724, [(96, 16), (124, 30), (140, 22), (140, -22), (124, -34), (96, -26)]), (742, [(90, 24), (126, 38), (150, 26), (150, -26), (126, -42), (90, -32)]), (880, [(90, 24), (126, 38), (150, 26), (150, -26), (126, -42), (90, -32)]), (896, [(96, 16), (124, 30), (142, 22), (142, -22), (124, -34), (96, -26)])], MOYEN, 2)
    for i in range(6): A.boite(748 + i * 22, 762 + i * 22, 96, 140, -43, -36, CLAIR, 2)
    T = Face(A, (808, 108, 36), (1, 0, 0), (0, 1, 0)).vers((808, 108, 500)); T.plaque(-42, 42, -16, 16, 4, CLAIR, 2, coupe=12); tourelle(A, (808, 108, 40), 1, (0, 1, 0), .95)


NAC = [(100, 118), (150, 118), (180, 104), (262, 68), (277, 52), (277, -32), (258, -53), (165, -93), (100, -93)]


def texte(A, mot, o, u, haut, large, relief):
    c = bpy.data.curves.new('t', 'FONT'); c.body = mot; c.size = 20; c.resolution_u = 1; o2 = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o2); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o2.evaluated_get(dg)); X = [v.co.x for v in me.vertices]; Y = [v.co.y for v in me.vertices]; u = Vector(u); v = Vector((0, 0, 1)); n = u.cross(v); bm = bmesh.new(); bm.from_mesh(me)
    for w in bm.verts: w.co = Vector(o) + u * ((w.co.x - min(X)) / (max(X) - min(X)) * large) + v * ((w.co.y - min(Y)) / (max(Y) - min(Y)) * haut)
    r = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)], vec=n * relief); A.fermer(bm, BLANC, 0, 0); bpy.data.objects.remove(o2)


def nacelles(A):
    A.miroir = True
    def ech(P, k, c=(185, 12)): return [(c[0] + (y - c[0]) * k, c[1] + (z - c[1]) * k) for y, z in P]
    A.enfilade([(1258, ech(NAC, .9)), (1272, NAC), (1806, NAC)], MOYEN, 2.4, -.1)
    # Cinq grosses cotes dessous, cinq dessus.
    for i, (x0, x1) in enumerate(((1278, 1348), (1383, 1454), (1494, 1566), (1600, 1671), (1712, 1784))):
        for P, bout in (([(277, -36), (258, -55), (165, -95), (106, -95)], -1), ([(277, 56), (262, 72), (180, 108), (150, 122)], 1)):
            n = 11 if bout < 0 else 8; bm = bmesh.new(); ext = []
            for j, (y, z) in enumerate(P):
                a = Vector(P[max(0, j - 1)]); b = Vector(P[min(len(P) - 1, j + 1)]); t = (b - a).normalized(); d = Vector((t.y, -t.x)); d = d if d.dot(Vector((y, z)) - Vector((185, 12))) > 0 else -d; ext.append((y + d.x * n, z + d.y * n))
            cont = [(y - (y - 185) * .04, z - (z - 12) * .06) for y, z in P] + ext[::-1]
            A.prisme([(x0, y, z) for y, z in cont], (x1 - x0, 0, 0), CLAIR, 3, .25 if bout < 0 else 0)
            a, b = Vector((0, *ext[1])), Vector((0, *ext[2])); F = Face(A, (x0, *ext[1]), (1, 0, 0), b - a).vers((x0, 185 + (ext[1][0] - 185) * 5, 12 + (ext[1][1] - 12) * 9)); L = (b - a).length; k = 1 if (F.pt(0, 10) - F.o).y < 0 else -1; q = (4, L - 4) if k > 0 else (4 - L, -4); q = (4, L - 4)
            for u in (8, 38 + 2): F.plaque(u, u + 24, *q, 2, CLAIR, .8)
            F = Face(A, ((x0 + x1) / 2, 281, -44 if bout < 0 else 63), (1, 0, 0), (0, -.5, .5 * -bout)).vers((1500, 900, 200 * bout)); F.pilule(0, 0, 56, 11, 5.4, CLAIR); F.pilule(0, 0, 46, 5, 6, SOMBRE)
    # Flanc : deux rangees de caissons et la bande du nom.
    F = Face(A, (0, 277, 0), (1, 0, 0), (0, 0, 1)).vers((0, 900, 0)); s = 1 if F.u.x > 0 else -1
    def pl(x0, x1, z0, z1, *a, **k): F.plaque(x0, x1, *((z0, z1) if F.v.z > 0 else (-z1, -z0)), *a, **k)
    def ca(x0, x1, z0, z1, *a, **k): F.cadre(x0, x1, *((z0, z1) if F.v.z > 0 else (-z1, -z0)), *a, **k)
    pl(1366, 1804, 28, 60, 2.4, MOYEN, 1); pl(1366, 1804, -40, -8, 2.4, MOYEN, 1); pl(1360, 1804, -4, 24, 3.4, CLAIR, 1.4)
    for x0, x1 in ((1408, 1478), (1516, 1586), (1624, 1695), (1731, 1801)):
        for z0, z1 in ((29, 58), (-39, -10)): pl(x0, x1, z0, z1, 11, CLAIR, 2.2); ca(x0 + 5, x1 - 5, z0 + 5, z1 - 5, 13, 2.4, CLAIR, FONCE, hf=11.6)
    for z in (4.5, 11, 17.5): pl(1552, 1766, z - 1, z + 1, 4.8, FONCE, .3)
    for x in (1372, 1390): pl(x, x + 12, 30, 40, 5, CLAIR, 1); pl(x, x + 12, -22, -12, 5, CLAIR, 1)
    # Nom du vaisseau, en relief, lisible des deux cotes.
    A.miroir = False
    for s in (1, -1): texte(A, 'USAF ARES', (1378 if s < 0 else 1528, s * 280.6, 3.5), (1 if s < 0 else -1, 0, 0), 15.5, 150, 1.2)
    A.miroir = True
    # Gradins sombres sous le toit et chemin interieur.
    A.boite(1290, 1800, 100, 158, 114, 126, SOMBRE, 2); A.boite(1330, 1780, 104, 142, 122, 140, SOMBRE, 2)
    for i in range(9): A.boite(1345 + i * 50, 1372 + i * 50, 108, 154, 124, 132, MOYEN, 1.4)
    A.boite(1262, 1812, 74, 102, -58, 60, SOMBRE, 1)
    # Anneaux arriere.
    Q = [(92, 94), (160, 94), (264, 64), (284, 46), (284, -34), (264, -54), (160, -78), (92, -78)]
    A.enfilade([(1800, ech(Q, .9)), (1950, ech(Q, .9))], SOMBRE, 1)
    for x0, x1, k in ((1810, 1868, .97), (1888, 1944, 1.0)):
        P = ech(Q, k); A.enfilade([(x0, ech(P, .965)), (x0 + 7, P), (x1 - 7, P), (x1, ech(P, .965))], CLAIR, 1.8, .15)
        for a, b in ((0, 1), (1, 2), (3, 4), (5, 6), (6, 7)):
            p, q = Vector((x0, *P[a])), Vector((x0, *P[b])); F = Face(A, p, (1, 0, 0), q - p).vers(p + (p + q - Vector((2 * x0, 370, 24))) * 3); L = (q - p).length; F.cadre(9, x1 - x0 - 9, 5, L - 5, 3.4, 5, CLAIR, FONCE, 1.2)
    # Capot moteur ouvert vers l'arriere.
    E1 = [(48, 80), (152, 80), (252, 48), (262, 32), (262, -14), (252, -30), (146, -62), (48, -62)]; E2 = [(48, 74), (150, 74), (228, 44), (236, 32), (236, -12), (228, -26), (142, -56), (48, -56)]; I2 = [(48, 50), (150, 50), (212, 26), (217, 20), (217, -1), (212, -7), (150, -30), (48, -30)]
    bm = bmesh.new(); L = [[bm.verts.new((x, y, z)) for y, z in P] for x, P in ((1940, E1), (1958, E1), (2007, E2), (2003, I2), (1946, I2))]
    for p, q in zip(L, L[1:]):
        for i in range(8): bm.faces.new([p[i], p[(i + 1) % 8], q[(i + 1) % 8], q[i]])
    bm.faces.new(L[0]); bm.faces.new(L[-1][::-1]); A.fermer(bm, CLAIR, 2.2, .3)
    A.prisme([(1949, y, z) for y, z in ech(I2, .985, (130, 10))], (2, 0, 0), SOMBRE, 0)
    for a, b in ((0, 1), (1, 2), (5, 6), (6, 7)):
        p, q, r = Vector((1958, *E1[a])), Vector((1958, *E1[b])), Vector((2007, *E2[a])); F = Face(A, p, q - p, r - p).vers(p + (p + q - Vector((3916, 280, 20))) * 3); l = (q - p).length; F.plaque(6, l - 6, 5, 42, 1.8, CLAIR, .9)
    # Moteurs : un gros vers l'interieur, un petit vers l'exterieur.
    for y, r, x in ((83, 27, 2064), (168, 21.5, 2046)):
        c = (1950, y, 10); L = x - 1950; A.tour(c, (1, 0, 0), [(0, r * 1.02), (34, r * 1.02), (38, r * 1.1), (L * .62, r * 1.1), (L * .68, r), (L * .84, r * .98), (L, r * .8)], CLAIR, 20, .9, 0)
        A.tour((x - L * .2, y, 10), (1, 0, 0), [(0, r * .74), (L * .2 + .6, r * .74)], SOMBRE, 18); A.tour((x - 3, y, 10), (1, 0, 0), [(0, r * .6), (4.4, r * .6), (5.4, r * .4)], JAUNE, 16)
        for i in range(16): t = 2 * math.pi * i / 16; d = Vector((0, math.cos(t), math.sin(t))); A.tige(Vector((x - L * .3, y, 10)) + d * r * .95, Vector((x + .4, y, 10)) + d * r * .8, r * .065, SOMBRE, 4)


def prises(A):
    """Prises d'air rouges et leurs ailerons."""
    A.miroir = True; c = (256, 14)
    H = [(-26, 32), (26, 32), (42, 16), (42, -16), (26, -32), (-26, -32), (-42, -16), (-42, 16)]
    def h(k, dy=0): return [(c[0] + dy + y * k, c[1] + z * k) for y, z in H]
    bm = bmesh.new(); L = [[bm.verts.new((x, y, z)) for y, z in P] for x, P in ((1268, h(1)), (1243, h(1)), (1239, h(.93)), (1240, h(.7)), (1262, h(.66)))]
    for p, q in zip(L, L[1:]):
        for i in range(8): bm.faces.new([p[i], p[(i + 1) % 8], q[(i + 1) % 8], q[i]])
    bm.faces.new(L[0]); bm.faces.new(L[-1][::-1]); A.fermer(bm, CLAIR, 1.6, .3)
    A.prisme([(1259, c[0] + y * .64, c[1] + z * .64) for y, z in H], (-3, 0, 0), ROUGE, 0)
    for i in (-1, 0, 1): A.boite(1250, 1256, c[0] - 26, c[0] + 26, c[1] + i * 11 - 1.1, c[1] + i * 11 + 1.1, SOMBRE, 0)
    A.enfilade([(1264, h(.94)), (1290, h(.94)), (1322, h(.88, -2)), (1346, h(.6, -8)), (1358, h(.3, -14))], CLAIR, 2)
    for s in (1, -1):
        z = 40 if s > 0 else -12; A.prisme([(1258, 284, z), (1296, 284, z), (1291, 330, z + 32 * s), (1279, 330, z + 32 * s)], (0, 4 * s, -5.5), CLAIR, 1.2)
    A.boite(1246, 1300, 200, 226, -12, 40, MOYEN, 2)


def pylone(A):
    """Bloc central arriere, sous le toit, et coque ventrale."""
    A.miroir = False
    A.enfilade([(1300, sym([(60, 148), (74, 96), (74, -44)])), (1884, sym([(74, 148), (74, 96), (74, -44)]))], SOMBRE, 2)
    F = Face(A, (1885, 0, 0), (0, 1, 0), (0, 0, 1)).vers((3000, 0, 0))
    for y in (-68, 3):
        for z0, z1, m in ((66, 140, MOYEN), (-38, 58, MOYEN)): y0 = y; F.plaque(y0, y0 + 65, *((z0, z1) if F.v.z > 0 else (-z1, -z0)), 5, m, 2); F.cadre(y0 + 8, y0 + 57, *((z0 + 7, z1 - 7) if F.v.z > 0 else (7 - z1, -7 - z0)), 7.5, 3, CLAIR, SOMBRE, hf=5.4)
    A.miroir = True
    for i in range(8): A.boite(1330 + i * 66, 1366 + i * 66, 72, 84, 66, 142, MOYEN, 2); A.boite(1372 + i * 66, 1382 + i * 66, 70, 78, 60, 146, FONCE, 1)
    A.miroir = False
    A.enfilade([(1366, sym([(46, -40), (30, -96)])), (1400, sym([(72, -40), (56, -108)])), (1846, sym([(72, -40), (56, -110)])), (1882, sym([(52, -40), (36, -98)]))], CLAIR, 2.6)
    T = Face(A, (0, 0, -109), (1, 0, 0), (0, 1, 0)).vers((0, 0, -500)); T.plaque(1412, 1836, -52, 52, 2.4, CLAIR, 1.6, coupe=10)
    T.cadre(1586, 1802, -44, 44, 6, 6, CLAIR, SOMBRE, 1.4, hf=2.8)
    for x in (1618, 1754):
        for y in (-21, 21): T.plaque(x - 24, x + 24, y - 10, y + 10, 5.4, MOYEN, 1.4); T.plaque(x - 16, x + 16, y - 5, y + 5, 7, METAL, .8)
        T.plaque(x - 28, x + 28, -4, 4, 6, METAL, 1)
    T.plaque(1674, 1698, -34, 34, 6.2, MOYEN, 1.6); T.plaque(1668, 1704, -13, 13, 7.6, CLAIR, 1.4)
    for y in ((-38, -5), (5, 38)): T.grille(1452, 1540, *y, 7, 'v' if abs(T.u.x) > .5 else 'u', 7, .5, CLAIR)
    for x, d in ((1406, -1), (1846, 1)): tourelle(A, (x, 0, -112), -1, (d, 0, 0), .95)


TOIT = [(1215, 163), (1940, 163), (1770, 451), (1403, 451)]
def ztoit(y): return 178 - max(0, y - 163) * 64 / 288


def hublots(F, x0, x1, y0, y1, n):
    """Bandeau vitre : cadre sombre et n carreaux eclaires."""
    F.cadre(x0, x1, y0, y1, 2, 1.5, CLAIR, FONCE); p = (x1 - x0 - 4) / n
    for i in range(n): F.plaque(x0 + 2 + p * (i + .16), x0 + 2 + p * (i + .84), y0 + (y1 - y0) * .32, y1 - (y1 - y0) * .32, 1.3, VITRE, 0)


def toit(A):
    """Grand toit : trois couches (bord creux), panneaux en relief, superstructure."""
    def retrait(P, d):                                         # polygone convexe rentre de d
        n = len(P); r = []; g = sum(p[0] for p in P) / n, sum(p[1] for p in P) / n
        D = []
        for i in range(n):
            a, b = Vector(P[i]), Vector(P[(i + 1) % n]); t = (b - a).normalized(); m = Vector((-t.y, t.x)); m = m if m.dot(Vector(g) - a) > 0 else -m; D.append((a + m * d, t))
        for i in range(n):
            (p, t), (q, u) = D[i - 1], D[i]; k = t.x * u.y - t.y * u.x; s = ((q - p).x * u.y - (q - p).y * u.x) / k; r.append(tuple(p + t * s))
        return r
    A.miroir = True
    def couche(P, h0, h1, mat, b, ton=None): A.prisme([(x, y, ztoit(y) + h0) for x, y in P], (0, 0, h1 - h0), mat, b, ton)
    couche(TOIT, -8, 0, CLAIR, 1.6, .2); couche([(x, y if y > 200 else 160) for x, y in retrait(TOIT, 8)], -21, -7, SOMBRE, 0); couche(TOIT, -28, -20, CLAIR, 1.6, .1)
    P = retrait(TOIT, 7); C = [1218, 1318, 1403, 1500, 1587, 1677, 1770, 1868, 1938]
    def bord(x): return min(suite(x, [(P[0][0], P[0][1] + .1), (P[3][0], P[3][1]), (P[2][0], P[2][1]), (P[1][0], P[1][1] + .1)]), 9e9)
    for a, b in zip(C, C[1:]):
        a, b = max(a + 2.6, P[0][0] + 3), min(b - 2.6, P[1][0] - 3); q = [(a, 172), (b, 172), (b, bord(b)), (a, bord(a))]; q = [p for i, p in enumerate(q) if i < 2 or p[1] > 174]
        if len(q) > 2: couche(q, -1, 3.2, CLAIR, 1.3); couche([(x + (4 if x == a else -4), min(max(y, 178), bord(x + (4 if x == a else -4)) - 6)) for x, y in q], 2, 4.3, CLAIR, .5) if min(bord(a), bord(b)) > 200 else None
    for a, b in zip([1410, 1500, 1590, 1680], [1492, 1582, 1672, 1762]): couche([(a, 180), (b, 180), (b, 436), (a, 436)], -30.5, -27, MOYEN, 1)
    # Partie plate centrale.
    A.miroir = False
    M = [(1308, -90), (1217, -163), (1940, -163), (1940, 163), (1217, 163), (1308, 90)]
    for h0, h1, m, d in ((-8, 0, CLAIR, 0), (-21, -7, SOMBRE, 8), (-28, -20, CLAIR, 0)):
        Q = [(x + (d if x < 1400 else -d), y) for x, y in M]; A.prisme([(x, y, 178 + h0) for x, y in Q[1:3] + [(1940 - d, -90), (1308 + d, -90)]], (0, 0, h1 - h0), m, 1.4 if d == 0 else 0, .1); A.prisme([(x, y, 178 + h0) for x, y in [(1308 + d, 90), (1940 - d, 90), (1940 - d, 163), (1217 + d, 163)]], (0, 0, h1 - h0), m, 1.4 if d == 0 else 0, .1); A.boite(1306 + d, 1940 - d, -91, 91, 178 + h0, 178 + h1, m, 1.4 if d == 0 else 0, .1)
    A.miroir = True
    T = Face(A, (0, 0, 178), (1, 0, 0), (0, 1, 0)).vers((0, 0, 900)); T.forme([(1246, 156), (1318, 99), (1934, 99), (1934, 156)], 5, CLAIR, 1.8, .15)
    X = [1328, 1433, 1527, 1622, 1700, 1805, 1860, 1930]; T.forme([(1256, 152), (1318, 104), (1324, 104), (1324, 152)], 6.6, CLAIR, .8)
    for a, b in zip(X, X[1:]): T.plaque(a, b - 5, 104, 151, 6.6, CLAIR, .8)
    A.miroir = False
    T = Face(A, (0, 0, 178), (1, 0, 0), (0, 1, 0)).vers((0, 0, 900)); T.plaque(1312, 1934, -88, 88, 2, MOYEN, 1)
    for x0, x1 in ((1314, 1364), (1880, 1932)):
        for y in (-74, 74): T.cadre(x0, x1, y - 10, y + 10, 4.6, 2.6, CLAIR, SOMBRE, hf=2.4)
    T.plaque(1374, 1463, -84, 84, 5, MOYEN, 2); [T.plaque(1380, 1457, -78 + i * 32, -50 + i * 32, 9, CLAIR, 1.8) for i in range(5)]
    T.cadre(1684, 1872, -84, 84, 6, 5, CLAIR, MOYEN, 1.4, hf=2.4)
    # Dome bleu.
    c = (1777, 0, 178); A.tour(c, (0, 0, 1), [(0, 80), (7, 80), (11, 74), (11, 66), (6, 62)], CLAIR, 40, .8); A.tour(c, (0, 0, 1), [(4, 62), (9, 58), (13, 46), (15, 34)], BLEU, 40); A.tour(c, (0, 0, 1), [(13, 34), (16.5, 30), (18.5, 16), (19, 4)], METAL, 32)
    for i in range(20): t = 2 * math.pi * i / 20; d = Vector((math.cos(t), math.sin(t), 0)); A.tige(Vector(c) + d * 61 + Vector((0, 0, 9)), Vector(c) + d * 36 + Vector((0, 0, 16)), 1.5, SOMBRE, 4)
    # Passerelle principale, volontairement asymetrique comme sur les plans.
    A.prisme([(1482, -34, 178), (1498, -50, 178), (1590, -50, 178), (1590, 48, 178), (1498, 48, 178), (1482, 32, 178)], (0, 0, 1), CLAIR, 2.4, haut=[(1494, -27, 206), (1505, -40, 206), (1590, -40, 206), (1590, 38, 206), (1505, 38, 206), (1494, 25, 206)])
    A.prisme([(1508, -22, 205), (1522, -32, 205), (1562, -32, 205), (1582, -14, 205), (1582, 14, 205), (1562, 30, 205), (1508, 30, 205)], (0, 0, 1), CLAIR, 2, haut=[(1513, -18, 224), (1524, -27, 224), (1560, -27, 224), (1577, -11, 224), (1577, 11, 224), (1560, 25, 224), (1513, 25, 224)])
    A.boite(1518, 1556, -18, 16, 222, 229, MOYEN, 1.6); A.boite(1583, 1646, -40, 84, 178, 216, CLAIR, 3); A.boite(1590, 1638, -34, 26, 214, 226, MOYEN, 2.4); A.prisme([(1508, -84, 178), (1640, -84, 178), (1640, -44, 178), (1500, -44, 178)], (0, 0, 1), MOYEN, 2, haut=[(1514, -78, 200), (1634, -78, 200), (1634, -48, 200), (1510, -48, 200)]); A.boite(1644, 1666, -28, 28, 178, 202, MOYEN, 3)
    F = Face(A, (1488, 0, 192), (0, 1, 0), (12, 0, 28)).vers((0, 0, 192)); hublots(F, -24, 22, -4, 8, 5)
    F = Face(A, (1510, 4, 214), (0, 1, 0), (5, 0, 19)).vers((0, 0, 214)); hublots(F, -18, 20, -5, 5, 4)
    for y, s in ((-29.5, -1), (27.5, 1)): F = Face(A, (1542, y, 215), (1, 0, 0), (0, -s * 5, 19)).vers((1542, 900 * s, 215)); hublots(F, -17, 17, -4.5, 4.5, 4)
    T = Face(A, (1614, 0, 226), (1, 0, 0), (0, 1, 0)).vers((1614, 0, 900)); [T.cadre(-12, 12, y - 7, y + 7, 2.4, 1.8, CLAIR, SOMBRE) for y in (-22, -4, 14)]; T.plaque(-16, 16, 46, 76, -7.5, CLAIR, 1) if False else None
    for x, y, a, b in ((1522, 0, 224, 294), (1543, 9, 224, 279), (1556, 9, 224, 279), (1612, -8, 224, 247), (1532, -20, 224, 250), (1596, 60, 214, 236)): A.tour((x, y, a), (0, 0, 1), [(0, 2), (6, 1.8), (7, 1.1), (b - a, .6)], METAL, 6)
    for x, d in ((1336, -1), (1910, 1)): tourelle(A, (x, 0, 180), 1, (d, 0, 0), 1)


def encombrement(A):
    """Tuyaux, coffrets et poutrelles dans les creux : le vaisseau ne doit pas avoir de grande surface vide."""
    r = random.Random(7); A.miroir = True
    for i in range(34):                                        # flancs du pylone, entre toit et nacelles
        x = r.uniform(1300, 1850); l = r.uniform(12, 46); z = r.uniform(62, 128); h = r.uniform(6, 18); A.boite(x, x + l, 72, 76 + r.uniform(3, 11), z, z + h, r.choice((MOYEN, FONCE, SOMBRE)), 1)
    for i in range(7): z = 60 + i * 12; A.tige((1310, 80 + (i % 2) * 5, z), (1870, 80 + (i % 2) * 5, z), 1.7, FONCE, 5)
    for i in range(30):                                        # chemin entre nacelle et coque ventrale
        x = r.uniform(1310, 1780); A.boite(x, x + r.uniform(10, 40), 78, 98, -62 - r.uniform(2, 8), -54, r.choice((MOYEN, FONCE)), 1)
    for i in range(3): A.tige((1290, 80 + i * 7, -60), (1790, 80 + i * 7, -60), 2, METAL, 5)
    for i in range(46):                                        # creux du corps central
        x = r.choice((r.uniform(722, 762), r.uniform(855, 895), r.uniform(990, 1160), r.uniform(612, 630))); s = r.choice((1, -1)); z = 32 if s > 0 else -18; A.boite(x, x + r.uniform(5, 18), 56, 62 + r.uniform(4, 20), z if s > 0 else z - r.uniform(6, 24), z + r.uniform(6, 24) if s > 0 else z, r.choice((MOYEN, FONCE, CLAIR)), 1)
    for i in range(24):                                        # dessus des nacelles, sous le toit
        x = r.uniform(1290, 1780); y = r.uniform(160, 235); z = 104 - (y - 180) * .44; A.boite(x, x + r.uniform(10, 34), y, y + r.uniform(8, 22), z - 6, z + r.uniform(3, 8), r.choice((MOYEN, FONCE)), 1)


def construire():
    A = Atelier()
    for f in (echine, milieu, col, proue, ailes, nacelles, prises, pylone, toit, encombrement): f(A)
    return A
