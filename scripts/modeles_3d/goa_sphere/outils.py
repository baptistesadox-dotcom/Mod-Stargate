"""Outils de dessin sur une coque bombee de revolution : grandes plaques qui suivent la courbure, tranches, parements, canaux. Utilises par goa_sphere/forme.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
import numpy as np
from mathutils.geometry import delaunay_2d_cdt
W = 2800.0; C = math.cos; Sn = math.sin; rad = math.radians
OR, BRONZE = ORANGE, VERT                      # deux matieres mates detournees : dorures et bronze


class Profil:
    """Courbe lisse et sans rebond passant par des points (rayon, hauteur), en fractions de W. Appel et derivee en unites."""
    def __init__(self, P):
        x, y = np.array(P, float).T; h = np.diff(x); d = np.diff(y) / h; m = np.zeros(len(x)); m[0], m[-1] = d[0], d[-1]
        for i in range(1, len(x) - 1):
            if d[i - 1] * d[i] > 0: a, b = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i])
        self.x, self.y, self.m = x.tolist(), y.tolist(), m.tolist()
    def __call__(self, r):
        r /= W; x, y, m = self.x, self.y, self.m
        if r <= x[0]: return (y[0] + m[0] * (r - x[0])) * W
        if r >= x[-1]: return (y[-1] + m[-1] * (r - x[-1])) * W
        i = 0
        while r > x[i + 1]: i += 1
        h = x[i + 1] - x[i]; t = (r - x[i]) / h; return ((2 * t ** 3 - 3 * t * t + 1) * y[i] + (t ** 3 - 2 * t * t + t) * h * m[i] + (3 * t * t - 2 * t ** 3) * y[i + 1] + (t ** 3 - t * t) * h * m[i + 1]) * W
    def d(self, r): return (self(r + 1) - self(r - 1)) / 2


def dz(f, d): return lambda r: f(r) + d
def constante(z): return Profil([(0, z), (1, z)])


# ---- reperes a plat -> monde (le groupe avant pointe vers -X)
def groupe(a, l): return (-a, l)
C42, S42 = C(rad(42)), Sn(rad(42))
def bras(s, t): return groupe(s * C42 - t * S42, s * S42 + t * C42)
def ouvert(g, m): return groupe(g * .5 + m * .8660254, g * .8660254 - m * .5)
def pol(r, t): return (r * C(rad(t)), r * Sn(rad(t)))
def _o(g, m): return (g * .5 + m * .8660254, g * .8660254 - m * .5)
def _b(s, t): return (s * C42 - t * S42, s * S42 + t * C42)
def w(P): return [(x * W, y * W) for x, y in P]
def G_(P): return [groupe(a * W, l * W) for a, l in P]


def aire(L): return sum(L[i][0] * L[(i + 1) % len(L)][1] - L[(i + 1) % len(L)][0] * L[i][1] for i in range(len(L))) / 2


def dedans(p, L):
    r = False
    for (x, y), (u, v) in zip(L, L[1:] + L[:1]):
        if (y > p[1]) != (v > p[1]) and p[0] < (u - x) * (p[1] - y) / (v - y) + x: r = not r
    return r


def dense(L, pas, ferme=True):
    r = []
    for p, q in zip(L, L[1:] + L[:1] if ferme else L[1:]): n = max(1, math.ceil(math.dist(p, q) / pas - 1e-6)); r += [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n) for i in range(n)]
    return r if ferme else r + [L[-1]]


def rentre(L, e):
    """Contour ferme retreci de e (e < 0 : agrandi), point par point ; garde le nombre de points."""
    s = 1 if aire(L) > 0 else -1; n = len(L); r = []
    for i in range(n):
        p, q, u = L[i - 1], L[i], L[(i + 1) % n]; a = Vector((q[0] - p[0], q[1] - p[1])).normalized(); b = Vector((u[0] - q[0], u[1] - q[1])).normalized(); na, nb = Vector((-a.y, a.x)) * s, Vector((-b.y, b.x)) * s; m = na + nb; m = m.normalized() if m.length > .05 else na; k = e / max(.4, m.dot(na)); r.append((q[0] + m.x * k, q[1] + m.y * k))
    return r


def mailler(bords, pas):
    """Triangule l'interieur du premier contour, moins les suivants. Rend (points, triangles, indices des bords)."""
    V, E = [], []
    for b in bords: k = len(V); V += b; E += [(k + i, k + (i + 1) % len(b)) for i in range(len(b))]
    nb = len(V); X, Y = [p[0] for p in bords[0]], [p[1] for p in bords[0]]; B = np.array(V); j = 0; y = min(Y) + pas * .5
    while y < max(Y):
        x = min(X) + pas * (.25 + .5 * (j % 2))
        while x < max(X):
            if ((B[:, 0] - x) ** 2 + (B[:, 1] - y) ** 2).min() > (pas * .6) ** 2 and dedans((x, y), bords[0]) and not any(dedans((x, y), t) for t in bords[1:]): V.append((x, y))
            x += pas
        y += pas * .87; j += 1
    P, _, F, ov, *_r = delaunay_2d_cdt([Vector(p) for p in V], E, [], 0, 1e-5, True); m = {q: i for i, o in enumerate(ov) for q in o}; T = []
    for f in F:
        c = (sum(P[i].x for i in f) / len(f), sum(P[i].y for i in f) / len(f))
        if dedans(c, bords[0]) and not any(dedans(c, t) for t in bords[1:]): T.append(tuple(f))
    I, k = [], 0
    for b in bords: I.append([m[k + i] for i in range(len(b))]); k += len(b)
    return [(p.x, p.y) for p in P], T, I


