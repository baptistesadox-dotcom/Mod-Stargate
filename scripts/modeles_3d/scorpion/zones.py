"""Scorpion : matieres du STL « 404 prototype wth guns », par zone. Repere : X = longueur (nez a 0), +Y = tribord, Z = hauteur."""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector

CLAIR, MOYEN, SOMBRE, METAL, ROUGE, BLEU, JAUNE, VITRE, FONCE, BLANC = range(10)
NOMS = ['clair', 'moyen', 'sombre', 'metal', 'rouge', 'bleu', 'jaune', 'vitre', 'fonce', 'blanc']
G = lambda *c: tuple((v / 255 / 12.92) if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4 for v in c)
# (couleur, rugosite, metal, relief des panneaux, hublots, eclat) : le STL a deja ses propres panneaux, le relief peint reste leger.
HABIT = {'tuile': 560, 'teintes': {'clair': (G(173, 178, 185), .5, .3, .5, 1, 0), 'moyen': (G(143, 149, 158), .54, .32, .5, .8, 0), 'fonce': (G(82, 87, 96), .5, .45, .4, 0, 0), 'jaune': (G(214, 150, 78), .5, 0, 0, 0, .2), 'bleu': (G(82, 166, 240), .4, 0, 0, 0, .6)}}


def parois(me, A, C, N):
    """Centre de la paroi plane entiere a laquelle appartient chaque triangle : une paroi garde une seule matiere."""
    n = len(A); p = np.arange(n); E = {}; P = []
    for i, f in enumerate(me.polygons):
        for k in f.edge_keys:
            j = E.setdefault(k, i)
            if j != i and N[i] @ N[j] > .9985: P.append((i, j))
    P = np.array(P)
    while True:
        q = p.copy(); np.minimum.at(q, P[:, 0], p[P[:, 1]]); np.minimum.at(q, P[:, 1], p[P[:, 0]]); q = q[q]
        if (q == p).all(): break
        p = q
    s = np.bincount(p, A, n) + 1e-12; return np.stack([np.bincount(p, A * C[:, k], n) / s for k in range(3)], 1)[p], s[p]


def matieres(me):
    n = len(me.polygons); A = np.empty(n); me.polygons.foreach_get('area', A); lire = lambda k: (lambda x: (me.polygons.foreach_get(k, x), x.reshape(-1, 3))[1])(np.empty(n * 3)); C, N = lire('center'), lire('normal'); T = C; C, AP = parois(me, A, C, N)
    x, y, z = C.T; nx, ny, nz = N.T; ay = abs(y); ne = ny * np.sign(y); I = np.full(n, CLAIR, np.int32)
    def met(m, q): I[q] = m
    axe = lambda cy, cz, r, s=None: np.hypot((ay if s is None else y * s) - cy, z - cz) < r
    met(MOYEN, (ay > 490) & (z > 156)); met(MOYEN, (ay < 52) & (z > 262)); met(MOYEN, (nz < -.5) & (z < 60)); met(MOYEN, (x > 598) & (x < 872) & (ay > 139) & (ay < 202) & (z > 48) & (z < 150))
    met(MOYEN, (x > 1000) & (x < 1200) & (ay < 75) & (z > 209)); met(FONCE, (x > 1294) & (x < 1446) & (ay > 42) & (ay < 134) & (z > 236) & (z < 262))
    met(FONCE, (nz < -.6) & (z > 205) & (x > 1180)); met(FONCE, (x > 1230) & (x < 1340) & (ay < 262) & (nx < -.5) & (z < 215))
    # Interieur des deux hangars
    h = (x > 1008) & (x < 1214) & (z > 37.5) & (z < 142) & (ay > 186) & (ay < 556); ext = ((ay < 205) & (ne < -.3)) | ((ay > 536) & (ne > .3)) | ((nz > .2) & (z > 50)) | (nx < -.2) & (x < 1205) & ~((nx < -.9) & (AP < 260))
    met(FONCE, h & ~ext); met(MOYEN, h & (abs(x - 1208) < 1) & (nx < -.9)); met(JAUNE, h & (abs(x - 1212) < 1) & (nx < -.9)); met(JAUNE, h & (x > 1190) & (x < 1205.5) & (z > 105) & (z < 138) & (nx < -.9) & (AP < 260))
    # Reacteurs
    ar = nx > .9; met(FONCE, ar & (x > 1910) & (x < 1950) & (ay < 145) & (z < 215)); met(FONCE, ar & (x > 1999) & (x < 2036) & (ay > 170) & (z < 150))
    met(BLEU, ar & (abs(x - 2014) < 2) & (ay > 190) & (ay < 500) & (z > 30) & (z < 116)); met(BLEU, ar & (x > 1923) & (x < 1932.5) & (ay < 128) & (z > 112) & (z < 213)); met(BLEU, ar & (x > 1938.3) & (x < 1942.5) & (ay < 126) & (z > 54) & (z < 107))
    # Armes : trois longs tubes par flanc, deux courts sous chaque hangar, canon de proue, tourelles
    for cz in (49, 74, 103.5): met(METAL, (x < 1275) & axe(572.5, cz, 9.8))
    for cy in (355.8, 419.9): met(METAL, (x < 1078) & axe(cy, 16.6, 10.5))
    met(METAL, (x < 178) & axe(83, 113.5, 13, -1)); met(METAL, (x > 392) & (x < 452) & (ay > 111) & (z > 78) & (z < 132) & (abs(nx) + abs(ny) + abs(nz) > 1.25)); met(METAL, (x > 1105) & (x < 1150) & (ay > 183) & (ay < 236) & (z > 47) & (z < 125) & h)
    met(VITRE, (abs(ny) > .5) & (x > 1004) & (x < 1066) & (ay < 58) & (z > 212) & (z < 229) & (AP < 400))
    return I


