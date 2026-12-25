"""Relais de boucliers : noyau a condensateurs, emetteurs haut et bas, anneau de focalisation en treillis blinde, quatre ailes solaires."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 460}
JEU = {'unites': ['tauri_orbital_shield_regenerator'], 'k': .13, 'armes': []}


def construire():
    A = Acier(); A.miroir = False; W = lambda F: Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900))
    A.tour((0, 0, -240), (0, 0, 1), [(0, 196), (480, 196)], SOMBRE, 20)
    for i in range(16): t = math.pi / 8 * i; c, s = math.cos(t), math.sin(t); A.tour((236 * c, 236 * s, -190), (0, 0, 1), [(0, 24), (8, 32), (372, 32), (380, 24)], (METAL, MOYEN)[i % 2], 12); [A.tour((236 * c, 236 * s, z), (0, 0, 1), [(0, 34), (10, 34)], FONCE if z else BLEU, 12) for z in (-120, 0, 110)] if i % 2 == 0 else None
    for s in (1, -1):
        B = pile(A, (0, 0, 190 * s), (0, 0, s), [(0, 300), (30, 330), (250, 330), (300, 280)], 8, CLAIR, .9)
        for i in range(8): F = W(B[1][i]); L = (F.H * .3, F.H * .72); peau2(F, 800 + i + 20 * (s > 0), sauf=tuple((8, F.L - 8, y - 6, y + 6) for y in L)); [fenetres(F, 12, F.L - 12, y, graine=i * 3 + int(y) + s, plein=.5) for y in L]; F = W(B[2][i]); F.plaque(10, F.L - 10, 8, F.H - 6, 3, MOYEN, .5)
        # emetteur : coupole a segments, griffes fines
        A.tour((0, 0, 490 * s), (0, 0, s), [(-4, 270), (24, 270), (30, 250), (30, 226), (10, 220)], MOYEN, 40, .8); A.tour((0, 0, 490 * s), (0, 0, s), [(8, 221), (50, 200), (92, 150), (112, 84), (118, 60)], SOMBRE, 36); A.tour((0, 0, 490 * s), (0, 0, s), [(108, 66), (124, 50), (134, 24), (136, 6)], BLEU, 24)
        for i in range(12): t = math.pi / 6 * i; c, d = math.cos(t), math.sin(t); P = [(222, 504), (202, 546), (152, 588), (86, 610)]; [A.tige((r0 * c, r0 * d, z0 * s), (r1 * c, r1 * d, z1 * s), 5.6, CLAIR if i % 3 else MOYEN, 6) for (r0, z0), (r1, z1) in zip(P, P[1:])]
        A.tour((0, 0, 548 * s), (0, 0, s), [(0, 206), (6, 206), (6, 196), (0, 196)], BLEU, 36, 0, None, True); [mat_radio(A, (270 * math.cos(t), 270 * math.sin(t), 500 * s), (300 * math.cos(t), 300 * math.sin(t), (740 + 60 * (i % 2)) * s), 4) for i, t in enumerate((.7, 2.4, 4.1))]
    # anneau de focalisation
    n = 24; R = tore(A, (0, 0, 0), (0, 0, 1), 720, 74, 84, n, .24, b=.8, mats=[MOYEN, CLAIR, CLAIR, CLAIR, MOYEN, CLAIR, FONCE, CLAIR])
    for i in range(n):
        F = R['ext'][i]; F.plaque(5, F.L - 5, 5, F.H - 5, 3, CLAIR if i % 6 else MOYEN, .5); F.plaque(20, F.L - 20, F.H * .44, F.H * .56, 5, BLEU if i % 3 == 1 else FONCE, 0); H = R['haut'][i]; semer(H, 8, H.L - 8, 4, H.H - 4, 3, i, (14, 50), (8, 22), (MOYEN, CLAIR, FONCE, METAL)); t = 2 * math.pi * i / n; c, d = math.cos(t), math.sin(t); i % 2 == 0 and A.boite(-1, 1, -1, 1, -1, 1, FONCE, 0) if False else None; A.poser(math.degrees(t)); A.boite(674, 768, -13, 13, -52, 52, MOYEN, .8); i % 3 == 0 and feu(A, (724, 0, 52), 5); A.libre()
    for i in range(4):
        A.poser(90 * i); [poutre(A, (-326, 0, z), (-684, 0, z * .3), 46, 72, 4) for z in (110, -110)]; A.boite(-690, -330, -16, 16, -12, 12, MOYEN, 1); tuyau(A, [(-300, 24, 30), (-690, 24, 12)], 8, BLANC, 8, 80); tuyau(A, [(-300, -24, 30), (-690, -24, 12)], 6, METAL, 6, 80)
        bloc(A, -880, -760, -110, 110, -56, 56, 16, MOYEN, 840 + i, 'hbgda', {}, (('g', .6, .5), ('d', .6, .5))); A.poser(90 * i + 90); [aile(A, x, 856, 1, 760, 300, 3, .3) for x in (-172, 172)]; A.boite(-190, 190, 846, 862, -14, 14, MOYEN, .8)
        A.poser(90 * i + 45); [barre(A, (-320, 0, z), (-686, 0, z * .1), 6, METAL, 6) for z in (150, -150)]; fusees(A, (-776, 0, 0), (-1, 0, 0), 12); radiateur(A, (-326, 0, 300), (-.5, 0, .3), (0, 1, 0), 190, 150, 8, 5, BLANC)
    A.libre(); return A
