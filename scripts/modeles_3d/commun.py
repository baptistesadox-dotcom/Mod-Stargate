"""Pieces communes aux vaisseaux tau'ri dessines d'apres les plans de RJB Mallacore : trappes, lanceurs, tourelles, moteurs, domes, texte."""
import bpy, bmesh, math, random
from mathutils import Vector
from formes import *


def lerp(a, b, t): return a + (b - a) * t


def suite(x, pts):
    """Valeur interpolee dans [(x, v), ...]."""
    if x <= pts[0][0]: return pts[0][1]
    for (a, v), (b, w) in zip(pts, pts[1:]):
        if x <= b: return lerp(v, w, (x - a) / (b - a))
    return pts[-1][1]


def sym(d): return d + [(-y, z) for y, z in d[::-1]]


def flanc(A, P, k=8, mat=CLAIR, b=2.5, kb=None):
    """Caisson lateral le long de X : P = [(x, z bas, z haut, y interieur, y exterieur), ...], aretes exterieures abattues de k (kb en bas)."""
    kb = k if kb is None else kb; A.enfilade([(x, [(yi, zh), (ye - k, zh), (ye, zh - k), (ye, zb + kb), (ye - kb, zb), (yi, zb)]) for x, zb, zh, yi, ye in P], mat, b, .1)


def capsule(x0, x1, y, r, n=4): return [(x1 - r + r * math.cos(t), y + r * math.sin(t)) for t in (-math.pi / 2 + math.pi * i / n for i in range(n + 1))] + [(x0 + r - r * math.cos(t), y - r * math.sin(t)) for t in (-math.pi / 2 + math.pi * i / n for i in range(n + 1))]


def niveaux(A, L, mat=CLAIR, b=3, mats=None):
    """Contours vus de dessus, empiles : L = [(z, [(x, y), ...]), ...]."""
    A.empiler([[(x, y, z) for x, y in P] for z, P in L], mat, b, .1, mats)


def hangar(A, S, xa, xm, x1, fond, matiere, k=(.87, .8), prof=110):
    """Tube creux : S = section (y, z), xa(z) = bord avant, x1 = arriere, fond = profondeur de la sortie."""
    cy, cz = sum(p[0] for p in S) / len(S), sum(p[1] for p in S) / len(S); Q = [(cy + (y - cy) * k[0], cz + (z - cz) * k[1]) for y, z in S]
    A.empiler([[(xa(z) + prof, y, z) for y, z in Q], [(xa(z) + 3, y, z) for y, z in Q], [(xa(z), y, z) for y, z in S], [(xm, y, z) for y, z in S], [(x1, y, z) for y, z in S], [(x1, y, z) for y, z in Q], [(x1 - fond, y, z) for y, z in Q]], CLAIR, 2.2, .1, mats=[MOYEN, CLAIR, CLAIR, CLAIR, CLAIR, MOYEN, SOMBRE, matiere]); return Q


def plan(A, z, s, y0=0):
    """Repere horizontal : F(x, y) avec y = distance au centre, normale vers le haut (s=1) ou le bas (s=-1)."""
    F = Face(A, (0, y0, z), (1, 0, 0), (0, 1, 0)); F.n = Vector((0, 0, s)); return F


def paroi(A, y, s=1):
    """Repere vertical sur un flanc : F(x, z), normale vers l'exterieur."""
    F = Face(A, (0, y, 0), (1, 0, 0), (0, 0, 1)); F.n = Vector((0, s, 0)); return F


def bout(A, x, s):
    """Repere vertical sur une face avant (s=-1) ou arriere (s=1) : F(y, z)."""
    F = Face(A, (x, 0, 0), (0, 1, 0), (0, 0, 1)); F.n = Vector((s, 0, 0)); return F


def octo(x0, x1, y0, y1, k): return [(x0 + k, y0), (x1 - k, y0), (x1, y0 + k), (x1, y1 - k), (x1 - k, y1), (x0 + k, y1), (x0, y1 - k), (x0, y0 + k)]


def trappe(F, x0, x1, y0, y1, h=2.6, k=None, e=1.9, mat=CLAIR, ton=None):
    """Panneau cerne d'un joint sombre, comme partout sur ces plans."""
    k = min(x1 - x0, y1 - y0) * .2 if k is None else k; F.forme(octo(x0, x1, y0, y1, k) if k > .3 else [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], h * .35, FONCE, 0, 0); a = octo(x0 + e, x1 - e, y0 + e, y1 - e, max(.2, k - e * .4)) if k > .3 else [(x0 + e, y0 + e), (x1 - e, y0 + e), (x1 - e, y1 - e), (x0 + e, y1 - e)]; F.forme(a, h, mat, .45, ton)


