"""Habillage du super capital a sphere : fosses, canaux, noeuds, nervures, parois, hangars, conduits, dorures, dessous. Rien ici ne change la silhouette (forme.py)."""
from outils import *; from outils import _o, _b
import forme as f


D0 = lambda f_: f_.DESSUS


def interieur(P, L): return all(dedans(p, L) for p in P)


def blinder(T, L, h0, g, l=(30, 110), t=(16, 46), h=(2, 7), angle=0, j=3.5, plein=.86, mats=(CLAIR, CLAIR, MOYEN, MOYEN, FONCE), marge=5):
    """Petites tuiles rectangulaires de tailles inegales a l'interieur du contour L, posees a la hauteur h0."""
    r = random.Random(g); c, s = C(rad(angle)), Sn(rad(angle)); M = lambda u, v: (u * c - v * s, u * s + v * c); K = [(x * c + y * s, -x * s + y * c) for x, y in L]; Q = rentre(L, marge); y = min(p[1] for p in K) + marge
    while y < max(p[1] for p in K):
        b = r.uniform(*t); x = min(p[0] for p in K) + r.uniform(0, 20)
        while x < max(p[0] for p in K):
            a = r.uniform(*l); P = [M(x, y), M(x + a - j, y), M(x + a - j, y + b - j), M(x, y + b - j)]
            if not interieur(P, Q):                       # essaie plus court pres du bord
                for k in (.66, .4): P2 = [M(x, y), M(x + a * k - j, y), M(x + a * k - j, y + b - j), M(x, y + b - j)]; P = P2 if interieur(P2, Q) else P
            if interieur(P, Q) and r.random() < plein: T.forme(P, h0 + r.uniform(*h), r.choice(mats), .3, None, h0 - 1)
            x += a
        y += b


def parsemer(T, L, h0, n, g, t=(6, 24), h=(4, 13), mats=(MOYEN, FONCE, METAL, CLAIR), angle=0, marge=8):
    r = random.Random(g); X, Y = [p[0] for p in L], [p[1] for p in L]; Q = rentre(L, marge); c, s = C(rad(angle)), Sn(rad(angle)); k = 0
    for _ in range(n * 6):
        if k >= n: break
        x, y, a, b = r.uniform(min(X), max(X)), r.uniform(min(Y), max(Y)), r.uniform(*t), r.uniform(*t) * .6; P = [(x + u * c - v * s, y + u * s + v * c) for u, v in ((-a / 2, -b / 2), (a / 2, -b / 2), (a / 2, b / 2), (-a / 2, b / 2))]
        if interieur(P, Q): T.forme(P, h0 + r.uniform(*h), r.choice(mats), .3, None, h0 - 1); k += 1


def filet(T, L, h, e=10, l=4.5, mat=OR): a = rentre(L, e); T.grand(a, h + 1.6, mat, 0, 0, h - 1, trous=[rentre(L, e + l)], pas=110)


def repere_local(c, t):
    """Repere (u le long du cercle, v vers l'exterieur) centre en c = (rayon, angle)."""
    x, y = pol(c * W, t); a, b = C(rad(t)), Sn(rad(t)); return lambda u, v: groupe(x - b * u + a * v, y + a * u + b * v)


# ------------------------------------------------------------------ dessus
def fosse(A):
    prof = 66; Z = dz(f.DESSUS, -prof); L = f.FOSSE; jupe(A, G_(L + L[:1]), [(0, dz(f.DESSUS, 2)), (0, Z)], FONCE, 1, .1); T = Toit(A, f.DESSUS); Toit(A, Z).grand(w(L), 0, SOMBRE, 0, 0, nu=True)
    for P in ([L[0], L[5]], [L[5], L[4], L[3]], [L[3], L[2]]): T.ligne(decaler(w(P), 7) if P[0] != L[0] else decaler(w(P), -7), 11, 27, MOYEN, 3, .2)
    F = Toit(A, Z, 1, repere_local(.2075, 36.6)); r = random.Random(4); H = .0225 * W; x = -.041 * W
    while x < .040 * W:                                     # bielles et reservoirs en travers de la fosse, comme sur le dessin
        b = r.uniform(9, 24); h = r.uniform(26, 62); a0, a1 = -H + r.choice((0, 0, 14)), H - r.choice((0, 0, 18)); F.plaque(x, x + b, a0, a1, h, r.choice((MOYEN, METAL, CLAIR, BRONZE)), .4); r.random() < .6 and F.plaque(x - 1.5, x + b + 1.5, lerp(a0, a1, .4), lerp(a0, a1, .52), h + 5, FONCE, 0); x += b + r.uniform(3, 9)
    for y, h in ((-H * .55, 70), (H * .5, 64)): F.plaque(-.041 * W, .038 * W, y - 4, y + 4, h, METAL, .3); [F.plaque(u, u + 9, y - 7, y + 7, h + 3, MOYEN, .3) for u in (-80, -22, 40, 88)]
    [F.plaque(u, u + 5, H * .5 + 9, H * .5 + 14, 60, JAUNE, 0) for u in (-60, 8, 70)]


