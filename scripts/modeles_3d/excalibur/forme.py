"""Excalibur, d'apres la planche de RJB Mallacore (2020). X : 30 (antennes) a 2396 (poupe). Y : 0 au centre. Z : 0 = axe de la poutre arriere (y=228 de la vue de cote)."""
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from commun import *


def coque(A):
    """Longue coque centrale et sa superstructure dorsale."""
    A.miroir = False; P = [(70, 83), (100, 43), (100, -42), (70, -82)]
    A.enfilade([(540, sym(P)), (1782, sym(P))], MOYEN, 2, 0)
    A.miroir = True
    for s in (1, -1):                                          # bandeaux inclines carreles
        a, b = (Vector((545, 100, 43)), Vector((545, 70, 83))) if s > 0 else (Vector((545, 100, -42)), Vector((545, 70, -82))); F = Face(A, a, (1, 0, 0), b - a).vers((545, 900, 900 * s)); L = (b - a).length; sg = 1 if (F.pt(0, 10) - a).dot(b - a) > 0 else -1
        for i in range(25): F.plaque(2 + i * 49, 48.4 + i * 49, *((2, L - 2) if sg > 0 else (2 - L, -2)), 2.2, CLAIR, .5)
    # Blocs lateraux et leurs portes.
    A.enfilade([(634, [(98, 24), (118, 24), (128, 16), (128, -16), (118, -24), (98, -24)]), (676, [(98, 42), (138, 42), (152, 32), (152, -31), (138, -41), (98, -41)]), (1204, [(98, 42), (138, 42), (152, 32), (152, -31), (138, -41), (98, -41)])], CLAIR, 1.8)
    F = paroi(A, 152)
    for z0, z1 in ((4, 29), (-29, -4)): trappe(F, 684, 736, z0, z1, 3); trappe(F, 742, 786, z0, z1, 3); trappe(F, 792, 884, z0, z1, 3, 9); trappe(F, 896, 916, z0, z1, 3)
    for x in (930, 1000, 1070, 1140): trappe(F, x, x + 62, -28, 28, 2.4, 3)
    T = plan(A, 42, 1)
    for i in range(14): T.plaque(677 + i * 37.7, 713 + i * 37.7, 101, 137, 3, CLAIR, .6); plan(A, -41, -1).plaque(677 + i * 37.7, 713 + i * 37.7, 101, 137, 3, CLAIR, .6)
    # Dos : socle, epaules a grilles, poutre superieure.
    A.miroir = False
    A.enfilade([(543, sym([(66, 82), (66, 103)][::-1])), (752, sym([(46, 103), (46, 82)])), (760, sym([(46, 103), (46, 82)]))], CLAIR, 1.6); A.boite(585, 1205, -43, 43, 82, 112, CLAIR, 2.2, .15)
    A.miroir = True; A.boite(756, 1205, 44, 70, 80, 100, MOYEN, 1.6); T = plan(A, 100, 1)
    for x in (792, 976): trappe(T, x, x + 48, 47, 56, 2.2); trappe(T, x + (14 if x < 900 else 0), x + (48 if x < 900 else 34), 58, 68, 2.2)
    T.grille(890, 971, 47, 69, 11, 'v', 3.4, .5, CLAIR); trappe(T, 1118, 1165, 46, 69, 6, 8); trappe(T, 1168, 1200, 46, 69, 6)
    for x in (778, 1085): legere(A, (x, 58, 100), 1, (0, 1, 0), .85)
    F = paroi(A, 43)
    for x in range(800, 1120, 46): trappe(F, x, x + 34, 102, 110, 1.6, 3)
    T = plan(A, 112, 1)
    for a, b in ((592, 730), (735, 870), (875, 1010), (1015, 1112), (1118, 1200)): T.plaque(a, b, 26, 41, 4, CLAIR, 1); T.plaque(a + 3, b - 3, 30, 37, 5.2, MOYEN, .3)
    A.miroir = False
    for a, b in ((592, 684), (732, 786), (948, 1002), (1054, 1106)): trappe(T, a, (a + b) / 2 - 1, -16, 16, 4.6); trappe(T, (a + b) / 2 + 1, b, -16, 16, 4.6)
    for a, b in ((688, 726), (792, 940), (1006, 1048)):
        for y in (-12, 0, 12): T.pilule((a + b) / 2, y, b - a, 8, 4.4, CLAIR, .6)
    legere(A, (602, 0, 114), 1, (-1, 0, 0), .9); T.plaque(1112, 1142, -18, 18, 5, MOYEN, 1); [lanceur(A, (1132, y, 117), (0, 0, 1), 8) for y in (-10, 10)]; trappe(T, 1166, 1204, -20, 20, 8, 9)
    # Ventre : caissons, trappes et canons.
    A.enfilade([(546, sym([(66, -80), (66, -100)])), (640, sym([(66, -80), (66, -100)])), (754, sym([(50, -80), (50, -100)]))], CLAIR, 1.8); T = plan(A, -100, -1)
    for y in (-44, -26, -8, 10, 28): trappe(T, 586, 622, y, y + 14, 2.4)
    for y in (-38, 4): trappe(T, 552, 576, y, y + 34, 2.4)
    trappe(T, 666, 708, -52, 2, 3); T.plaque(632, 742, 10, 36, 12, CLAIR, 2); [T.plaque(636 + i * 17.5, 652 + i * 17.5, 12, 34, 13, MOYEN, .4) for i in range(6)]; A.tige((742, 24, -108), (842, 24, -108), 1.6, METAL, 6, .4)
    for x in (650, 726): A.boite(x - 8, x + 8, -40, -12, -110, -98, CLAIR, 1.6); A.tige((x, -40, -106), (x, -108, -106), 1.4, METAL, 6, .4)
    T = plan(A, -82, -1); fente(T, 768, 1040, -76, 76, 3, 3, MOYEN); T.plaque(778, 910, -32, 32, 4, CLAIR, 2, coupe=10); [lanceur(A, (804 + i * 19, y, -86), (0, 0, -1), 8) for i in range(5) for y in (-9, 9)]
    for y in (-66, 44): trappe(T, 780, 840, y, y + 22, 3); trappe(T, 846, 908, y, y + 22, 3)
    for i in range(5):
        for y in (-70, -22, -1, 36): trappe(T, 920 + i * 29, 940 + i * 29, y, y + (34 if abs(y) > 25 else 22), 3)