def rentrer(P, e):
    """Polygone convexe retreci de e, bord par bord."""
    n = len(P); s = 1 if sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)) > 0 else -1; D = []
    for i in range(n): (x, y), (u, v) = P[i], P[(i + 1) % n]; l = math.hypot(u - x, v - y); a, b = -(v - y) / l * s, (u - x) / l * s; D.append((a, b, a * x + b * y + e))
    r = []
    for i in range(n): (a, b, c), (d, f, g) = D[i - 1], D[i]; k = a * f - b * d; r.append(((c * f - b * g) / k, (a * g - c * d) / k) if abs(k) > 1e-6 else P[i])
    return r


def trappe_libre(F, P, h=2.6, e=2.0, mat=CLAIR, ton=None):
    """Meme chose sur un polygone convexe quelconque."""
    F.forme(P, h * .35, FONCE, 0, 0); F.forme(rentrer(P, e), h, mat, .45, ton)


def fente(F, x0, x1, y0, y1, h=3.4, e=3.2, fond=SOMBRE, mat=CLAIR): F.cadre(x0, x1, y0, y1, h, e, mat, fond, .5)


def lanceur(A, p, n, r, mat=CLAIR):
    """Couvercle rond de lanceur, avec sa fente."""
    p, n = Vector(p), Vector(n).normalized(); A.tour(p, n, [(-1, r), (1.6, r), (1.6, r * .84), (.5, r * .8)], FONCE, 12); A.tour(p, n, [(0, r * .76), (2.2, r * .76), (3, r * .62)], mat, 12); u = n.orthogonal().normalized() if abs(n.z) > .9 else Vector((0, 0, 1)).cross(n).normalized(); F = Face(A, p, u, n.cross(u)); F.n = n; F.plaque(-r * .5, r * .5, -r * .07, r * .07, 3.5, SOMBRE, 0)


def legere(A, p, haut, canon, k=1.0):
    """Petit canon antiaerien : socle, boitier, tube."""
    p = Vector(p); z = Vector((0, 0, haut)); d = Vector(canon).normalized(); c = z.cross(d); F = Face(A, p, d, c); F.n = z; F.plaque(-13 * k, 13 * k, -13 * k, 13 * k, 2.2, FONCE, 0); F.plaque(-11.5 * k, 11.5 * k, -11.5 * k, 11.5 * k, 3, MOYEN, .5); A.tour(p, z, [(2, 7 * k), (7 * k, 6 * k)], SOMBRE, 8); q = p + z * 6 * k; G = Face(A, q, d, c); G.n = z; G.forme([(-10 * k, -6 * k), (4 * k, -7 * k), (9 * k, -4 * k), (9 * k, 4 * k), (4 * k, 7 * k), (-10 * k, 6 * k)], 9 * k, CLAIR, .7, retrait=1.6 * k); A.tige(q + z * 5 * k + d * 7 * k, q + z * 5 * k + d * 27 * k, 1.5 * k, METAL, 6)


def moyenne(A, p, haut, canon, k=1.0, socle=0):
    """Tourelle double sur anneau."""
    p = Vector(p); z = Vector((0, 0, haut)); d = Vector(canon).normalized(); c = z.cross(d); A.tour(p, z, [(-2, 28 * k), (6 * k + socle, 28 * k), (8 * k + socle, 25 * k)], CLAIR, 18, .6); A.tour(p, z, [(7 * k + socle, 21 * k), (11 * k + socle, 21 * k)], SOMBRE, 16); q = p + z * (11 * k + socle); G = Face(A, q, d, c); G.n = z; G.forme([(-20 * k, -8 * k), (-12 * k, -17 * k), (8 * k, -18 * k), (17 * k, -11 * k), (17 * k, 11 * k), (8 * k, 18 * k), (-12 * k, 17 * k), (-20 * k, 8 * k)], 11 * k, CLAIR, 1.1 * k, retrait=3 * k)
    for s in (-1, 1): r = q + c * 7.5 * s * k + z * 6 * k; A.tige(r + d * 10 * k, r + d * 26 * k, 3 * k, MOYEN, 8); A.tige(r + d * 24 * k, r + d * 46 * k, 1.8 * k, METAL, 6)