def canaux(A):
    T = Toit(A, f.DESSUS)
    for P, l, g in ((f.C1, .0125, 3), (f.C2, .0115, 8), (f.C3, .0120, 15)): canal(T, w(P), l * W, g)
    # barrettes transversales qui enjambent les canaux
    for (p, q), n, l in ((f.C1, 3, .0150), (f.C2, 2, .0140), (f.C3[:2], 3, .0145), (f.C3[1:], 2, .0145)):
        p, q = Vector(p) * W, Vector(q) * W; d = (q - p).normalized(); o = Vector((-d.y, d.x)) * l * W / 2
        for i in range(n): c = p.lerp(q, (i + .8) / (n + .6)); T.forme([tuple(c + d * a + o * b) for a, b in ((-8, -1), (8, -1), (8, 1), (-8, 1))], 24, CLAIR, .5)


def noeud(A, T, p, haut):
    """Disque plat dans son anneau : emplacement des grosses tourelles."""
    c = T.pt(*p); n = T.normale(*p); A.tour(c, n, [(-4, 58), (haut + 2, 58), (haut + 6, 53), (haut + 6, 45), (haut - 6, 43)], CLAIR, 8, 0, .3); A.tour(c, n, [(0, 43), (haut + 1, 42), (haut + 3, 39)], FONCE, 28); A.tour(c, n, [(haut + 2, 40), (haut + 5, 39.5), (haut + 5, 35), (haut + 2, 34.5)], OR, 28, ouvert=True); A.tour(c, n, [(haut, 34.5), (haut + 4, 34), (haut + 7, 28), (haut + 7, 9), (haut + 5, 8)], MOYEN, 28)


def pont(A):
    """Nervures qui descendent du dome sur le pont, puis se replient sur sa tranche."""
    O = Toit(A, f.DESSUS, 1, ouvert); D = f.DESSUS
    for m0, m1, h, g0, mat in ((-.0125, .0125, 36, .1440, CLAIR), (.0185, .0335, 28, .1455, CLAIR), (.0140, .0170, 22, .1500, OR)):
        O.grand(w([(g0, m0), (.2595, m0), (.2595, m1), (g0, m1)]), h, mat, 6 if mat != OR else 1, .2, pas=46); e = 15 if mat != OR else 9; z1, z0 = D(.2595 * W) + h * .8, D(.2595 * W) - .034 * W; P = lambda g, m: ouvert(g * W, m * W); a, b, c, d = P(.2535, m0), P(.2590 + e / W, m0), P(.2590 + e / W, m1), P(.2535, m1)
        A.empiler([[(*a, z0), (*b, z0 + 10), (*c, z0 + 10), (*d, z0)], [(*a, z1 - 14), (*b, z1 - 14), (*c, z1 - 14), (*d, z1 - 14)], [(*a, z1 + 4), (*P(.2590 + e / W - .0035, m0), z1), (*P(.2590 + e / W - .0035, m1), z1), (*d, z1 + 4)]], mat, 0, .2)
        if mat == CLAIR: [O.plaque(g * W, (g + .0045) * W, (m0 - .0008) * W, (m1 + .0008) * W, h + 5, MOYEN, .4) for g in (.1760, .2090, .2420)]
    c = O.pt(.1415 * W, 0, 20); A.tour(c, (0, 0, 1), [(-40, 52), (0, 52), (16, 46), (30, 32), (38, 12)], CLAIR, 20, 0, .4); A.tour(c, (0, 0, 1), [(-3, 55), (5, 55), (8, 51)], OR, 20)
    # bande a fines lamelles le long du bord de l'ouverture, comme sur le dessin
    T = Toit(A, D); L = w([_o(.330, .1140)] + f.COIN[:5]); a, b = decaler(L, .0105 * W), decaler(L, .0265 * W); r = random.Random(6)
    for k, (p, q, u, v) in enumerate(zip(a, a[1:], b, b[1:])):
        n = max(1, int((math.dist(p, q) + math.dist(u, v)) / 2 / 23)); k_ = lambda s, t, x: (lerp(s[0], t[0], x), lerp(s[1], t[1], x))
        for i in range(n):
            x0, x1 = (i + .06) / n, (i + .94) / n
            if k == len(a) - 2 and x1 > .45: break
            T.forme([k_(p, q, x0), k_(p, q, x1), k_(u, v, x1), k_(u, v, x0)], 13 if (i + k) % 5 else 18, MOYEN if (i + k) % 5 else CLAIR, .4)