def nez(A):
    """Tour avant a lanceurs, grille et grosses coupoles, identique dessus et dessous."""
    A.miroir = False; h = [(38, 88), (62, 74), (62, -74), (38, -88)]
    A.enfilade([(186, sym([(34, 84), (46, 72), (46, -72), (34, -84)])), (212, sym(h)), (346, sym([(40, 88), (62, 76), (62, -76), (40, -88)]))], CLAIR, 2.4, .1)
    A.enfilade([(344, sym([(46, 70), (62, 58), (62, -58), (46, -70)])), (460, sym([(50, 100), (64, 88), (64, -88), (50, -100)])), (548, sym([(50, 101), (66, 90), (66, -90), (50, -101)]))], CLAIR, 2.2, 0)
    F = bout(A, 186, -1); F.cadre(-20, 20, -62, 66, 4, 5, CLAIR, SOMBRE)
    for z in (48, 20, -8, -36): lanceur(A, (184, 0, z), (-1, 0, 0), 12)
    for y in (-42, 24): trappe(F, y, y + 18, 6, 60, 3); trappe(F, y, y + 18, -58, -4, 3)
    A.miroir = True; F = paroi(A, 62)
    for z0, z1 in ((46, 70), (-70, -46)): fente(F, 222, 314, z0 + 4, z1 - 12, 3, 2, SOMBRE); [F.plaque(226 + i * 9.5, 233 + i * 9.5, z0 + 5, z1 - 13, 3.6, CLAIR, 0) for i in range(9)]
    for z0, z1 in ((22, 42), (-42, -22)): F.plaque(218, 330, z0 + 8, z0 + 14, 5, MOYEN, .8); [F.plaque(222 + i * 11, 230 + i * 11, z0, z0 + 7, 2.4, CLAIR, .4) for i in range(10)]
    trappe(F, 318, 342, -60, 60, 2.6)
    for s in (1, -1):
        F = Paroi(A, (350, 62, 57 * s), (456, 64, 87 * s), (456, 64, 30 * s), (350, 62, 20 * s), (400, 900, 30 * s)); trappe(F, 6, 60, 4, F.H - 6, 3); trappe(F, 64, 104, 4, F.H - 6, 3); F = paroi(A, 65.5)
        for x in (466, 492, 518): trappe(F, x, x + 22, *((56, 88) if s > 0 else (-88, -56)), 3)
        # Rampe a lamelles entre les deux coupoles.
        A.miroir = False; T = Face(A, (348, 0, 71 * s), (112, 0, 30 * s), (0, 1, 0)); T.n = (Vector((-30 * s, 0, 112)) * s).normalized(); L = math.hypot(112, 30); fente(T, 2, L - 1, -50, 50, 6, 4, SOMBRE); [T.plaque(6 + i * 9.2, 11 + i * 9.2, a, b, 5, CLAIR, .5) for i in range(12) for a, b in ((-46, -3), (3, 46))]
        for y in (-4.5, 4.5): A.tige((352, y, 78 * s), (470, y, 109 * s), 2.6, METAL, 8)
        T = plan(A, 88 * s, s); T.plaque(276, 338, -36, 36, 3, CLAIR, 1); [trappe(T, a, b, y, y + 32, 6) for a, b in ((279, 304), (308, 335)) for y in (-34, 2)]; coupole(A, (240, 0, 88 * s), s, (-1, 0, 0), .98)
        T = plan(A, 101 * s, s); [trappe(T, 468, 540, y, y + 15, 3) for y in (-47, 32)]; coupole(A, (508, 0, 101 * s), s, (-1, 0, 0), .98); A.miroir = True


def lames(A):
    """Les deux grandes lames de la proue et le plancher qui les relie."""
    A.miroir = True
    # x : (hauteur du dessus, y interieur du dessus, y exterieur du dessus, z bas du flanc, y exterieur du flanc, z du dessous, y exterieur du dessous)
    S = {133: (-16, 60, 86, -40, 90, -52, 80), 157: (-8, 62, 126, -44, 132, -58, 116), 297: (38, 64, 156, -46, 165, -60, 140), 378: (43, 64, 158, -46, 165, -60, 142), 542: (42, 64, 146, -46, 152, -60, 134)}; K = list(S.items()); X = []
    def sec(v): zt, yi, yt, zb, ye, zu, yu = v; return [(56, zt), (yt, zt), (ye, zb), (yu, zu), (56, zu)]
    for (x0, v0), (x1, v1) in zip(K, K[1:]): n = max(1, round((x1 - x0) / 34)); X += [(x0 + (x1 - x0) * i / n, [lerp(p, q, i / n) for p, q in zip(v0, v1)]) for i in range(n)]
    X.append(K[-1]); A.enfilade([(x, sec(v)) for x, v in X], CLAIR, 2, .15)
    def flanc(x0, x1): a, b = S[x0], S[x1]; return Paroi(A, (x0, a[4], a[3]), (x1, b[4], b[3]), (x1, b[2], b[0]), (x0, a[2], a[0]), (x0, 900, 60))
    def dessus(x0, x1): a, b = S[x0], S[x1]; return Paroi(A, (x0, a[1], a[0]), (x1, b[1], b[0]), (x1, b[2], b[0]), (x0, a[2], a[0]), (x0, 60, 900))
    F = flanc(157, 297); w = F.L; trappe_libre(F, [(8, 5), (w * .62, 5), (w * .62, F.H - 5), (8, F.H * .82)], 3); trappe(F, w * .66, w - 6, 6, F.H - 6, 3, 2)
    F = flanc(297, 378); trappe(F, 3, 26, 26, F.H - 4, 3, 2); trappe(F, 30, 48, 40, F.H - 4, 3, 2); trappe(F, 3, 46, 4, 22, 3, 2); trappe(F, 52, 78, 34, F.H - 4, 3, 2); trappe(F, 52, 78, 4, 28, 3, 2)
    F = flanc(378, 542); F.plaque(6, 118, 62, 84, 2.6, CLAIR, .8); trappe(F, 8, 26, 10, 56, 3); trappe_libre(F, [(32, 14), (66, 14), (66, 54), (42, 54), (32, 40)], 3); trappe_libre(F, [(68, 14), (98, 14), (98, 40), (90, 54), (68, 54)], 3)
    for y in (10, 27, 44): trappe(F, 104, 134, y, y + 13, 3, 4)
    trappe(F, 140, 160, 8, 82, 3, 6)
    F = dessus(157, 297); trappe_libre(F, [(8, F.H * .5), (F.L * .5, F.H * .52), (F.L * .5, F.H - 4), (8, F.H - 5)], 3); trappe_libre(F, [(F.L * .53, F.H * .52), (F.L - 4, F.H * .5), (F.L - 4, F.H - 4), (F.L * .53, F.H - 4)], 3); F.plaque(20, F.L - 10, 4, F.H * .46, 1.6, CLAIR, .6)
    F = dessus(297, 378); trappe(F, 4, 38, F.H - 40, F.H - 4, 3, 4); trappe(F, 41, 78, F.H - 40, F.H - 4, 3, 4); trappe(F, 4, 78, 4, 46, 2.4, 3)
    F = dessus(378, 542); F.plaque(4, 158, 3, F.H - 3, 1.6, CLAIR, .8)
    moyenne(A, (415, 113, 44), 1, (-1, 0, 0), .98); moyenne(A, (505, 113, 44), 1, (-1, 0, 0), 1.05, 18)
    # Dessous : carenes doubles.
    A.enfilade([(142, [(84, -54), (102, -54), (104, -64), (86, -64)]), (176, [(84, -54), (122, -54), (118, -72), (86, -72)]), (300, [(84, -54), (142, -54), (134, -76), (86, -76)]), (540, [(84, -54), (136, -54), (126, -74), (86, -74)])], CLAIR, 2); T = plan(A, -75, -1)
    trappe(T, 196, 244, 92, 118, 3); trappe(T, 248, 292, 90, 124, 3); T.plaque(300, 452, 90, 126, 2.4, CLAIR, 2); trappe(T, 462, 496, 88, 126, 3.4)
    legere(A, (171, 100, -72), -1, (-1, 0, 0), .85); legere(A, (518, 124, -75), -1, (-1, 0, 0), .85)
    # Etrave, plancher et lanceurs frontaux.
    A.miroir = False; A.sens = -1; A.enfilade([(133, sym([(88, -16), (88, -50)])), (200, sym([(66, -4), (66, -52)])), (240, sym([(66, 6), (66, -52)]))], CLAIR, 2); F = bout(A, 133, -1); F.cadre(-80, 80, -44, -20, 4, 4, CLAIR, SOMBRE); [lanceur(A, (131, y, -32), (-1, 0, 0), 9.5) for y in (8, 28, 48, 68)]; [F.plaque(-72 + i * 12, -64 + i * 12, -38, -26, 2.4, MOYEN, .4) for i in range(6)]
    for y in (-46, -20, 8, 34): trappe(plan(A, -14, 1), 140, 168, y, y + 12, 6)
    for x0, y0, y1, l in ((180, -82, -60, 60), (162, 60, 84, 114)): A.enfilade([(x0, [(y0, 24), (y1, 24), (y1, -8), (y0, -8)]), (x0 + l, [(y0, 34), (y1, 34), (y1, 0), (y0, 0)])], CLAIR, 1.8); A.tige((x0 + 2, (y0 + y1) / 2, 12), (x0 - 18, (y0 + y1) / 2, 12), 3, METAL, 8); A.tige((x0 - 16, (y0 + y1) / 2, 12), (x0 - 122, (y0 + y1) / 2, 12), 1.1, METAL, 6, .4)
    for i, y in enumerate((-60, -50, -38)): A.tige((134, y, -28), (30 + i * 8, y, -28), 1.1, METAL, 6, .4)
    A.miroir = True; A.sens = 1; F = Paroi(A, (133, 88, -46), (157, 130, -50), (157, 124, -12), (133, 84, -18), (60, 300, -30)); trappe(F, 5, F.L - 5, 4, F.H - 4, 3, 7)
    # Raccord arriere des lames.
    A.prisme([(552, 154, -14), (650, 154, -14), (650, 98, -14), (610, 98, -14)], (0, 0, 11), FONCE, 0)
    A.enfilade([(540, [(64, 40), (150, 40), (152, -44), (64, -44)]), (628, [(64, 38), (112, 38), (112, -40), (64, -40)])], CLAIR, 2)
    F = Paroi(A, (540, 152, -42), (628, 112, -38), (628, 112, 36), (540, 150, 38), (560, 900, 0)); trappe(F, 6, 40, 6, 36, 3); trappe(F, 6, 40, 42, 72, 3); trappe(F, 46, 88, 8, 70, 3)
    A.miroir = False; [texte(A, 'USAF Excalibur', (386 if s < 0 else 494, s * 160.6, 21), (1 if s < 0 else -1, 0, 0), 13, 108, 2.2, BLANC, v=(0, -s * .09, 1)) for s in (1, -1)]


