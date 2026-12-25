"""Hera, croiseur atelier : silhouette d'origine (bloc arriere, quatre longs bras vers l'avant). Unite = 0,125 unite de jeu. X : 0 (antennes) a 2155 ; Z = 0 : axe."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from bastion import *
HABIT = {**HABIT, 'tuile': 460}
D = 306   # distance des bras a l'axe, en Y et en Z
LOURD = [(1560, 0, 262), (1560, 0, -262)]; PD = [(1960, 0, 250), (1840, 262, 0), (1840, -262, 0)]


def bras_long(A, sy, sz):
    """Un bras : poutre blindee a section losange, rail, chariot, tete d'outillage, antennes."""
    A.T = Matrix.Translation((0, sy * D, sz * D)) @ Matrix.Rotation(math.atan2(-sy, sz), 4, 'X') @ (Matrix.Scale(-1, 4, (0, 1, 0)) if sy < 0 else Matrix.Identity(4))   # +Z local : vers l'exterieur
    O = lambda x, w, z0, z1, k: (x, octo(-w, w, z0, z1, k)); fuselage(A, [O(1080, 40, -46, 46, 14), O(1500, 46, -52, 52, 16), O(1690, 46, -52, 52, 16), O(1740, 34, -36, 36, 12)], CLAIR, 200, .62, {2: (.5,), 6: (.5,)}); fuselage(A, [O(300, 34, -34, 40, 12), O(700, 36, -38, 42, 12), O(1082, 38, -42, 44, 13)], CLAIR, 240, .56, {2: (.62,), 6: (.62,)}, plein=.4)
    A.enfilade([O(1060, 46, -54, 54, 16), O(1096, 46, -54, 54, 16)], MOYEN, .8); [A.enfilade([O(x, 42 + (x > 1080) * 9, -48 - (x > 1080) * 9, 50 + (x > 1080) * 8, 14), O(x + 16, 42 + (x > 1080) * 9, -48 - (x > 1080) * 9, 50 + (x > 1080) * 8, 14)], MOYEN, .8) for x in (420, 580, 740, 900, 1230, 1370, 1610)]
    # rail interieur, chariots, bras de soudage
    [A.boite(320, 1420, y - 3, y + 3, -58, -40, METAL, 0) for y in (-16, 16)]; [A.boite(x, x + 8, -22, 22, -54, -44, FONCE, 0) for x in range(330, 1420, 44)]
    for x, h, c in ((520, 150, -60), (1000, 132, 70)): A.boite(x - 34, x + 34, -30, 30, -82, -52, ORANGE, .8); A.boite(x - 20, x + 20, -22, 22, -96, -80, FONCE, .8); bras_fin(A, [(x, 0, -92), (x + c, 0, -92 - h * .52), (x + c * .2, 0, -92 - h)], 11); projecteur(A, (x + 36, 18, -74), (.3, 0, -1), 5)
    [projecteur(A, (x, s * 22, -50), (0, 0, -1), 5) for x in (380, 660, 850, 1180, 1330) for s in (1, -1)]; [feu(A, (x, 0, 54), 4) for x in (340, 820, 1160)]
    # tete d'outillage
    A.enfilade([O(168, 26, -26, 30, 10), O(196, 48, -52, 52, 16), O(300, 48, -52, 52, 16), O(330, 38, -40, 42, 13)], CLAIR, 1); F = Face(A, (168, 0, 2), (0, 1, 0), (0, 0, 1)); F.n = Vector((-1, 0, 0)); F.plaque(-18, 18, -18, 18, 4, MOYEN, 0); A.tour((164, 0, 2), (-1, 0, 0), [(0, 14), (8, 14), (10, 9), (28, 7), (30, 3)], METAL, 14); [mat_radio(A, (180, y, z), (q, y * 1.2, z * 1.1), 3.4) for y, z, q in ((18, 20, 0), (-18, 20, 60), (0, -18, 34))]; W = Paroi(A, (204, 48, -34), (292, 48, -34), (292, 48, 34), (204, 48, 34), (250, 900, 0)); vetir(W, 280, (.5,), .5, .8); W = Paroi(A, (204, -48, -34), (292, -48, -34), (292, -48, 34), (204, -48, 34), (250, -900, 0)); vetir(W, 281, (.5,), .5, .8)
    # attache au corps
    for x0, x1 in ((1440, 1520), (1610, 1690)): A.empiler([[(x0, -30, -170), (x1, -30, -170), (x1, 30, -170), (x0, 30, -170)], [(x0 - 10, -36, -46), (x1 + 10, -36, -46), (x1 + 10, 36, -46), (x0 - 10, 36, -46)]], CLAIR, 1); [A.tour((x0 - 6 + (x1 - x0 + 12) * q, 0, -108), (0, 0, 1), [(-40, 9), (0, 9), (0, 6), (50, 6)], METAL, 10) for q in (0, 1)]
    A.libre()