def glyphes(A):
    """Cartouche dore sur le collier."""
    r = random.Random(21); D = f.DESSUS
    for i in range(9):
        t = 15.2 + i * 3.62
        if t > 47: break
        F = Toit(A, D, 1, repere_local(.1600, t)); h = 19; F.plaque(-12.5, 12.5, -21, 21, h - .6, FONCE, 0); q = lambda x0, x1, y0, y1: F.plaque(x0, x1, y0, y1, h + 1.2, OR, 0, fond_(h)) if False else F.forme([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], h + 1.4, OR, 0, 0, h - 2)
        c = r.randrange(5)
        if c == 0: q(-8, 8, 12, 15); q(-1.5, 1.5, -15, 12); q(-8, -4, -4, -1)
        elif c == 1: q(-8, -5, -15, 15); q(5, 8, -15, 6); q(-8, 8, 6, 9)
        elif c == 2: F.forme([(8 * C(a), 5 + 8 * Sn(a)) for a in (2 * math.pi * j / 10 for j in range(10))], h + 1.4, OR, 0, 0, h - 2); q(-8, 8, -14, -11); q(-5, 5, -8, -6)
        elif c == 3: F.forme([(-8, -14), (8, -14), (0, 4)], h + 1.4, OR, 0, 0, h - 2); q(-8, 8, 10, 13)
        else: q(-8, 8, 12, 14.5); q(-8, 8, 3, 5.5); q(-8, 4, -6, -3.5); q(-8, 8, -15, -12.5)
    z = D(.147 * W); A.tour((0, 0, z), (0, 0, 1), [(-34, .1470 * W), (-32, .1452 * W), (-16, .1452 * W), (-14, .1470 * W)], OR, 96, ouvert=True)