def plateaux(A):
    """Ailerons plats le long de la coque, a tourelles doubles dessus et dessous."""
    A.miroir = True; P = [(534, 152), (560, 204), (628, 206), (708, 238), (1296, 238), (1296, 146), (640, 146), (620, 138)]
    def couche(z0, z1, d, m, b): A.prisme([(x + (d if x < 700 else -d if x > 1200 else 0), y - (d if y > 200 else -d if False else 0), z0) for x, y in P], (0, 0, z1 - z0), m, b)
    couche(2.5, 7, 0, CLAIR, .9); couche(-3, 3, 5, SOMBRE, 0); couche(-7, -2.5, 0, CLAIR, .9)
    for i in range(12): x = 720 + i * 48; A.boite(x, x + 3, 226, 237.4, -3, 3, CLAIR, 0)
    for s in (1, -1):
        T = plan(A, 7 * s, s); trappe_libre(T, [(546, 156), (566, 196), (626, 198), (626, 180), (596, 156)], 2.4); trappe(T, 674, 782, 156, 188, 2.2, 1); trappe_libre(T, [(674, 192), (782, 192), (782, 231), (712, 231), (674, 214)], 2.2); [trappe(T, x, x + 88, 152, 232, 2.4, 1) for x in (790, 980)]; trappe(T, 884, 976, 152, 232, 1.8, 1); trappe(T, 906, 950, 172, 208, 4, 1); trappe(T, 1076, 1176, 152, 188, 2.2, 1); trappe(T, 1076, 1176, 192, 232, 2.2, 1)
        for x in (834, 1023): moyenne(A, (x, 191, 9 * s), s, (0, 1, 0), .96)
        legere(A, (928, 190, 11 * s), s, (0, 1, 0), .85); legere(A, (573, 180, 9 * s), s, (-1, 0, 0), .9)
    for x in (636, 784, 970): A.boite(x - 4, x + 4, 206 if x < 700 else 236, 214 if x < 700 else 246, -5, 5, MOYEN, 1)


TOIT_Z = [(0, 172), (125, 171), (248, 153), (328, 137), (411, 114), (420, 111)]
def zt(y): return suite(y, TOIT_Z)
AV = [(0, 1200), (125, 1200), (250, 1160), (330, 1160), (411, 1186)]; AR = [(0, 1696), (125, 1696), (250, 1656), (325, 1656), (411, 1632)]