def coupole(A, p, haut, canon, k=1.0):
    """Grosse tourelle en dome a quatre tubes."""
    p = Vector(p); z = Vector((0, 0, haut)); d = Vector(canon).normalized(); c = z.cross(d); A.tour(p, z, [(-2, 37 * k), (4 * k, 37 * k), (7 * k, 34 * k)], MOYEN, 22, .6); A.tour(p, z, [(6 * k, 34 * k), (12 * k, 33 * k), (18 * k, 29 * k), (23 * k, 22 * k), (26 * k, 11 * k)], CLAIR, 22, 0, .2)
    G = Face(A, p + z * 7 * k + d * 12 * k, d, c); G.n = z; G.forme([(0, -13 * k), (26 * k, -11 * k), (26 * k, 11 * k), (0, 13 * k)], 13 * k, MOYEN, 1 * k, retrait=2 * k); G.plaque(20 * k, 27.5 * k, -9 * k, 9 * k, 10 * k, SOMBRE, .3)
    for s in (-1, 1):
        for h in (4, 9.5): r = p + z * (7 + h) * k + c * 5.5 * s * k; A.tige(r + d * 34 * k, r + d * 48 * k, 2.6 * k, MOYEN, 8); A.tige(r + d * 46 * k, r + d * 60 * k, 1.7 * k, METAL, 6)


def dome(A, c, s, r, n=36):
    """Dome bleu raye dans son anneau."""
    z = (0, 0, s); A.tour(c, z, [(-1, r), (4, r), (6, r * .93), (6, r * .84), (2, r * .8)], CLAIR, n, .5); A.tour(c, z, [(1, r * .8), (r * .1, r * .75), (r * .2, r * .58), (r * .24, r * .46)], BLEU, n); A.tour(c, z, [(r * .22, r * .46), (r * .28, r * .4), (r * .31, r * .2), (r * .32, r * .04)], CLAIR, n // 2)
    for i in range(18): t = 2 * math.pi * i / 18; d = Vector((math.cos(t), math.sin(t), 0)); o = Vector(c); v = Vector(z); A.tige(o + d * r * .79 + v * 2.4, o + d * r * .47 + v * r * .245, r * .021, SOMBRE, 4)


def tuyere(A, c, r, L, eclat=JAUNE, n=20):
    """Tuyere a petales vers +X : c = depart, r = rayon, L = longueur."""
    c = Vector(c); x = (1, 0, 0); A.tour(c, x, [(0, r * .78), (L * .1, r * .78), (L * .1, r * .94), (L * .22, r), (L * .5, r)], CLAIR, n, .5, 0)
    for i in range(12):
        t0, t1 = 2 * math.pi * (i + .1) / 12, 2 * math.pi * (i + .9) / 12; q = [(c.x + L * .48, r * 1.0), (c.x + L, r * .84), (c.x + L, r * .76), (c.x + L * .48, r * .9)]; bm = bmesh.new(); V = [[bm.verts.new((a, c.y + math.cos(t) * b, c.z + math.sin(t) * b)) for a, b in q] for t in (t0, (t0 + t1) / 2, t1)]
        for p, w in zip(V, V[1:]):
            for j in range(4): bm.faces.new([p[j], p[(j + 1) % 4], w[(j + 1) % 4], w[j]])
        bm.faces.new(V[0]); bm.faces.new(V[-1][::-1]); A.fermer(bm, CLAIR, .3, 0)
    A.tour(c + Vector((L * .5, 0, 0)), x, [(0, r * .88), (L * .3, r * .8)], SOMBRE, n, ouvert=True); A.tour(c + Vector((L * .56, 0, 0)), x, [(0, r * .8), (1.5, r * .8), (4, r * .3)], eclat, n)
    for i in range(8): t = 2 * math.pi * i / 8; d = Vector((0, math.cos(t), math.sin(t))); A.tige(c + Vector((L * .56 + 4.4, 0, 0)) + d * r * .12, c + Vector((L * .56 + 2.6, 0, 0)) + d * r * .78, r * .035, SOMBRE, 4)


def nom(A, F, x0, x1, y0, y1, h, mot, relief=2, mat=BLANC):
    """Nom sur les deux flancs, a l'endroit des deux cotes. F = repere d'une paroi du cote +Y."""
    m = A.miroir; A.miroir = False; P = [F.pt(x, y, h) for x, y in ((x0, y0), (x1, y0), (x0, y1))]
    if P[2].z < P[0].z: P = [F.pt(x, y, h) for x, y in ((x0, y1), (x1, y1), (x0, y0))]
    w = (P[1] - P[0]).normalized(); v = P[2] - P[0]; v = v - w * v.dot(w); H = v.length; L = (P[1] - P[0]).length;   # lettres droites meme sur une paroi en biais
    g, d = (P[0], P[1]) if P[0].x < P[1].x else (P[1], P[0]); s = Vector((1, -1, 1)); texte(A, mot, d, g - d, H, L, relief, mat, v=v); texte(A, mot, g * s, (d - g) * s, H, L, relief, mat, v=v * s); A.miroir = m


def texte(A, mot, o, u, haut, large, relief, mat=BLANC, n=None, v=(0, 0, 1), res=1):
    c = bpy.data.curves.new('t', 'FONT'); c.body = mot; c.size = 20; c.resolution_u = res; o2 = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o2); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o2.evaluated_get(dg)); X = [w.co.x for w in me.vertices]; Y = [w.co.y for w in me.vertices]; u = Vector(u).normalized(); v = Vector(v).normalized(); n = u.cross(v); bm = bmesh.new(); bm.from_mesh(me)
    for w in bm.verts: w.co = Vector(o) + u * ((w.co.x - min(X)) / (max(X) - min(X)) * large) + v * ((w.co.y - min(Y)) / (max(Y) - min(Y)) * haut)
    r = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)], vec=n * relief); A.fermer(bm, mat, 0, 0); bpy.data.objects.remove(o2)