def plaques(A):
    """Second etage : tuiles, filets dores, petits equipements."""
    T = Toit(A, f.DESSUS); P = [w(L) for L, *_ in f.PLAQUES]; H = [h for _, h, *_ in f.PLAQUES]
    for i, (L, h, m, d) in enumerate(f.PLAQUES):
        if d: filet(T, w(L), h)
    # grande plaque derriere la fosse : panneau sureleve et trappe a lamelles
    T.grand(rentre(P[2], 34), H[2] + 8, CLAIR, 3, .5, H[2] - 1); G = Toit(A, D0(f), 1, repere_local(.2560, 26.8)); [G.plaque(-46, 46, y, y + 7, H[2] + 12, FONCE if i % 2 else MOYEN, .3) for i, y in enumerate(range(-40, 34, 9))]; [G.plaque(x, x + 5, -44, 36, H[2] + 14, CLAIR, .4) for x in (-50, 45)]
    blinder(T, P[3], H[3], 11, (30, 84), (15, 30), (2, 6), angle=-18, plein=1); blinder(T, P[4], H[4], 12, (14, 30), (26, 64), (2, 8), angle=8, plein=1)
    # rail le long du trou central
    T.ligne(w([(.2590, .0640), (.3370, .0640), (.3760, .0230)]), 11, H[1] + 13, CLAIR, 2, .4, H[1] - 1); [T.forme([(a * W, .0545 * W - (a - .26) * W * .20), ((a + .0065) * W, .0530 * W - (a - .26) * W * .20), ((a + .0065) * W, .0600 * W - (a - .26) * W * .06), (a * W, .0600 * W - (a - .26) * W * .06)], H[1] + 6, FONCE if i % 2 else CLAIR, .4, None, H[1] - 1) for i, a in enumerate(np.linspace(.264, .338, 9))]
    T.grand(w([(.3870, .0905), (.4230, .0815), (.4270, .0930), (.3960, .1045), (.3870, .0985)]), H[5] + 9, CLAIR, 3, .5, H[5] - 1); [T.grand(w([(a, .0790 - (a - .43) * .32), (a + .0065, .0770 - (a - .43) * .32), (a + .0100, .0880 - (a - .43) * .5), (a + .0035, .0905 - (a - .43) * .5)]), H[5] + 6, MOYEN, 1, 0, H[5] - 1) for a in (.432, .443, .454)]
    # rampe centrale : deux longues barres au bout du trou
    T.grand(w([(.4030, .0150), (.4120, .0230), (.4620, .0180), (.4640, .0100), (.4180, .0110)]), H[6] + 15, CLAIR, 4, .5, H[6] - 1); blinder(T, w([(.3890, .0400), (.4000, .0290), (.4660, .0230), (.4700, .0390), (.3820, .0600)]), H[6], 14, (24, 70), (14, 30), (2, 6), angle=-10, plein=1); T.grand(w([(.4030, -.0075), (.4030, .0075), (.4700, .0060), (.4700, -.0060)]), H[6] + 6, FONCE, 0, 0, H[6] - 1); [T.plaque(a * W, (a + .0035) * W, -.0050 * W, .0050 * W, H[6] + 8, JAUNE if i % 3 == 1 else METAL, 0) for i, a in enumerate(np.linspace(.406, .464, 10))]
    # bras lateral : longs jours paralleles, trappe au bout
    B = Toit(A, D0(f), 1, bras); B.grand(w([(.4020, -.0445), (.4700, -.0470), (.4700, -.0165), (.4400, -.0165), (.4020, -.0305)]), H[7] + 7, CLAIR, 3, .5, H[7] - 1); [B.grand(w([(.4120, t), (.4640, t), (.4640, t + .0032), (.4120, t + .0032)]), H[7] + 11, m, 1, 0, H[7] + 6) for t, m in ((-.0420, FONCE), (-.0365, MOYEN), (-.0310, FONCE), (-.0255, MOYEN))]
    [B.plaque(s * W, (s + .0042) * W, -.0450 * W, -.0080 * W, H[7] + (12 if i % 2 else 7), MOYEN if i % 2 else FONCE, .4) for i, s in enumerate(np.linspace(.4760, .4960, 5))]; B.grand(w([(.4560, -.0070), (.4960, .0010), (.4960, .0070), (.4890, .0070)]), H[7] + 6, MOYEN, 1, .3, H[7] - 1)
    O = Toit(A, D0(f), 1, ouvert); O.grand(w([(.326, .1270), (.386, .1242), (.386, .1285), (.330, .1350)]), H[8] + 7, MOYEN, 2, .3, H[8] - 1); [O.plaque(g * W, (g + .0055) * W, .1190 * W, .1260 * W, H[8] + 6, FONCE if i % 2 else CLAIR, .3) for i, g in enumerate(np.linspace(.402, .462, 7))]
    # tablier entre collier et trou
    T.grand(rentre(P[0], 26), H[0] + 6, CLAIR, 2, .4, H[0] - 1)
    noeud(A, T, (f.NOEUD[0] * W, f.NOEUD[1] * W), 24)