def toit(A):
    """Toit en arc : cinq facettes, bord creux, plateau releve, passerelle et domes."""
    Y = [0, 125, 250, 330, 411]
    def nappe(h0, h1, d, mat, b, ys=Y, x0=None, x1=None):
        for a, c in zip(ys, ys[1:]):
            q = lambda y: (x0(y) if x0 else suite(y, AV) + d, x1(y) if x1 else suite(y, AR) - d); c2 = c - (d if c == ys[-1] and not x0 else 0); (p0, p1), (r0, r1) = q(a), q(c2)
            bas = [(p0, a, zt(a) + h0), (p1, a, zt(a) + h0), (r1, c2, zt(c2) + h0), (r0, c2, zt(c2) + h0)]; A.prisme(bas, (0, 0, h1 - h0), mat, b, .1)
    A.miroir = True; nappe(-6, 0, 0, CLAIR, .8); nappe(-22, -5, 6, MOYEN, 0); nappe(-28, -21, 0, CLAIR, .8)
    for y in (125, 187, 250, 330, 409):                        # montants du bord creux
        for x, s in ((suite(y, AV) + 3, 1), (suite(y, AR) - 3, -1)): A.boite(x - 4, x + 4, y - 3, y + 3 if y < 400 else y + 1, zt(y) - 26, zt(y) - 2, CLAIR, .8)
    for i in range(6): x = 1200 + i * 82; A.boite(x - 3, x + 3, 403, 410.6, zt(410) - 26, zt(410) - 2, CLAIR, .8)
    def facette(ya, yb): return Paroi(A, (1160, ya, zt(ya)), (1700, ya, zt(ya)), (1700, yb, zt(yb)), (1160, yb, zt(yb)), (1400, 60, 900))
    nappe(-1, 6, 0, CLAIR, 1.2, [250, 330, 384], lambda y: suite(y, [(250, 1236), (350, 1236), (384, 1256)]), lambda y: suite(y, [(250, 1612), (350, 1612), (384, 1592)])); nappe(-1, 6, 0, CLAIR, 1.2, [125, 250], lambda y: 1222, lambda y: suite(y, [(125, 1612), (250, 1612)]))
    F = facette(250, 330)
    for x0, x1 in ((1250, 1330), (1336, 1420), (1426, 1510), (1516, 1600)): F.plaque(x0 - 1160, x1 - 1160, 4, F.H - 2, 7.6, CLAIR, .5)
    for y0, y1 in ((3, 36), (41, 78)): trappe(F, 8, 66, y0, y1, 3, 3); trappe(F, 458, 490, y0, y1, 3, 3)
    F = facette(330, 411); trappe_libre(F, [(8, 6), (66, 6), (88, 50), (34, 74)], 3); trappe_libre(F, [(456, 6), (490, 6), (468, 74), (424, 50)], 3)
    for x0, x1 in ((1250, 1330), (1336, 1420), (1426, 1510), (1516, 1600)): F.plaque(x0 - 1160 + 8, x1 - 1160 - 6, 3, 48, 7.6, CLAIR, .5)
    F = facette(125, 250)
    for x in (1330, 1378, 1425, 1472, 1520): trappe(F, x - 1174, x - 1146, 46, 80, 9.6, 8)
    for x0, x1 in ((1310, 1420), (1428, 1540)): F.plaque(x0 - 1160, x1 - 1160, 88, 118, 8.6, CLAIR, 1.6); trappe(F, x0 - 1156 + (0 if x0 < 1400 else 54), x0 - 1156 + (50 if x0 < 1400 else 100), 95, 111, 10, 3)
    for x in (1290, 1560): F.plaque(x - 1176, x - 1144, 22, 106, 8.8, CLAIR, 1); legere(A, (x, 218, zt(218) + 9), 1, (0, 1, 0), 1)
    trappe(F, 52, 92, 46, 116, 3.4, 8); [trappe_libre(F, [(436, y), (470, y), (482, y + 12), (470, y + 24), (436, y + 24)], 3.4) for y in (52, 82)]; trappe_libre(F, [(96, 6), (430, 6), (414, 30), (112, 30)], 8.4)
    for x in (1325, 1524): A.enfilade([(x - 10, [(268, zt(268) + 4), (352, zt(352) + 4), (352, zt(352) + 12), (268, zt(268) + 16)]), (x + 10, [(268, zt(268) + 4), (352, zt(352) + 4), (352, zt(352) + 12), (268, zt(268) + 16)])], CLAIR, 1.8); A.tige((x, 350, zt(352) + 9), (x, 372, zt(352) + 9), 3.4, METAL, 8); A.tige((x, 370, zt(352) + 9), (x, 432, zt(352) + 9), 1.2, METAL, 6, .4)
    for x in (1330, 1420, 1520): A.boite(x - 4, x + 4, 380, 390, zt(385) - 2, zt(385) + 9, MOYEN, .8)
    # Facette centrale, dissymetrique comme sur les plans.
    A.miroir = False; A.sens = -1; T = plan(A, 172, 1); T.plaque(1222, 1612, -124, 124, 6, CLAIR, 1.4)
    for y in (-109, -52, 14, 71): trappe(T, 1246, 1284, y - 2, y + 42, 9, 7)
    for x0, x1, y0, y1 in ((1205, 1218, -112, -66), (1205, 1218, -56, -10), (1205, 1218, 10, 56), (1205, 1218, 66, 112)): trappe(T, x0, x1, y0, y1, 3, 2)
    fente(T, 1616, 1640, -98, 82, 4, 4, SOMBRE); [trappe(T, 1648, 1680, a, b, 3.4, 5) for a, b in ((-108, -20), (0, 60))]; [trappe(T, 1622 + i * 22, 1640 + i * 22, 90, 112, 3.4, 2) for i in range(3)]; [T.plaque(1296, 1400, y, y + 122, 8, CLAIR, 1) for y in (-122, 0)]
    for y in (-61, 61): dome(A, (1346, y, 180), 1, 45)
    for x in (1417, 1450): T.pilule(x, -61, 22, 116, 7.6, MOYEN); [lanceur(A, (x, -107 + i * 23, 179), (0, 0, 1), 10) for i in range(5)]
    T.plaque(1410, 1606, 14, 116, 9, CLAIR, 2, coupe=8); fente(T, 1414, 1602, 19, 111, 12, 4, MOYEN); trappe(T, 1424, 1472, 24, 104, 12, 3); trappe(T, 1480, 1594, 24, 104, 12, 3)
    B = [(1478, -78), (1492, -92), (1522, -100), (1584, -98), (1588, -44), (1574, -26), (1540, -26), (1514, -48), (1484, -60)]
    A.prisme([(x, y, 176) for x, y in B], (0, 0, 1), CLAIR, 1.8, haut=[(1536 + (x - 1536) * .92, -63 + (y + 63) * .9, 190) for x, y in B]); A.prisme([(1536 + (x - 1536) * .84, -63 + (y + 63) * .8, 189) for x, y in B], (0, 0, 1), CLAIR, 1.4, haut=[(1538 + (x - 1536) * .74, -63 + (y + 63) * .68, 200) for x, y in B]); A.boite(1530, 1574, -84, -44, 198, 205, MOYEN, 1.6)
    F = Face(A, (1500, -72, 195), (0, 1, 0), (5, 0, 11)).vers((0, -72, 195)); [F.plaque(-12 + i * 8, -6 + i * 8, -2.4, 2.4, 1.4, VITRE, 0) for i in range(3)]; [plan(A, 205, 1).plaque(1536 + i * 9, 1542 + i * 9, -78, -50, 2, CLAIR, .4) for i in range(4)]
    legere(A, (1538, -64, 203), 1, (-1, 0, 0), .5)
    for i in range(4): A.tour((1578, -86 + i * 9, 188), (0, 0, 1), [(0, 2.6), (10, 2.4), (11, .9), (58 - i * 4, .4)], METAL, 6)
    A.sens = 1
    # Pilier sous le toit.
    A.enfilade([(1204, sym([(70, 148), (75, 82)])), (1684, sym([(70, 148), (75, 82)]))], MOYEN, 2); A.miroir = True; F = Paroi(A, (1204, 75, 82), (1684, 75, 82), (1684, 70, 148), (1204, 70, 148), (1400, 900, 100))
    for i in range(8): trappe(F, 14 + i * 58, 40 + i * 58, 8, 56, 3.4); trappe(F, 44 + i * 58, 66 + i * 58, 8, 56, 3.4)
    F = bout(A, 1685, 1); trappe(F, 6, 28, 90, 140, 4, 2); trappe(F, 34, 64, 90, 140, 4, 3); F = bout(A, 1203, -1); trappe(F, 6, 60, 112, 142, 4, 3)


