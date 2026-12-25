"""Super-cuirasse U.S.F. SOL : silhouette du modele d'origine (releve au pixel), redessinee avec le niveau de detail de la flotte. Unite = 1 / 0,978 unite de jeu. X : 62 a 2142. Aucun plan exterieur."""
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from commun import *
HABIT = {'tuile': 330, 'teintes': {'fonce': ((.133, .147, .173), .54, .42, .5, 0, 0)}}
E = 2204                                                       # le SOL est presque symetrique avant / arriere
lo = lambda z: 182 - (28 - z) * .8                             # bord incline de la bouche avant


def carene(A):
    """Quille en trapeze."""
    A.miroir = False; h = [(107, 98), (995, 125), (1446, 125), (2097, 98)]; b = [(62, 66, -146), (995, 66, -206), (1446, 66, -206), (2142, 66, -146)]
    A.empiler([[(x, y, -84) for x, y in h] + [(x, -y, -84) for x, y in h[::-1]], [(x, y, z) for x, y, z in b] + [(x, -y, z) for x, y, z in b[::-1]]], CLAIR, 4, .1); A.miroir = True
    for S, n in (((62, 107, 995, 995, -146, 98), 1), ((2142, 2097, 1446, 1446, -146, 98), -1)):
        F = Paroi(A, (S[0], 66, S[4]), (S[2], 66, -206), (S[2], 125, -86), (S[1], S[5], -86), (S[2], 900, -300)); L, H = F.L, F.H; blindage(F, 14, L - 8, 3, H * .33, 101 + n); blindage(F, 14, L - 8, H * .6, H - 3, 103 + n); hublots(F, 60, L * .5, H * .41, 13, 7, 4, 3); hublots(F, L * .56, L - 20, H * .41, 13, 7, 4, 4); hublots(F, 120, L - 60, H * .53, 13, 6, 4, 5, .45); semer(F, 20, L - 40, H * .33, H * .6, 26, 7, (14, 40), (5, 10))
        for i in range(5): x = L * (.16 + i * .17); F.plaque(x, x + 13, 2, H - 2, 10, CLAIR, 2.5)
        B = Paroi(A, (S[0], 0, S[4]), (S[2], 0, -206), (S[2], 64, -206), (S[0], 64, S[4]), (S[2], 0, -900)); blindage(B, 10, L - 4, 2, 63, 105 + n, l=(40, 120)); [B.cadre(L * t, L * t + 74, 4, 58, 9, 6, CLAIR, SOMBRE) for t in (.2, .5, .78)]; [B.plaque(L * t + 10 + i * 12, L * t + 16 + i * 12, 9, 53, 7, CLAIR, 1) for t in (.2, .5, .78) for i in range(5)]
        X = 62 if n > 0 else 2142; Y = 107 if n > 0 else 2097; F = Paroi(A, (X, 0, -146), (X, 66, -146), (Y, 98, -86), (Y, 0, -86), (X - 900 * n, 30, 0)); F.cadre(4, 30, 10, F.H - 8, 6, 5, CLAIR, SOMBRE); F.plaque(9, 25, 16, 24, 6, BLEU, 0); trappe(F, 36, 60, 10, 34, 5, 5); trappe(F, 36, 66, 38, F.H - 8, 5, 5)
        for y in (30, 46): A.tige((X + 8 * n, y, -124), (X - 24 * n, y, -124), 6, CLAIR, 10); A.tige((X - 22 * n, y, -124), (X - 60 * n, y, -124), 2.6, METAL, 8, 1.4)
    B = plan(A, -206, -1); blindage(B, 998, 1148, 4, 64, 107); blindage(B, 1262, 1443, 4, 64, 108); A.miroir = False; B.forme([(1150, -52), (1172, -64), (1236, -64), (1258, -52), (1258, 52), (1236, 64), (1172, 64), (1150, 52)], 8, CLAIR, 3); emetteur(A, (1204, 0, -213), -1, 44); [quadruple(A, (x, 0, z), -1, (d, 0, 0), .62) for x, z, d in ((540, -178, -1), (1664, -178, 1), (880, -200, -1))]