def rangee(F, x0, x1, y0, y1, n, h=3, j=5, k=4, **o):
    """Rangee de n trappes jointives."""
    p = (x1 - x0) / n; [trappe(F, x0 + i * p + j / 2, x0 + (i + 1) * p - j / 2, y0, y1, h, k, **o) for i in range(n)]


def hublots(F, x0, x1, y, pas=12, g=5, h=3, graine=1, plein=.72, mat=VITRE):
    """Bande sombre et ligne de fenetres, une partie allumee."""
    r = random.Random(graine); F.plaque(x0, x1, y - g * .9, y + g * .9, h * .5, FONCE, .5)
    for i in range(int((x1 - x0 - 6) / pas)):
        if r.random() < plein: F.plaque(x0 + 4 + i * pas, x0 + 4 + i * pas + pas * .62, y - g * .42, y + g * .42, h, mat, 0)


def semer(F, x0, x1, y0, y1, n, graine=1, t=(8, 26), h=(2, 6), mats=(CLAIR, MOYEN, CLAIR, FONCE)):
    """Petits equipements poses au hasard (toujours les memes pour une graine donnee)."""
    r = random.Random(graine)
    for i in range(n): a, b = r.uniform(*t), r.uniform(*t) * .7; x, y = r.uniform(x0, x1 - a), r.uniform(y0, max(y0 + .1, y1 - b)); F.plaque(x, x + a, y, y + b, r.uniform(*h), r.choice(mats), .8, coupe=min(a, b) * .18 if r.random() < .4 else 0)


def quadruple(A, c, s, d, k=1.0, n=4):
    """Grosse tourelle a n tubes : c = pied, s = haut (1) ou bas (-1), d = sens des tubes."""
    c, z, d = Vector(c), Vector((0, 0, s)), Vector(d).normalized(); u = z.cross(d); A.tour(c, z, [(-4 * k, 54 * k), (6 * k, 54 * k), (8 * k, 46 * k), (18 * k, 44 * k), (22 * k, 36 * k)], CLAIR, 24, 1 * k); G = Face(A, c + z * 20 * k, d, u); G.n = z; G.forme([(x * k, y * k) for x, y in ((-50, -26), (-36, -40), (36, -42), (52, -34), (52, 34), (36, 42), (-36, 40), (-50, 26))], 34 * k, CLAIR, 3 * k, retrait=5 * k); G.plaque(-34 * k, 20 * k, -18 * k, 18 * k, 38 * k, MOYEN, 2 * k); G.plaque(-44 * k, -38 * k, -20 * k, 20 * k, 30 * k, FONCE, 1)
    for i in range(n): p = c + z * 37 * k + u * (i - (n - 1) / 2) * (66 / max(1, n - 1)) * k; A.tige(p + d * 46 * k, p + d * 88 * k, 8.5 * k, CLAIR, 10); A.tige(p + d * 86 * k, p + d * 126 * k, 5.5 * k, METAL, 10)