def propulsion(A):
    """Ailes a moteurs."""
    A.miroir = True
    # sections le long de Y : (y, x avant haut, x avant bas, x arriere, z dessus, z arete, z dessous)
    S = [(146, 1300, 1310, 1762, 43, -30, -38), (240, 1300, 1310, 1762, 38, -30, -38), (264, 1308, 1320, 1756, 34, -31, -40), (330, 1337, 1362, 1731, 22, -36, -91), (530, 1406, 1436, 1731, 3, -38, -91), (562, 1417, 1446, 1731, 0, -38, -66), (578, 1423, 1450, 1731, -2, -38, -46)]
    bm = bmesh.new(); R = [[bm.verts.new(p) for p in ((xh, y, zh), (xh, y, za), (xb, y, zb), (xr, y, zb), (xr, y, zh))] for y, xh, xb, xr, zh, za, zb in S]
    for p, q in zip(R, R[1:]):
        for i in range(5): bm.faces.new([p[i], p[(i + 1) % 5], q[(i + 1) % 5], q[i]])
    bm.faces.new(R[0]); bm.faces.new(R[-1][::-1]); A.fermer(bm, CLAIR, 2.2, .1)
    def dessus(a, b): p, q = S[a], S[b]; return Paroi(A, (1340, p[0], p[4]), (1731, p[0], p[4]), (1731, q[0], q[4]), (1340, q[0], q[4]), (1500, p[0], 900))
    F = dessus(3, 4); w = lambda x: x - 1340; k = F.H / 200; y = lambda v: (v - 330) * k
    [trappe(F, w(a), w(a) + 28, y(462), y(534), 3, 9) for a in (1464, 1505)]; trappe(F, w(1548), w(1634), y(496), y(534), 2.4, 1); trappe(F, w(1648), w(1675), y(462), y(528), 3, 9); trappe(F, w(1686), w(1722), y(488), y(532), 3, 6); lanceur(A, (1430, 511, suite(511, [(330, 22), (530, 3)])), (0, .1, 1), 23, MOYEN)
    [trappe(F, w(1420 + i * 44), w(1450 + i * 44), y(344), y(372), 3, 6) for i in range(5)]; [F.plaque(w(1390 + i * 6), w(1450), y(416 + i * 5), y(419 + i * 5), 4, MOYEN, .6) for i in range(3)]
    F = dessus(1, 3); trappe_libre(F, [(w(1660), 4), (w(1722), 4), (w(1722), 36), (w(1690), 42), (w(1660), 42)], 3); F = dessus(0, 1)
    for a, b in ((1352, 1420), (1650, 1700)): trappe(F, w(a), w(b), 34, 90, 3)
    trappe(F, w(1702), w(1752) - 22, 6, 60, 3, 6)
    for x in (1493, 1590): dome(A, (x, 200, 42), 1, 34, 28)
    moyenne(A, (1590, 536, 4), 1, (0, 1, 0), 1.08); [legere(A, (x, 563, 1), 1, (0, 1, 0), .95) for x in (1437, 1706)]; legere(A, (1740, 230, 40), 1, (0, 1, 0), .95)
    # Bord d'attaque : lanceurs ronds et trappes inclinees.
    F = Paroi(A, (1337, 330, -36), (1417, 562, -38), (1417, 562, 0), (1337, 330, 22), (900, 440, 0)); F.forme(octo(10, F.L - 8, 6, F.H - 10, 9), 1, FONCE, 0); F.forme(octo(13, F.L - 11, 9, F.H - 13, 8), 2.6, CLAIR, .6)
    for i in range(8): p = F.pt(30 + i * 26, F.H * .44, 2.6); lanceur(A, p, F.normale(30 + i * 26, 20), 10.5)
    F = Paroi(A, (1362, 330, -91), (1436, 530, -91), (1406, 530, -38), (1337, 330, -36), (900, 440, -200)); [trappe_libre(F, [(14 + i * 40, 10), (40 + i * 40, 10), (46 + i * 40, F.H - 10), (10 + i * 40, F.H - 10)], 3.2) for i in range(5)]
    F = Paroi(A, (1308, 264, -31), (1337, 330, -36), (1337, 330, 22), (1308, 264, 34), (900, 300, 0)); trappe(F, 12, F.L - 10, 8, F.H - 8, 3, 8)
    # Flanc exterieur et canon d'extremite.
    F = Paroi(A, (1450, 578, -44), (1731, 578, -44), (1731, 578, -2), (1450, 578, -2), (1500, 900, 0)); trappe(F, 130, 240, 6, 36, 3, 5); F.plaque(140, 232, 18, 25, 4, SOMBRE, 0); [F.plaque(142 + i * 9, 149 + i * 9, 18.5, 24.5, 4.6, CLAIR, 0) for i in range(10)]; trappe(F, 246, 276, 6, 36, 3, 4); lanceur(A, (1711, 581, -23), (0, 1, 0), 7)
    F = Paroi(A, (1446, 532, -90), (1731, 532, -90), (1731, 576, -47), (1450, 576, -47), (1500, 900, -300)); trappe_libre(F, [(8, 6), (92, 6), (92, F.H - 6), (12, F.H - 6)], 3); trappe(F, 100, 138, 6, F.H - 6, 3, 8); trappe(F, 148, 276, 8, F.H - 8, 3, 8)
    A.boite(1430, 1547, 574, 590, -20, -3, CLAIR, 2.4); [A.boite(1444 + i * 20, 1460 + i * 20, 576, 592, -18.5, -4.5, CLAIR, .8) for i in range(5)]; A.tige((1430, 582, -12), (1414, 582, -12), 3.6, METAL, 8); A.tige((1416, 582, -12), (1332, 582, -12), 1.2, METAL, 6, .4)
    # Dessous de l'aile.
    T = plan(A, -91, -1); trappe(T, 1500, 1716, 344, 370, 3, 7); [trappe(T, 1506 + i * 47, 1532 + i * 47, 514, 540, 3, 5) for i in range(4)]; trappe(T, 1376, 1484, 332, 398, 2, 1); moyenne(A, (1433, 373, -92), -1, (-1, 0, 0), 1.08); legere(A, (1470, 530, -91), -1, (0, 1, 0), .95); legere(A, (1706, 530, -91), -1, (0, 1, 0), .95); A.boite(1450, 1716, 460, 492, -112, -90, CLAIR, 2.6)
    F = Paroi(A, (1320, 264, -40), (1756, 264, -40), (1731, 330, -91), (1362, 330, -91), (1500, 200, -400)); [trappe(F, 46 + i * 45, 72 + i * 45, 34, 66, 3, 6) for i in range(8)]; F = bout(A, 1300, -1); F.cadre(158, 204, -29, -10, 4, 3.5, CLAIR, SOMBRE); F.plaque(162.5, 199.5, -24.5, -14.5, 2.4, ROUGE, 0); trappe(F, 158, 204, 12, 38, 3.2, 5); trappe(F, 208, 238, -26, 34, 3.2, 5)
    T = plan(A, -38, -1); [lanceur(A, (1340 + i * 47, 178, -39), (0, 0, -1), 15, MOYEN) for i in range(8)]; T.plaque(1316, 1692, 156, 199, 1.6, MOYEN, .6); trappe(T, 1700, 1752, 156, 196, 3, 6); trappe(T, 1668, 1752, 212, 258, 3, 8)
    # Capsules, supports et tuyeres.
    for z, s in ((10, 1), (-88, -1)):
        c = (1450, 435, z); A.tour(c, (1, 0, 0), [(0, 5), (4, 14), (12, 22), (24, 27), (36, 28.5), (94, 28.5)], CLAIR, 22, 0, .1); A.tour(c, (1, 0, 0), [(94, 27), (186, 27)], SOMBRE, 22); [A.tige(Vector((1545, 435, z)) + Vector((0, math.cos(t), math.sin(t))) * 27.4, Vector((1636, 435, z)) + Vector((0, math.cos(t), math.sin(t))) * 27.4, 1.6, CLAIR, 4) for t in (2 * math.pi * i / 26 for i in range(26))]; A.tour(c, (1, 0, 0), [(186, 28.5), (288, 28.5)], CLAIR, 22)
        A.tour((1736, 435, z), (1, 0, 0), [(0, 29), (18, 29), (20, 26), (38, 25)], MOYEN, 22, .6); A.tour((1772, 435, z), (1, 0, 0), [(0, 15), (12, 15)], SOMBRE, 16); tuyere(A, (1781, 435, z), 21.5, 67)
        A.enfilade([(1652, [(404, z + 24 * s), (466, z + 24 * s), (454, z + 35 * s), (416, z + 35 * s)]), (1668, [(390, z + 14 * s), (482, z + 14 * s), (458, z + 38 * s), (412, z + 38 * s)]), (1738, [(390, z + 14 * s), (482, z + 14 * s), (458, z + 38 * s), (412, z + 38 * s)])], CLAIR, 1.6); T = plan(A, z + 38 * s, s); trappe(T, 1660, 1732, 420, 450, 3, 4)
    for y0 in (378, 493): A.tour((1728, y0, -40), (1, 0, 0), [(0, 38), (24, 38), (27, 34), (44, 33)], MOYEN, 26, .8); A.tour((1770, y0, -40), (1, 0, 0), [(0, 19), (14, 19)], SOMBRE, 18); tuyere(A, (1781, y0, -40), 30, 67, n=24)
    F = bout(A, 1762, 1); trappe(F, 176, 226, -30, 30, 3.4, 4); F = bout(A, 1732, 1); trappe(F, 286, 330, -80, 14, 3.4, 5); F = Paroi(A, (1756, 264, -38), (1732, 330, -38), (1732, 330, 20), (1756, 264, 32), (2400, 300, 0)); trappe(F, 8, F.L - 8, 6, F.H - 8, 3.4, 7); trappe_libre(Paroi(A, (1756, 264, -40), (1732, 330, -88), (1732, 330, -42), (1756, 264, -38), (2400, 300, 0)), [(24, 5), (62, 5), (62, 34)], 3.4)
    # Tubes de lancement sous les ailes et leurs canons rotatifs.
    A.enfilade([(1198, [(214, -25), (266, -25), (281, -38), (281, -66), (266, -80), (214, -80), (199, -66), (199, -38)]), (1656, [(214, -25), (266, -25), (281, -38), (281, -66), (266, -80), (214, -80), (199, -66), (199, -38)])], CLAIR, 2.2); T = plan(A, -80, -1); T.forme(octo(1242, 1602, 218, 262, 10), 1, FONCE, 0); T.forme(octo(1245, 1599, 221, 259, 9), 2.4, CLAIR, .6); [lanceur(A, (1269 + i * 38, 240, -82), (0, 0, -1), 14) for i in range(9)]; [legere(A, (x, 240, -80), -1, (d, 0, 0), .9) for x, d in ((1218, -1), (1632, 1))]
    F = paroi(A, 281); [trappe(F, x, x + 36, -64, -40, 3, 6) for x in (1206, 1252)]; [trappe(F, x, x + 60, -64, -40, 2.4, 2) for x in range(1320, 1640, 66)]
    A.enfilade([(1120, [(232, -40), (262, -40), (262, -64), (232, -64)]), (1148, [(214, -28), (274, -28), (274, -76), (214, -76)]), (1200, [(214, -28), (274, -28), (274, -76), (214, -76)])], CLAIR, 2.2); F = paroi(A, 274); trappe(F, 1152, 1192, -66, -38, 3, 4)
    A.tour((1122, 247, -52), (-1, 0, 0), [(0, 9), (4, 11), (22, 11), (24, 8), (98, 8), (98, 11), (120, 11), (121, 5)], MOYEN, 12, .5)
    for i in range(6): t = math.pi / 3 * i; d = Vector((0, math.cos(t), math.sin(t))) * 6; p = Vector((1004, 247, -52)) + d; A.tige(p, p - Vector((84, 0, 0)), 1, METAL, 5, .6)