def coque(A):
    """Coque haute, ouverte aux deux bouts par une grande baie."""
    A.miroir = False; S = lambda e: [(198 + e, -87), (194 + e, -76), (122 + e * .8, 28), (-122 - e * .8, 28), (-194 - e, -76), (-198 - e, -87)]; q = lambda P, a, b: [(y * a, -31 + (z + 31) * b) for y, z in P]
    Q = [(116, -66), (112, -58), (74, 12), (-74, 12), (-112, -58), (-116, -66)]; av = lambda P, d=0: [(lo(z) + d, y, z) for y, z in P]; ar = lambda P, d=0: [(E - lo(z) - d, y, z) for y, z in P]; pl = lambda P, x: [(x, y, z) for y, z in P]
    A.empiler([pl(Q, 470), av(Q, 26), av(S(0)), pl(S(27), 995), pl(S(27), 1446), ar(S(0)), ar(Q, 26), pl(Q, E - 470)], CLAIR, 3, .1, mats=[MOYEN, MOYEN, CLAIR, CLAIR, CLAIR, MOYEN, MOYEN, SOMBRE, SOMBRE])
    for s in (1, -1):                                          # interieur des baies : piste, nervures, lumieres
        X = lambda x: x if s > 0 else E - x; p = lambda a, b: (min(X(a), X(b)), max(X(a), X(b))); T = plan(A, -66, 1); [T.plaque(*p(140 + i * 26, 156 + i * 26), y - 2, y + 2, 1.5, JAUNE, 0) for i in range(12) for y in (-34, 34)]; T.plaque(*p(150, 460), -3, 3, 1.5, VITRE, 0); A.miroir = True
        for i in range(8): x = 200 + i * 34; a, b = p(x, x + 8); A.empiler([[(a, 110, -66), (b, 110, -66), (b, 71, 12), (a, 71, 12)], [(a, 104, -64), (b, 104, -64), (b, 66, 9), (a, 66, 9)]], CLAIR, 1)
        W = Paroi(A, (X(210), 113, -58), (X(460), 113, -58), (X(460), 78, 6), (X(210), 78, 6), (X(300), 0, 0)); hublots(W, 6, 240, 22, 15, 7, 3, 9, .9); F = bout(A, X(470) - 0, -s); F.plaque(8, 60, -56, -14, 3, MOYEN, 2); F.plaque(14, 54, -50, -20, 5, FONCE, 1); F.plaque(6, 66, -4, 3, 4, BLEU, 0)
        # Pont exterieur, tubes lance-missiles.
        L = [(X(112), 100), (X(112), 172), (X(196), 178), (X(196), 20), (X(150), 20)]; A.prisme([(x, y, -86) for x, y in L], (0, 0, 16), CLAIR, 3); U = plan(A, -70, 1); blindage(U, *p(120, 192), 104, 172, 109); [A.tour((X(118), y, -46), (-s, 0, 0), [(0, 10), (10, 10), (10, 7), (-4, 6)], MOYEN, 14) for y in (132, 156)]; A.boite(*p(114, 168), 118, 172, -72, -34, CLAIR, 6); legere(A, (X(142), 146, -34), 1, (-s, 0, 0), 1.1); A.tige((X(150), 96, -66), (X(196), 80, -4), 5, CLAIR, 8); A.miroir = False
    A.miroir = True
    for s in (1, -1):
        X = (lambda x: x) if s > 0 else (lambda x: E - x); W = Paroi(A, (X(90), 198, -78), (X(995), 221, -78), (X(995), 143, 28), (X(182), 121, 28), (X(500), 900, 300)); L, H = W.L, W.H
        blindage(W, 6, L * .94, 3, H * .28, 111 + s); blindage(W, 12, L * .94, H * .4, H * .49, 113 + s, sauf=[(L * .28, L * .48, 0, H)]); blindage(W, 16, L * .94, H * .58, H * .8, 115 + s, sauf=[(L * .28, L * .48, 0, H * .6)]); blindage(W, 22, L * .94, H * .8, H - 3, 117 + s, l=(24, 70)); hublots(W, 40, L * .42, H * .34, 12, 7, 4, 11 + s); hublots(W, L * .46, L * .92, H * .34, 12, 7, 4, 13 + s); hublots(W, 60, L * .25, H * .45, 12, 6, 4, 15 + s, .5); hublots(W, L * .5, L * .9, H * .53, 12, 6, 4, 17 + s, .5)
        for x in (365, 580, 790): f = (x - 136) / (995 - 136) * L; W.plaque(f - 8, f + 8, 2, H - 2, 11, CLAIR, 3); W.plaque(f - 3, f + 3, 14, H - 14, 13, FONCE, 1)
        for t in (.55,): f = L * t; [W.cadre(f + i * 32, f + i * 32 + 25, H * .4, H * .58, 9, 4, CLAIR, FONCE) for i in range(4)]
        semer(W, L * .56, L * .92, H * .42, H * .5, 14, 21 + s, (14, 40), (5, 9)); W.plaque(L * .29, L * .47, H * .395, H * .585, 5, CLAIR, 2); nom(A, W, L * .305, L * .455, H * .42, H * .56, 6.5, 'U.S.F. SOL', 3); A.miroir = True
        T = plan(A, 28, 1); a = lambda u, v: (min(X(u), X(v)), max(X(u), X(v))); blindage(T, *a(188, 628), 58, 116, 119 + s); blindage(T, *a(188, 422), 2, 58, 121 + s); [moyenne(A, (X(x), y, 28), 1, (-s, 0, 0), .8) for x, y in ((345, 74),)]; [legere(A, (X(x), 110, 30), 1, (0, 1, 0), 1) for x in (440, 548)]
        moyenne(A, (X(366), 172, -44), 1, (0, 1, 0), .62) if False else None


