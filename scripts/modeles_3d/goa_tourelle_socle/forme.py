"""Tourelle lourde Goa'uld (vaisseau-mere d'Heru'ur) : socle tournant, pose sur les disques de la coque. Avant vers -X. Le canon double est dans goa_tourelle_canon ; pivot : PIVOT."""
import sys, os; ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [ICI, os.path.join(ICI, 'goa_sphere')]
from outils import *
COPIES = []
PIVOT = (-6, 0, 27)


def construire():
    A = Acier(); A.miroir = True; Z = (0, 0, 1); A.tour((0, 0, 0), Z, [(-8, 43), (5, 43), (9, 39), (9, 33)], CLAIR, 8, .6); A.tour((0, 0, 8), Z, [(0, 35), (3.5, 35), (3.5, 31)], OR, 32); A.tour((0, 0, 9), Z, [(0, 32), (9, 31), (18, 26), (23, 17), (24, 6)], MOYEN, 20)
    for s in (1, -1):
        A.prisme([(-22, s * 20, 12), (14, s * 20, 12), (8, s * 20, 40), (-14, s * 20, 40)], (0, s * 6, 0), CLAIR, 1); A.tour((-6, s * 25, 27), (0, s, 0), [(0, 9), (3, 9), (5, 7)], OR, 14); A.prisme([(-14, s * 26, 14), (6, s * 26, 14), (4, s * 26, 18), (-12, s * 26, 18)], (0, s * 2, 0), FONCE, 0)
        for i in range(4): A.boite(12 + i * 5, 15 + i * 5, min(s * 6, s * 20), max(s * 6, s * 20), 14, 34 - i * 4, FONCE if i % 2 else MOYEN, .4)
    A.boite(10, 34, -6, 6, 10, 30, CLAIR, 1); A.boite(34, 36, -3, 3, 16, 22, JAUNE, 0)
    for i in range(8): t = rad(45 * i + 22.5); A.boite(39.5 * C(t) - 3, 39.5 * C(t) + 3, 39.5 * Sn(t) - 3, 39.5 * Sn(t) + 3, 5, 11, BRONZE, .4)
    return A


import forme_goa as _g
HABIT = {**_g.HABIT, 'tuile': 260, 'hublots': False}
