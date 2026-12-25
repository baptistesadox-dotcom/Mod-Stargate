"""Briques de modelisation pour les vaisseaux refaits d'apres plans. Repere de travail : X = longueur (nez vers -X), Y = largeur, Z = hauteur, en pixels des plans."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix

CLAIR, MOYEN, SOMBRE, METAL, ROUGE, BLEU, JAUNE, VITRE, FONCE, BLANC, ORANGE, VERT = range(12)
NOMS = ['clair', 'moyen', 'sombre', 'metal', 'rouge', 'bleu', 'jaune', 'vitre', 'fonce', 'blanc', 'orange', 'vert']


class Atelier:
    """Deux ensembles : les pieces doublees par symetrie (cote +Y) et les pieces uniques."""
    def __init__(self):
        self.demi, self.seul = bmesh.new(), bmesh.new()
        for b in (self.demi, self.seul): b.faces.layers.float.new('ton')
        self.miroir = True; self.sens = 1; self.n = 0; self.alea = random.Random(304)

    def fermer(self, bm, mat, biseau=0.0, ton=None, seg=1, angle=28, oriente=False):
        if not oriente: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        # Pieces posees (oriente) : aretes vives, leur arrondi est peint dans le relief (aucun triangle de plus). Volumes : vrai biseau.
        bm.normal_update()
        if biseau > 0 and not oriente:
            bords = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(angle)]
            if bords: bmesh.ops.bevel(bm, geom=bords, offset=biseau, offset_type='OFFSET', segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        bm.normal_update(); vif = math.radians(25 if oriente else getattr(self, 'vif', 62)); coupes = [tuple(e.verts) for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > vif]
        cible = self.demi if self.miroir else self.seul; couche = cible.faces.layers.float['ton']; t = self.alea.uniform(-1, 1) if ton is None else ton
        r = self.sens < 0 and not self.miroir; vs = {v: cible.verts.new((v.co.x, -v.co.y, v.co.z) if r else v.co) for v in bm.verts}   # sens = -1 : piece unique dessinee en vue de dessus (Y vers le bas de l'image)
        for f in bm.faces:
            try: g = cible.faces.new([vs[v] for v in (reversed(f.verts) if r else f.verts)])
            except ValueError: continue
            g.material_index = f.material_index if mat is None else mat; g[couche] = t; g.smooth = True
        for p, q in coupes:
            e = cible.edges.get((vs[p], vs[q]))
            if e: e.smooth = False
        bm.free(); self.n += 1

    # --- volumes
    def boite(self, x0, x1, y0, y1, z0, z1, mat=CLAIR, b=1.2, ton=None):
        self.prisme([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], (0, 0, z1 - z0), mat, b, ton)

    def prisme(self, base, vec, mat=CLAIR, b=1.2, ton=None, haut=None):
        """Polygone plan extrude ; haut = polygone d'arrivee different (tronc de pyramide)."""
        bm = bmesh.new(); v = Vector(vec); bas = [bm.verts.new(p) for p in base]; hts = [bm.verts.new(p) for p in haut] if haut else [bm.verts.new(Vector(p) + v) for p in base]
        bm.faces.new(bas); bm.faces.new(hts[::-1]); n = len(bas)
        for i in range(n): bm.faces.new([bas[i], bas[(i + 1) % n], hts[(i + 1) % n], hts[i]])
        self.fermer(bm, mat, b, ton)

    def enfilade(self, sections, mat=CLAIR, b=1.2, ton=None, bouts=True):
        """Volume passant par des sections [(x, [(y, z), ...]), ...] au meme nombre de points."""
        bm = bmesh.new(); R = [[bm.verts.new((x, y, z)) for y, z in p] for x, p in sections]; n = len(R[0])
        for a, c in zip(R, R[1:]):
            for i in range(n):
                q = [a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]]; u = list(dict.fromkeys(q))
                if len(u) > 2: bm.faces.new(u)
        if bouts: bm.faces.new(R[0]); bm.faces.new(R[-1][::-1])
        self.fermer(bm, mat, b, ton)

    def empiler(self, niveaux, mat=CLAIR, b=1.2, ton=None, mats=None):
        """Volume libre passant par des contours successifs, chacun donne en points (x, y, z), au meme nombre de points. mats = une matiere par bande, puis debut et fin."""
        bm = bmesh.new(); R = [[bm.verts.new(p) for p in l] for l in niveaux]; n = len(R[0])
        for k, (a, c) in enumerate(zip(R, R[1:])):
            for i in range(n): bm.faces.new([a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]]).material_index = mats[k] if mats else 0
        bm.faces.new(R[0]).material_index = mats[-2] if mats else 0; bm.faces.new(R[-1][::-1]).material_index = mats[-1] if mats else 0; self.fermer(bm, None if mats else mat, b, ton)

    def tour(self, centre, axe, profil, mat=METAL, n=16, b=0, ton=None, ouvert=False):
        """Solide de revolution : profil = [(distance le long de l'axe, rayon), ...]."""
        a = Vector(axe).normalized(); u = a.orthogonal().normalized(); w = a.cross(u); c = Vector(centre); bm = bmesh.new(); R = []
        for d, r in profil: R.append([bm.verts.new(c + a * d + (u * math.cos(t) + w * math.sin(t)) * r) for t in (2 * math.pi * (i + .5) / n for i in range(n))])
        for p, q in zip(R, R[1:]):
            for i in range(n): bm.faces.new([p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]])
        if not ouvert: bm.faces.new(R[0]); bm.faces.new(R[-1][::-1])
        self.fermer(bm, mat, b, ton)

    def tige(self, p, q, r, mat=METAL, n=6, r2=None):
        p, q = Vector(p), Vector(q); self.tour(p, q - p, [(0, r), ((q - p).length, r2 if r2 is not None else r)], mat, n)

    def face(self, o, u, v): return Face(self, o, u, v)