def pont(A):
    """Gradins du pont, epine dorsale, chateau et antennes."""
    A.miroir = False; m = lambda L: L + [(x, -y) for x, y in L[::-1]]
    for z0, z1, L in ((26, 42, [(632, 38), (648, 126), (1080, 146), (1360, 146), (1605, 126), (1620, 38)]), (40, 54, [(900, 38), (922, 92), (1200, 108), (1240, 108), (1560, 92), (1580, 38)])): niveaux(A, [(z0, m(L)), (z1 - 5, m(L)), (z1, m(rentrer(L, 0) if False else [(x + (5 if x < 1200 else -5), y - (5 if y > 40 else 0)) for x, y in L]))], b=1.5)
    S = lambda x, z, w=36: (x, sym([(w, z), (w + 10, z - 12), (w + 16, 26)])); A.enfilade([S(427, 38), S(580, 48), S(960, 72), S(1130, 84), S(1200, 92), S(1252, 104), S(1460, 80), S(1757, 38)], CLAIR, 3, .1)
    A.miroir = True; T = plan(A, 42, 1); blindage(T, 656, 896, 52, 122, 123, sauf=[(772, 858, 50, 100)]); blindage(T, 1588, 1606, 52, 118, 124); blindage(T, 1440, 1585, 96, 126, 125); [T.cadre(780 + i * 0, 850, 58, 92, 14, 6, CLAIR, FONCE) for i in range(1)]; moyenne(A, (815, 75, 50), 1, (0, 1, 0), .62); [quadruple(A, (x, 82, 42), 1, (d, 0, 0), .56) for x, d in ((715, -1), (1520, 1))] if False else None
    R1 = Paroi(A, (440, 50, 24), (1190, 50, 80), (1190, 37, 90), (440, 37, 38), (800, 600, 60)); hublots(R1, 20, 700, 8, 11, 5, 3, 31, .6)
    A.miroir = False; [Face(A, (440 + 153 * i, 0, 39 + 9.8 * i), (150, 0, 10), (0, 1, 0)).vers((440, 0, 900)).plaque(8, 142, -30, 30, 5, CLAIR, 2, coupe=8) for i in ()]
    for i in range(6): x = 1270 + i * 78; z = 102 - (x - 1252) * .118 if x < 1460 else 80 - (x - 1460) * .1414; F = Face(A, (x, 0, z), (78, 0, -9.4), (0, 1, 0)).vers((x, 0, 900)); F.plaque(4, 72, -30, 30, 7, CLAIR, 2.5, coupe=6); [F.plaque(12 + j * 20, 26 + j * 20, y - 10, y + 10, 10, MOYEN, 2) for j in range(3) for y in (-14, 14)]
    for i in range(5): x = 442 + i * 24; F = Face(A, (x, 0, 38 + i * 1.6), (24, 0, 1.6), (0, 1, 0)).vers((x, 0, 900)); F.plaque(2, 21, -28, 28, 5, MOYEN if i % 2 else CLAIR, 1.5)
    A.tour((582, 0, 50), (1, 0, 0), [(0, 13), (6, 20), (30, 22), (90, 21), (140, 15), (175, 6), (186, 1)], CLAIR, 22, 1); [A.tour((x, 0, 50), (1, 0, 0), [(0, 23.5), (6, 23.5)], MOYEN, 22, 1) for x in (606, 640, 674)]; A.tour((582, 0, 50), (-1, 0, 0), [(0, 12), (2, 11), (6, 3)], BLEU, 16)
    F = Face(A, (846, 0, 64), (1, 0, .063), (0, 1, 0)).vers((846, 0, 900)); F.forme([(-46, -26), (-32, -34), (32, -34), (46, -26), (46, 26), (32, 34), (-32, 34), (-46, 26)], 5, CLAIR, 2); emetteur(A, (846, 0, 67), 1, 30)
    for x, z in ((926, 71), (985, 75), (1044, 79)): F = Face(A, (x, 0, z - 1), (1, 0, .063), (0, 1, 0)).vers((x, 0, 900)); F.cadre(-24, 24, -30, 30, 7, 5, CLAIR, FONCE); [lanceur(A, (x + a, b, z + 2), (0, 0, 1), 9) for a in (-10, 10) for b in (-13, 13)]
    # Chateau.
    niveaux(A, [(78, m([(1128, 26), (1146, 44), (1252, 44), (1262, 30)])), (118, m([(1140, 22), (1156, 38), (1246, 38), (1254, 26)])), (122, m([(1146, 18), (1160, 33), (1240, 33), (1248, 22)]))], b=2); F = Face(A, (1134, 0, 100), (0, 1, 0), (12, 0, 40)).vers((700, 0, 200)); [F.plaque(-20 + i * 8.4, -13.5 + i * 8.4, v - 2.4, v + 2.4, 2, VITRE, 0) for i in range(5) for v in (-8, 2, 12)]
    A.miroir = True; F = Paroi(A, (1150, 43, 84), (1252, 43, 84), (1246, 38, 116), (1156, 38, 116), (1200, 600, 100)); [hublots(F, 6, 92, v, 8, 4, 2, 41 + v) for v in (8, 17, 26)]
    A.tige((1202, 30, 100), (1202, 62, 98), 7, CLAIR, 10); niveaux(A, [(86, [(1172, 46), (1172, 72), (1232, 72), (1232, 46)]), (96, [(1160, 42), (1166, 80), (1238, 80), (1244, 42)]), (106, [(1164, 44), (1170, 76), (1234, 76), (1240, 44)])], b=2); F = Paroi(A, (1160, 81, 88), (1244, 81, 88), (1240, 78, 102), (1164, 78, 102), (1200, 700, 90)); hublots(F, 6, 76, 7, 7, 4, 2, 51); A.tour((1202, 60, 106), (0, 0, 1), [(0, 9), (4, 11), (12, 11), (18, 8), (21, 3)], CLAIR, 16); [antenne(A, x, y, 106, h, 2.2) for x, y, h in ((1184, 66, 140), (1190, 54, 132), (1218, 66, 136), (1224, 56, 144))]
    A.miroir = False; antenne(A, 1206, 0, 120, 210, 7, CLAIR); [A.tige((1206, -w, z), (1206, w, z), 1.3, METAL, 6) for w, z in ((44, 156), (26, 172), (15, 188))]; [A.tige((1206, s * w, z - 8), (1206, s * w, z + 10), 1, METAL, 5) for s in (-1, 1) for w, z in ((44, 156), (26, 172))]; [antenne(A, x, y, 120, h, 2.4) for x, y, h in ((1172, 14, 168), (1178, -16, 152), (1236, 12, 164), (1230, -14, 176), (1160, 0, 146))]; [A.tour((x, y, z), n, [(0, 2), (2, 9), (4, 9), (3, 2)], CLAIR, 16) for x, y, z, n in ((1188, 8, 146, (-1, 0, .4)), (1220, -7, 158, (1, 0, .5)))]