class Nappe(Face):
    """Repere pose sur une surface quelconque z = point(u, v) : base des toits et de la sphere."""
    pas = 80
    def surface(self, u, v): raise NotImplementedError
    def pt(self, u, v, h=0): return self.surface(u, v) + self.normale(u, v) * h
    def forme(self, pts, h, mat=CLAIR, b=.8, ton=None, fond=-1.5, retrait=0):
        if max(math.dist(p, q) for p in pts for q in pts) < 75 and not retrait: return super().forme(pts, h, mat, b, ton, fond)
        self.grand(pts, h, mat, retrait, ton, fond)
    def grand(self, pts, h, mat=CLAIR, e=0, ton=None, fond=-1.5, trous=(), pas=None, flanc=None, nu=False):
        """Plaque de contour quelconque (avec trous), chanfreinee de e, qui suit la surface. nu = dessus seul."""
        pas = pas or self.pas; ext = [dense(L, pas) for L in [pts] + list(trous)]; inte = [rentre(L, e if i == 0 else -e) for i, L in enumerate(ext)] if e else ext; bm = bmesh.new(); V, T, I = mailler(inte, pas); vs = [bm.verts.new(self.pt(u, v, h)) for u, v in V]
        for t in T:
            try: f = bm.faces.new([vs[i] for i in t])
            except ValueError: continue
            f.normal_update(); f.material_index = mat
            if f.normal.dot(self.normale(*V[t[0]])) < 0: f.normal_flip()
        if not nu:
            for k, (b, L) in enumerate(zip(I, ext)):
                n = len(b); s = (1 if aire(L) > 0 else -1) * (1 if k == 0 else -1); bas = [bm.verts.new(self.pt(*p, fond)) for p in L]; mil = [bm.verts.new(self.pt(*p, h - e)) for p in L] if e else None; top = [vs[i] for i in b]
                for i in range(n):
                    j = (i + 1) % n; p, q = L[i], L[j]; mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2; d = max(1e-6, math.dist(p, q)); o = self.pt(mx + (q[1] - p[1]) / d * s, my - (q[0] - p[0]) / d * s) - self.pt(mx, my)
                    for lo, hi in (((bas, mil), (mil, top)) if e else ((bas, top),)):
                        if hi[i] is hi[j]: continue
                        try: f = bm.faces.new([lo[i], lo[j], hi[j], hi[i]])
                        except ValueError: continue
                        f.normal_update(); f.material_index = mat if flanc is None else flanc
                        if f.normal.dot(o) < 0: f.normal_flip()
        self.a.fermer(bm, None, 0, ton, oriente=True)
    def ligne(self, P, l, h, mat=CLAIR, e=0, ton=None, fond=-1.5, pas=None):
        """Bande de largeur l centree sur une ligne brisee."""
        self.grand(decaler(P, l / 2) + decaler(P, -l / 2)[::-1], h, mat, e, ton, fond, pas=pas)