class Face:
    """Repere pose sur une paroi : o = origine, u et v = directions du plan. Les pieces s'y dessinent en 2D puis sortent de h."""
    def __init__(self, at, o, u, v, vers=None):
        self.a = at; self.o = Vector(o); self.u = Vector(u).normalized(); v = Vector(v); self.v = (v - self.u * v.dot(self.u)).normalized(); self.n = self.u.cross(self.v)

    def vers(self, p):
        """Oriente la normale du cote du point p."""
        if (Vector(p) - self.o).dot(self.n) < 0: self.n = -self.n
        return self

    def normale(self, x, y): return self.n

    def pt(self, x, y, h=0): return self.o + self.u * x + self.v * y + self.n * h

    def forme(self, pts, h, mat=CLAIR, b=.8, ton=None, fond=-1.5, retrait=0):
        c = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)); haut = None
        if retrait: haut = [self.pt(x - math.copysign(min(retrait, abs(x - c[0])), x - c[0]), y - math.copysign(min(retrait, abs(y - c[1])), y - c[1]), h) for x, y in pts]
        # Le dessous, enfoui dans la coque, n'est pas cree : moitie moins de triangles.
        bm = bmesh.new(); bas = [bm.verts.new(self.pt(x, y, fond)) for x, y in pts]; hts = [bm.verts.new(p) for p in (haut or [self.pt(x, y, h) for x, y in pts])]; f = bm.faces.new(hts); f.normal_update(); n = len(pts)
        if f.normal.dot(self.normale(*c)) < 0: f.normal_flip(); sens = -1
        else: sens = 1
        for i in range(n):
            q = [bas[i], bas[(i + 1) % n], hts[(i + 1) % n], hts[i]]; bm.faces.new(q if sens > 0 else q[::-1])
        self.a.fermer(bm, mat, b, ton, oriente=True)

    def plaque(self, x0, x1, y0, y1, h=3, mat=CLAIR, b=.8, ton=None, coupe=0, retrait=0):
        k = coupe; p = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)] if not k else [(x0 + k, y0), (x1 - k, y0), (x1, y0 + k), (x1, y1 - k), (x1 - k, y1), (x0 + k, y1), (x0, y1 - k), (x0, y0 + k)]
        self.forme(p, h, mat, b, ton, retrait=retrait)

    def cadre(self, x0, x1, y0, y1, h=3, e=3, mat=CLAIR, fond=SOMBRE, b=.6, hf=.6, ton=None):
        """Cadre en relief avec un fond en creux."""
        self.plaque(x0 + e * .5, x1 - e * .5, y0 + e * .5, y1 - e * .5, hf, fond, 0)
        for q in ((x0, x1, y0, y0 + e), (x0, x1, y1 - e, y1), (x0, x0 + e, y0 + e * .6, y1 - e * .6), (x1 - e, x1, y0 + e * .6, y1 - e * .6)): self.plaque(*q, h, mat, b, ton)

    def pilule(self, x, y, l, g, h=2.4, mat=MOYEN, b=.7, n=2, ton=None):
        """Forme allongee aux bouts ronds, centree en (x, y) : l en u, g en v."""
        r = min(l, g) / 2; dx, dy = l / 2 - r, g / 2 - r; p = []
        for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for i in range(n + 1): t = math.pi / 2 * (k + i / n); p.append((x + sx * dx + r * math.cos(t), y + sy * dy + r * math.sin(t)))
        q = []
        for z in p:
            if not q or math.dist(z, q[-1]) > 1e-3: q.append(z)
        if math.dist(q[0], q[-1]) < 1e-3: q.pop()
        self.forme(q, h, mat, b, ton)

    def grille(self, x0, x1, y0, y1, n, sens='u', h=2, e=.55, mat=MOYEN, fond=SOMBRE):
        """Lamelles : n barres paralleles sur un fond sombre."""
        self.plaque(x0, x1, y0, y1, .3, fond, 0)
        for i in range(n):
            if sens == 'u': p = (y1 - y0) / n; self.plaque(x0 + .8, x1 - .8, y0 + p * (i + .5 - e / 2), y0 + p * (i + .5 + e / 2), h, mat, .3)
            else: p = (x1 - x0) / n; self.plaque(x0 + p * (i + .5 - e / 2), x0 + p * (i + .5 + e / 2), y0 + .8, y1 - .8, h, mat, .3)


