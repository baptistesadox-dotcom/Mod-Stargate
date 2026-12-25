"""Mine orbitale au naquadah : sphere blindee boulonnee, cornes de contact, capteurs, fusees de maintien."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
HABIT = {**HABIT, 'tuile': 360}
JEU = {'unites': ['tauri_orbital_mine'], 'k': .17, 'armes': [[(0, 480, 140)], [(0, -480, 140)]]}


def construire():
    A = Acier(); A.miroir = False; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(31.7), 3, 'Y')); C = []; R = 400
    for v in bm.verts: n = v.co.normalized(); u = n.orthogonal().normalized(); w = n.cross(u); P = [f.calc_center_median().normalized() for f in v.link_faces]; P.sort(key=lambda p: math.atan2(p.dot(w), p.dot(u))); C.append((n, P))
    bm.free(); q = random.Random(4); A.tour((0, 0, -R + 26), (0, 0, 1), [((R - 26) * (1 - math.cos(t)), max(3, (R - 26) * math.sin(t))) for t in (math.pi * i / 16 for i in range(17))], SOMBRE, 32)
    for j, (n, P) in enumerate(C):
        c = sum(P, Vector()) / len(P); r = lambda k, h: [(c.lerp(p, k)).normalized() * h for p in P]; pent = len(P) == 5; m = MOYEN if pent or j % 6 == 0 else CLAIR; A.empiler([r(.965, R - 30), r(.965, R - 4), r(.945, R)], m, 0, None); a, u, w = repere(n)
        for p in r(.8, R): A.tour(p, p, [(-1, 6), (3, 6), (4.4, 4)], METAL, 6)
        if pent: A.tour(a * (R - 2), a, [(0, 62), (14, 62), (18, 52), (18, 44), (34, 40), (38, 30)], MOYEN, 14, .6); A.tour(a * (R + 34), a, [(0, 22), (62, 17), (66, 21), (78, 21), (82, 14), (150, 9), (152, 12), (166, 12), (172, 5)], METAL, 10); [A.tige(a * (R + 10) + (u * math.cos(t) + w * math.sin(t)) * 50, a * (R + 60) + (u * math.cos(t) + w * math.sin(t)) * 19, 4.4, METAL, 4) for t in (math.pi / 2 * i for i in range(4))]; A.tour(a * (R + 206), a, [(0, 5), (3, 6), (7, 3)], ROUGE, 6)
        else:
            F = Face(A, a * R, u, w); F.n = a; k = j % 5
            if k == 0: F.pilule(0, 0, 90, 90, 3, FONCE, 0, 3); A.tour(a * R, a, [(0, 34), (10, 34), (12, 28), (12, 24), (4, 22)], MOYEN, 16); A.tour(a * (R + 3), a, [(0, 22), (6, 9)], SOMBRE, 14)
            elif k == 1: F.cadre(-46, 46, -30, 30, 5, 5, MOYEN, SOMBRE, 0); [F.plaque(-38 + i * 13, -31 + i * 13, -23, 23, 4, METAL, 0) for i in range(6)]
            elif k == 2: F.plaque(-50, 12, -34, 34, 4, CLAIR, .5); F.plaque(18, 52, -30, 4, 8, MOYEN, .5); F.plaque(20, 46, 12, 30, 5, FONCE, .4)
            elif k == 3: fusees(A, a * (R + 8), a, 12, 5) if False else None; F.plaque(-30, 30, -30, 30, 12, MOYEN, .8); [A.tour(a * (R + 10) + v * 18, v * .7 + a * .7, [(0, 6), (4, 6), (20, 12), (20, 9), (6, 4)], METAL, 10) for v in (u, -u, w, -w)]
            else: danger(F, -52, 52, -10, 4, 2.4, 7); F.plaque(-40, 40, 14, 34, 3, CLAIR, .4)
    for d, l in (((.3, .5, .8), 700), ((-.5, -.4, -.76), 690), ((.62, -.6, .5), 640)): d = Vector(d).normalized(); mat_radio(A, d * (R - 4), d * l, 4)
    return A