class Toit(Nappe):
    """Surface de revolution autour de l'axe du vaisseau : f = hauteur selon le rayon, sens = 1 dessus, -1 dessous, cadre = repere a plat."""
    def __init__(self, at, f, sens=1, cadre=groupe): self.a, self.f, self.s, self.c = at, f, sens, cadre
    def normale(self, u, v): x, y = self.c(u, v); r = max(1, math.hypot(x, y)); d = (self.f(r + 1) - self.f(r - 1)) / 2; return Vector((-d * x / r, -d * y / r, 1)).normalized() * self.s
    def surface(self, u, v): x, y = self.c(u, v); return Vector((x, y, self.f(math.hypot(x, y))))


def jupe(A, L, niv, mat, dehors=1, ton=None, pas=90, mats=None):
    """Tranche qui suit la ligne L (monde) ; niv = [(retrait vers l'interieur, hauteur(r)), ...] ; dehors = 1 si l'exterieur est a gauche du parcours."""
    P = dense(L, pas, False); N = []
    for i, p in enumerate(P):
        d = [Vector((P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1])).normalized() for j in (i - 1, i) if 0 <= j < len(P) - 1]; m = [Vector((-t.y, t.x)) for t in d]; s = sum(m, Vector((0, 0))); s = s.normalized() if s.length > .1 else m[0]; N.append(s / max(.45, s.dot(m[0])) * dehors)
    bm = bmesh.new(); R = []
    for e, z in niv: l = [(p[0] - n.x * e, p[1] - n.y * e) for p, n in zip(P, N)]; R.append([bm.verts.new((x, y, z(math.hypot(x, y)))) for x, y in l])
    vote = 0
    for k, (a, b) in enumerate(zip(R, R[1:])):
        for i in range(len(P) - 1):
            f = bm.faces.new([a[i], a[i + 1], b[i + 1], b[i]]); f.normal_update(); f.material_index = mats[k] if mats else mat
            if abs(f.normal.z) < .6: vote += (f.normal.x * N[i].x + f.normal.y * N[i].y) * f.calc_area()
    if vote < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    A.fermer(bm, None, 0, ton, oriente=True)


def murs(A, L, zb, zh, dehors=1, pas=170, retrait=0):
    """Reperes (Paroi) des pans verticaux qui suivent L, entre deux hauteurs ; x le long du parcours, y vers le haut."""
    P = dense(L, pas, False); R = []
    for p, q in zip(P, P[1:]):
        d = Vector((q[0] - p[0], q[1] - p[1])).normalized(); n = Vector((-d.y, d.x)) * dehors; p, q = [(v[0] - n.x * retrait, v[1] - n.y * retrait) for v in (p, q)]; a, b = math.hypot(*p), math.hypot(*q); R.append(Paroi(A, (*p, zb(a)), (*q, zb(b)), (*q, zh(b)), (*p, zh(a)), (p[0] + n.x * 9e4, p[1] + n.y * 9e4, 0)))
    return R


def nervures(F, g, y0=0, y1=None, l=(8, 30), v=(4, 13), h=(4, 15), mats=(CLAIR, CLAIR, MOYEN, MOYEN, FONCE), creneaux=.35, lum=.06, or_=0.0):
    """Parement vertical : cotes de largeurs inegales, certaines plus courtes, comme sur le dessin."""
    r = random.Random(g); y1 = F.H if y1 is None else y1; x = r.uniform(1, 6); H = y1 - y0
    while x < F.L - 6:
        b = min(r.uniform(*l), F.L - 2 - x); c = r.random(); a0, a1 = y0, y1
        if c < creneaux: a0 += H * r.choice((.12, .2, .32))
        elif c < creneaux + .16: a1 -= H * r.choice((.14, .25))
        if b > 4: F.plaque(x, x + b, a0, a1, r.uniform(*h), OR if r.random() < or_ else r.choice(mats), .4)
        if r.random() < lum and H > 26: yy = lerp(a0, a1, r.uniform(.3, .7)); [F.plaque(x + b + 1, x + b + 4, yy + 9 * i, yy + 9 * i + 5, 2.4, JAUNE, 0) for i in range(r.randint(1, 3))]
        x += b + r.uniform(*v)


