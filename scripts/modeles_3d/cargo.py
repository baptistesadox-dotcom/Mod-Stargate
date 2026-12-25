"""Coque commune des cargos Midas et Demeter : silhouette d'origine (barge, etrave, chateau arriere, deux tuyeres). Unite = 0,08 unite de jeu. X : 0 (etrave) a 2030. Z = 0 : milieu de la hauteur."""
from bastion import *
HABIT = {**HABIT, 'tuile': 440}
X0, X1, PAS = 330, 1690, 170   # cale : huit travees
VUES = {'centre': (1015, 0, 0)}


def caisse(A, x, y, z, l, b, h, mat, g=0, dehors=True):
    """Conteneur : boite, nervures dessus et sur le flanc exterieur, barres de porte."""
    A.boite(x, x + l, y, y + b, z, z + h, mat, 0, ((g * 37) % 20) / 10 - 1); T = plan(A, z + h, 1); n = 9; p = (l - 8) / n; [T.plaque(x + 4 + i * p + p * .2, x + 4 + i * p + p * .8, y + 4, y + b - 4, 1.3, mat, 0) for i in range(n)]
    if dehors: F = paroi(A, y + b, 1); [F.plaque(x + 4 + i * p + p * .2, x + 4 + i * p + p * .8, z + 5, z + h - 5, 1.3, mat, 0) for i in range(n)]; F.plaque(x, x + l, z, z + 3, 1.8, FONCE, 0); F.plaque(x, x + l, z + h - 3, z + h, 1.8, FONCE, 0); (g % 5 == 0) and F.plaque(x + l * .36, x + l * .64, z + h * .34, z + h * .68, 2, BLANC if mat != BLANC else MOYEN, 0)


