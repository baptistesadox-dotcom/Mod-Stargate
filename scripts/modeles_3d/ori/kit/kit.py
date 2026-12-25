"""Atelier ori : bras et coques courbes fondus (ivoire veine), panneaux incrustes, anneaux techniques habilles avec les bandes du mod Stargate Races 1.
Repere : Z vers le haut, unites du jeu. Dans le jeu : x = Y, y = Z, z = -X (donc l'avant est vers -X)."""
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix
NOMS = ['ivoire', 'panneau', 'sup', 'lig', 'del', 'baie', 'coeur', 'sombre']; IVOIRE, PANNEAU, SUP, LIG, DEL, BAIE, COEUR, SOMBRE = range(8)
# Bandes d'anneau dans les textures d'origine : (matiere, x0, x1, y0, y1), y vers le bas, la longueur suit y.
BANDES = {'plaques': (SUP, .3444, .3073, .4675, .998), 'plaquettes': (SUP, .3673, .3449, .468, .998), 'feux': (SUP, .3873, .3683, .4705, .998), 'tuyaux': (SUP, .7378, .7051, .558, .998), 'chevrons': (SUP, .6246, .5949, .515, .998), 'machines': (LIG, .9863, .9483, .466, .998), 'runes': (LIG, .9478, .9205, .428, .998)}
def P3(r, a, z): a = math.radians(a); return Vector((r * math.cos(a), r * math.sin(a), z))
def inter(t, L):
    """Courbe douce passant par [(t, valeur), ...]."""
    x = [p[0] for p in L]; y = [p[1] for p in L]; n = len(x)
    if t <= x[0]: return y[0]
    if t >= x[-1]: return y[-1]
    i = next(k for k in range(n - 1) if t <= x[k + 1]); h = x[i + 1] - x[i]; u = (t - x[i]) / h; m = [0] * n
    for k in range(n): m[k] = (y[min(k + 1, n - 1)] - y[max(k - 1, 0)]) / (x[min(k + 1, n - 1)] - x[max(k - 1, 0)])
    return (2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]
def courbe(P, n=60):
    s = [0]; [s.append(s[-1] + (Vector(b) - Vector(a)).length) for a, b in zip(P, P[1:])]; return [Vector([inter(s[-1] * k / n, [(q, p[i]) for q, p in zip(s, P)]) for i in range(3)]) for k in range(n + 1)]