# ------------------------------------------------------------------ tranches et parois
def tranches(A):
    D, S, T, F0 = f.DESSUS, f.SOUS, f.TABLETTE, f.FOND
    for L, g in ((f.DEBUT[2:], 100), ([f.DEBUT[-1]] + f.CREUX + [f.PATTE[0]], 200), (f.PATTE, 300), ([f.PATTE[-1]] + f.FLANC, 400)):
        for i, F in enumerate(murs(A, G_(L), dz(S, 11), dz(D, -16), 1, 150)): nervures(F, g + i, 2, F.H - 2) if F.H > 62 else bandes(F, g + i, 1, F.H - 1, 1 if F.H < 26 else 2)
        for i, F in enumerate(murs(A, G_(L), dz(T, 3), dz(S, -3), 1, 150, 74)): conduits(F, 2, F.L - 2, 1, F.H - 1, 2 if F.H < 40 else 3, g + 50 + i); F.L > 60 and [F.plaque(x, x + 6, F.H * .35, F.H * .62, 7, JAUNE, 0) for x in np.arange(18 + 7 * (i % 3), F.L - 12, 52)]
    for L, g in ((f.DEBUT[2:], 500), ([f.DEBUT[-1]] + f.CREUXB + [f.PATTE[0]], 600), (f.PATTE, 700), ([f.PATTE[-1]] + f.FLANC, 800)):
        for i, F in enumerate(murs(A, G_(L), dz(F0, 13), dz(T, -12), 1, 150)): nervures(F, g + i, 1, F.H - 1, (8, 34), creneaux=.25) if F.H > 55 else bandes(F, g + i, 1, F.H - 1, 1 if F.H < 26 else 2)
    # tablette des creux : conduites paralleles au bord et traverses regulieres
    U = Toit(A, T); L = w([f.DEBUT[-1]] + f.CREUXB + [f.PATTE[0]]); [U.ligne(decaler(L, e), l, h, m, 0, 0) for e, l, h, m in ((34, 9, 9, METAL), (52, 15, 13, MOYEN), (74, 8, 8, BRONZE), (92, 12, 11, METAL))]; a, b = dense(decaler(L, 20), 40, False), None; b = dense(decaler(L, 118), 40, False); n = 13
    for i in range(1, n): k = lambda Q, x: Q[min(len(Q) - 1, int(x * (len(Q) - 1)))]; p, q = Vector(k(a, i / n)), Vector(k(b, i / n)); d = (q - p).normalized(); o = Vector((-d.y, d.x)) * (6 if i % 3 else 11); U.forme([tuple(p - o), tuple(q - o), tuple(q + o), tuple(p + o)], 19 if i % 3 else 24, MOYEN if i % 3 else CLAIR, .4)


def baies(A):
    """Interieur des ouvertures : hangars a planeurs dans les parois, cuvette nervuree, ailettes, couronne d'appui."""
    M = murs(A, G_(f.MUR), dz(f.CUVETTE, 6), dz(f.DALLE, -2), 1, 170)
    for i, F in enumerate(M):
        if F.L < 60: continue
        if i < 2:
            x0, x1, y0, y1 = F.L * .1, F.L * .9, F.H * .16, F.H * .50; F.cadre(x0, x1, y0, y1, 13, 9, CLAIR, SOMBRE, .5, 1); [F.plaque(lerp(x0, x1, t), lerp(x0, x1, t) + 7, y1 - 22, y1 - 17, 2.6, JAUNE, 0) for t in (.14, .32, .5, .68, .82)]; F.plaque(x0 + 10, x1 - 10, y0 + 9, y0 + 13, 2.6, JAUNE, 0); F.plaque(x0 - 4, x1 + 4, y0 - 12, y0 - 3, 20, MOYEN, .5); nervures(F, 900 + i, y1 + 12, F.H - 6, (10, 30)); bandes(F, 920 + i, 4, y0 - 16, 2)
        else: nervures(F, 940 + i, 4, F.H - 4, (8, 26))
    K = Toit(A, f.CUVETTE, 1, ouvert)
    for m, m2 in ((0, 0), (.040, .030), (.080, .060)): K.ligne(w([(.196, m2 * .9), (.262, (m + m2) / 2), (.330, m)]), 13, 11, CLAIR, 2, .1); K.ligne(w([(.205, m2 * .9 + .0065), (.262, (m + m2) / 2 + .0065), (.324, m + .0065)]), 5, 5, METAL, 0, 0)
    P = Toit(A, f.CUVETTE, 1); [P.ligne(w([pol(r, t) for t in np.linspace(74, 24 if r < .24 else 38, 9)]), 10, 8, MOYEN, 1, 0) for r in (.222, .275)]
    [K.plaque(g * W, (g + .003) * W, (m + .018) * W, (m + .021) * W, 5, JAUNE, 0) for g in (.24, .27, .295, .318) for m in (0, .041)]
    blinder(K, w([(.288, .004), (.326, .004), (.326, .034), (.288, .029)]), 0, 41, (24, 60), (16, 34), (1.5, 5)); blinder(K, w([(.282, .046), (.320, .046), (.320, .074), (.282, .066)]), 0, 42, (24, 60), (16, 34), (1.5, 5))
    # ailettes horizontales entre la paroi et la sphere
    for z in (.108, .058, .008): L = [_o(g, m) for g, m in ((.282, .116), (.196, .108), (.158, .087), (.172, .066), (.196, .078), (.232, .096))]; A.prisme([(*groupe(a * W, l * W), z * W) for a, l in L], (0, 0, 15), MOYEN, 1); Toit(A, constante(z + 15 / W), 1, ouvert).grand(w([(.250, .1085), (.205, .1015), (.174, .0840), (.182, .0760), (.204, .0880), (.236, .1020)]), 3, FONCE, 0, 0)
    # couronne ou repose la sphere
    A.tour((0, 0, 0), (0, 0, 1), [(-.046 * W, .158 * W), (-.046 * W, .190 * W), (-.028 * W, .1925 * W), (-.018 * W, .186 * W), (-.018 * W, .170 * W), (-.030 * W, .166 * W)], CLAIR, 72, 0, .2, ouvert=True); A.tour((0, 0, 0), (0, 0, 1), [(-.0185 * W, .1845 * W), (-.0160 * W, .1840 * W), (-.0160 * W, .1810 * W), (-.0185 * W, .1805 * W)], OR, 72, ouvert=True)
    # seuil : manchons et feux
    R = Toit(A, dz(f.CUVETTE, 20), 1, ouvert); r0 = lambda m: math.sqrt(f.RSEUIL ** 2 - m * m)
    for m in (.024, .072): g = r0(m); R.grand(w([(g - .0230, m - .005), (g + .0022, m - .005), (g + .0022, m + .005), (g - .0230, m + .005)]), 9, CLAIR, 2, .3, -30)
    for i, F in enumerate(murs(A, G_([pol(f.RSEUIL, t) for t in np.linspace(41, 62, 6)]), dz(f.FOND, 12), dz(f.CUVETTE, 8), 1, 150)): bandes(F, 960 + i, 2, F.H - 2, 2)