def flancs(A):
    """Bloc central : epaules, grand toit, portes et tourelles."""
    A.miroir = True; P = [(885, 190), (885, 282), (975, 292), (1466, 292), (1556, 282), (1556, 190)]; r = lambda e: [(x + (e if x < 1200 else -e), y - (e if y > 200 else 0)) for x, y in P]
    niveaux(A, [(-94, r(12)), (-84, P), (-2, P), (9, r(9))], b=3); A.enfilade([(995, [(150, -98), (314, -98), (338, -74), (338, 8), (318, 29), (150, 29)]), (1446, [(150, -98), (314, -98), (338, -74), (338, 8), (318, 29), (150, 29)])], CLAIR, 5, .1)
    A.empiler([[(1000, 40, 24), (1440, 40, 24), (1440, 316, 24), (1000, 316, 24)], [(1006, 40, 74), (1434, 40, 74), (1434, 306, 30), (1006, 306, 30)]], CLAIR, 3, .1); R = Paroi(A, (1006, 40, 74), (1434, 40, 74), (1434, 306, 30), (1006, 306, 30), (1200, 200, 900))
    for a, b, l in ((78, 115, 200), (196, 234, 226), (315, 352, 200)): R.plaque(a, b, 4, l, 13, CLAIR, 3, coupe=5); [R.cadre(a + 7, b - 7, v, v + 32, 16, 4, CLAIR, FONCE) for v in (22, 74, 126)]; [R.plaque(a + 12, b - 12, v + 13, v + 19, 16, VITRE, 0) for v in (22, 74, 126)]
    for a, b in ((120, 190), (240, 310)):
        for v in (10, 62, 114, 166): R.cadre(a + 6, a + 40, v, v + 44, 8, 5, CLAIR, MOYEN); R.plaque(a + 12, a + 34, v + 6, v + 38, 8, CLAIR, 2); blindage(R, a + 42, b, v - 2, v + 47, int(a + v), l=(12, 28), t=(9, 24))
    blindage(R, 4, 76, 4, 160, 126); blindage(R, 354, 426, 4, 160, 127); blindage(R, 4, 426, 232, 268, 128); quadruple(A, (1036, 230, 38), 1, (-1, 0, 0), .5); quadruple(A, (1405, 230, 38), 1, (1, 0, 0), .5); quadruple(A, (1271, 168, 50), 1, (0, 1, 0), .5, 3)
    T = plan(A, 9, 1); [quadruple(A, (x, 248, 9), 1, (d, 0, 0), .62, 3) for x, d in ((940, -1), (1504, 1))]; [legere(A, (x, y, 10), 1, (0, 1, 0), 1.2) for x, y in ((900, 210), (900, 270), (1542, 210), (1542, 270))]
    # Grand cote : deux portes hexagonales, octogone central.
    F = paroi(A, 338)
    for c in (1118, 1322):
        H = [(c - 62, -33), (c - 40, 4), (c + 40, 4), (c + 62, -33), (c + 40, -70), (c - 40, -70)]; F.forme(H, 6, CLAIR, 2); F.forme(rentrer(H, 7), 7.5, FONCE, 0); F.forme(rentrer(H, 10), 9, MOYEN, 2); F.plaque(c - 2, c + 2, -60, -6, 10.5, FONCE, 0); [F.plaque(c + s * 26 - 15, c + s * 26 + 15, v - 3, v + 3, 11, CLAIR, 1) for s in (-1, 1) for v in (-54, -42, -24, -12)]; [F.plaque(c + s * 47 - 3, c + s * 47 + 3, -40, -26, 11, BLEU, 0) for s in (-1, 1)]
        for s in (-1, 1):
            for v in (-1, 1): F.forme([(c + s * 66, -33 + v * 4), (c + s * 44, -33 + v * 41), (c + s * 52, -33 + v * 43), (c + s * 75, -33 + v * 4)], 11, CLAIR, 1.5)
    A.tour((1220, 336, -33), (0, 1, 0), [(0, 25), (9, 25), (10, 19), (6, 18)], CLAIR, 8, 2); A.tour((1220, 340, -33), (0, 1, 0), [(0, 17), (4, 15), (7, 5)], BLEU, 16)
    blindage(F, 998, 1048, -73, 7, 129, l=(16, 44)); blindage(F, 1392, 1444, -73, 7, 130, l=(16, 44)); blindage(F, 1186, 1254, -73, 7, 131, l=(14, 40), sauf=[(1192, 1248, -62, -4)]); C = Paroi(A, (995, 338, 8), (1446, 338, 8), (1446, 318, 29), (995, 318, 29), (1200, 900, 300)); hublots(C, 14, 440, 14, 12, 7, 3, 61); D = Paroi(A, (995, 314, -98), (1446, 314, -98), (1446, 338, -74), (995, 338, -74), (1200, 900, -400)); blindage(D, 4, 448, 2, D.H - 2, 132, l=(18, 60))
    for s, X in ((-1, 995), (1, 1446)):
        G = bout(A, X, s); blindage(G, 180, 314, -10, 26, 133 + s, l=(14, 44)); G.grille(238, 312, -76, -18, 7, 'v', 8, .55, CLAIR); [A.tige((X, 318, v), (X + s * 22, 322, v), 3, METAL, 8) for v in (-60, -44, -28, -12)]
    for x0, x1, a in ((885, 995, -1), (1446, 1556, 1)): F = Paroi(A, (x0, 282 if a < 0 else 293, -80), (x1, 293 if a < 0 else 282, -80), (x1, 293 if a < 0 else 282, -4), (x0, 282 if a < 0 else 293, -4), (x0, 900, -40)); blindage(F, 3, 108, 3, 31, 135 + a, l=(16, 50)); blindage(F, 3, 108, 46, 74, 137 + a, l=(16, 50)); hublots(F, 8, 102, 39, 11, 6, 4, 63 + a); X = 885 if a < 0 else 1556; G = bout(A, X, a); blindage(G, 206, 281, -80, -4, 139 + a, l=(16, 44))
    B = plan(A, -98, -1); blindage(B, 999, 1442, 244, 311, 141); B2 = plan(A, -94, -1); blindage(B2, 900, 992, 206, 270, 142); blindage(B2, 1450, 1542, 206, 270, 143)
    for x in (1060, 1220, 1380): A.tige((x, 236, -150), (x, 306, -100), 6, CLAIR, 8); A.tige((x, 268, -98), (x, 268, -128), 4, METAL, 8)


