"""Tourelle a faisceau plasma asgard : fut blinde, tete orientable a deux rails, emetteur bleu discret, condensateurs."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 460}
JEU = {'unites': ['tauri_orbital_turret_plasma'], 'k': .13, 'armes': [[(-1080, 0, 520), (-1080, 90, 520), (-1080, -90, 520)], [(-560, 0, -170), (0, 560, -170), (0, -560, -170)]]}


def construire():
    A = Acier(); A.miroir = False
    # base et fut
    B = pile(A, (0, 0, -1060), (0, 0, 1), [(0, 300), (40, 470), (150, 470), (190, 400)], 8, CLAIR, .8); [(peau2(B[1][i], 500 + i, t=.9), B[0][i].plaque(20, B[0][i].L - 10, 30, B[0][i].H - 30, 4, MOYEN, .5)) for i in range(8)]; A.tour((0, 0, -1060), (0, 0, -1), [(0, 260), (30, 240), (34, 150), (80, 130)], MOYEN, 20)
    A.tour((0, 0, -880), (0, 0, 1), [(0, 250), (330, 250)], SOMBRE, 16)
    for i in range(16): t = math.pi / 8 * i; c, s = math.cos(t), math.sin(t); tuyau(A, [(262 * c, 262 * s, -870), (262 * c, 262 * s, -560)], 13 if i % 4 == 0 else 8, (METAL, MOYEN, METAL, BLANC)[i % 4], 8, 110)
    for i in range(4): A.poser(45 + 90 * i); A.prisme([(-450, -30, -880), (-380, -30, -880), (-470, -30, -560), (-560, -30, -560)], (0, 60, 0), CLAIR, 1); A.tige((-410, 0, -860), (-300, 0, -600), 15, METAL, 10); feu(A, (-452, 0, -876), 6)
    A.libre()
    B = pile(A, (0, 0, -580), (0, 0, 1), [(0, 440), (70, 560), (560, 560), (640, 480), (690, 480)], 8, CLAIR, .9)
    for i in range(8):
        W = lambda F: Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900)); F = W(B[1][i]); L = (F.H * .1, F.H * .9); axe = i % 2 == 1; peau2(F, 520 + i, sauf=((F.L * .16, F.L * .84, F.H * .16, F.H * .84),) + tuple((8, F.L - 8, y - 6, y + 6) for y in L)); [fenetres(F, 14, F.L - 14, y, graine=i * 3 + int(y), plein=.5) for y in L]
        if not axe: F.cadre(F.L * .17, F.L * .83, F.H * .18, F.H * .82, 14, 12, MOYEN, SOMBRE, 0); [F.plaque(F.L * .22 + j * 34, F.L * .22 + j * 34 + 22, F.H * .24, F.H * .76, 11, METAL if j % 3 else MOYEN, 0) for j in range(int(F.L * .56 / 34))]; F.plaque(F.L * .2, F.L * .8, F.H * .49, F.H * .51, 14, BLEU, 0)
        peau2(W(B[0][i]), 540 + i, n=2); F = W(B[2][i]); F.plaque(14, F.L - 14, 14, F.H - 12, 4, MOYEN, .6)
    for a in (0, 90, 180, 270): A.poser(a); A.boite(-560, -500, -130, 130, -300, -40, MOYEN, 1); A.tour((-556, 0, -170), (-1, 0, 0), [(0, 112), (18, 112), (24, 98), (24, 84), (6, 80)], CLAIR, 28, .8); A.tour((-556, 0, -170), (-1, 0, 0), [(4, 81), (12, 60), (18, 26), (19, 6)], SOMBRE, 24); A.tour((-556, 0, -170), (-1, 0, 0), [(16, 30), (24, 22), (27, 6)], BLEU, 18); [A.tige((-576, 94 * math.cos(t), -170 + 94 * math.sin(t)), (-588, 28 * math.cos(t), -170 + 28 * math.sin(t)), 4.6, METAL, 6) for t in (math.pi / 3 * j for j in range(6))]
    A.libre()
    # tete orientable
    A.tour((0, 0, 110), (0, 0, 1), [(0, 400), (22, 400), (26, 372), (70, 372)], MOYEN, 36, .8); A.tour((0, 0, 178), (0, 0, 1), [(0, 330), (30, 330)], SOMBRE, 32); [A.tour((372 * math.cos(t), 372 * math.sin(t), 134), (0, 0, 1), [(0, 9), (10, 9)], METAL, 6) for t in (math.pi / 12 * i for i in range(24))]
    bloc(A, -300, 340, -250, 250, 206, 700, 74, CLAIR, 560, 'hgdv', {'v': ((80, 270, 90, 400),)}, (('g', .84, .5), ('d', .84, .5), ('v', .92, .5))); bloc(A, 336, 470, -180, 180, 280, 620, 40, MOYEN, 565, 'hgd'); G = bout(A, 471, 1); G.cadre(-140, 140, 320, 580, 10, 12, MOYEN, SOMBRE, 0); [G.plaque(-124, 124, z, z + 14, 9, METAL, 0) for z in range(336, 566, 28)]
    for s in (1, -1): F = paroi(A, 251 * s, s); F.cadre(-180, 180, 330, 540, 16, 12, MOYEN, SOMBRE, 0); [A.tour((-130 + j * 65, 250 * s, 435), (0, s, 0), [(0, 27), (24, 27), (28, 20)], METAL, 16) for j in range(5)]; F.plaque(-150, 150, 552, 558, 14, BLEU, 0); tuyau(A, [(-250, 262 * s, 300), (250, 262 * s, 300), (330, 230 * s, 330), (400, 180 * s, 330)], 11, MOYEN, 8, 90)
    # rails d emission
    for s in (1, -1):
        A.enfilade([(-1070, [(s * 60, 452), (s * 118, 462), (s * 118, 578), (s * 60, 588)]), (-1020, [(s * 52, 430), (s * 150, 446), (s * 150, 594), (s * 52, 610)]), (-290, [(s * 52, 390), (s * 210, 410), (s * 210, 630), (s * 52, 650)])], CLAIR, 1); F = Paroi(A, (-1016, s * 150, 448), (-300, s * 209, 412), (-300, s * 209, 628), (-1016, s * 150, 592), (-600, s * 9000, 520)); peau2(F, 570 + s, sauf=((60, F.L - 60, F.H * .42, F.H * .58),)); F.cadre(60, F.L - 60, F.H * .43, F.H * .57, 6, 4, MOYEN, SOMBRE, 0); [F.plaque(76 + j * 40, 100 + j * 40, F.H * .46, F.H * .54, 5, METAL, 0) for j in range(int((F.L - 150) / 40))]
        T = Paroi(A, (-1016, s * 56, 611), (-300, s * 56, 650), (-300, s * 206, 634), (-1016, s * 146, 597), (-600, 0, 9000)); T.plaque(20, T.L - 20, 8, T.H - 10, 3, MOYEN, .5); [A.boite(x - 15, x + 15, min(s * 44, s * (120 + (x + 1000) * .08)), max(s * 44, s * (120 + (x + 1000) * .08)), 420 - (x + 1000) * .03, 620 + (x + 1000) * .05, MOYEN, 1) for x in (-960, -780, -600, -420)]
    A.tour((-290, 0, 520), (-1, 0, 0), [(0, 62), (60, 62), (70, 44), (640, 30)], METAL, 18, .6); [A.tour((-350 - x, 0, 520), (-1, 0, 0), [(0, 50), (6, 54), (26, 54), (32, 50)], MOYEN if j % 2 else BLEU, 20) for j, x in enumerate(range(20, 560, 60))]; A.tour((-920, 0, 520), (-1, 0, 0), [(0, 34), (30, 40), (60, 28), (76, 8)], BLEU, 18)
    # toit de la tete
    bloc(A, -40, 260, -150, 150, 700, 770, 16, MOYEN, 580, 'hgdav', {}, (('a', .6, .6), ('g', .6, .6), ('d', .6, .6))); poutre(A, (140, 60, 770), (140, 60, 870), 40, 50, 3.2); parabole(A, (130, 60, 905), (-.7, .2, .7), 106, 36, 28, nerv=12); [mat_radio(A, p, q, 4.6) for p, q in (((180, -90, 770), (200, -110, 1050)), ((40, -110, 770), (30, -130, 930)), ((420, 140, 620), (440, 190, 860)))]; [feu(A, p, 6) for p in ((-1060, 96, 588), (-1060, -96, 588), (440, 0, 622))]
    texte(A, 'SGC', (-120, -255, 596), (1, 0, 0), 40, 130, 1.8, BLANC); return A
