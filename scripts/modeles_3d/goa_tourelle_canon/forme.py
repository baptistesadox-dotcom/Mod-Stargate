"""Canon double de la tourelle lourde d'Heru'ur, inspire des lances Jaffa : fut, bulbe a petales, coeur incandescent. Origine au pivot, avant vers -X."""
import sys, os; ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [ICI, os.path.join(ICI, 'goa_sphere')]
from outils import *
COPIES = []
BOUCHES = [(-112, 9.5, 0), (-112, -9.5, 0)]


def construire():
    A = Acier(); A.miroir = True; X = (-1, 0, 0); A.boite(-16, 13, -18, 18, -8, 9, MOYEN, 1.4); A.boite(-24, -15, -15, 15, -6, 7, CLAIR, 1); A.boite(-12, 9, -11, 11, 9, 12, FONCE, .6)
    for s in (1, -1):
        y = 9.5 * s; A.tour((-14, y, 0), X, [(0, 7.2), (18, 7.2), (20, 5.6), (50, 5.0)], METAL, 14); A.tour((-14, y, 0), X, [(26, 5.7), (26, 6.9), (30, 6.9), (30, 5.6)], OR, 14, ouvert=True); A.tour((-14, y, 0), X, [(42, 5.3), (42, 6.4), (45, 6.4), (45, 5.2)], OR, 14, ouvert=True)
        A.tour((-14, y, 0), X, [(49, 5.0), (55, 7.6), (66, 9.4), (78, 8.8), (90, 6.0), (97, 3.8)], BRONZE, 12)
        for i in range(4):   # petales de la lance
            t = rad(90 * i + 45); d = Vector((0, C(t), Sn(t))); n = Vector((0, -Sn(t), C(t))); o = Vector((-14, y, 0)); P = lambda x, r, k: o + Vector((-x, 0, 0)) + d * r + n * k; A.empiler([[P(54, 6.8, -1.5), P(54, 6.8, 1.5), P(54, 8.6, 1.2), P(54, 8.6, -1.2)], [P(68, 8.8, -2.1), P(68, 8.8, 2.1), P(68, 11.2, 1.6), P(68, 11.2, -1.6)], [P(92, 5.0, -1.3), P(92, 5.0, 1.3), P(92, 7.0, .9), P(92, 7.0, -.9)], [P(101, 3.0, -.7), P(101, 3.0, .7), P(101, 4.2, .5), P(101, 4.2, -.5)]], OR, .3)
        A.tour((-14, y, 0), X, [(95, 3.6), (99, 2.6), (101, .8)], JAUNE, 10)
    return A


import forme_goa as _g
HABIT = {**_g.HABIT, 'tuile': 200, 'hublots': False}