def emetteur(A, c, s, r):
    """Emetteur de rayon asgard : socle, griffes, lentille bleue."""
    c, z = Vector(c), Vector((0, 0, s)); A.tour(c, z, [(-3, r), (r * .18, r), (r * .24, r * .84), (r * .24, r * .7), (r * .1, r * .66)], CLAIR, 28, 1); A.tour(c, z, [(r * .08, r * .66), (r * .3, r * .5), (r * .42, r * .26), (r * .46, r * .05)], BLEU, 24)
    for i in range(6): t = math.pi / 3 * i; v = Vector((math.cos(t), math.sin(t), 0)); p = c + v * r * .8 + z * r * .2; A.tige(p, c + v * r * .42 + z * r * .56, r * .07, CLAIR, 6)


def antenne(A, x, y, z0, z1, r=5, mat=METAL): A.tour((x, y, z0), (0, 0, 1), [(0, r), ((z1 - z0) * .3, r * .8), ((z1 - z0) * .31, r * .4), ((z1 - z0) * .7, r * .3), (z1 - z0, r * .12)], mat, 7)


def blindage(F, x0, x1, y0, y1, graine=1, l=(34, 104), t=(14, 44), h=(2.0, 4.6), e=1.5, creux=.09, sauf=(), mat=CLAIR):
    """Plaques de blindage rectangulaires, decoupe irreguliere mais toujours la meme pour une graine donnee."""
    r = random.Random(graine)
    def feuille(a, b, c, d):
        if any(a < q and b > p and c < v and d > u for p, q, u, v in sauf): return
        w, g, m, H = b - a, d - c, r.random(), r.uniform(*h); a, b, c, d = a + e / 2, b - e / 2, c + e / 2, d - e / 2; M = MOYEN if r.random() < .1 and mat == CLAIR else mat
        if m < creux and w > 16 and g > 10: k = min(4, g * .16); F.cadre(a, b, c, d, H + 1, k, M, r.choice((SOMBRE, FONCE, MOYEN))); n = int((w - 2 * k) / 7); [F.plaque(a + k + 2 + i * 7, a + k + 5.4 + i * 7, c + k + 1.5, d - k - 1.5, H, METAL if n % 2 else M, .5) for i in range(n)] if r.random() < .6 else F.plaque(a + k + 3, b - k - 3, c + k + 2, d - k - 2, H * .8, MOYEN, 1)
        elif m < creux + .11 and w > 26 and g > 14: F.plaque(a, b, c, d, H, M, .6); s = r.uniform(.12, .22); F.plaque(a + w * s, b - w * s, c + g * .2, d - g * .2, H + 2.4, M, .8)
        elif m < creux + .2: F.plaque(a, b, c, d, H, M, .6, coupe=min(w, g) * .2)
        else: F.plaque(a, b, c, d, H, M, .6)
    def couper(a, b, c, d):
        w, g = b - a, d - c; s = r.choice((.33, .4, .5, .5, .6, .67))
        if g > t[1] or (g > t[0] * 2 and w < g * 3 and r.random() < .5): couper(a, b, c, c + g * s); couper(a, b, c + g * s, d)
        elif w > l[1] or (w > l[0] * 2 and r.random() < .5): couper(a, a + w * s, c, d); couper(a + w * s, b, c, d)
        else: feuille(a, b, c, d)
    couper(x0, x1, y0, y1)


def toiture(A, Y, AV, AR, Z, e=16, d=6):
    """Toit a pans : Y = largeurs, AV et AR = [(y, x)] des bords avant et arriere, Z = [(y, z)]. Rend un repere par pan, pour y poser des details."""
    R = []
    for a, c in zip(Y, Y[1:]):
        for h0, h1, r, m in ((-e, -e * .64, 0, CLAIR), (-e * .66, -e * .34, d, MOYEN), (-e * .36, 0, 0, CLAIR)): y1 = c - (r if c == Y[-1] else 0); A.prisme([(suite(a, AV) + r, a, suite(a, Z) + h0), (suite(a, AR) - r, a, suite(a, Z) + h0), (suite(y1, AR) - r, y1, suite(y1, Z) + h0), (suite(y1, AV) + r, y1, suite(y1, Z) + h0)], (0, 0, h1 - h0), m, 1)
        R.append(Paroi(A, (suite(a, AV), a, suite(a, Z)), (suite(a, AR), a, suite(a, Z)), (suite(c, AR), c, suite(c, Z)), (suite(c, AV), c, suite(c, Z)), (sum(suite(a, q) for q in (AV, AR)) / 2, a, 9000)))
    return R


