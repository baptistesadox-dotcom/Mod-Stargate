"""Relais de communications SGC : reflecteur principal a panneaux sur armature, deux antennes mobiles, corps de satellite, mat, ailes solaires."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 460}
JEU = {'unites': ['tauri_orbital_culture'], 'k': .13, 'armes': []}


def reflecteur(A, c, axe, r, prof, secteurs=32, anneaux=5):
    """Grande parabole : panneaux separes par des joints, armature arriere, cabine focale."""
    a, u, w = repere(axe); c = Vector(c); f = lambda x: prof * x * x; P = lambda t, x, h=0: c + (u * math.cos(t) + w * math.sin(t)) * r * x + a * (f(x) + h); X = [.12 + .88 * i / anneaux for i in range(anneaux + 1)]; q = random.Random(9); e = r * .008
    for k in range(anneaux):
        n = secteurs if k else secteurs // 2; g = .0035
        for i in range(n):
            t0, t1 = 2 * math.pi * i / n + g / X[k + 1], 2 * math.pi * (i + 1) / n - g / X[k + 1]; x0, x1 = X[k] + .003, X[k + 1] - .003; m = BLANC if q.random() < .97 else CLAIR; A.empiler([[P(t0, x0, e), P(t1, x0, e), P(t1, x1, e), P(t0, x1, e)], [P(t0, x0), P(t1, x0), P(t1, x1), P(t0, x1)]], m, 0, q.uniform(-.45, .45))
    for k, x in enumerate((.32, .56, .8, .985)):
        n = secteurs
        for i in range(n):
            t0, t1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; h = -r * .1 * (1 - x) - r * .035; barre(A, P(t0, x, h), P(t1, x, h), r * .0075, METAL); barre(A, P(t0, x, h), P(t0, x, -1), r * .005, METAL, 3); i % 2 == 0 and barre(A, P(t0, x, h), P(t1, min(1, x + .12), -1), r * .0045, METAL, 3)
    for i in range(secteurs // 2):
        t = 4 * math.pi * i / secteurs; L = [(.12, -r * .15), (.32, -r * .103), (.56, -r * .079), (.8, -r * .055), (.985, -r * .036)]; [barre(A, P(t, x0, h0), P(t, x1, h1), r * .009, MOYEN) for (x0, h0), (x1, h1) in zip(L, L[1:])]
    A.tour(c, a, [(-r * .24, r * .1), (-r * .2, r * .15), (-r * .02, r * .15), (0, r * .12)], MOYEN, 18, .8); z = c + a * prof * 2.3
    for i in range(4): t = math.pi / 4 + math.pi / 2 * i; p = P(t, .7, 3); [barre(A, p + d, z + d * .4, r * .008, METAL) for d in (u * r * .012, -u * r * .012)]
    A.tour(z, a, [(-r * .1, r * .02), (-r * .08, r * .05), (-r * .01, r * .055), (r * .05, r * .055), (r * .06, r * .03)], CLAIR, 14, .5); A.tour(z, a, [(-r * .13, r * .012), (-r * .1, r * .034)], METAL, 12); feu(A, z + a * r * .062, r * .007)


def construire():
    A = Acier(); A.miroir = False
    bloc(A, -200, 560, -210, 210, -190, 190, 56, CLAIR, 1, 'hbgdav', {}, (('g', .3, .4), ('d', .3, .4), ('h', .5, .35))); bloc(A, 560, 760, -170, 170, -150, 150, 46, MOYEN, 2, 'hbgdv', {}, (('g', .5, .4), ('d', .5, .4)))
    reflecteur(A, (-420, 0, 120), (-1, 0, .22), 800, 215); [barre(A, (-190, y, z), (-410, y * 1.5, z * 1.5 + 60), 13, METAL, 6) for y in (-150, 150) for z in (-130, 130)]; A.tour((-190, 0, 60), (-1, 0, .22), [(0, 110), (30, 110), (36, 86), (120, 86)], MOYEN, 20, .8)
    [A.tour((760, y, z), (1, 0, 0), [(0, 42), (18, 42), (26, 30), (96, 60), (96, 52), (32, 18)], METAL, 18) for y in (-74, 74) for z in (-66, 66)]; [radiateur(A, (x, 90 * t, 188 * s), (0, .35 * t, s), (1, 0, 0), 330, 190, 12, 5, BLANC) for x in (320, 480) for s in (1, -1) for t in (1, -1)]
    # mat superieur et inferieur
    poutre(A, (60, 0, 190), (60, 0, 1130), 96, 96, 6, haut=(1, 0, 0)); tuyau(A, [(60, 34, 190), (60, 34, 1120)], 7, BLANC, 6, 120); bloc(A, -30, 150, -90, 90, 700, 800, 20, MOYEN, 6, 'hbgdav', {}, tuple((c, .55, .6) for c in 'gdav')); [(barre(A, (60, 0, z), (60, y, z + 14), 4, METAL), parabole(A, (60, y, z + 20), (-.8, .3 if y > 0 else -.3, .5), 74, 25, 22, nerv=8)) for y, z in ((190, 560), (-190, 620), (180, 960))]; parabole(A, (60, 0, 1190), (-.35, 0, .94), 200, 66, 32, nerv=16); [mat_radio(A, (60 + 48 * a, 48 * b, 1120), (60 + 120 * a, 120 * b, 1480 - 70 * i), 5) for i, (a, b) in enumerate(((1, 1), (1, -1), (-1, 1)))]
    poutre(A, (60, 0, -190), (60, 0, -820), 80, 80, 5, haut=(1, 0, 0)); A.tour((60, 0, -820), (0, 0, -1), [(-20, 80), (30, 80), (40, 60), (90, 44)], MOYEN, 16, .8); [mat_radio(A, (60 + 40 * a, 40 * b, -880), (60 + 190 * a, 190 * b, -1380 + 60 * i), 5) for i, (a, b) in enumerate(((1, 0), (-1, 0), (0, 1), (0, -1)))]; mat_radio(A, (60, 0, -900), (60, 0, -1520), 7)
    # bras lateraux, antennes mobiles, ailes
    for s in (1, -1):
        poutre(A, (180, 208 * s, 0), (180, 900 * s, 0), 88, 99, 5.6); tuyau(A, [(140, 208 * s, 50), (140, 900 * s, 50)], 7, METAL, 6, 130); bloc(A, 100, 260, *sorted((620 * s, 760 * s)), -80, 80, 22, MOYEN, 10 + s, 'hbgdav', {}, (('h', .5, .5), ('a', .5, .5))); A.tour((130, 690 * s, 80), (0, 0, 1), [(0, 46), (24, 46), (30, 32), (60, 26)], MOYEN, 14, .8); reflecteur(A, (70, 700 * s, 230), (-.85, .3 * s, .45), 250, 70, 20, 3); barre(A, (130, 690 * s, 130), (100, 697 * s, 210), 13, METAL, 8); A.tour((230, 690 * s, -80), (0, 0, -1), [(0, 46), (24, 46), (30, 32), (60, 26)], MOYEN, 14, .8); parabole(A, (280, 700 * s, -190), (.6, .4 * s, -.7), 160, 54, 28, nerv=14)
        A.boite(-100, 460, 896 * s - 16, 896 * s + 16, -20, 20, CLAIR, .8); [aile(A, x, 912 * s, s, 900, 330, 4, .36) for x in (-10, 370)]; [fusees(A, (x, 896 * s, -34), (0, 0, -1), 12) for x in (-110, 470)]
    texte(A, 'SGC', (-60, -214, 60), (1, 0, 0), 62, 190, 2, BLANC); texte(A, 'SGC', (130, 214, 60), (-1, 0, 0), 62, 190, 2, BLANC); return A