def bandes(F, g, y0=0, y1=None, n=3):
    """Tranche basse : bandeaux horizontaux coupes en troncons, petites lumieres."""
    r = random.Random(g); y1 = F.H if y1 is None else y1; e = (y1 - y0) / n
    for i in range(n):
        x = 1.0
        while x < F.L - 4:
            b = min(r.uniform(24, 90), F.L - 1 - x); m = r.random()
            if m < .82 and b > 5: F.plaque(x, x + b, y0 + i * e + 1, y0 + (i + 1) * e - 1, r.uniform(2, 9), r.choice((CLAIR, MOYEN, MOYEN, FONCE, METAL)), .3)
            elif b > 14: F.plaque(x + 3, x + b - 3, y0 + (i + .35) * e, y0 + (i + .65) * e, 1.6, JAUNE if r.random() < .5 else SOMBRE, 0)
            x += b + r.uniform(1.5, 5)


def canal(F, P, l, g, dens=1.0, lum=.12):
    """Garnit un canal en creux : tuyaux dans le sens de la longueur, boitiers en travers, points lumineux."""
    r = random.Random(g)
    for p, q in zip(P, P[1:]):
        L = math.dist(p, q); d = ((q[0] - p[0]) / L, (q[1] - p[1]) / L); n = (-d[1], d[0]); at = lambda x, y: (p[0] + d[0] * x + n[0] * y, p[1] + d[1] * x + n[1] * y); rect = lambda x0, x1, y0, y1, h, m: F.forme([at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)], h, m, .3)
        for y in (-l * .27, l * .05, l * .3):
            x = r.uniform(0, 12)
            while x < L - 14: b = min(r.uniform(34, 70), L - x); rect(x, x + b - 2.5, y - l * .055, y + l * .055, r.uniform(4, 8), r.choice((METAL, METAL, BRONZE, MOYEN))); x += b + (r.uniform(8, 40) if r.random() < .3 else 0)
        x = r.uniform(4, 16)
        while x < L - 8:
            b = r.uniform(6, 22); y0 = r.uniform(-l * .46, l * .1); y1 = min(l * .47, y0 + r.uniform(l * .25, l * .9)); c = r.random()
            if c < lum: rect(x, x + 4.5, y0, y0 + 4.5, 11, JAUNE)
            else: rect(x, min(L, x + b), y0, y1, r.uniform(7, 15), r.choice((MOYEN, FONCE, FONCE, METAL, CLAIR)))
            x += (b + r.uniform(5, 26)) / dens


def tailler(A):
    """Ne garde que le secteur 0 - 60 degres du groupe avant."""
    bm = A.demi
    for no in ((0, -1, 0), (.8660254, .5, 0)): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-3, plane_co=(0, 0, 0), plane_no=no, clear_outer=True)
    for v in bm.verts:
        if abs(v.co.y) < 2e-3: v.co.y = 0


def conduits(F, x0, x1, y0, y1, n, g, r0=(3, 7)):
    """Tuyaux et boitiers au fond d'une fente."""
    r = random.Random(g)
    for i in range(n):
        y = lerp(y0, y1, (i + .5) / n); q = min(r.uniform(*r0), (y1 - y0) / n * .8); x = x0
        while x < x1 - 8: b = min(r.uniform(30, 120), x1 - x); F.plaque(x, x + b - 2, y - q * .6, y + q * .6, q * 1.7, r.choice((METAL, METAL, BRONZE, MOYEN)), .3); x += b + (r.uniform(6, 30) if r.random() < .4 else 0)
    x = x0 + r.uniform(4, 30)
    while x < x1 - 12: b = r.uniform(8, 30); h = (y1 - y0) * r.uniform(.4, .95); F.plaque(x, min(x1, x + b), y0, min(y1, y0 + h), r.uniform(8, 22), r.choice((MOYEN, FONCE, CLAIR, METAL)), .3); x += b + r.uniform(16, 70)