def propulsion(A):
    """Berceaux des huit moteurs sous le bloc central."""
    A.miroir = True; A.enfilade([(1036, [(92, -86), (238, -86), (238, -136), (222, -150), (92, -178)]), (1060, [(80, -86), (240, -86), (240, -140), (224, -156), (74, -190)]), (1384, [(80, -86), (240, -86), (240, -140), (224, -156), (74, -190)]), (1404, [(92, -86), (236, -86), (236, -136), (220, -150), (92, -178)])], CLAIR, 4, .1)
    V = Paroi(A, (1060, 78, -190), (1384, 78, -190), (1384, 224, -156), (1060, 224, -156), (1200, 100, -900)); blindage(V, 4, 102, 4, V.H - 4, 144); blindage(V, 226, 320, 4, V.H - 4, 145); V.cadre(106, 222, 10, 138, 10, 8, CLAIR, SOMBRE); [V.plaque(118 + i * 13, 125 + i * 13, 20, 128, 8, METAL, 1) for i in range(8)]
    F = paroi(A, 240); blindage(F, 1063, 1382, -138, -96, 146); hublots(F, 1070, 1376, -90, 12, 5, 4, 71)
    for y, z, r, x0, x1 in ((168, -130, 27, 975, 1440), (212, -124, 17, 1000, 1412), (126, -118, 14, 1000, 1412), (126, -150, 14, 1012, 1412)):
        A.tour((1044, y, z), (-1, 0, 0), [(0, r), ((1044 - x0) * .5, r), ((1044 - x0) * .78, r * .8), (1044 - x0, r * .36)], CLAIR, 20, 1); A.tour((x0 + 2, y, z), (-1, 0, 0), [(0, r * .36), (4, r * .2)], BLEU, 12); A.tour((1400, y, z), (1, 0, 0), [(0, r * 1.06), (x1 - 1400 - 8, r * 1.06), (x1 - 1400, r * .96)], CLAIR, 22, 1); tuyere(A, (x1 - 2, y, z), r * 1.04, 60 if r < 20 else 92, BLEU, 22)
    G = bout(A, 1404, 1); [G.plaque(y - 3, y + 3, -134, -92, 5, MOYEN, 1) for y in (146, 192)]