def soucoupe(A):
    """Vaisseau ventral."""
    A.miroir = False
    L = {1037: (74, 86, 60, -108, -140, -152), 1072: (100, 124, 92, -96, -136, -168), 1190: (100, 126, 94, -92, -136, -180), 1286: (112, 167, 118, -90, -132, -181), 1712: (112, 167, 118, -90, -132, -181), 1752: (100, 142, 96, -94, -132, -176), 1779: (92, 116, 70, -104, -128, -150)}
    A.enfilade([(x, sym([(a * .82, h), (a, h - 4), (m, z), (m, z - 9), (b, f)])) for x, (a, m, b, h, z, f) in L.items()], CLAIR, 2, .05); A.boite(1200, 1730, -88, 88, -96, -78, SOMBRE, 1)
    A.miroir = True; C = list(L.items())
    for (x0, v0), (x1, v1) in zip(C, C[1:]):
        H = Paroi(A, (x0, v0[1], v0[4]), (x1, v1[1], v1[4]), (x1, v1[0], v1[3] - 4), (x0, v0[0], v0[3] - 4), (x0, 900, 200)); B = Paroi(A, (x0, v0[2], v0[5]), (x1, v1[2], v1[5]), (x1, v1[1], v1[4] - 9), (x0, v0[1], v0[4] - 9), (x0, 900, -500)); w = H.L
        if x0 == 1286:
            for i in range(9): trappe(H, 8 + i * 47, 50 + i * 47, H.H * .52, H.H - 5, 3, 5); trappe(H, 8 + i * 47, 50 + i * 47, 5, H.H * .42, 3, 5) if i % 3 != 1 else None
            for y in (B.H - 14, B.H - 30): B.forme(octo(34, 386, y - 6, y + 6, 4), .8, SOMBRE, 0); [B.pilule(40 + i * 9.8, y, 7, 9, 3, CLAIR, 0) for i in range(36)]
            [B.plaque(6 + i * 47, 50 + i * 47, 3, B.H - 42, 2, CLAIR, .5) for i in range(9)]; trappe(B, 4, 28, B.H - 38, B.H - 6, 3, 6); trappe(B, 392, 422, B.H - 38, B.H - 6, 3, 6)
        elif w > 60: n = round(w / 62); [trappe(H, 5 + i * w / n, (i + 1) * w / n - 3, 5, H.H - 5, 3, 5) for i in range(n)]; [B.plaque(4 + i * w / n, (i + 1) * w / n - 2, 3, B.H * .55, 2, CLAIR, .5) for i in range(n)]; [trappe(B, 5 + i * w / n, (i + 1) * w / n - 3, B.H * .62, B.H - 4, 3, 4) for i in range(n)]
        else: trappe(H, 5, w - 5, 5, H.H - 5, 3, 5); trappe(B, 5, w - 5, 5, B.H - 5, 3, 5)
    # Dessous : damier, lanceurs, trois domes.
    T = plan(A, -181, -1)
    for i in range(12): x = 1328 + i * 29; lanceur(A, (x, 97, -182), (0, 0, -1), 10.5)
    for x in (1330, 1376, 1424, 1470, 1518, 1566): trappe(T, x - 14, x + 14, 54, 80, 3, 4)
    trappe(T, 1594, 1632, 56, 80, 3, 4); trappe(T, 1640, 1676, 56, 80, 3, 4); trappe(T, 1688, 1714, 10, 50, 3); trappe(T, 1690, 1712, 60, 104, 3); [legere(A, (x, 104, -181), -1, (0, 1, 0), .85) for x in (1290, 1688)]
    A.miroir = False; T = plan(A, -181, -1); [trappe(T, 1612 + i * 27, 1630 + i * 27, -40, 40, 3, 5) for i in range(2)]; T.plaque(1298, 1600, -48, 48, 2, CLAIR, 1.4, coupe=10); fente(T, 1300, 1598, -46, 46, 5, 3, FONCE); [dome(A, (x, 0, -183), -1, 43) for x in (1353, 1448, 1543)]
    T = plan(A, -179, -1); [trappe(T, 1148 + i * 24, 1164 + i * 24, -28, 28, 3.6, 5) for i in range(6)]; [trappe(T, 1204, 1282, y, y + 14, 4.4, 4) for y in (-60, -42, 28, 46)]; T2 = plan(A, -172, -1); [trappe(T2, 1118, 1168, y, y + 22, 4, 6) for y in (-76, 54)]; [legere(A, (1184, y, -178), -1, (1, 0, 0), .8) for y in (-66, 66)]
    moyenne(A, (1112, 0, -174), -1, (-1, 0, 0), 1); moyenne(A, (1690, 0, -182), -1, (1, 0, 0), 1); F = bout(A, 1779, 1); F2 = Paroi(A, (1779, -70, -150), (1779, 70, -150), (1779, 88, -128), (1779, -88, -128), (3000, 0, -140)); trappe(F2, 10, 60, 4, 18, 3); trappe(F2, 66, 116, 4, 18, 3)