def canon(A, p, d, L, r=8, n=3):
    """Long tube a manchons : p = depart, d = sens, L = longueur."""
    p, d = Vector(p), Vector(d).normalized(); A.tige(p, p + d * L * .3, r, CLAIR, 14); [A.tour(p + d * L * (.05 + .08 * i), d, [(0, r * 1.28), (L * .035, r * 1.28)], MOYEN, 14, .6) for i in range(n)]; A.tige(p + d * L * .28, p + d * L * .62, r * .66, METAL, 12); A.tige(p + d * L * .6, p + d * L * .94, r * .42, METAL, 10); A.tour(p + d * L * .92, d, [(0, r * .58), (L * .08, r * .5), (L * .08, r * .3), (L * .05, r * .26)], CLAIR, 12)


def turbine(A, x, y, z, r, L=60, eclat=JAUNE, corps=MOYEN):
    """Reacteur a rayons lumineux et cone sombre, d'apres les images du BC-305 de Balint More-Saghi."""
    A.tour((x, y, z), (1, 0, 0), [(0, r * .96), (L * .12, r * 1.06), (L * .55, r * 1.04), (L, r * .9), (L, r * .8), (L * .6, r * .8)], corps, 28, 1)
    for i in range(18): t = 2 * math.pi * i / 18; d = Vector((0, math.cos(t), math.sin(t))); A.tige(Vector((x + L * .14, y, z)) + d * r * 1.05, Vector((x + L * .97, y, z)) + d * r * .91, r * .05, FONCE, 4)
    A.tour((x + L * .6, y, z), (1, 0, 0), [(0, r * .81), (1.5, r * .8), (3, r * .42)], eclat, 28); A.tour((x + L * .6, y, z), (1, 0, 0), [(0, r * .46), (L * .1, r * .44), (L * .3, r * .1)], FONCE, 20); A.tour((x + L * .6 + 2, y, z), (1, 0, 0), [(0, r * .64), (2.5, r * .64), (2.5, r * .59), (0, r * .59)], FONCE, 24)
    for i in range(16): t = 2 * math.pi * (i + .5) / 16; d = Vector((0, math.cos(t), math.sin(t))); A.tige(Vector((x + L * .6 + 3.4, y, z)) + d * r * .42, Vector((x + L * .6 + 3, y, z)) + d * r * .8, r * .03, FONCE, 4)


def silos(F, x0, y0, nx, ny, c=15, h=3):
    """Grille de trappes a missiles : groupes de 2 x 2 couvercles octogonaux."""
    for i in range(nx):
        for j in range(ny):
            x, y = x0 + i * (c * 2 + 5), y0 + j * (c * 2 + 5); F.plaque(x, x + c * 2 + 2, y, y + c * 2 + 2, h, MOYEN, .8)
            for a in (0, 1):
                for b in (0, 1): u, v = x + 1.6 + a * c, y + 1.6 + b * c; F.plaque(u, u + c - 1.2, v, v + c - 1.2, h + 1.6, CLAIR, .4, coupe=c * .22); F.plaque(u + 1.8, u + c - 3, v + 1.8, v + c - 3, h + 2.4, FONCE, .3, coupe=c * .18)


def facette(A, x0, x1, a, b, c):
    """Paroi le long de X entre deux points (y, z) d'une section ; c = (y, z) du cote interieur."""
    y, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; return Paroi(A, (x0, a[0], a[1]), (x1, a[0], a[1]), (x1, b[0], b[1]), (x0, b[0], b[1]), ((x0 + x1) / 2, y + (y - c[0]) * 50, z + (z - c[1]) * 50))


def lueur(F, x0, x1, y, g=3, h=4, mat=BLEU): F.plaque(x0 - 3, x1 + 3, y - g - 2, y + g + 2, h * .6, FONCE, .5); F.plaque(x0, x1, y - g, y + g, h, mat, 0)
