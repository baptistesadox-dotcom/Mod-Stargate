"""Satellite de defense railgun : fut blinde, deux tourelles doubles, quatre defenses rapprochees, ailes solaires."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 420}
H, B, PD = (-20, 0, 214), (-20, 0, -214), [(-470, 300, 26, 0), (-470, -300, 26, 0), (430, 300, 26, 180), (430, -300, 26, 180)]
JEU = {'unites': ['tauri_orbital_defense_railgun'], 'k': .085, 'armes': [[b] for b in bouches(H, 1, 0, 1.25, 2, 330) + bouches(B, -1, 0, 1.25, 2, 330)] + [[bouche_pd(p[:3], 1, p[3], 1.2)] for p in PD]}


def construire():
    A = Acier(); A.miroir = False
    bloc(A, -430, 60, -170, 170, -150, 150, 46, CLAIR, 1, 'hbgdav', {'a': ((90, 160, 60, 240),)}, (('g', .5, .45), ('d', .5, .45))); A.boite(56, 104, -140, 140, -120, 120, SOMBRE, 0); [tuyau(A, [(50, y, z), (110, y, z)], 9, m, 8) for y, z, m in ((-144, 60, METAL), (-144, 10, ORANGE), (-144, -50, BLANC), (144, 60, METAL), (144, -10, BLANC), (144, -56, METAL), (60, 124, METAL), (-60, 124, METAL))]; bloc(A, 100, 470, -150, 150, -130, 130, 40, MOYEN, 2, 'hbgdv', {}, (('g', .62, .4), ('d', .62, .4)))
    for s in (1, -1):
        B8 = pile(A, (-20, 0, 146 * s), (0, 0, s), [(0, 176), (18, 176), (44, 150), (70, 150)], 8, MOYEN, .8); [F.plaque(6, F.L - 6, 8, F.H - 8, 3, CLAIR if i % 3 else MOYEN, .5) for i, F in enumerate(B8[2])]
    tourelle_lourde(A, H, 1, 0, 1.25, 2, 330, 5); tourelle_lourde(A, B, -1, 0, 1.25, 2, 330, 6)
    # nez : capteurs ; arriere : moteurs et radiateurs
    A.tour((-430, 0, 0), (-1, 0, 0), [(0, 78), (26, 78), (30, 66), (30, 58), (12, 54)], MOYEN, 22, .8); A.tour((-440, 0, 0), (-1, 0, 0), [(0, 55), (14, 46), (22, 26), (24, 4)], SOMBRE, 20); F = bout(A, -430, -1); [(A.tour((-430, y, z), (-1, 0, 0), [(0, 20), (20, 20), (20, 15), (10, 13)], MOYEN, 14), A.tour((-438, y, z), (-1, 0, 0), [(0, 14), (6, 5)], BLEU if y > 0 and z > 0 else SOMBRE, 12)) for y, z in ((100, 80), (-100, 80), (100, -80), (-100, -80))]
    [A.tour((470, y, z), (1, 0, 0), [(0, 30), (14, 30), (20, 22), (70, 44), (70, 38), (24, 14)], METAL, 18) for y in (-70, 70) for z in (-62, 62)]; A.boite(466, 490, -34, 34, -34, 34, MOYEN, 1)
    for s in (1, -1): [radiateur(A, (x, 0, s * 126), (0, .0, s), (0, 1, 0), 250, 190, 10, 5, BLANC) for x in (250, 330)]
    for s in (1, -1):
        poutre(A, (0, 160 * s, 0), (0, 300 * s, 0), 74, 70, 5); poutre(A, (-480, 300 * s, 0), (440, 300 * s, 0), 46, 92, 4.6); [A.boite(x - 46, x + 46, 300 * s - 40, 300 * s + 40, -30, 26, MOYEN, 1) for x in (-470, 430)]; T = plan(A, 24, 1); semer(T, -400, 380, 300 * s - 20, 300 * s + 6, 14, 4, (20, 60), (14, 34), (MOYEN, CLAIR, FONCE, METAL, ORANGE))
        for x in (-230, 190): aile(A, x, 326 * s, s, 1200, 330, 4, .28)
        fusees(A, (-470, 300 * s, -50), (0, 0, -1)); fusees(A, (430, 300 * s, -50), (0, 0, -1))
    for p in PD: tourelle_pd(A, p[:3], 1, p[3], 1.2)
    poutre(A, (380, 90, 126), (380, 90, 300), 30, 40, 2.4); parabole(A, (372, 90, 330), (-.6, .4, .7), 92, 31, 26, nerv=10); [mat_radio(A, p, q, 3.6) for p, q in (((420, -110, 120), (440, -160, 460)), ((420, -110, -120), (440, -160, -440)), ((400, 110, -120), (410, 200, -360)))]; texte(A, 'SGC', (-300, -174, 74), (1, 0, 0), 34, 104, 1.6, BLANC); texte(A, 'SGC', (-190, 174, 74), (-1, 0, 0), 34, 104, 1.6, BLANC); return A