def poupe(A):
    """Poutre arriere, ses rails lateraux et la poupe arrondie."""
    A.miroir = False
    def sec(k): return sym([(56 * k, 78 * k), (86 * k, 58 * k), (92 * k, 40 * k), (114 * k, 34 * k), (114 * k, -34 * k), (92 * k, -40 * k), (86 * k, -58 * k), (56 * k, -78 * k)])
    A.enfilade([(1776, sec(1)), (2272, sec(1)), (2340, sym([(44, 52), (70, 46), (90, 38), (112, 33), (112, -33), (90, -38), (70, -46), (44, -52)]))], CLAIR, 2, .05)
    A.enfilade([(2262, sym([(100, 34), (116, 24), (116, -24), (100, -34)])), (2284, sym([(104, 36), (120, 26), (120, -26), (104, -36)])), (2366, sym([(98, 36), (110, 26), (110, -26), (98, -36)])), (2388, sym([(82, 33), (92, 22), (92, -22), (82, -33)])), (2396, sym([(70, 24), (78, 16), (78, -16), (70, -24)]))], CLAIR, 2.2, .2)
    A.miroir = True
    F = Paroi(A, (2284, 120, -26), (2366, 110, -26), (2366, 110, 26), (2284, 120, 26), (2320, 900, 0)); trappe(F, 6, F.L - 4, 14, 38, 4, 7); F.plaque(6, F.L - 4, 4, 10, 3, CLAIR, .8); F.plaque(6, F.L - 4, 42, 48, 3, CLAIR, .8)
    F = bout(A, 2393, 1); trappe(F, 26, 68, -15, 15, 5, 7); trappe(F, 6, 14, -15, 15, 5, 3)
    for s in (1, -1):
        T = plan(A, 78 * s, s); A.miroir = False; A.enfilade([(1794, sym([(30, 76 * s), (28, 86 * s)])), (1836, sym([(54, 76 * s), (50, 87 * s)])), (2296, sym([(54, 76 * s), (50, 87 * s)])), (2338, sym([(38, 58 * s), (34, 66 * s)]))], CLAIR, 1.8); T = plan(A, 87 * s, s)
        [T.grille(1864, 1970, y, y + 28, 13, 'v', 4, .5, CLAIR) for y in (-49, 21)]; T.plaque(1862, 2012, -16, 16, 6, CLAIR, 2, coupe=5); T.plaque(1870, 2004, -9, 9, 7.6, MOYEN, .8)
        [trappe(T, x, x + 32, y, y + 30, 3, 5) for x in (2024, 2070, 2116) for y in (-46, 16)]; [trappe(T, 1978, 2012, y, y + 26, 3, 6) for y in (-46, 20)]; trappe(T, 2162, 2188, -46, 46, 3, 5); trappe(T, 1842, 1858, -46, -14, 3, 4); trappe(T, 1842, 1858, 14, 46, 3, 4); trappe(T, 2194, 2272, -34, 34, 2.4, 1); moyenne(A, (2234, 0, 88 * s), s, (1, 0, 0), 1.0); [trappe(T, 2278, 2330 - 22, y, y + 38, 3, 6) for y in (-44, 6)]
        A.miroir = True; F = Paroi(A, (1784, 86, 58 * s), (2272, 86, 58 * s), (2272, 56, 78 * s), (1784, 56, 78 * s), (2000, 500, 900 * s)); [F.plaque(4 + i * 48.6, 50 + i * 48.6, 3, F.H - 3, 2.2, CLAIR, .5) for i in range(10)]
        F = Paroi(A, (1784, 92, 40 * s), (2272, 92, 40 * s), (2272, 86, 58 * s), (1784, 86, 58 * s), (2000, 900, 300 * s)); trappe(F, 8, 46, 2, F.H - 2, 3, 3); trappe(F, 50, 86, 2, F.H - 2, 3, 3); [trappe(F, 218 + i * 34, 248 + i * 34, 2, F.H - 2, 3.6, 4) for i in range(6)]; trappe(F, 96, 210, 3, F.H - 3, 2.4, 3); trappe(F, 428, 484, 3, F.H - 3, 2.4, 3)
        F = Paroi(A, (2272, 92, 40 * s), (2340, 90, 38 * s), (2340, 70, 46 * s), (2272, 86, 58 * s), (2300, 900, 300 * s)); trappe(F, 4, F.L - 5, 3, F.H - 4, 3, 3)
        T = plan(A, 34 * s, s); [lanceur(A, (1874 + i * 28.6, 102, 35 * s), (0, 0, s), 10.5) for i in range(8)]; trappe(T, 1788, 1852, 93, 113, 3, 3); trappe(T, 2094, 2258, 93, 112, 4, 4)
    # Rails : longues poutres laterales, feu rouge au bout.
    P = lambda k: [(142, 21 * k), (176, 21 * k), (190, 12 * k), (190, -12 * k), (176, -21 * k), (142, -21 * k)]; A.enfilade([(1768, P(1)), (2230, P(1)), (2262, [(136, 21), (142, 21), (146, 17), (146, -17), (142, -21), (136, -21)])], CLAIR, 1.8); A.boite(1776, 2264, 110, 146, -28, 28, MOYEN, 2)
    for s in (1, -1):
        T = plan(A, 21 * s, s); [trappe(T, a, b, 146, 172, 3, 1) for a, b in ((1784, 1820), (1996, 2032))]; [legere(A, (x, 158, 23 * s), s, (d, 0, 0) if d else (0, 1, 0), .85) for x, d in ((1802, 0), (2014, 0), (2214, 1))]
        for x0 in (1852, 2064): trappe(T, x0, x0 + 112, 144, 158, 3, 5); trappe(T, x0, x0 + 50, 162, 172, 3, 3); trappe(T, x0 + 60, x0 + 112, 162, 172, 3, 3); trappe(T, x0 - 18, x0 - 6, 146, 172, 3, 3); trappe(T, x0 + 118, x0 + 130, 146, 172, 3, 3)
    F = paroi(A, 190); [F.plaque(1772 + i * 46, 1816 + i * 46, -10, 10, 2, CLAIR, .4) for i in range(10)]; F = Paroi(A, (2230, 190, -15), (2262, 146, -15), (2262, 146, 15), (2230, 190, 15), (2500, 400, 0)); F.cadre(8, 50, 1, 29, 5, 4.5, CLAIR, SOMBRE); F.plaque(13.5, 44.5, 6.5, 23.5, 2.8, ROUGE, 0)
    [legere(A, (1762, y, 84), 1, (1, 0, 0), .9) for y in (62,)]
    A.miroir = False; T = plan(A, 83, 1); [trappe(T, 1702 + i * 19, 1716 + i * 19, y, y + 36, 3, 4) for i in range(4) for y in (-42, 6)]