def corps(A):
    A.miroir = False; Q = lambda x, a, k: (x, octo(-a, a, -a, a, k)); fuselage(A, [Q(1400, 214, 60), Q(1440, 238, 66), Q(1880, 238, 66), Q(2030, 214, 62), Q(2076, 170, 54)], CLAIR, 20, .8, {i: (.2, .4, .62, .82) for i in (2, 6)}, plein=.55)
    # ceintures
    [A.enfilade([Q(x, 247, 69), Q(x + 22, 247, 69)], MOYEN, 1) for x in (1700, 1866)]
    # atelier ouvert vers l'avant : cadre, fond eclaire, passerelles, portique
    A.empiler([[(x, y, z) for y, z in octo(-a, a, -a, a, k)] for x, a, k in ((1400, 208, 58), (1372, 200, 56), (1372, 150, 40), (1470, 146, 38))], CLAIR, 1, mats=[CLAIR, MOYEN, MOYEN, CLAIR, SOMBRE]); F = bout(A, 1470, -1); F.plaque(-138, 138, -138, 138, 2, FONCE, 0); blindage(F, -134, 134, -96, 134, 60, (30, 70), (18, 40), (2, 8), mat=MOYEN); [F.plaque(y, y + 44, 118, 126, 12, JAUNE, 0) for y in (-120, -58, 14, 76)]; [F.plaque(y, y + 44, -30, -24, 12, JAUNE, 0) for y in (-120, 76)]; F.cadre(-50, 50, -110, -10, 10, 7, MOYEN, SOMBRE, 0)
    [A.boite(1380, 1468, -146, 146, z - 4, z, FONCE, 0) for z in (-112, 34)]; [garde(A, (1384, -142, z), (1384, 142, z), 14, 40, 1) for z in (-112, 34)]; [barre(A, (1392, y, -112), (1392, y, 144), 4, METAL) for y in (-128, 128)]; barre(A, (1392, -140, 104), (1392, 140, 104), 6, ORANGE); A.boite(1380, 1404, -20, 20, 86, 116, ORANGE, .8); barre(A, (1392, 0, 86), (1392, 0, 10), 1.6, METAL, 4)
    F = bout(A, 1372, -1); [F.plaque(y, y + 60, s * 176 - 6, s * 176 + 6, 3, ORANGE if i % 2 else FONCE, 0) for s in (1, -1) for i, y in enumerate(range(-150, 150, 60))]; [projecteur(A, (1366, s * 176, t * 150), (-1, 0, 0), 9) for s in (1, -1) for t in (1, 0, -1)]
    # dessus : passerelle de commandement, equipements
    bloc(A, 1690, 1900, -96, 96, 236, 292, 16, CLAIR, 80, 'hgdav', {}, tuple((c, .5, .65) for c in 'gdv'), .7); bloc(A, 1716, 1846, -70, 70, 292, 334, 10, CLAIR, 90, 'h', {}, (), .6); F = bout(A, 1716, -1); F.plaque(-62, 62, 303, 324, 2, SOMBRE, 0); [F.plaque(-58 + i * 19.6, -42 + i * 19.6, 305, 322, 3, VITRE if i % 4 else FONCE, 0) for i in range(6)]; [(lambda G: [G.plaque(1726 + i * 20, 1742 + i * 20, 305, 322, 3, VITRE if i % 3 else FONCE, 0) for i in range(5)])(paroi(A, s * 70, s)) for s in (1, -1)]
    parabole(A, (1800, 0, 372), (-.6, .3, .8), 42, 15, 22, nerv=8); A.tour((1800, 0, 334), (0, 0, 1), [(0, 16), (24, 8)], MOYEN, 10); [mat_radio(A, p, q, 3) for p, q in (((1840, 50, 334), (1844, 54, 450)), ((1840, -50, 334), (1844, -54, 420)))]; [dome_radar(A, (x, y, 236), 20) for x, y in ((1660, 120), (1920, -120))]
    # flancs : grues de reparation, plaques de rechange, nom
    for s in (1, -1):
        A.boite(1520, 1660, min(s * 236, s * 254), max(s * 236, s * 254), -96, -20, MOYEN, 1); F = paroi(A, s * 254, s); [F.plaque(1528 + i * 26, 1548 + i * 26, -88, -28, 3 + i % 3, CLAIR if i % 2 else ORANGE, 0) for i in range(5)]; texte(A, 'HERA', (1650, 238, 60) if s > 0 else (1500, -238, 60), (-s, 0, 0), 44, 150, 4, BLANC)
    # moteurs
    F = bout(A, 2076, 1); blindage(F, -160, 160, -44, 44, 95, (24, 60), (16, 30), (2, 6), mat=MOYEN)
    for y in (-98, 98):
        for z in (-98, 98): A.tour((2060, y, z), (1, 0, 0), [(0, 76), (18, 80), (26, 80), (30, 70)], MOYEN, 24, .8); tuyere(A, (2074, y, z), 64, 76, BLEU, 22)
    # armes
    for p, s in zip(LOURD, (1, -1)): A.tour((p[0], p[1], s * 234), (0, 0, s), [(0, 74), (26, 74), (30, 66)], CLAIR, 22, .8); tourelle_lourde(A, p, s, 0, .48, 2, 330, 5)
    for i, p in enumerate(PD):
        if i == 0: A.boite(p[0] - 40, p[0] + 40, -40, 40, 230, 250, MOYEN, .8); moyenne(A, p, 1, (-1, 0, 0), 1.0)
    for s in (1, -1): A.T = Matrix.Translation((1840, s * 250, 0)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'X'); A.boite(-40, 40, -40, 40, -14, 4, MOYEN, .8); moyenne(A, (0, 0, 4), 1, (-1, 0, 0), 1.0); A.libre()


def construire():
    A = Acier(); A.miroir = False; corps(A); [bras_long(A, sy, sz) for sy in (1, -1) for sz in (1, -1)]; return A