class Ori:
    def __init__(self): self.iv = []; self.autres = []; self.coeurs = []; self.fonds = []
    def objet(self, V, F, mats=None, liste=None, uv=None):
        me = bpy.data.meshes.new('p'); me.from_pydata([tuple(v) for v in V], [], F); [me.materials.append(bpy.data.materials[k]) for k in NOMS]; me.polygons.foreach_set('material_index', mats if mats else [IVOIRE] * len(F)); u = me.uv_layers.new(name='src')
        if uv: u.data.foreach_set('uv', [c for f in uv for q in f for c in q])
        me.update(); o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o)
        if liste is not None: liste.append(o)
        return o
    # --- volumes ivoire, fondus ensuite
    def bras(self, P, L, H, dehors, n=26, m=70, e=2.4, liste=None, mat=IVOIRE):
        """Bras courbe : P = points, L et H = [(position 0-1, demi-largeur ou demi-epaisseur)], dehors(p) = direction de l'epaisseur."""
        C = courbe(P, m); V, F = [], []
        for k, c in enumerate(C):
            t = k / m; T = (C[min(k + 1, m)] - C[max(k - 1, 0)]).normalized(); d = Vector(dehors(c)); d = (d - T * d.dot(T)).normalized(); s = T.cross(d); a, b = max(inter(t, L), .3), max(inter(t, H), .3)
            for j in range(n): g = 2 * math.pi * j / n; x, y = math.cos(g), math.sin(g); V.append(c + s * a * math.copysign(abs(x) ** (2 / e), x) + d * b * math.copysign(abs(y) ** (2 / e), y))
        for k in range(m):
            for j in range(n): F.append((k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j))
        F += [tuple(range(n))[::-1], tuple(range(m * n, (m + 1) * n))]; o = self.objet(V, F, [mat] * len(F), self.iv if liste is None else liste); normales(o); return o
    def tourne(self, prof, n=64, c=(0, 0, 0), ecrase=(1, 1), liste=None, mat=IVOIRE):
        """Solide de revolution vertical : prof = [(rayon, z), ...]."""
        V = [Vector((c[0] + r * math.cos(2 * math.pi * j / n) * ecrase[0], c[1] + r * math.sin(2 * math.pi * j / n) * ecrase[1], c[2] + z)) for r, z in prof for j in range(n)]; m = len(prof); F = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(m - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple(range((m - 1) * n, m * n))]
        o = self.objet(V, F, [mat] * len(F), self.iv if liste is None else liste); normales(o); return o
    def fondre(self, voxel, lisse=8, tri=26000):
        o = joindre(self.iv); self.iv = []; m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True; appliquer(o); m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = lisse; appliquer(o); print('  ivoire', len(o.data.polygons), 'faces')
        self.tri = tri; self.coque = o; o.data.polygons.foreach_set('material_index', [IVOIRE] * len(o.data.polygons)); return o
    # --- incrustations : la coque est creusee, le fond suit sa courbure
    def incruster(self, outils, prof, mat=PANNEAU):
        c = joindre(outils); c.data.polygons.foreach_set('material_index', [SOMBRE] * len(c.data.polygons)); f = copie(self.coque); m = f.modifiers.new('e', 'DISPLACE'); m.strength = -prof; m.mid_level = 0; appliquer(f); booleen(f, c, 'INTERSECT'); booleen(self.coque, c, 'DIFFERENCE'); bpy.data.objects.remove(c)
        # Fond : seules les faces qui suivent la coque restent visibles
        f.data.polygons.foreach_set('material_index', [mat if p.material_index == IVOIRE else SOMBRE for p in f.data.polygons]); self.autres.append(f); self.fonds.append(f)
    def capsule(self, p, n, haut, l, h, prof, r=None, k=9):
        """Outil : prisme a bouts ronds centre sur p, axe n."""
        n = Vector(n).normalized(); v = Vector(haut); v = (v - n * v.dot(n)).normalized(); u = v.cross(n); r = min(l, h) / 2 if r is None else r; Q = []
        for cx, cy, a0 in ((l / 2 - r, h / 2 - r, 0), (-l / 2 + r, h / 2 - r, 90), (-l / 2 + r, -h / 2 + r, 180), (l / 2 - r, -h / 2 + r, 270)): Q += [(cx + r * math.cos(math.radians(a0 + 90 * i / k)), cy + r * math.sin(math.radians(a0 + 90 * i / k))) for i in range(k + 1)]
        p = Vector(p); m = len(Q); V = [p + u * x + v * y + n * s for s in (-prof, prof * 3 + 4) for x, y in Q]; F = [tuple(range(m))[::-1], tuple(range(m, 2 * m))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)]; o = self.objet(V, F, [SOMBRE] * len(F)); normales(o); return o
    def surface(self, o, d):
        ok, p, n, _ = self.coque.ray_cast(Vector(o), Vector(d).normalized()); return (p, n) if ok else None
    # --- anneau technique
    def anneau(self, c, axe, Ri, Ro, H, n=96, ouvert=None, dehors=('plaques', 'feux', 'plaquettes'), dedans='machines', dessus='runes', dessous='tuyaux'):
        z = Vector(axe).normalized(); x = z.orthogonal().normalized(); y = z.cross(x); c = Vector(c); b = min(H * .06, (Ro - Ri) * .12); e = min(H * .05, (Ro - Ri) * .14); h = H / 2; a1, a2 = h * .30, -h * .20
        S = [(Ro - b, h, None), (Ro, h - b, dehors[0]), (Ro, a1, None), (Ro - e, a1, dehors[1]), (Ro - e, a2, None), (Ro, a2, dehors[2]), (Ro, -h + b, None), (Ro - b, -h, dessous), (Ri + b, -h, None), (Ri, -h + b, dedans), (Ri, h - b, None), (Ri + b, h, dessus)]; m = len(S); V = [c + (x * math.cos(2 * math.pi * k / n) + y * math.sin(2 * math.pi * k / n)) * r + z * w for k in range(n) for r, w, _ in S]; F, M, U = [], [], []
        for k in range(n):
            for j in range(m):
                r0, w0, bd = S[j]; r1, w1, _ = S[(j + 1) % m]; F.append((k * m + j, ((k + 1) % n) * m + j, ((k + 1) % n) * m + (j + 1) % m, k * m + (j + 1) % m)[::-1])
                if not bd: M.append(SOMBRE); U.append([(0, 0)] * 4); continue
                mt, x0, x1, y0, y1 = BANDES[bd]; lar = math.hypot(r1 - r0, w1 - w0); long = lar * (y1 - y0) / abs(x1 - x0); rep = max(2, 2 * round(math.pi * (r0 + r1) / long / 2)); pas = max(1, round(n / rep)); q, res = divmod(k, pas); t0, t1 = res / pas, (res + 1) / pas; t0, t1 = (t0, t1) if q % 2 == 0 else (1 - t0, 1 - t1); f = lambda t: 1 - (y0 + (y1 - y0) * t); M.append(mt); U.append([(x0, f(t0)), (x0, f(t1)), (x1, f(t1)), (x1, f(t0))][::-1])
        o = self.objet(V, F, M, self.autres, U); return o
    def boite(self, c, u, v, l, h, e, mat=PANNEAU, b=.12):
        """Plaque chanfreinee : u, v = directions, l, h = cotes, e = epaisseur."""
        u = Vector(u).normalized(); v = Vector(v); v = (v - u * v.dot(u)).normalized(); n = u.cross(v); c = Vector(c); t = min(l, h) * b; Q = lambda k: [(-l / 2 + k, -h / 2 + t), (-l / 2 + t, -h / 2 + k), (l / 2 - t, -h / 2 + k), (l / 2 - k, -h / 2 + t), (l / 2 - k, h / 2 - t), (l / 2 - t, h / 2 - k), (-l / 2 + t, h / 2 - k), (-l / 2 + k, h / 2 - t)]; R = [(t * .5, -e / 2), (0, -e / 2 + t * .4), (0, e / 2 - t * .4), (t * .5, e / 2)]; V = [c + u * x + v * y + n * s for k, s in R for x, y in Q(k)]; F = [tuple(range(8))[::-1], tuple(range(24, 32))] + [(k * 8 + i, k * 8 + (i + 1) % 8, k * 8 + 8 + (i + 1) % 8, k * 8 + 8 + i) for k in range(3) for i in range(8)]
        o = self.objet(V, F, [mat] * len(F), self.autres); normales(o); return o
    def tige(self, a, b, r, mat=SOMBRE, r2=None, n=10): return self.bras([a, b], [(0, r), (1, r2 or r)], [(0, r), (1, r2 or r)], lambda p: (Vector(b) - Vector(a)).orthogonal(), n=n, m=1, e=2, liste=self.autres, mat=mat)
    def lumiere(self, c, r): self.coeurs.append((Vector(c), r)); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=c); o = bpy.context.object; bpy.ops.object.transform_apply(location=True); [o.data.materials.append(bpy.data.materials[k]) for k in NOMS]; o.data.polygons.foreach_set('material_index', [COEUR] * len(o.data.polygons)); o.data.uv_layers[0].name = 'src'; self.autres.append(o)
    def finir(self, nom):
        # Allegement apres les decoupes : la forme de depart doit rester fermee pour etre creusee.
        q = self.tri / max(1, sum(len(p.vertices) - 2 for p in self.coque.data.polygons))
        for o in [self.coque] + self.fonds: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, q); appliquer(o)
        o = joindre([self.coque] + self.autres); o.name = nom; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=.02); bmesh.ops.triangulate(b, faces=b.faces); b.normal_update()
        for f in b.faces: f.smooth = True
        for e in b.edges: e.smooth = not (len(e.link_faces) != 2 or e.calc_face_angle(0) > math.radians(38) or e.link_faces[0].material_index != e.link_faces[1].material_index)
        b.to_mesh(o.data); b.free(); print('  total', len(o.data.polygons), 'triangles'); return o