VUES = {'centre': (1102, 0, 0), 'recul': 1.1, 'orto': {'dessus': ((0, 0, 1), (0, 1, 0), 2204, 682), 'cote': ((0, -1, 0), (0, 0, 1), 2204, 424), 'dessous': ((0, 0, -1), (0, -1, 0), 2204, 682), 'avant': ((-1, 0, 0), (0, 0, 1), 682, 424), 'arriere': ((1, 0, 0), (0, 0, 1), 682, 424)},
        'rendu': {'p2': ((1.3, -1.15, -.16), 50, (1102, 0, 0), 3100), 'p3': ((1.3, -1.15, .34), 50, (1102, 0, 0), 3100), 'pres': ((-1, -.86, .4), 50, (1130, 0, -10), 2900), 'haut': ((-.02, -.35, 1), 50, (1102, 0, 0), 3000), 'z1': ((-1, -.8, .4), 50, (460, -20, 0), 1300), 'z2': ((1, -.9, .42), 50, (1450, -80, 0), 2300), 'z3': ((-.5, -1, .5), 50, (1200, -120, 20), 1300), 'z4': ((-.2, -.5, -1), 50, (1150, 0, -60), 2300)}}


def construire():
    A = Atelier()
    for f in (carene, coque, pont, flancs, propulsion): f(A)
    return A