class Paroi(Face):
    """Comme Face, mais posee sur un quadrilatere gauche : (x, y) en longueurs le long des bords, le relief suit la surface."""
    def __init__(self, at, p00, p10, p11, p01, vers):
        self.a = at; self.q = [Vector(p) for p in (p00, p10, p11, p01)]; self.L = ((self.q[1] - self.q[0]).length + (self.q[2] - self.q[3]).length) / 2; self.H = ((self.q[3] - self.q[0]).length + (self.q[2] - self.q[1]).length) / 2; self.s = 1
        self.o, self.u, self.v = self.q[0], (self.q[1] - self.q[0]).normalized(), (self.q[3] - self.q[0]).normalized()
        if self.normale(self.L / 2, self.H / 2).dot(Vector(vers) - self.q[0]) < 0: self.s = -1

    def surf(self, x, y): s, t = x / self.L, y / self.H; a, b, c, d = self.q; return a.lerp(b, s).lerp(d.lerp(c, s), t)

    def normale(self, x, y):
        s, t = x / self.L, y / self.H; a, b, c, d = self.q; du = (b - a).lerp(c - d, t); dv = (d - a).lerp(c - b, s); return du.cross(dv).normalized() * self.s

    def pt(self, x, y, h=0): return self.surf(x, y) + self.normale(x, y) * h


def tourelle(at, p, haut, canon, k=1.0):
    """Petite tourelle double : p = pied, haut = +1 dessus / -1 dessous, canon = direction des tubes."""
    p = Vector(p); z = Vector((0, 0, haut)); d = Vector(canon).normalized(); c = z.cross(d)
    at.tour(p - z * 2, z, [(0, 20 * k), (5 * k, 20 * k), (8 * k, 16 * k), (12 * k, 16 * k)], MOYEN, 14, .6)
    at.tour(p + z * 9 * k, z, [(0, 12 * k), (5 * k, 12 * k), (8 * k, 9 * k)], SOMBRE, 12)
    q = p + z * 12 * k; F = Face(at, q, d, c); F.vers(q + z * 9)
    F.forme([(-13 * k, -8 * k), (-6 * k, -11 * k), (7 * k, -11 * k), (13 * k, -6 * k), (13 * k, 6 * k), (7 * k, 11 * k), (-6 * k, 11 * k), (-13 * k, 8 * k)], 10 * k, CLAIR, 1.0 * k, retrait=2.2 * k)
    for s in (-1, 1): r = q + c * 5 * s * k + z * 5 * k; at.tige(r + d * 10 * k, r + d * 26 * k, 2.3 * k, METAL, 8); at.tige(r + d * 24 * k, r + d * 54 * k, 1.35 * k, METAL, 6)


def objets(at, nom):
    """Cree l'objet final : moitie, son reflet (memes UV) et pieces uniques."""
    mats = []
    for n in NOMS:
        m = bpy.data.materials.get('at_' + n) or bpy.data.materials.new('at_' + n); mats.append(m)
    r = []
    for cle, bm in (('demi', at.demi), ('seul', at.seul)):
        me = bpy.data.meshes.new(nom + '_' + cle); bm.to_mesh(me)
        for m in mats: me.materials.append(m)
        o = bpy.data.objects.new(nom + '_' + cle, me); bpy.context.scene.collection.objects.link(o); r.append(o)
    return r
