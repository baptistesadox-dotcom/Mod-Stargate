"""Bastion AG3 : maillage d'origine, inchange (origine.obj). Seule la texture est refaite dans le meme esprit : metal brosse, bandes dorees gravees, spheres (rendues lisses)."""
import sys, os; ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(ICI))
from acier import *
K = .1
HABIT = {'tuile': 330, 'hublots': False, 'salete': .1, 'grain': .7, 'brosse': {'clair': 1.8, 'moyen': 1.1, 'orange': .5}, 'teintes': {'clair': (s_(116, 120, 126), .46, .62, .22, 0, 0), 'moyen': (s_(100, 103, 108), .5, .55, .15, 0, 0), 'orange': (s_(190, 142, 58), .36, .88, 1, 0, 0), 'fonce': (s_(44, 45, 49), .5, .6, .4, 0, 0)}}
JEU = {'unites': ['tauri_orbital_heavy_defense'], 'k': K, 'armes': [[(-1700, 0, 0)]]}


def construire():
    A = Acier(); A.miroir = False; V, U, F = [], [], []
    for l in open(os.path.join(ICI, 'origine.obj')):
        q = l.split()
        if not q: continue
        if q[0] == 'v': V.append(Vector([float(x) / K for x in q[1:4]]))
        elif q[0] == 'vt': U.append((float(q[1]) % 1, 1 - float(q[2]) % 1))
        elif q[0] == 'f': F.append([int(x.split('/')[0]) - 1 for x in q[1:4]])
    import numpy as np
    cle = lambda p: tuple(round(x, 1) for x in p); pere = {}
    def r(x):
        while pere.setdefault(x, x) != x: x = pere[x]
        return x
    for f in F: a, b, c = (cle(V[i]) for i in f); pere[r(a)] = r(b); pere[r(b)] = r(c)
    G = {}; [G.setdefault(r(x), []).append(Vector(x)) for x in list(pere)]; lisse = set()
    # spheres : pieces detachees, meme centre et meme rayon, rendues lisses
    for g in G.values():
        if len(g) < 12: continue
        M = np.array([[2 * p.x, 2 * p.y, 2 * p.z, 1] for p in g]); s = np.linalg.lstsq(M, np.array([p.length_squared for p in g]), rcond=None)[0]; c = Vector(s[:3]); R = math.sqrt(max(0, s[3] + c.length_squared)); e = max(abs((p - c).length - R) for p in g) / max(R, 1); print('PIECE', len(g), [round(x) for x in c], round(R), 'ecart', round(e, 3))
        if e < .05 and min(max(p[i] for p in g) - min(p[i] for p in g) for i in range(3)) > 1.85 * R: lisse |= {cle(p) for p in g}; A.tour(c - Vector((R, 0, 0)), (1, 0, 0), [(R - R * math.cos(t), max(2, R * math.sin(t))) for t in (math.pi * i / 22 for i in range(23))], MOYEN, 44, 0, 0)
    # bande doree : tranche entre deux plans, comme sur la texture d'origine ; la forme ne bouge pas. Pointe : zones dorees et noires d'origine.
    B0, B1, PT = 133.5 / K, 147.5 / K, -128 / K
    def zone(f):
        u, v = sum(U[i][0] for i in f) / 3, sum(U[i][1] for i in f) / 3; return ORANGE if .335 < v < .362 and .2 < u < .65 else FONCE if v < .035 or u < .13 or .41 < v < .495 else CLAIR
    for m in (CLAIR, ORANGE, FONCE):
        bm = bmesh.new(); vs = {}
        for f in F:
            if all(cle(V[i]) in lisse for i in f): continue
            tete = sum(V[i].x for i in f) / 3 < PT; z = zone(f) if tete else CLAIR
            if z != m: continue
            q = []
            for i in f:
                k = cle(V[i])
                if k not in vs: vs[k] = bm.verts.new(V[i])
                q.append(vs[k])
            if len(set(q)) == 3:
                try: bm.faces.new(q)
                except ValueError: pass
        if not bm.faces: bm.free(); continue
        A.vif = 21
        if m == CLAIR:
            for x in (B0, B0 + 9, B0 + 17, B1 - 17, B1 - 9, B1): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=.01, plane_co=(x, 0, 0), plane_no=(1, 0, 0))
            bm.normal_update()
            dor = lambda x: FONCE if B0 + 9 < x < B0 + 17 or B1 - 17 < x < B1 - 9 else ORANGE; grave = []
            for f in bm.faces: f.material_index = dor(f.calc_center_median().x) if B0 < f.calc_center_median().x < B1 and f.normal.x > -.5 and math.hypot(f.calc_center_median().y, f.calc_center_median().z) > 950 else CLAIR
            for f in bm.faces:
                if f.material_index == ORANGE and B0 + 17 < f.calc_center_median().x < B1 - 17: grave.append((f.calc_center_median(), -f.normal.copy(), [v.co.copy() for v in f.verts]))
            A.fermer(bm, None, 0, 0); q = random.Random(3)
            # gravures : signes espaces regulierement le long de la bande, sans epaisseur visible
            for c, n, P in grave:
                x = (Vector((1, 0, 0)) - n * n.x).normalized(); u = x.cross(n).normalized(); G = Face(A, Vector((0, 0, 0)) + n * c.dot(n), u, x); G.n = n; Q = [(p.dot(u), p.dot(x)) for p in P]; a, b = min(p[0] for p in Q), max(p[0] for p in Q); m = c.dot(x); s = 58; dedans = lambda e, h: (lambda z: all(k >= -1e-6 for k in z) or all(k <= 1e-6 for k in z))([(Q[(i + 1) % len(Q)][0] - Q[i][0]) * (h - Q[i][1]) - (Q[(i + 1) % len(Q)][1] - Q[i][1]) * (e - Q[i][0]) for i in range(len(Q))])
                for i in range(math.ceil(a / s), math.floor(b / s) + 1):
                    e = i * s
                    if not all(dedans(e + d, m) for d in (-20, 20)): continue
                    for _ in range(q.randint(2, 4)):
                        k = q.random()
                        if k < .4: w = q.choice((-15, -5, 5, 15)); G.plaque(e + w - 2.6, e + w + 2.6, m - q.choice((26, 16)), m + q.choice((26, 16)), .8, FONCE, 0)
                        elif k < .8: w = q.choice((-24, -8, 8, 24)); G.plaque(e - q.choice((18, 10)), e + q.choice((18, 10)), m + w - 2.6, m + w + 2.6, .8, FONCE, 0)
                        else: w, h = q.choice((-11, 11)), q.choice((-16, 0, 16)); G.pilule(e + w, m + h, 9, 9, .8, FONCE, 0, 2)
        else: A.fermer(bm, m, 0, 0)
    return A