def normales(o): b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
def appliquer(o): bpy.context.view_layer.objects.active = o; [bpy.ops.object.modifier_apply(modifier=m.name) for m in list(o.modifiers)]
def copie(o): q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); return q
def joindre(L):
    if len(L) == 1: return L[0]
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); return L[0]
def booleen(o, outil, op):
    avant = o.data.copy(); n0 = len(avant.polygons)
    for s in ("MANIFOLD", "EXACT"):
        m = o.modifiers.new("b", "BOOLEAN"); m.object = outil; m.operation = op; m.solver = s; bpy.context.view_layer.objects.active = o
        try: bpy.ops.object.modifier_apply(modifier=m.name)
        except RuntimeError: o.modifiers.clear()
        n = len(o.data.polygons)
        if n > (n0 * .5 if op == "DIFFERENCE" else 20) and n != n0: return
        print("  decoupe", op, s, "refusee", n0, n); o.data = avant.copy()
    raise RuntimeError("decoupe impossible")
def autour(n, f, dep=0): [f(dep + 360 * k / n, k) for k in range(n)]
def debut():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for k, c in zip(NOMS, ((.72, .66, .56), (.2, .2, .22), (.38, .38, .42), (.38, .38, .42), (.38, .38, .42), (1, .6, .2), (1, 1, 1), (.07, .07, .08))): m = bpy.data.materials.new(k); m.use_fake_user = True; m.diffuse_color = (*c, 1)
