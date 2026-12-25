"""Batterie orbitale Mark VIII : deux blocs de lancement verticaux, trappes ouvertes sur les missiles, radars plats, ailes solaires."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 460}
C, NX, NY = 74, 9, 6; O = {1: ((1, 1), (2, 4), (4, 0), (5, 3), (7, 5), (7, 2)), -1: ((0, 4), (3, 1), (3, 4), (6, 2), (8, 0), (7, 4))}; cel = lambda i, j: (-330 + i * C, -((NY - 1) / 2) * C + j * C + (10 if j >= NY / 2 else -10))
JEU = {'unites': ['tauri_orbital_turret_missile'], 'k': .11, 'armes': [[[*cel(i, j), 300 * s] for i, j in O[s][q::2]] for s in (1, -1) for q in (0, 1)]}


def construire():
    A = Acier(); A.miroir = False
    bloc(A, -420, 330, -270, 270, -230, 230, 40, CLAIR, 1, 'gd', {'g': ((90, 300, 90, 330), (480, 700, 60, 300)), 'd': ((90, 300, 90, 330), (480, 700, 60, 300))}, (('g', .94, .4), ('d', .94, .4))); A.boite(326, 372, -210, 210, -170, 170, SOMBRE, 0); bloc(A, 368, 590, -230, 230, -190, 190, 40, MOYEN, 2, 'hbgdv', {'v': ((90, 370, 80, 300),)}, (('g', .6, .5), ('d', .6, .5), ('h', .2, .4)))
    for s in (1, -1):
        A.boite(-396, 306, -256, 256, min(226 * s, 262 * s), max(226 * s, 262 * s), MOYEN, 1); T = plan(A, 262 * s, s); T.plaque(-390, 300, -250, 250, 2, FONCE, 0); T.plaque(-390, 300, -9, 9, 7, MOYEN, 0)
        for i in range(NX):
            for j in range(NY):
                x, y = cel(i, j); a = C / 2 - 4
                if (i, j) in O[s]:
                    T.cadre(x - a, x + a, y - a, y + a, 10, 6, CLAIR, SOMBRE, 0); z = 262 * s; A.tour((x, y, z), (0, 0, s), [(0, 21), (6, 21), (22, 16), (36, 7), (42, 1.5)], BLANC, 14); A.tour((x, y, z), (0, 0, s), [(2, 21.8), (6, 21.8)], ORANGE, 14); A.prisme([(x + a, y - a, z + 8 * s), (x + a, y + a, z + 8 * s), (x + a + 14, y + a, z + (8 + 2 * a) * s), (x + a + 14, y - a, z + (8 + 2 * a) * s)], (5, 0, 0), CLAIR, 0)
                else: T.plaque(x - a, x + a, y - a, y + a, 8, CLAIR if (i * 3 + j) % 7 else MOYEN, .5); T.plaque(x - a * .6, x + a * .6, y - a * .6, y + a * .6, 10, CLAIR if (i + j) % 5 else FONCE, .4); T.plaque(x + a * .8, x + a, y - a * .5, y + a * .5, 11, METAL, 0)
    for s in (1, -1): F = paroi(A, 270 * s, s); panneau_radar(A, F, -330, -130, -140, 100); [F.cadre(60 + q * 74, 126 + q * 74, -160, 60, 9, 6, MOYEN, SOMBRE, 0) for q in range(3)]; [F.plaque(68 + q * 74, 118 + q * 74, z, z + 12, 6, METAL, 0) for q in range(3) for z in range(-150, 50, 22)]
    F = bout(A, -420, -1); peau2(Paroi(A, (-420, -226, -226), (-420, 226, -226), (-420, 226, 226), (-420, -226, 226), (-9e4, 0, 0)), 9, sauf=((130, 320, 130, 320),)); panneau_radar(A, F, -90, 90, -90, 90); [(A.tour((-420, y, z), (-1, 0, 0), [(0, 26), (22, 26), (22, 20), (12, 17)], MOYEN, 14), A.tour((-430, y, z), (-1, 0, 0), [(0, 18), (8, 6)], SOMBRE, 12)) for y, z in ((-160, 150), (160, 150), (-160, -150), (160, -150))]
    G = bout(A, 590, 1); G.plaque(-140, 140, -110, 110, 8, FONCE, 1); [A.tour((594, y, z), (1, 0, 0), [(0, 40), (18, 40), (26, 28), (86, 56), (86, 49), (32, 18)], METAL, 20) for y in (-70, 70) for z in (-54, 54)]
    for s in (1, -1):
        A.boite(-120, 80, min(266 * s, 330 * s), max(266 * s, 330 * s), -60, 60, MOYEN, 1) if False else None; poutre(A, (-30, 268 * s, 0), (-30, 440 * s, 0), 84, 86, 5.4); poutre(A, (-320, 440 * s, 0), (260, 440 * s, 0), 50, 97, 4.6); A.boite(-90, 30, 440 * s - 44, 440 * s + 44, -40, 40, MOYEN, 1); [aile(A, x, 466 * s, s, 1440, 400, 4, .25) for x in (-250, 190)]; [fusees(A, (x, 440 * s, -46), (0, 0, -1), 11) for x in (-310, 250)]
        radiateur(A, (480, 130 * s, 186), (0, .5 * s, 1), (1, 0, 0), 300, 170, 11, 5, BLANC); radiateur(A, (480, 130 * s, -186), (0, .5 * s, -1), (1, 0, 0), 300, 170, 11, 5, BLANC)
    poutre(A, (540, 0, 186), (540, 0, 420), 40, 58, 3); parabole(A, (530, 0, 460), (-.8, 0, .6), 130, 44, 28, nerv=12); [mat_radio(A, p, q, 4.4) for p, q in (((560, 170, 186), (590, 240, 640)), ((560, -170, 186), (590, -210, 520)), ((560, 170, -186), (590, 240, -600)), ((560, -170, -186), (590, -240, -480)))]
    texte(A, 'MARK VIII', (-40, -274, 104), (1, 0, 0), 32, 170, 1.6, BLANC); texte(A, 'MARK VIII', (130, 274, 104), (-1, 0, 0), 32, 170, 1.6, BLANC); return A