def fouillis(A):
    """Coffrets et tuyaux dans les zones d'ombre."""
    r = random.Random(11); A.miroir = True
    for i in range(40): x = r.uniform(1210, 1670); A.boite(x, x + r.uniform(8, 34), 74, 78 + r.uniform(3, 9), 84 + r.uniform(0, 4), 90 + r.uniform(4, 40), r.choice((MOYEN, FONCE)), .8)
    for i in range(36): x = r.uniform(1206, 1300); A.boite(x, x + r.uniform(8, 26), 100, 104 + r.uniform(4, 30), r.uniform(-34, 10), r.uniform(12, 40), r.choice((MOYEN, FONCE, CLAIR)), .8)
    for i in range(5): A.tige((1210, 82 + i * 8, 84 - i * 9), (1670, 82 + i * 8, 84 - i * 9), 1.8, FONCE, 5)
    for i in range(30): x = r.uniform(1080, 1740); A.boite(x, x + r.uniform(10, 40), r.uniform(60, 86), 94, -98, -86, r.choice((MOYEN, FONCE)), .8)
    for i in range(24): x = r.uniform(1310, 1640); y = r.uniform(110, 290); A.boite(x, x + r.uniform(8, 30), y, y + r.uniform(8, 24), 36, 42 + r.uniform(1, 6), r.choice((MOYEN, FONCE, CLAIR)), .8) if not any(abs(x + 12 - c) < 52 and abs(y + 8 - 200) < 50 for c in (1493, 1590)) else None


HABIT = {'tuile': 480, 'teintes': {'fonce': ((.133, .147, .173), .54, .42, .5, 0, 0)}}      # joints moins noirs : de loin, ils feraient un trait de dessin (couleur en lumiere lineaire, rugosite, metal, relief, hublots, eclat)
# Vues de controle : memes cadres que la planche (direction, haut, largeur, hauteur).
VUES = {'centre': (1280, 0, 0), 'recul': 1.25, 'orto': {'dessus': ((0, 0, 1), (0, 1, 0), 2560, 1220), 'cote': ((0, -1, 0), (0, 0, 1), 2560, 460), 'dessous': ((0, 0, -1), (0, -1, 0), 2560, 1220), 'avant': ((-1, 0, 0), (0, 0, 1), 1280, 480), 'arriere': ((1, 0, 0), (0, 0, 1), 1280, 480)}, 'rendu': {'p1': ((-1.05, -1.25, -.1), 50, (1280, 0, 0), 3750), 'p2': ((1.3, -1.15, -.16), 50, (1280, 0, 0), 3750), 'p3': ((1.3, -1.15, .34), 50, (1280, 0, 0), 3750), 'p4': ((-1.05, -1.25, .3), 50, (1280, 0, 0), 3750), 'haut': ((-.02, -.35, 1), 50, (1280, 0, 0), 3700), 'pres': ((-1, -1.05, .3), 50, (1130, 0, 0), 3050), 'z1': ((-1, -.8, .4), 50, (420, -20, 0), 1350), 'z2': ((1, -.9, .42), 50, (1980, -120, 0), 1900), 'z3': ((-.6, -1, .5), 50, (1430, -200, 60), 1650), 'z4': ((-.2, -.5, -1), 50, (1480, 0, -60), 2100)}}


def construire():
    A = Atelier()
    for f in (coque, nez, lames, plateaux, toit, propulsion, soucoupe, poupe, fouillis): f(A)
    return A
