"""Station Midway : meme silhouette que le modele d'origine (corps octogonal, blocs lateraux en quatre tranches, colliers d amarrage, cadre en treillis, huit antennes), entierement detaillee."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
HABIT = {**HABIT, 'tuile': 480}
K = .12; U = lambda *v: tuple(x / K for x in v)
JEU = {'unites': ['tauri_midway_station'], 'k': K, 'armes': []}


def construire():
    A = Acier(); A.miroir = False
    # corps central octogonal
    OCT = [(y / K, z / K) for y, z in octo(-86, 86, -84, 84, 36)]; x0, x1 = U(-176, 176); A.enfilade([(x0, [(y * .8, z * .8) for y, z in OCT]), (x0 + 110, OCT), (x1 - 110, OCT), (x1, [(y * .8, z * .8) for y, z in OCT])], CLAIR, 1); a, b = x0 + 114, x1 - 114; n = 3
    for i, (p, q) in enumerate(zip(OCT, OCT[1:] + OCT[:1])):
        for j in range(n): G = facette(A, lerp(a, b, j / n) + 5, lerp(a, b, (j + 1) / n) - 5, p, q, (0, 0)); L = (G.H * .18, G.H * .82) if i in (0, 4) else (); peau2(G, 1500 + i * 9 + j, sauf=tuple((8, G.L - 8, y - 9, y + 9) for y in L), t=2.1); [fenetres(G, 14, G.L - 14, y, 7.6, 16, graine=i * 9 + j + int(y), plein=.5) for y in L]
        for e, s in ((x0, 1), (x1, -1)): P = Paroi(A, (e, p[0] * .8, p[1] * .8), (e + 110 * s, *p), (e + 110 * s, *q), (e, q[0] * .8, q[1] * .8), (e, (p[0] + q[0]) * 50, (p[1] + q[1]) * 50)); P.plaque(8, P.L - 8, 30, P.H - 30, 5, MOYEN if i % 2 else CLAIR, .6)
    # blocs lateraux, hauts et bas, en quatre tranches
    X = [(-151, -101), (-98, -47), (-44, 6), (9, 157)]
    for sy in (1, -1):
        for up in (1, -1):
            S4 = [(sy * y / K, up * z / K) for y, z in ((70, 3.5), (158, 3.5), ((142 if up > 0 else 135), 73), (70, 73))]
            for k, (u0, u1) in enumerate(X):
                e0, e1 = U(u0, u1); g = 1560 + k * 7 + (sy > 0) * 40 + (up > 0) * 80; A.enfilade([(e0, S4), (e1, S4)], CLAIR, 1.1); c = ((S4[0][0] + S4[2][0]) / 2, (S4[0][1] + S4[2][1]) / 2); F = facette(A, e0, e1, S4[1], S4[2], c); T = facette(A, e0, e1, S4[2], S4[3], c); B = facette(A, e0, e1, S4[0], S4[1], c)
                # face exterieure : baie sombre, bande bleue, fenetres, comme sur l'original
                l = F.L; bx = (l * .3, l * .66) if k < 3 else (l * .3, l * .56); by = (F.H * .2, F.H * .7); L = (F.H * .1, F.H * .86); peau2(F, g, sauf=((bx[0] - 14, bx[1] + 14, by[0] - 14, by[1] + 14),) + tuple((8, l - 8, y - 9, y + 9) for y in L)); [fenetres(F, 12, l - 12, y, 7.6, 16, graine=g + int(y), plein=.55) for y in L]; F.cadre(bx[0] - 10, bx[1] + 10, by[0] - 10, by[1] + 10, 14, 10, MOYEN, SOMBRE, 0); m = max(3, int((bx[1] - bx[0]) / 46)); w = (bx[1] - bx[0]) / m; q = random.Random(g)
                for i in range(m):
                    for j in range(4): z = lerp(*by, j / 4); F.plaque(bx[0] + i * w + 4, bx[0] + (i + 1) * w - 4, z + 4, z + (by[1] - by[0]) / 4 - q.uniform(4, 30), q.uniform(4, 12), q.choice((MOYEN, METAL, FONCE, CLAIR)), 0)
                (lueur(F, l * .74, l * .92, F.H * .5, 3, 8) if k < 3 else lueur(F, l * .08, l * .24, F.H * .5, 3, 8)); peau2(T, g + 3, t=2.1); T.grille(l * .3, l * .7, T.H * .3, T.H * .5, 9, 'v', 7) if k < 3 else (T.grille(l * .1, l * .3, T.H * .3, T.H * .6, 11, 'v', 7), T.grille(l * .62, l * .84, T.H * .3, T.H * .6, 11, 'v', 7)); B.plaque(10, B.L - 10, 20, B.H - 10, 3, FONCE, 0)
                for e, s in ((e0, -1), (e1, 1)): P = [(y, z) for y, z in S4]; G = Paroi(A, (e, *P[0]), (e, *P[1]), (e, *P[2]), (e, *P[3]), (e + 9000 * s, *P[0])); (peau2(G, g + 5 + s, t=2.1) if (k == 0 and s < 0) or (k == 3 and s > 0) else G.plaque(12, G.L - 12, 12, G.H - 12, 3, FONCE, 0))
            for u in (-99.5, -45.5, 7.5): [A.boite((u - 3) / K, (u + 3) / K, *sorted((sy * y / K, sy * (y + 5) / K)), *sorted((up * z / K, up * (z + 5) / K)), METAL, 0) for y, z in ((90, 20), (120, 20), (90, 55), (120, 55))]
        A.boite(*U(-150, 156), *sorted((sy * 90 / K, sy * 150 / K)), -28, 28, SOMBRE, 0); [tuyau(A, [(-1250, sy * 151 / K, z), (1290, sy * 151 / K, z)], r, m, 6, 170) for z, r, m in ((-14, 7, METAL), (4, 9, BLANC), (20, 5, ORANGE))]
        # sas lateraux
        F = paroi(A, sy * 152 / K, sy); bloc(A, *U(72, 90), *sorted((sy * 148 / K, sy * 170 / K)), *U(28, 48), 14, MOYEN, 1700 + sy, 'hbgdav'); A.tour((81 / K, sy * 170 / K, 38 / K), (0, sy, 0), [(0, 62), (16, 62), (20, 50), (20, 42), (8, 38)], METAL, 20, .6)
    # colliers d amarrage octogonaux et leurs huit mors, piece en H
    for s in (1, -1):
        e = lambda v: s * v / K; R0, R1 = 83 / K, 61 / K
        Q = lambda r, x: [(x, r * math.cos(t), r * math.sin(t)) for t in (math.pi / 4 * (i + .5) for i in range(8))]; A.empiler([Q(R1 * .98, e(184)), Q(R0 * .92, e(184)), Q(R0, e(190)), Q(R0, e(213)), Q(R0 * .94, e(221)), Q(R1, e(221)), Q(R1 * .96, e(188))], CLAIR, 1, .1, mats=[MOYEN, CLAIR, CLAIR, CLAIR, CLAIR, MOYEN, SOMBRE, SOMBRE])
        O8 = Q(R0, 0)
        for i in range(8): p, q = O8[i], O8[(i + 1) % 8]; G = facette(A, min(e(191), e(212)), max(e(191), e(212)), p[1:], q[1:], (0, 0)); L = G.H * .5; peau2(G, 1720 + i + 10 * s, sauf=((6, G.L - 6, L - 90, L + 90),), n=2, t=1.6); G.cadre(16, G.L - 16, L - 80, L + 80, 9, 8, MOYEN, SOMBRE, 0); [G.plaque(30, G.L - 30, L - 66 + j * 27, L - 50 + j * 27, 7, METAL, 0) for j in range(5)]
        D = bout(A, e(188.5), s); D.forme([(y * R1 / R0 * .97, z * R1 / R0 * .97) for _, y, z in O8], 4, SOMBRE, 0); D.cadre(-300, 300, -300, 300, 12, 16, MOYEN, FONCE, 0); [D.plaque(-280 + i * 96, -196 + i * 96, -280 + j * 96, -196 + j * 96, 9 + (i * j) % 3 * 3, MOYEN if (i + j) % 3 else FONCE, .5) for i in range(6) for j in range(6)]
        for y in (-130, 0, 130): bloc(A, *sorted((e(189), e(206 if y else 210))), y - 44, y + 44, -190, 190, 12, CLAIR, 1750 + y + s, 'hbgd' + ('v' if s > 0 else 'a'), t=1.5); bout(A, e(206 if y else 210), s).plaque(y - 26, y + 26, -84, -76, 6, BLEU, 0)
        for z in (-110, 110): A.boite(*sorted((e(189), e(203))), -140, 140, z - 26, z + 26, MOYEN, .8)
        for i in range(8):
            A.T = Matrix.Rotation(math.pi / 4 * i, 4, 'X'); r = R0 * .96; [A.prisme([(e(168), y, r - 40), (e(168), y, r + 30), (e(180), y, r + 62), (e(212), y, r + 62), (e(216), y, r + 20), (e(196), y, r - 10), (e(180), y, r - 10)], (0, 16, 0), MOYEN, 0) for y in (-46, 30)]; A.boite(*sorted((e(182), e(210))), -34, 34, r + 8, r + 48, CLAIR, .8); A.tour((e(196), -50, r + 34), (0, 1, 0), [(0, 14), (100, 14)], METAL, 10); i % 2 == 0 and feu(A, (e(202), 0, r + 60), 6)
        A.libre()
    # cadres en treillis, dessus et dessous
    for up in (1, -1):
        z = up * 89 / K; Y = 127 / K; XX = [v / K for v in (-178, -100, 5, 110, 178)]
        for y in (-Y, 0, Y): poutre(A, (XX[0], y, z), (XX[-1], y, z), 46, 230, 6.4)
        for x in XX[1:4]: poutre(A, (x, -Y, z), (x, Y, z), 42, 210, 6)
        for x, x2 in zip(XX[1:3], XX[2:4]):
            for s in (1, -1): barre(A, (x, 0, z), (x2, s * Y, z), 7, METAL, 6); barre(A, (x, s * Y, z), (x2, 0, z), 7, METAL, 6)
        for x in XX[1:4]:
            for s in (1, -1): barre(A, (x, s * Y, z), (x, s * 132 / K, up * 72 / K), 9, METAL, 6); barre(A, (x, s * 60 / K, z), (x, s * 60 / K, up * 78 / K), 9, METAL, 6)
        for x in (XX[1], XX[3]):
            for s in (1, -1): p, q = Vector((x, s * Y, z)), Vector((x, s * 233.8 / K, up * 243 / K)); d = q - p; A.tour(p, d, [(-20, 26), (20, 26), (30, 16), (d.length * .36, 14), (d.length * .37, 9), (d.length * .7, 7.5), (d.length * .71, 4.6), (d.length, 3)], METAL, 8); [A.tour(p + d * t, d, [(0, 17), (12, 17)], MOYEN, 8) for t in (.12, .24)]; feu(A, q, 5)
    [A.tour((x, y, 84 / K), (0, 0, 1), [(0, r), (r * .5, r), (r * 1.1, r * .85), (r * 1.6, r * .45), (r * 1.72, r * .1)], BLANC, 16) for x, y, r in ((560, 260, 46), (680, 250, 30), (-560, -260, 40))]; parabole(A, (-420, 260, 84 / K + 60), (-.4, .4, .8), 90, 30, 24, nerv=10); A.tour((-420, 260, 84 / K), (0, 0, 1), [(0, 30), (46, 14)], MOYEN, 10)
    texte(A, 'MIDWAY', (1080, -(157.9 - 40 / 70 * 16) / K, 300), (1, 0, 0), 64, 190, 2, BLANC, v=(0, .22, 1)) if False else None
    T = Paroi(A, (9 / K, -158 / K, 3.5 / K), (157 / K, -158 / K, 3.5 / K), (157 / K, -142 / K, 73 / K), (9 / K, -142 / K, 73 / K), (0, -9e4, 0)); o, w = T.pt(T.L * .64, T.H * .3), T.v; texte(A, 'MIDWAY', o, (1, 0, 0), 56, 230, 2, BLANC, v=w); T = Paroi(A, (157 / K, 158 / K, 3.5 / K), (9 / K, 158 / K, 3.5 / K), (9 / K, 142 / K, 73 / K), (157 / K, 142 / K, 73 / K), (0, 9e4, 0)); texte(A, 'MIDWAY', T.pt(T.L * .1, T.H * .3), (-1, 0, 0), 56, 230, 2, BLANC, v=T.v)
    return A