def nom(o, mot, x, z, haut, large, cote):
    """Nom peint sur le flanc : lettres tres minces posees sur la paroi trouvee a (x, z), lisibles de l'exterieur."""
    dep = bpy.context.evaluated_depsgraph_get(); s = 1 if cote > 0 else -1; P = {}
    for k, (a, b) in {'c': (x, z), 'x': (x + large * .4, z), 'z': (x, z + haut * .4), 'z-': (x, z - haut * .4)}.items():
        ok, p, n, i = o.ray_cast(Vector((a, 900 * s, b)), Vector((0, -s, 0))); assert ok, k; P[k] = p
    u = Vector((s, 0, 0)) * -1 if s > 0 else Vector((1, 0, 0)); v = (P['z'] - P['z-']).normalized(); n = u.cross(v); n = n if n.y * s > 0 else -n
    c = bpy.data.curves.new('t', 'FONT'); c.body = mot; c.size = 20; c.resolution_u = 5; t = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(t); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    X = [w.co.x for w in me.vertices]; Y = [w.co.y for w in me.vertices]; bm = bmesh.new(); bm.from_mesh(me); base = P['c']
    for w in bm.verts: w.co = base + u * ((w.co.x - min(X)) / (max(X) - min(X)) - .5) * large + v * ((w.co.y - min(Y)) / (max(Y) - min(Y)) - .5) * haut + n * 1.6
    r = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)], vec=n * 1.6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m = bpy.data.meshes.new('n'); bm.to_mesh(m); bm.free(); bpy.data.objects.remove(t)
    q = bpy.data.objects.new('nom', m); bpy.context.scene.collection.objects.link(q); print('NOM', cote, 'paroi', [round(w) for w in base], 'normale', [round(w, 2) for w in n]); return q


def preparer(S):
    o = next(x for x in S.objects if x.type == 'MESH'); [bpy.data.objects.remove(x) for x in list(S.objects) if x != o]; o.name = 'scorpion'; me = o.data
    noms = [nom(o, 'SCORPION', 1560, 230, 34, 290, s) for s in (1, -1)]
    I = matieres(me); me.materials.clear(); [me.materials.append(bpy.data.materials.new('at_' + k)) for k in NOMS]; me.polygons.foreach_set('material_index', I)
    for q in noms:
        [q.data.materials.append(bpy.data.materials['at_' + k]) for k in NOMS]; q.data.polygons.foreach_set('material_index', [BLANC] * len(q.data.polygons))
    bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in noms]; o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); [me.uv_layers.remove(u) for u in list(me.uv_layers)]   # les lettres apportent une grille de texture parasite
    bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
    for f in bm.faces: f.smooth = True
    for e in bm.edges: e.smooth = not (len(e.link_faces) != 2 or e.calc_face_angle(0) > math.radians(28) or e.link_faces[0].material_index != e.link_faces[1].material_index)
    bm.to_mesh(me); bm.free(); me.attributes.new('ton', 'FLOAT', 'FACE'); print('MATIERES', dict(zip(NOMS, np.bincount(I, minlength=10).tolist()))); return o


def tons(o, ilots, g=random.Random(404)):
    # Tranches de quelques unites (bords de panneaux) : invisibles en jeu, elles prennent peu de place dans la texture.
    uv = o.data.uv_layers[0].data; A = [p.area for p in o.data.polygons]
    for il in ilots:
        a = sum(A[i] for i in il); k = .3 if a < 12 else .5 if a < 40 else 1
        if k < 1 and o.data.polygons[il[0]].material_index not in (BLEU, JAUNE, VITRE, BLANC):
            for i in il:
                for j in o.data.polygons[i].loop_indices: uv[j].uv = uv[j].uv * k
    t = np.zeros(len(o.data.polygons), np.float32)
    for il in ilots: t[il] = g.uniform(-.8, .8)
    o.data.attributes['ton'].data.foreach_set('value', t); return len(ilots)