def coque(A, mot):
    A.miroir = False
    # barge
    B = [(236, -70), (249, -84), (249, -176), (206, -220)]
    fuselage(A, [sec(290, *B), sec(1010, *B), sec(1730, *B)], CLAIR, 20, .72, {1: (.22, .78), 5: (.22, .78)}, sauf={(0, 7), (1, 7)}, plein=.45)
    # etrave
    fuselage(A, [sec(0, (96, -78), (118, -94), (118, -138), (90, -160)), sec(70, (150, -48), (176, -72), (176, -158), (140, -190)), sec(292, (214, 34), (249, 0), (249, -176), (206, -220))], CLAIR, 60, .7, {1: (.3, .62), 5: (.3, .62), 0: (), 7: ()}, plein=.5); A.enfilade([sec(290, (214, 34), (249, 0), (249, -176), (206, -220)), sec(326, (214, 34), (249, 0), (249, -176), (206, -220))], MOYEN, 1)
    F = bout(A, 0, -1); F.cadre(-84, 84, -140, -96, 6, 5, MOYEN, SOMBRE, 0); [F.plaque(-76 + i * 19, -64 + i * 19, -106, -101, 5, JAUNE, 0) for i in range(8)]
    A.enfilade([sec(96, (60, -26), (78, -40), (78, -50), (60, -56)), sec(130, (74, 16), (92, 2), (92, -30), (74, -40)), sec(262, (84, 58), (104, 42), (104, -10), (84, -20)), sec(300, (84, 58), (104, 42), (104, -10), (84, -20))], CLAIR, 1); T = Paroi(A, (130, -70, 17), (262, -80, 58), (262, 80, 58), (130, 70, 17), (190, 0, 9e3)); peau2(T, 81, t=.6); G = Paroi(A, (98, -56, -24), (128, -70, 13), (128, 70, 13), (98, 56, -24), (0, 0, 900)); [G.plaque(8, G.L - 8, G.H * (i + .16) / 7, G.H * (i + .84) / 7, 2, VITRE if i % 3 else FONCE, 0) for i in range(7)]
    # epine dorsale et passerelle
    bloc(A, 300, 1600, -38, 38, -70, 56, 8, MOYEN, 90, 'h', {}, (), .7); [tuyau(A, [(310, y, 62), (1590, y, 62)], r, m, 6, 90) for y, r, m in ((-26, 5, BLANC), (-13, 3.4, METAL), (20, 4.4, ORANGE))]; garde(A, (310, 36, 56), (1590, 36, 56), 13, 60, .8); garde(A, (310, -36, 56), (1590, -36, 56), 13, 60, .8)
    # membrures
    A.miroir = True
    for i in range(9):
        x = X0 + 5 + i * PAS; A.empiler([[(x - 9, *p), (x + 9, *p), (x + 9, *q), (x - 9, *q)] for p, q in (((246, -90), (268, -96)), ((246, 28), (268, 22)), ((228, 50), (238, 66)), ((36, 50), (36, 66)))], CLAIR, .8); F = Face(A, (x - 9, 268, -96), (1, 0, 0), (0, 0, 1)); F.n = Vector((0, 1, 0)); [F.plaque(3, 15, 14 + k * 26, 32 + k * 26, 2.4, MOYEN, 0) for k in range(4)]; feu(A, (x, 254, 46), 3.4, ROUGE if i % 4 else JAUNE); projecteur(A, (x + 10, 200, 46), (.7, .2, -1), 4)
        A.prisme([(x - 7, 249, -176), (x - 7, 262, -166), (x - 7, 268, -96), (x - 7, 249, -96)], (14, 0, 0), MOYEN, 0)
    garde(A, (X0, 262, -70), (X1, 262, -70), 12, 60, .8); A.boite(X0, X1, 246, 264, -75, -70, FONCE, 0)
    # poupe
    A.miroir = False; P = lambda k=1, d=0: [(a * k, b) for a, b in ((214, 40), (249, 6), (249, -176), (206, -220))]
    fuselage(A, [sec(1706, *P()), sec(1880, *P()), sec(1950, (170, 6), (204, -24), (204, -160), (170, -190))], CLAIR, 120, .72, {1: (.3, .66), 5: (.3, .66)}, plein=.55); F = bout(A, 1950, 1); F.cadre(-26, 26, -150, -30, 5, 5, MOYEN, SOMBRE, 0); [F.plaque(-20, 20, -140 + i * 15, -132 + i * 15, 5, METAL, 0) for i in range(7)]
    for y in (-108, 108): A.tour((1936, y, -92), (1, 0, 0), [(0, 84), (16, 88), (24, 88), (28, 80)], MOYEN, 26, .8); tuyere(A, (1950, y, -92), 74, 76, BLEU, 24)
    [fusees(A, (x, s * 262, -40), (0, s, 0), 8) for x in (316, 1722) for s in (1, -1)]
    # chateau
    for k, (x0, x1, w, z0, z1, m, h) in enumerate(((1590, 1860, 150, 36, 86, CLAIR, (.5,)), (1610, 1830, 118, 86, 134, CLAIR, (.5,)), (1622, 1790, 96, 134, 176, MOYEN, (.5,)))): bloc(A, x0, x1, -w, w, z0, z1, 9, m, 140 + k * 7, 'hgdav', {}, tuple((c, q, .62) for c in 'gdav' for q in h), .62); garde(A, (x0 + 8, -w + 8, z1), (x0 + 8, w - 8, z1), 11, 44, .8)
    bloc(A, 1606, 1700, -150, 150, 176, 208, 8, CLAIR, 170, 'h', {}, (), .6); F = bout(A, 1606, -1); F.plaque(-140, 140, 184, 201, 2, SOMBRE, 0); [F.plaque(-136 + i * 19.6, -120 + i * 19.6, 186, 199, 3, VITRE if i % 5 else FONCE, 0) for i in range(14)]; [(lambda G: [G.plaque(1614 + i * 20, 1630 + i * 20, 186, 199, 3, VITRE if i % 3 else FONCE, 0) for i in range(4)])(paroi(A, s * 150, s)) for s in (1, -1)]
    A.tour((1740, 0, 176), (0, 0, 1), [(0, 30), (26, 26), (30, 14)], MOYEN, 14); parabole(A, (1740, 0, 214), (-.6, .3, .8), 40, 14, 22, nerv=8); [mat_radio(A, p, q, 3) for p, q in (((1680, 60, 208), (1684, 62, 300)), ((1680, -60, 208), (1684, -62, 280)), ((1800, 70, 134), (1806, 74, 250)))]; dome_radar(A, (1800, -70, 134), 17); A.boite(1840, 1930, -70, 70, 36, 62, MOYEN, 1); [A.tour((1866 + i * 34, 0, 62), (0, 0, 1), [(0, 14), (5, 14), (6, 11), (3, 10)], FONCE, 14) for i in (0, 1)]
    # ventre
    bloc(A, 420, 1640, -110, 110, -240, -214, 12, MOYEN, 180, 'b', {}, (), .72); [A.boite(x, x + 26, -128, 128, -250, -214, CLAIR, .8) for x in range(470, 1640, 230)]
    texte(A, mot, (1860, 251, -58), (-1, 0, 0), 26, 120, 3, BLANC); texte(A, mot, (1740, -251, -58), (1, 0, 0), 26, 120, 3, BLANC)