def gorge(A):
    """Trou du bras central : gros conduits qui partent de la sphere."""
    for i, F in enumerate(murs(A, G_(f.FENTE[1:-1]), constante(.047), dz(f.DESSUS, -14), 1, 150)): nervures(F, 980 + i, 4, F.H - 4, (8, 28), (5, 14), (3, 9), (MOYEN, MOYEN, FONCE, CLAIR), .3, .16)
    z = .080 * W; T = lambda a, l, zz: Vector((*groupe(a * W, l * W), zz)); ax = Vector((-1, 0, 0)); L = (.356 - .176) * W; A.tour(T(.176, 0, z), ax, [(0, 34), (L, 34)], MOYEN, 16, ouvert=True)
    for i in range(7): x = 26 + i * 66; A.tour(T(.176, 0, z) + ax * x, ax, [(0, 34), (2, 43), (17, 43), (19, 34)], CLAIR if i % 2 else BRONZE, 16, ouvert=True)
    for l0, l1, r, zz in ((.0270, .0130, 15, .064), (.0385, .0200, 9, .058)): p, q = T(.180, l0 * .7, zz * W), T(.250, l0, zz * W); u = T(.345, l1 * .6, zz * W); barre(A, p, q, r, METAL, 10); barre(A, q, u, r, METAL, 10); [A.tour(q.lerp(u, t), u - q, [(-6, r * 1.3), (6, r * 1.3)], MOYEN, 10) for t in (.05, .35, .65, .95)]
    F = Toit(A, constante(.045)); parsemer(F, w([(.190, .002), (.190, .030), (.255, .046), (.350, .012), (.350, .002)]), 0, 26, 77, (10, 40), (6, 26))


