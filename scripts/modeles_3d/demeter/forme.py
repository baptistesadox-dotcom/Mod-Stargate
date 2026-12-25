"""Demeter, navire logistique : meme coque que le Midas ; cuves, raffinerie de bord et modules de colonie a la place des conteneurs."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from cargo import *
PD = [(1500, 0, 74), (1290, 196, 66), (1290, -196, 66)]


def cylindre(A, x0, x1, y, z, r, mat):
    A.tour((x0, y, z), (1, 0, 0), [(0, r * .3), (r * .12, r * .66), (r * .36, r * .93), (r * .6, r), (x1 - x0 - r * .6, r), (x1 - x0 - r * .36, r * .93), (x1 - x0 - r * .12, r * .66), (x1 - x0, r * .3)], mat, 24); n = max(2, round((x1 - x0) / 70)); [A.tour((x0 + r * .6 + (x1 - x0 - r * 1.2) * i / n, y, z), (1, 0, 0), [(-3, r * 1.03), (3, r * 1.03)], METAL, 24) for i in range(n + 1)]; [A.boite(x0 + (x1 - x0) * q - 12, x0 + (x1 - x0) * q + 12, y - r * .8, y + r * .8, -72, z - r * .3, MOYEN, 0) for q in (.22, .78)]


def construire():
    A = Acier(); coque(A, 'DEMETER'); A.miroir = True
    # avant : quatre grandes cuves
    for i in range(2): x = X0 + 18 + i * PAS * 1.5; cylindre(A, x, x + PAS * 1.5 - 24, 140, 6, 78, BLANC); tuyau(A, [(x + 110, 140, 84), (x + 110, 140, 98), (x + 110, 24, 98), (x + 110, 24, 62)], 5, METAL, 8); A.tour((x + 110, 140, 80), (0, 0, 1), [(0, 16), (8, 16), (10, 12)], MOYEN, 12)
    # milieu : raffinerie (colonnes, echangeurs, tuyauterie, radiateurs)
    a = X0 + 3 * PAS; A.boite(a + 18, a + 2 * PAS - 10, 44, 244, -70, -40, MOYEN, .8); A.boite(a + 30, a + 150, 56, 150, -40, 26, CLAIR, .8); F = paroi(A, 150, 1); peau2(Paroi(A, (a + 30, 150, -40), (a + 150, 150, -40), (a + 150, 150, 26), (a + 30, 150, 26), (a, 900, 0)), 300, t=.6); T = plan(A, 26, 1); blindage(T, a + 32, a + 148, 58, 148, 301, (20, 50), (12, 26), (1, 4))
    for x, y, r, h, m in ((a + 60, 200, 24, 150, BLANC), (a + 116, 206, 19, 124, METAL), (a + 214, 90, 27, 158, BLANC), (a + 276, 96, 20, 118, CLAIR), (a + 214, 176, 20, 126, METAL), (a + 270, 190, 25, 104, BLANC)): A.tour((x, y, -42), (0, 0, 1), [(0, r * 1.2), (8, r * 1.2), (9, r), (h - r * .5, r), (h - r * .1, r * .7), (h, r * .2)], m, 16); [A.tour((x, y, -42 + h * q), (0, 0, 1), [(-2, r * 1.12), (2, r * 1.12)], MOYEN, 16) for q in (.3, .6, .86)]; barre(A, (x + r * 1.1, y, -40), (x + r * 1.1, y, h - 50), 1.6, METAL, 4)
    [tuyau(A, P, r, m, 8, 60) for P, r, m in (([(a + 60, 200, 92), (a + 60, 200, 104), (a + 116, 206, 104), (a + 116, 206, 70)], 4, METAL), ([(a + 214, 90, 108), (a + 214, 90, 124), (a + 276, 96, 124), (a + 276, 96, 70)], 4.4, ORANGE), ([(a + 116, 206, 0), (a + 214, 176, 0), (a + 270, 190, 0)], 6, METAL), ([(a + 60, 200, -12), (a + 60, 236, -12), (a + 300, 236, -12), (a + 300, 190, -12)], 5, BLANC), ([(a + 150, 100, 10), (a + 214, 100, 10)], 7, MOYEN))]; [radiateur(A, (a + 30 + i * 28, 104, 26), (0, 0, 1), (0, 1, 0), 60, 84, 4, 5) for i in range(4)]
    # arriere : modules de colonie, vehicules, grue
    b = X0 + 5 * PAS; [module_vie(A, (x0, y, z), (x1, y, z), 40, 7 + i, BLANC if i % 2 else CLAIR) for i, (x0, x1, y, z) in enumerate(((b + 18, b + 2 * PAS - 14, 92, -28), (b + 18, b + 2 * PAS - 14, 192, -28)))]; [A.boite(x, x + 10, 48, 240, -70, -44, MOYEN, 0) for x in (b + 60, b + 170, b + 280)]; bloc(A, b + 30, b + 150, 52, 160, 14, 50, 8, CLAIR, 310, 'hgdav', {}, (('g', .5, .6),), .6)
    [caisse(A, X0 + 17 + 7 * PAS, 44 + j * 66, -69 + k * 54, 146, 62, 52, (CLAIR, ORANGE, MOYEN, BLANC, FONCE, CLAIR)[j * 2 + k], j * 3 + k, j == 2) for j in range(3) for k in range(2)]
    A.miroir = False; x = a - 6; A.tour((x, 0, 56), (0, 0, 1), [(0, 26), (18, 26), (20, 18)], MOYEN, 16); treillis(A, (x, 0, 74), (x, 0, 150), 20, 24, 2, ORANGE); treillis(A, (x - 60, -28, 158), (x + 250, 110, 158), 18, 24, 1.8, ORANGE); A.boite(x - 80, x - 44, -48, -14, 146, 172, FONCE, 1); barre(A, (x, 0, 150), (x, 0, 196), 3, ORANGE); [barre(A, (x, 0, 196), q, 1.2, METAL, 4) for q in ((x + 200, 88, 164), (x - 56, -26, 164))]; barre(A, (x + 215, 95, 154), (x + 215, 95, 100), 1.2, METAL, 4)
    for x, y, z in PD: A.boite(x - 34, x + 34, y - 34, y + 34, min(56, z - 20), z, MOYEN, .8); tourelle_pd(A, (x, y, z), 1, 0, .9)
    return A
