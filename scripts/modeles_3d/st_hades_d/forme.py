"""Hades, proposition D : forteresse en etoile a six pointes, blindage incline, citadelle centrale basse."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from bastion import *
HABIT = {**HABIT, 'tuile': 640}
P = lambda a, r: (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)))
RE, RI = 1900, 900


def etoile(k=1.0, e=RE, i=RI, pointe=150):
    """Six pointes coupees : creux, epaules, bout tronque."""
    Q = []
    for j in range(6):
        a = 60 * j; u, v = P(a, 1), P(a + 90, 1); Q += [tuple(u[n] * e * k - v[n] * pointe * k for n in (0, 1)), tuple(u[n] * e * k + v[n] * pointe * k for n in (0, 1)), P(a + 30, i * k)]
    return Q


def construire():
    A = Acier(); A.miroir = False; E = etoile()
    # corps en etoile : tranche verticale, glacis incline dessus et dessous
    etage(A, E, -70, 70, 0, MOYEN, 1300, (.5,), 1.6, .7); H = etage(A, E, 70, 210, 150, CLAIR, 1330, (), 1.9); etage(A, E, -70, -230, 190, CLAIR, 1360, (.5,), 1.8)
    Q = rentrer(E, 150)
    for j in range(6):
        p0, p1, c = Q[3 * j], Q[3 * j + 1], Q[3 * j + 2]; c0 = Q[3 * j - 1]; F = Paroi(A, (*c0, 210), (*c, 210), (*p1, 210), (*p0, 210), (0, 0, 9e4)); vetir(F, 1390 + j, (), 1.9, n=26)
        A.poser(60 * j); [A.enfilade([(640, [(s * 356, 200), (s * 316, 200), (s * 316, 238), (s * 356, 238)]), (1640, [(s * 86, 200), (s * 62, 200), (s * 62, 232), (s * 86, 232)])], MOYEN, 0) for s in (1, -1)]
        # nervures du glacis et proue
        for s in (1, -1):
            for t in (.24, .5, .76): a, b = [Vector((*v, z)) for v, z in ((E[1], 70), (E[2], 70))]; q = Q[1], Q[2]; o = a.lerp(b, t); w = Vector((*q[0], 210)).lerp(Vector((*q[1], 210)), t); d = (b - a).normalized() * 15; S = Vector((1, s, 1)); A.empiler([[(o - d) * S, (o + d) * S, (o + d + Vector((0, 0, 24))) * S, (o - d + Vector((0, 0, 24))) * S], [(w - d - Vector((0, 0, 14))) * S, (w + d - Vector((0, 0, 14))) * S, (w + d + Vector((0, 0, 16))) * S, (w - d + Vector((0, 0, 16))) * S]], MOYEN, 0)
        feu(A, (1890, 0, 74), 8); [projecteur(A, (1900, y, 40), (1, 0, 0), 9) for y in (-90, 90)]; A.libre()
    # citadelle centrale
    for k, (r, z0, z1, ret, m, f) in enumerate(((800, 210, 330, 60, CLAIR, (.3, .7)), (640, 330, 450, 50, CLAIR, (.3, .7)), (480, 450, 580, 40, MOYEN, (.3, .7)), (340, 580, 720, 30, CLAIR, (.3, .7)))): etage(A, reg(6, r, 0.5), z0, z1, ret, m, 1420 + k * 9, f, 1.6, .6); G = reg(6, r - ret * 1.15 - 14, .5); [garde(A, (*a, z1), (*b, z1), 16, 110, 1.6) for a, b in zip(G, G[1:] + G[:1])]
    passerelle(A, (0, 0), 240, 720, 66, 6, 2); etage(A, reg(6, 190), 806, 860, 50, MOYEN, 1460, (), 1.2); parabole(A, (-50, 40, 950), (-.6, .3, .75), 140, 46, 28, nerv=12); A.tour((-50, 40, 858), (0, 0, 1), [(0, 46), (70, 22)], MOYEN, 12); [mat_radio(A, p, q, 8) for p, q in (((80, 0, 860), (86, 0, 1180)), ((10, -100, 860), (14, -106, 1060)), ((500, 200, 330), (508, 206, 640)), ((500, -200, 330), (508, -206, 580)))]; [dome_radar(A, (*P(a, 540), 450), 44) for a in (30, 150, 270)]
    # dessous
    for k, (r, z0, z1, ret, m) in enumerate(((640, -230, -380, 70, MOYEN), (460, -380, -520, 60, CLAIR), (300, -520, -660, 60, MOYEN))): etage(A, reg(6, r, .5), z0, z1, ret, m, 1480 + k * 9, (.5,), 1.5)
    A.tour((0, 0, -660), (0, 0, -1), [(0, 150), (40, 150), (56, 110), (150, 190), (150, 172), (64, 70)], METAL, 26)
    # pointes : batteries lourdes sur quatre, missiles devant et derriere
    for i, a in enumerate((60, 120, 240, 300)): x, y = P(a, 1290); A.tour((x, y, 200), (0, 0, 1), [(0, 230), (60, 230), (74, 214)], CLAIR, 28, .8); tourelle_lourde(A, (x, y, 274), 1, a - 180, 1.56, 3, 340, 7 + i); x, y = P(a, 1200); tourelle_pd(A, (x, y, -228), -1, a - 180, 2.2)
    for a in (0, 180): A.poser(a - 180); cellules(A, -1500, -106, 214, 6, 4, 50); bloc(A, -1130, -760, -170, 170, 206, 300, 40, MOYEN, 1500 + a, 'hgda', {}, (('g', .5, .5), ('d', .5, .5), ('a', .5, .5)), 1.4)
    # hangars dans les creux, quais
    for a in (30, 150, 210, 330): A.poser(a - 180); bloc(A, -1130, -760, -270, 270, -180, 180, 70, CLAIR, 1520 + a, 'hbgda', {'a': ((50, 490, 50, 290),)}, (('g', .7, .5), ('d', .7, .5)), 1.5); gueule(A, -1131, 200, -100, 96, 170, 1.1, 4)
    for a in (90, 270): A.poser(a - 180); bloc(A, -1080, -760, -200, 200, -150, 150, 60, MOYEN, 1560 + a, 'hbgda', {}, (('a', .3, .6), ('a', .7, .6)), 1.4); [poutre(A, (-1080, y, 0), (-1420, y, 0), 60, 70, 5) for y in (-110, 110)]; A.boite(-1450, -1400, -170, 170, -44, 44, MOYEN, .8); [feu(A, (-1440, y, 48), 7) for y in (-150, 150)]
    A.libre(); return A