# ------------------------------------------------------------------ sphere
def ornements(A):
    Z = lambda r: f.ZS + math.sqrt(max(0, f.RS ** 2 - r * r)); R = f.RS
    # double nervure, de l'oeil du sommet jusqu'au chapeau du pont, le long de l'axe des ouvertures
    e = Vector((-C(rad(60)), Sn(rad(60)), 0)); n = Vector((Sn(rad(60)), C(rad(60)), 0)); P = lambda t, m, h: Vector((0, 0, f.ZS)) + (e * Sn(rad(t)) + Vector((0, 0, C(rad(t))))) * (R + h) + n * m
    for s in (1, -1): Q = [P(t, s * 15, 18) for t in np.linspace(11.4, 50, 9)]; [barre(A, a, b, 8, OR, 6) for a, b in zip(Q, Q[1:])]
    [barre(A, P(t, -15, 17), P(t, 15, 17), 4.5, BRONZE, 5) for t in np.linspace(15, 47, 7)]
    # oeil du sommet et bouche du dessous
    z = Z(84); A.tour((0, 0, z), (0, 0, 1), [(-12, 98), (14, 98), (22, 91), (24, 78), (16, 72)], OR, 48, 0, 0, ouvert=True); A.tour((0, 0, z), (0, 0, 1), [(16, 72), (11, 70), (10, 60)], FONCE, 48, ouvert=True)
    z = 2 * f.ZS - Z(150); D = (0, 0, -1); A.tour((0, 0, z), D, [(-14, 168), (26, 168), (40, 156), (42, 132), (34, 122)], OR, 60, ouvert=True); A.tour((0, 0, z), D, [(34, 122), (27, 118), (27, 92)], FONCE, 60, ouvert=True); A.tour((0, 0, z), D, [(26, 94), (38, 90), (40, 80), (34, 76)], OR, 60, ouvert=True)
    for i in range(24): a = rad(15 * i + 7.5); d = Vector((C(a), Sn(a), 0)); t = Vector((-d.y, d.x, 0)); o = Vector((0, 0, z - 24)); A.prisme([o + d * 93 - t * 4, o + d * 93 + t * 4, o + d * 121 + t * 6, o + d * 121 - t * 6], (0, 0, -11), BRONZE, 0)


# ------------------------------------------------------------------ dessous
def dessous(A):
    T = Toit(A, f.FOND, -1); r = random.Random(3); s = lambda r0, r1, t0, t1, n=5: w([pol(r0, t) for t in np.linspace(t0, t1, n)] + [pol(r1, t) for t in np.linspace(t1, t0, n)]); T.grand(s(.1355, .1660, -14, 76, 16), 18, CLAIR, 5, .3); A.tour((0, 0, f.FOND(.1355 * W)), (0, 0, 1), [(-22, .1360 * W), (-20, .1335 * W), (60, .1335 * W)], MOYEN, 90, ouvert=True)
    for t in np.arange(2.0, 60, 5.0): T.grand(s(.1700, .1790, t, t + 2.9, 2), 9, JAUNE if (int(t / 5)) % 2 == 0 else MOYEN, 0, 0)
    Q = [(s(.1840, .2480, .8, 18.6), 16, CLAIR), (s(.1840, .2480, 20.4, 38.6), 12, MOYEN), (s(.1840, .2480, 40.4, 59.4), 16, CLAIR), (s(.2540, .3280, .7, 9.6), 12, MOYEN), (s(.2540, .3280, 16.6, 37.4), 16, CLAIR), (s(.2540, .3340, 38.8, 59.5), 13, MOYEN),
         (w([(.3400, -.03), (.3400, .0560), (.3790, .0640), (.4680, .0420), (.4795, .0385), (.4830, -.03)]), 16, CLAIR), (w([(.3840, .0860), (.4660, .0635), (.4690, .0745), (.4590, .0870), (.4300, .1090), (.3860, .1040)]), 12, MOYEN), (w([(.3780, .1100), (.4240, .1150), (.4160, .1480), (.4140, .1950), (.3480, .1950), (.3420, .1650)]), 16, CLAIR), (w([(.3470, .2030), (.4130, .2030), (.4080, .2580), (.3945, .2900), (.3985, .3030), (.3660, .3370), (.3230, .2440), (.3180, .2230)]), 12, MOYEN), (w(f.PLAQUES[8][0]), 15, CLAIR)]
    for i, (L, h, m) in enumerate(Q):
        T.grand(L, h, m, 4, r.uniform(-.4, .4))
        if m == MOYEN: blinder(T, rentre(L, 8), h, 50 + i, (30, 110), (18, 46), (2, 7), angle=(0, 20, 0, 0, 20, 45, 0, -14, 0, 68, 0)[i])
        else: parsemer(T, rentre(L, 16), h, 9, 70 + i, (10, 34), (3, 9)); i in (0, 6) and filet(T, L, h, 11)
    canal(T, w([(.2560, .0690), (.3380, .0760)]), .0110 * W, 91); canal(T, w([pol(.2510, t) for t in np.linspace(1, 60, 6)]), .0045 * W, 92, .8, .3); noeud(A, T, (.3570 * W, .0820 * W), 20)


def tout(A): fosse(A); canaux(A); pont(A); glyphes(A); plaques(A); tranches(A); baies(A); gorge(A); ornements(A); dessous(A)
