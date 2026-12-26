"""Super capital Goa'uld a sphere centrale, d'apres le dessin fourni par l'utilisateur (26/12/2026) : base de Ha'tak (trois groupes de trois bras) sans pyramide, sphere nervuree au centre.
Vaisseau-mere d'Heru'ur. Proportions relevees sur le dessin (camera retrouvee par moindres carres). Tout tient dans un secteur de 60 degres, repete six fois (COPIES) : la texture sert six fois.
Reperes a plat : groupe (a = vers l'exterieur le long de l'axe, l = ecart), bras lateral (axe a 42 degres), ouverture (axe a 60 degres, m > 0 vers le groupe). Contours en fractions de la largeur W = 2800 unites."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outils import *; from outils import _o, _b
SOLEIL = VITRE                                 # panneaux de la sphere
RS, ZS = .185 * W, .060 * W                    # sphere : rayon, hauteur du centre
COPIES = [Matrix.Rotation(rad(120 * i), 4, 'Z') @ Matrix.Diagonal((1, s, 1, 1)) for i in range(3) for s in (1, -1)][1:]

# ---- profils en coupe (rayon, hauteur)
DESSUS = Profil([(.13, .190), (.147, .188), (.20, .176), (.25, .158), (.30, .1385), (.35, .1165), (.40, .0915), (.45, .067), (.49, .0475), (.515, .034)])
SOUS = Profil([(.30, .0575), (.40, .054), (.44, .049), (.48, .038), (.515, .029)])            # dessous de la coque haute
TABLETTE = Profil([(.30, .0475), (.40, .045), (.44, .037), (.48, .024), (.515, .014)])          # dessus de la coque basse
FOND = Profil([(.12, -.076), (.17, -.066), (.25, -.044), (.33, -.024), (.42, -.006), (.48, .002), (.515, .006)])
CUVETTE = Profil([(.15, -.036), (.19, -.030), (.24, -.016), (.29, .000), (.335, .012), (.36, .015)])   # fond visible dans les ouvertures
DALLE = dz(DESSUS, -.030 * W)                  # dessous du pont qui porte le collier

# ---- contours, une moitie de groupe et un debord de chaque cote
miroir_axe = lambda P: [(a, -l) for a, l in P[::-1]]
BOUT = [(.4895, .045), (.4815, .079), (.466, .0965)]
CREUX = [(.396, .1235), (.3755, .150), (.374, .188), (.3965, .272)]
CREUXB = [(.436, .1235), (.4265, .152), (.4245, .20), (.4185, .262)]
PATTE = [_b(.4955, -.0555), _b(.5095, -.0455), _b(.5095, .0455), _b(.4985, .0555)]
FLANC = [_o(.445, .1045), _o(.391, .1115), _o(.318, .1145)]                                      # cote de l'ouverture
COIN = [_o(.310, .1145), _o(.284, .100), _o(.267, .070), _o(.2585, .035), _o(.2565, 0), _o(.2585, -.035), _o(.267, -.070), _o(.284, -.100)]
DEBUT = miroir_axe(BOUT) + [(.4925, 0)] + BOUT
BORD, BORDB = DEBUT + CREUX + PATTE + FLANC, DEBUT + CREUXB + PATTE + FLANC
MUR = [_o(.318, .1145), _o(.262, .1130), _o(.205, .1075), _o(.150, .0990)]                       # paroi interieure, jusqu'a la sphere
FENTE = [pol(.147, 10.45), (.185, .032), (.249, .0495), (.263, .0475), (.362, .0125), (.3775, 0), (.362, -.0125)]
FOSSE = [pol(r, t) for r, t in ((.183, 23.5), (.183, 36), (.183, 49), (.232, 47.5), (.232, 37), (.232, 26.5))]
NOEUD = (.359, .0775)
RSEUIL = .352                                    # rayon du seuil qui ferme le bas des ouvertures
BORDS = miroir_axe([(.4860, .062), (.4655, .0975)]) + [(.4925, 0), (.4860, .062), (.4655, .0975)] + [(.396, .1235), (.3755, .150), (.374, .188), (.3965, .272)] + [_b(.5080, -.0540), _b(.5080, .0540)] + FLANC   # sans les petits coins, pour le fond de la fente
C1, C2 = [(.206, .0778), (.3380, .0778)], [(.3790, .0722), (.4720, .0500)]
C3 = [(.3525, .0990), (.3100, .2360), (.3535, .3440)]

# ---- plaques principales du dessus : (contour, epaisseur, matiere, filet dore)
PLAQUES = [
    ([(.1760, .0390), (.2475, .0570), (.2475, .0700), (.1980, .0705), (.1665, .0640)], 20, CLAIR, 1),
    ([(.2545, .0585), (.2665, .0560), (.3645, .0215), (.3790, .0070), (.3880, .0125), (.3790, .0310), (.3500, .0570), (.3380, .0700), (.2545, .0700)], 18, MOYEN, 0),
    ([(.2165, .1035), (.2245, .0865), (.2640, .0865), (.2880, .1050), (.2880, .1370), (.2700, .1620), (.2440, .1665), (.1970, .1665), (.1690, .1700), (.1839, .1543), (.2078, .1200)], 22, CLAIR, 1),
    ([(.2720, .0865), (.3330, .0865), (.3420, .1040), (.3085, .2140), (.3020, .2190), (.2760, .1650), (.2945, .1385), (.2945, .1030)], 13, MOYEN, 0),
    ([(.3585, .1060), (.3720, .1065), (.3845, .1230), (.3655, .1475), (.3640, .1820), (.3370, .1820)], 14, MOYEN, 0),
    ([(.3810, .0835), (.4680, .0610), (.4715, .0745), (.4600, .0870), (.3935, .1130), (.3795, .1010)], 20, CLAIR, 1),
    ([(.3965, -.03), (.3960, .0135), (.3870, .0335), (.3765, .0480), (.3795, .0625), (.4700, .0400), (.4800, .0380), (.4830, -.03)], 16, MOYEN, 0),
    ([(.3355, .1880), (.3640, .1880), (.3860, .2760), (.3950, .2945), (.3985, .3040), (.3650, .3385), (.3230, .2440), (.3205, .2330)], 18, CLAIR, 1),
    ([_o(.318, .1230), _o(.391, .1200), _o(.445, .1130), _o(.482, .1100), (.3440, .3520), (.3375, .3430), (.3010, .2540), (.2965, .2380), (.2830, .2160)], 16, CLAIR, 0),
]


def dessus(A):
    """Tole de base, tranche, blindage epais separe par les canaux du dessin."""
    T = Toit(A, DESSUS); arc = [pol(.147, t) for t in np.linspace(76, 10.45, 14)]
    T.grand(w(BORD + COIN + arc + FENTE[1:]), 0, FONCE, 0, .1, trous=[w(FOSSE)], nu=True, pas=88)
    jupe(A, G_(BORD), [(0, DESSUS), (0, dz(SOUS, 9)), (9, SOUS)], CLAIR, 1, .1)
    Toit(A, SOUS, -1).grand(decaler(w(BORD), 7) + decaler(w(BORDS), 84)[::-1], 0, FONCE, 0, 0, nu=True); jupe(A, G_(BORDS), [(72, dz(SOUS, 3)), (72, dz(TABLETTE, -3))], SOMBRE, 1, 0)
    g = lambda a, l: groupe(a * W, l * W); q = [g(*_o(*p)) for p in ((.3130, .1138), (.3300, .1138), (.3300, .1440), (.3130, .1440))]; A.prisme([(*p, .043 * W) for p in q], (0, 0, .018 * W), CLAIR, 1)   # butee au bout de la fente
    jupe(A, G_([FLANC[-1]] + COIN), [(0, DESSUS), (0, dz(DALLE, 12)), (12, DALLE)], CLAIR, 1, .1)
    T.ligne(w(BORD[1:] + COIN), .0082 * W, 14, CLAIR, 3, .15)                                    # ourlet
    for i, (L, h, m, _d) in enumerate(PLAQUES): T.grand(w(L), h, m, 4, (.35, -.2, .1, -.35, .2, .4, -.1, .15, -.05)[i])


def basse(A):
    """Coque basse : tranche, tablette visible dans les creux, dessous."""
    T, U = Toit(A, FOND, -1), Toit(A, TABLETTE); seuil = [pol(RSEUIL, t) for t in np.linspace(42, 80, 8)]
    jupe(A, G_(BORDB), [(10, TABLETTE), (0, dz(TABLETTE, -10)), (0, dz(FOND, 12)), (12, FOND)], CLAIR, 1, .1)
    U.grand(decaler(w(BORDB), 8) + decaler(w(BORDS), 84)[::-1], 0, FONCE, 0, .1, nu=True)
    U.ligne(w([(.4640, .1010), (.4330, .1270), (.4235, .1525), (.4215, .2000), (.4150, .2640)]), 16, 8, CLAIR, 2)
    T.grand(w(BORDB[:-1] + [_o(.362, .112)] + seuil + [pol(.135, t) for t in np.linspace(80, -14, 18)]), 0, FONCE, 0, .1, nu=True, pas=100)


def baie(A):
    """Ouverture entre deux groupes : parois, cuvette, seuil, ailettes qui tiennent la sphere."""
    jupe(A, G_(MUR), [(0, dz(DALLE, 4)), (0, dz(CUVETTE, -6))], FONCE, 1, .1)
    D = Toit(A, DALLE, -1); D.grand(w([_o(.320, .118)] + COIN + [pol(.150, t) for t in np.linspace(80, 16, 12)] + [_o(.21, .112)]), 0, FONCE, 0, 0, nu=True)
    K = Toit(A, CUVETTE); K.grand(w([pol(RSEUIL - .006, t) for t in np.linspace(38, 80, 8)] + [pol(.150, t) for t in np.linspace(80, 14, 12)] + [_o(.30, .122)]), 0, MOYEN, 0, 0, nu=True)
    jupe(A, G_([pol(RSEUIL, t) for t in np.linspace(38, 80, 10)]), [(62, dz(CUVETTE, 4)), (52, dz(CUVETTE, 20)), (10, dz(CUVETTE, 20)), (0, dz(CUVETTE, 10)), (0, dz(FOND, 10)), (10, FOND)], CLAIR, 1, .2)


def trou(A):
    """Trou a la racine du bras central : parois et plancher technique."""
    jupe(A, G_(FENTE), [(0, DESSUS), (0, constante(.044))], FONCE, 1, .1)
    Toit(A, constante(.045)).grand(w([(.140, -.034), (.140, .034), (.186, .037), (.255, .054), (.365, .016), (.382, 0), (.365, -.016), (.255, -.054), (.186, -.037)]), 0, SOMBRE, 0, 0, nu=True)


def collier(A):
    T = Toit(A, DESSUS); T.grand(w([pol(.1475, t) for t in np.linspace(76, 12.2, 14)] + [pol(.1715, t) for t in np.linspace(12.6, 76, 14)]), 17, CLAIR, 5, .3)
    jupe(A, G_([pol(.147, t) for t in np.linspace(76, 10.45, 14)]), [(0, dz(DESSUS, 14)), (0, dz(DESSUS, -.034 * W))], MOYEN, 1, .1)


class Boule(Nappe):
    """Morceau de sphere vu depuis la direction c (projection gnomonique : les grands cercles restent droits)."""
    pas = 62
    def __init__(self, A, c, R=RS): self.a = A; self.R = R; self.k = Vector(c).normalized(); self.e = self.k.cross(Vector((0, 0, 1)) if abs(self.k.z) < .95 else Vector((1, 0, 0))).normalized(); self.g = self.k.cross(self.e)
    def dir(self, u, v): return (self.k + self.e * (u / self.R) + self.g * (v / self.R)).normalized()
    def normale(self, u, v): return self.dir(u, v)
    def surface(self, u, v): return Vector((0, 0, ZS)) + self.dir(u, v) * self.R
    def plat(self, p): p = Vector(p); d = p.dot(self.k); return (p.dot(self.e) / d * self.R, p.dot(self.g) / d * self.R)


# graines des cellules de la sphere : (angle depuis le haut, angle depuis l'axe du groupe)
GRAINES = [(37, 0), (62, 33), (77, 60), (84, 0), (100, 27), (113, 60), (124, 0), (138, 38), (157, 0)]


def cellules():
    """Voronoi spherique a symetrie triple : rend [(graine, [sommets])]."""
    P = []
    for f, t in GRAINES:
        for k in range(3):
            for s in ((1,) if t in (0, 60) else (1, -1)): a = rad(t * s + 120 * k); P.append(Vector((-Sn(rad(f)) * C(a), Sn(rad(f)) * Sn(a), C(rad(f)))))
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in P]; bm.verts.index_update(); bmesh.ops.convex_hull(bm, input=vs); bm.verts.ensure_lookup_table(); r = []
    for v in bm.verts:
        n = v.co.normalized(); L = []
        for f in v.link_faces:
            c = f.normal if f.normal.dot(f.calc_center_median()) > 0 else -f.normal
            if not any((c - q).length < 1e-3 for q in L): L.append(c.copy())
        B = Boule(None, n); r.append((n.copy(), sorted(L, key=lambda p: math.atan2(*B.plat(p)[::-1]))))
    bm.free(); return r


def arrondir(L, rayon, n=5):
    """Coins remplaces par des courbes : resille organique."""
    r = []
    for i in range(len(L)):
        p, q, u = Vector(L[i - 1]), Vector(L[i]), Vector(L[(i + 1) % len(L)]); a, b = (p - q), (u - q); k = min(rayon, a.length * .46, b.length * .46); s, e = q + a.normalized() * k, q + b.normalized() * k
        for j in range(n + 1): t = j / n; r.append(tuple(s * (1 - t) ** 2 + q * 2 * t * (1 - t) + e * t * t))
    return r


def sphere(A):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=RS - 1); bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, ZS)); A.miroir = False; A.fermer(bm, SOLEIL, 0, 0, oriente=True); A.miroir = True
    axe_o = [Vector((-C(rad(60 + 120 * k)), Sn(rad(60 + 120 * k)), 0)) for k in range(3)]
    for n, L in cellules():
        t = math.degrees(math.atan2(n.y, -n.x)); t = (t + 180) % 360 - 180; proche = -62 < t < 122 or abs(n.z) > .97
        B = Boule(A, n); P = [B.plat(p) for p in L]; m = 15
        # bord elargi le long de l'axe des ouvertures, sur le dome : la double nervure s'y pose
        I = []; k = len(P); s = 1 if aire(P) > 0 else -1; D = []
        for i in range(k):
            a, b = L[i], L[(i + 1) % k]; c = (a + b).normalized(); large = c.z > .55 and any(abs(c.cross(q).z) < .02 and c.dot(q) > 0 for q in axe_o); p, q = P[i], P[(i + 1) % k]; l = math.dist(p, q); nx, ny = -(q[1] - p[1]) / l * s, (q[0] - p[0]) / l * s; D.append((nx, ny, nx * p[0] + ny * p[1] + (27 if large else m)))
        for i in range(k): (a, b, c), (d, f, g) = D[i - 1], D[i]; q = a * f - b * d; I.append(((c * f - b * g) / q, (a * g - c * d) / q))
        J = arrondir(I, 95)
        if proche: B.grand(P, 15, OR, 4, .1, fond=-3, trous=[J], pas=70)


def construire(details=True):
    A = Acier(); A.miroir = True; dessus(A); basse(A); baie(A); trou(A); collier(A); sphere(A)
    if details: sys.modules.setdefault('forme', sys.modules[__name__] if __name__ in sys.modules else sys.modules.get('forme')); import details as D; D.tout(A)
    tailler(A); return A


OCCULTANT = True   # les pieces uniques (la boule de plasma) font de l'ombre mais ne sont ni cuites ni exportees avec la coque : voir goa_soleil et goa_flux
from forme_goa import HABIT
