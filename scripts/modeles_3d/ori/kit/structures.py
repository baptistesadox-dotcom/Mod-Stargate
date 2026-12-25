"""Structures orbitales ori. Repere : Z vers le haut ; dans le jeu x = Y, y = Z, z = -X (l'avant est vers -X). Details a l'echelle des vaisseaux."""
from kit import *
import random
rad = lambda p: Vector((p.x, p.y, 0)) if abs(p.x) + abs(p.y) > .01 else Vector((1, 0, 0)); HAUT = lambda p: Vector((0, 0, 1)); Z = (0, 0, 1)
arc = lambda a0, a1, n, r, z: [P3(r(t), a0 + (a1 - a0) * t, z(t)) for t in (i / n for i in range(n + 1))]
def repere(axe): z = Vector(axe).normalized(); x = z.orthogonal().normalized(); return x, z.cross(x), z
# --- finitions fines, communes a toutes
def peigne(A, c, axe, R, H, n, l=4.2, e=4.5, dep=.5):
    """Lamelles verticales sur le pourtour d'un anneau."""
    x, y, z = repere(axe); c = Vector(c)
    for k in range(n): t = 2 * math.pi * (k + dep) / n; d = x * math.cos(t) + y * math.sin(t); A.boite(c + d * (R + e * .4), z, z.cross(d), H, l, e)
def hampes(A, n, r0, z0, r1, z1, ep, dep=0, noeud=True):
    for k in range(n):
        a = dep + 360 * k / n; p, q = P3(r0, a, z0), P3(r1, a, z1); A.tige(p, q, ep)
        if noeud: m = (p + q) / 2; A.boite(m, q - p, P3(1, a + 90, 0), ep * 12, ep * 3.6, ep * 2.6)
def poutre(A, p, q, h, e, haut=Z):
    """Passerelle : ame sombre, deux lisses fines et des modules poses dessus."""
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); v = Vector(haut); v = (v - d * v.dot(d)).normalized(); s = d.cross(v); L = (q - p).length; A.boite((p + q) / 2, d, v, L, h, e)
    for g in (-1, 1): A.tige(p + v * h * .78 * g, q + v * h * .78 * g, max(.5, h * .045))
    n = max(2, int(L / (h * 2.2))); r = random.Random(int(L * 7))
    for k in range(n): t = (k + .5) / n; c = p + d * L * t; A.boite(c + s * e * .5 * r.choice((-1, 1)), d, v, h * r.uniform(.5, 1.2), h * r.uniform(.35, .75), e * r.uniform(.5, .9)); A.tige(c - v * h * .8, c + v * h * .8, max(.4, h * .035))
def antenne(A, p, d, h, r=.9):
    p, d = Vector(p), Vector(d).normalized(); A.tige(p, p + d * h, r, r2=r * .35); s = d.orthogonal().normalized()
    for t, l in ((.45, 6), (.62, 4), (.76, 2.6)): A.tige(p + d * h * t - s * l * r, p + d * h * t + s * l * r, r * .4)
def grappe(A, p, n, haut, l, h, g=1):
    """Petits modules techniques poses sur la coque."""
    r = random.Random(g); n = Vector(n).normalized(); v = Vector(haut); v = (v - n * v.dot(n)).normalized(); u = v.cross(n); p = Vector(p); A.boite(p, u, v, l, h, min(l, h) * .10)
    for k in range(9): a, b = r.uniform(-.36, .36), r.uniform(-.36, .36); A.boite(p + u * l * a + v * h * b + n * min(l, h) * .07, u, v, l * r.uniform(.10, .26), h * r.uniform(.10, .26), min(l, h) * r.uniform(.08, .22))
def creuser(A, L, prof, mat=PANNEAU):
    """L = [(origine, direction, haut, largeur, hauteur)] : panneaux sombres incrustes la ou le rayon touche la coque."""
    O = []
    for o, d, h, l, c in L:
        s = A.surface(o, d)
        if s: O.append(A.capsule(s[0], s[1], h, l, c, prof * 2.2 + 2))
        else: print('  panneau sans appui', [round(x) for x in o])
    A.incruster(O, prof, mat)
def anneau(A, c, axe, Ri, Ro, H, n=96, dents=0, **k):
    A.anneau(c, axe, Ri, Ro, H, n=n, **k)
    if dents: peigne(A, c, axe, Ro, H * .88, dents, max(1.6, H * .09), max(1.8, H * .10))
pointe = lambda f, g: [(t, max(v, g)) for t, v in f]
def seminaire(A):
    """Seminaire de Guerre : flamme fermee, trois lames torsadees. 266 x 826."""
    def lame(a, k): T = [(-300, 16, -24), (-215, 62, -12), (-110, 104, -2), (20, 116, 8), (140, 92, 24), (260, 52, 46), (350, 34, 66), (420, 40, 84)]; A.bras([P3(r, a + d, z) for z, r, d in T], [(0, 6), (.14, 26), (.34, 40), (.5, 36), (.72, 24), (.9, 12), (1, 3.4)], [(0, 5), (.14, 17), (.34, 20), (.6, 16), (.85, 9), (1, 3.2)], rad)
    autour(3, lame); autour(3, lambda a, k: A.bras([P3(34, a + 60, -150), P3(74, a + 60, -205), P3(84, a + 62, -290), P3(62, a + 64, -356)], [(0, 22), (.4, 20), (1, 3)], [(0, 16), (.4, 12), (1, 3)], rad))
    A.tourne([(1, -404), (7, -360), (20, -300), (52, -232), (74, -186), (76, -158), (58, -132), (30, -118), (1, -112)]); A.fondre(2.1, 9, 26000)
    creuser(A, [(P3(220, 120 * k + d, z), -P3(1, 120 * k + d, 0), Z, 24 if h > 80 else 28, h) for k in range(3) for z, d, h in ((-84, 0, 78), (22, 8, 104), (132, 22, 84))] + [(P3(200, 60 + 120 * k, -166), -P3(1, 60 + 120 * k, 0), Z, 46, 34) for k in range(3)], 3.2)
    anneau(A, (0, 0, 14), Z, 66, 98, 46, dents=24); anneau(A, (0, 0, 176), Z, 34, 52, 24, 72, 18); anneau(A, (0, 0, -108), Z, 26, 44, 16, 72); A.lumiere((0, 0, 14), 17); hampes(A, 6, 39, -104, 72, -8, 1.3, 30); hampes(A, 6, 74, 36, 43, 166, 1.2, 30, False)
    for k in range(3): a = 120 * k; poutre(A, P3(76, a + 78, 222), P3(76, a + 78, 304), 9, 4, P3(1, a + 168, 0)); A.tige(P3(74, a + 78, 240), P3(50, a + 50, 246), 1.8); A.tige(P3(74, a + 78, 282), P3(46, a + 54, 284), 1.8); antenne(A, P3(76, a + 78, 304), Z, 52)
def scriptorium(A):
    """Scriptorium d'Origine : lotus ouvert, six petales, longue racine et trois aiguilles. 474 x 767."""
    for k in range(6): a = 60 * k; A.bras([P3(26, a, -96), P3(92, a, -70), P3(172, a, -4), P3(222, a, 92), P3(226, a, 176)], [(0, 22), (.25, 40), (.55, 50), (.82, 27), (1, 3.4)], [(0, 14), (.3, 13), (.6, 11), (1, 3)], lambda p: Vector((-p.x, -p.y, 190)))
    for k in range(6): a = 60 * k + 30; A.bras([P3(24, a, -104), P3(76, a, -128), P3(104, a, -186), P3(84, a, -246)], [(0, 18), (.4, 15), (1, 3)], [(0, 14), (.4, 10), (1, 3)], rad)
    for k in range(3): a = 120 * k + 30; A.bras([P3(30, a, -86), P3(58, a, 10), P3(50, a, 150), P3(26, a + 14, 290), P3(20, a + 26, 396)], [(0, 18), (.3, 14), (.7, 8), (1, 2.6)], [(0, 14), (.3, 10), (.7, 6), (1, 2.6)], rad)
    A.tourne([(1, -372), (6, -330), (14, -262), (30, -190), (56, -140), (66, -112), (56, -88), (30, -76), (1, -72)]); A.fondre(2.5, 9, 30000)
    creuser(A, [(P3(r, 60 * k, -330), P3(.35, 60 * k, 1), P3(1, 60 * k, .6), l, h) for k in range(6) for r, l, h in ((70, 30, 62),)] + [(P3(420, 60 * k, 112), -P3(1, 60 * k, 0), Z, 26, 58) for k in range(6)] + [(P3(160, 60 * k + 30, -116), -P3(1, 60 * k + 30, 0), Z, 26, 22) for k in range(6)], 3)
    anneau(A, (0, 0, 34), Z, 84, 124, 40, dents=36); anneau(A, (0, 0, 148), Z, 56, 72, 20, 72, 20); anneau(A, (0, 0, 258), Z, 30, 42, 14, 60); anneau(A, (0, 0, -150), Z, 62, 78, 14, 72); A.lumiere((0, 0, 62), 18); hampes(A, 6, 118, 50, 66, 140, 1.1, 30, False); hampes(A, 3, 64, 156, 37, 252, 1, 90, False)
    for k in range(6): a = 60 * k; A.tige(P3(122, a, 30), P3(168, a, 6), 2.2); poutre(A, P3(226, a, 176), P3(226, a, 226), 5, 3, P3(1, a + 90, 0)); antenne(A, P3(226, a, 226), Z, 44, .7); grappe(A, P3(75, a + 30, -106), P3(1, a + 30, .2), Z, 14, 12, k)
def escorte(A):
    """Chantier d'Escorte : berceau de quatre doigts autour de la cale. 482 x 675."""
    for k in range(4): a = 45 + 90 * k; A.bras([P3(40, a, -210), P3(138, a, -150), P3(214, a, -30), P3(226, a, 110), P3(196, a, 250), P3(140, a, 336)], [(0, 34), (.25, 44), (.5, 40), (.78, 23), (1, 3.6)], [(0, 24), (.25, 26), (.5, 22), (.8, 13), (1, 3.4)], rad); A.bras([P3(40, a + 45, -210), P3(92, a + 45, -214), P3(118, a + 45, -258), P3(96, a + 45, -304)], [(0, 24), (.4, 18), (1, 3.2)], [(0, 18), (.4, 13), (1, 3.2)], rad)
    A.tourne([(1, -306), (12, -286), (44, -250), (84, -216), (92, -192), (74, -168), (36, -156), (1, -152)]); A.fondre(2.7, 9, 28000)
    creuser(A, [(P3(420, 45 + 90 * k, z), -P3(1, 45 + 90 * k, 0), Z, l, h) for k in range(4) for z, l, h in ((-96, 34, 74), (30, 32, 112), (156, 22, 78))] + [(P3(300, 90 * k, -196), -P3(1, 90 * k, 0), Z, 52, 30) for k in range(4)], 3.4)
    anneau(A, (0, 0, -18), Z, 122, 172, 46, 112, 40); anneau(A, (0, 0, -126), Z, 52, 80, 26, 80, 22); A.lumiere((0, 0, -34), 19); hampes(A, 8, 74, -112, 140, -40, 1.7, 22.5)
    for k in range(4):
        a = 45 + 90 * k; A.tige(P3(170, a, -18), P3(206, a, -18), 5); b = a + 45
        for z in (74, 176): poutre(A, P3(214, a, z), P3(118, a, z), 11, 6); A.tige(P3(118, a, z), P3(84, a, z - 6), 1.4, r2=.5); grappe(A, P3(116, a, z), -P3(1, a, 0), Z, 13, 16, k + z)
        poutre(A, P3(166, b, 10), P3(178, b, 120), 9, 5, P3(1, b + 90, 0)); antenne(A, P3(178, b, 120), Z, 40)
def fonderie(A):
    """Fonderie Cathedrale : fer a cheval ouvert vers l'avant, huit nervures en ogive, double anneau de forge. 1054 x 498."""
    R = 404
    for s in (1, -1):
        A.bras(arc(0, 158 * s, 9, lambda t: R + 26 * t - 60 * t ** 6, lambda t: 10 + 46 * t ** 5), [(0, 62), (.25, 54), (.6, 44), (.85, 26), (1, 6)], [(0, 90), (.25, 74), (.6, 56), (.85, 30), (1, 6)], rad); A.bras(arc(6 * s, 132 * s, 8, lambda t: R - 40 + 34 * t, lambda t: -92 + 52 * t ** 2), [(0, 30), (.4, 26), (.8, 15), (1, 5)], [(0, 40), (.4, 32), (.8, 17), (1, 5)], rad)
        for a in (30, 63, 96, 129): A.bras([P3(R + 10, a * s, 14), P3(R + 62, a * s, 96), P3(R + 68, (a + 1) * s, 196), P3(R + 26, (a + 1) * s, 290), P3(R - 58, a * s, 348)], [(0, 60), (.13, 32), (.4, 21), (.75, 13), (1, 4.4)], [(0, 60), (.13, 25), (.4, 16), (.75, 10), (1, 4.4)], rad)
        A.bras([P3(R - 6, 24 * s, -60), P3(R + 26, 26 * s, -104), P3(R - 14, 28 * s, -150)], [(0, 26), (.5, 17), (1, 4.6)], [(0, 28), (.5, 16), (1, 4.6)], rad)
    A.bras([P3(R - 110, 0, 40), P3(R - 10, 0, 62), P3(R + 78, 0, 30), P3(R + 88, 0, -44), P3(R + 26, 0, -122), P3(R - 10, 0, -148)], [(0, 8), (.25, 92), (.5, 128), (.75, 98), (1, 8)], [(0, 8), (.25, 26), (.5, 40), (.75, 34), (1, 8)], lambda p: Vector((1, 0, .3))); A.fondre(4.4, 12, 40000)
    creuser(A, [(P3(900, a * s, 2), -P3(1, a * s, 0), Z, 112, 30) for a in (46, 79, 112, 141) for s in (1, -1)] + [(P3(R + 4, a * s, 420), (0, 0, -1), P3(1, a * s, 0), 104, 26) for a in (46, 79, 112) for s in (1, -1)] + [((900, 0, 6), (-1, 0, 0), Z, 132, 62)] + [((900, 62 * s, -58), (-1, 0, 0), Z, 54, 22) for s in (1, -1)], 6)
    anneau(A, (0, 0, 0), Z, 222, 292, 70, 144, 72); anneau(A, (0, 0, -52), Z, 128, 164, 32, 108, 36); A.lumiere((0, 0, -10), 38); hampes(A, 16, 160, -48, 224, -22, 2.4, 11.25, False)
    for a in (46, 79, 112, 141):
        for s in (1, -1): poutre(A, P3(290, a * s, 4), P3(R - 34, a * s, 6), 17, 9); grappe(A, P3(R - 50, (a + 8) * s, 20), -P3(1, (a + 8) * s, 0), Z, 34, 24, a)
    for s in (1, -1):
        for d, z in ((0, 30), (9, 8)): poutre(A, P3(R + 62, (150 + d) * s, z), P3(R + 88, (133 + d) * s, z), 15, 8, P3(1, 141 * s, 0)); A.tige(P3(R + 74, (142 + d) * s, z), P3(R + 14, (142 + d) * s, z - 2), 3.4)
        antenne(A, P3(R + 40, 20 * s, 74), Z, 74, 1.4); antenne(A, P3(R + 56, 12 * s, 70), Z, 48, 1.1)
def orici(A):
    """Sanctuaire de l'Orici : grand halo vertical tourne vers l'avant, mandorle et longs bras qui encadrent le Titan. 2256 x 3960 x 2046."""
    R = 470
    A.bras([(150, 0, -1955), (250, 0, -1300), (262, 0, -560), (270, 0, 0), (262, 0, 640), (240, 0, 1420), (120, 0, 1995)], [(0, 14), (.16, 90), (.4, 176), (.6, 172), (.84, 88), (1, 14)], [(0, 14), (.16, 72), (.5, 104), (.84, 62), (1, 14)], lambda p: Vector((1, 0, 0)))
    for s in (1, -1):
        A.bras([(190, 70 * s, -1480), (150, 330 * s, -1050), (60, 640 * s, -480), (0, 742 * s, 60), (40, 640 * s, 640), (110, 380 * s, 1180), (120, 220 * s, 1640)], [(0, 14), (.18, 80), (.45, 128), (.7, 92), (1, 14)], [(0, 14), (.18, 62), (.45, 88), (.7, 64), (1, 14)], lambda p: Vector((0, p.y, 0)))
        A.bras([(40, 690 * s, 20), (-260, 940 * s, -20), (-760, 1050 * s, -40), (-1240, 960 * s, 10), (-1660, 760 * s, 110)], [(0, 120), (.25, 96), (.6, 66), (.85, 38), (1, 13)], [(0, 90), (.25, 74), (.6, 52), (.85, 30), (1, 13)], lambda p: Vector((0, p.y, 0)))
        A.bras([(60, 560 * s, -420), (-180, 760 * s, -560), (-560, 800 * s, -640), (-960, 640 * s, -590)], [(0, 90), (.3, 62), (.7, 36), (1, 12)], [(0, 70), (.3, 46), (.7, 28), (1, 12)], lambda p: Vector((0, p.y, 0)))
        A.bras([(60, 590 * s, 420), (-160, 760 * s, 600), (-460, 790 * s, 730), (-800, 640 * s, 760)], [(0, 84), (.3, 56), (.7, 32), (1, 12)], [(0, 64), (.3, 42), (.7, 26), (1, 12)], lambda p: Vector((0, p.y, 0)))
        A.bras([(230, 90 * s, -1240), (120, 250 * s, -1480), (60, 260 * s, -1760)], [(0, 60), (.5, 36), (1, 12)], [(0, 46), (.5, 28), (1, 12)], lambda p: Vector((0, p.y, 0)))
    A.fondre(12.5, 10, 44000)
    creuser(A, [((-600, 700 * s, z), (1, 0, 0), Z, 92, 330) for s in (1, -1) for z in (-330, 330)] + [((a, 1600 * s, -10), (0, -s, 0), (1, 0, 0), 62, 260) for s in (1, -1) for a in (-420, -800, -1180)] + [((900, 0, z), (-1, 0, 0), Z, 130, 420) for z in (-760, -150, 460, 1020)] + [((-600, 0, z), (1, 0, 0), Z, 110, 300) for z in (-1080, 1080)], 15)
    anneau(A, (-40, 0, 40), (1, 0, 0), R - 30, R + 110, 170, 192, 96); anneau(A, (-150, 0, 40), (1, 0, 0), R - 130, R - 60, 76, 160, 64); anneau(A, (244, 0, 1010), Z, 190, 262, 90, 112, 40); anneau(A, (246, 0, -980), Z, 196, 270, 90, 112, 40); A.lumiere((-70, 0, 40), 92)
    for k in range(12): a = math.radians(30 * k + 15); d = Vector((0, math.cos(a), math.sin(a))); A.tige(Vector((-120, 0, 40)) + d * (R - 60), Vector((-60, 0, 40)) + d * (R - 20), 7)
    for s in (1, -1):
        for x, y, z in ((-420, 1010, -30), (-800, 1040, -40), (-1180, 970, 0)): poutre(A, (x, (y - 50) * s, z), (x - 30, (y - 330) * s, z + 6), 42, 22); A.tige((x - 30, (y - 330) * s, z + 6), (x - 40, (y - 460) * s, z - 10), 5, r2=2); grappe(A, (x - 30, (y - 332) * s, z + 6), (0, -s, 0), Z, 46, 56, int(-x))
        poutre(A, (0, 566 * s, 40), (20, 690 * s, 40), 60, 30); antenne(A, (-1660, 760 * s, 116), (-.4, 0, 1), 210, 4); poutre(A, (150, 330 * s, 1300), (150, 330 * s, 1560), 34, 16, (1, 0, 0)); A.tige((150, 330 * s, 1430), (150, 250 * s, 1430), 7); antenne(A, (150, 330 * s, 1560), Z, 200, 4)
def creuset(A):
    """Creuset Exotique : calice de huit cotes, metal en fusion au centre, pied a racines. 1102 x 992."""
    for k in range(8): a = 45 * k + 22.5; A.bras([P3(44, a, -190), P3(150, a, -130), P3(330, a, -10), P3(470, a, 170), P3(528, a, 360), P3(500, a, 492)], [(0, 32), (.2, 44), (.45, 58), (.7, 40), (.9, 18), (1, 5)], [(0, 24), (.3, 26), (.6, 23), (.9, 12), (1, 5)], lambda p: Vector((p.x, p.y, -260)))
    for k in range(8): a = 45 * k; A.bras([P3(40, a, -320), P3(120, a, -352), P3(196, a, -420), P3(206, a, -480)], [(0, 32), (.4, 26), (1, 5)], [(0, 24), (.4, 19), (1, 5)], rad)
    A.tourne([(1, -482), (16, -450), (52, -392), (92, -340), (86, -300), (58, -262), (56, -230), (92, -196), (110, -168), (90, -146), (40, -134), (1, -130)]); A.fondre(5.0, 10, 40000)
    creuser(A, [(P3(r, 45 * k + 22.5, z), P3(-1, 45 * k + 22.5, 1.25), P3(.8, 45 * k + 22.5, 1), l, h) for k in range(8) for r, z, l, h in ((430, -260, 46, 116), (640, -150, 40, 124))] + [(P3(300, 45 * k + 22.5, -330), -P3(1, 45 * k + 22.5, 0), Z, 40, 36) for k in range(8)], 6)
    anneau(A, (0, 0, 150), Z, 318, 396, 76, 160, 80); anneau(A, (0, 0, 40), Z, 206, 254, 44, 128, 48); anneau(A, (0, 0, -246), Z, 66, 92, 30, 80, 24); A.lumiere((0, 0, 96), 58); hampes(A, 16, 250, 50, 326, 122, 2.6, 0, False)
    for k in range(8): a = 45 * k + 22.5; A.tige(P3(392, a, 150), P3(446, a, 156), 9); poutre(A, P3(330, a + 22.5, 196), P3(150, a + 22.5, 206), 16, 9); A.tige(P3(150, a + 22.5, 206), P3(104, a + 22.5, 176), 2.4, r2=1); grappe(A, P3(148, a + 22.5, 206), -P3(1, a + 22.5, 0), Z, 20, 26, k); antenne(A, P3(396, a + 22.5, 190), Z, 66, 1.3)
def extracteur(A):
    """Carriere et moissonneur : gueule a cinq griffes tournee vers l'asteroide (avant), reservoirs a l'arriere. 289 x 264 x 272."""
    X = (1, 0, 0); r2 = lambda p: Vector((0, p.y, p.z + 0.001)); Q = lambda r, a, x: Vector((x, r * math.cos(math.radians(a)), r * math.sin(math.radians(a)) + 8))
    for k in range(5): a = 90 + 72 * k; A.bras([Q(20, a, 74), Q(74, a, 58), Q(116, a, 4), Q(120, a, -66), Q(84, a, -128), Q(54, a, -152)], [(0, 14), (.25, 21), (.5, 18), (.8, 10), (1, 2.6)], [(0, 11), (.25, 15), (.5, 12), (.8, 8), (1, 2.6)], lambda p: Vector((0, p.y, p.z - 8)))
    A.bras([(96, 0, 8), (70, 0, 8), (36, 0, 8), (10, 0, 8)], [(0, 6), (.3, 42), (.7, 46), (1, 20)], [(0, 6), (.3, 42), (.7, 46), (1, 20)], HAUT); A.fondre(1.9, 8, 20000)
    creuser(A, [(Q(260, 90 + 72 * k, x), -(Q(1, 90 + 72 * k, 0) - Vector((0, 0, 8))), X, l, h) for k in range(5) for x, l, h in ((8, 17, 40), (-46, 15, 36))], 2.4)
    anneau(A, (-4, 0, 8), X, 58, 82, 28, 80, 26); anneau(A, (-44, 0, 8), X, 32, 45, 14, 64, 16); A.lumiere((-8, 0, 8), 11)
    for k in range(5): a = 126 + 72 * k; A.tige(Q(62, a, 40), Q(62, a, 104), 11, PANNEAU, n=16); A.tige(Q(62, a, 104), Q(62, a, 108), 8); A.tige(Q(44, a, 56), Q(62, a, 56), 3); A.tige(Q(44, a, 88), Q(62, a, 88), 2); poutre(A, Q(78, a, -4), Q(92, a, -62), 5, 3, Q(1, a + 90, 0) - Vector((0, 0, 8))); A.tige(Q(92, a, -62), Q(50, a, -104), 1.1, r2=.4)
    antenne(A, (92, 0, 44), Z, 60, .8); antenne(A, (92, 12, 40), Z, 38, .6)
def port(A):
    """Port de Dimes : mat a trois colonnes enroulees, trois quais circulaires, pontons d'amarrage. 480 x 1060."""
    for k in range(3): a = 120 * k; A.bras([P3(12, a - 60, -500), P3(46, a - 40, -400), P3(72, a, -250), P3(66, a + 40, -90), P3(74, a + 80, 70), P3(66, a + 120, 230), P3(40, a + 160, 400), P3(14, a + 180, 535)], [(0, 4), (.12, 22), (.4, 27), (.7, 23), (.9, 12), (1, 3.6)], [(0, 4), (.12, 18), (.4, 21), (.7, 18), (.9, 10), (1, 3.6)], rad)
    for z, r in ((-250, 196), (0, 226), (250, 176)):
        for k in range(3): a = 120 * k + 60 + z * .16; A.bras([P3(50, a, z - 26), P3(110, a, z - 34), P3(r - 14, a, z - 14), P3(r + 10, a, z + 34)], [(0, 22), (.5, 15), (1, 3.4)], [(0, 13), (.5, 9), (1, 3.4)], HAUT)
    A.tourne([(1, -516), (5, -480), (14, -430), (28, -380), (22, -340), (1, -330)]); A.fondre(2.9, 9, 34000)
    creuser(A, [(P3(200, 120 * k + d, z), -P3(1, 120 * k + d, 0), Z, 24, 74) for k in range(3) for z, d in ((-250, 0), (-90, 40), (70, 80), (230, 120))], 3)
    for z, ri, ro, h in ((-250, 116, 150, 32), (0, 136, 180, 40), (250, 104, 134, 30)):
        anneau(A, (0, 0, z), Z, ri, ro, h, 128, 44)
        for k in range(6): a = 60 * k + 30 + z * .16; e = 214 if z else 236; poutre(A, P3(ro, a, z), P3(e, a, z), h * .34, h * .2); grappe(A, P3(e, a, z), P3(1, a, 0), Z, h * .55, h * .6, k + int(z)); A.tige(P3(ro + 4, a, z + h * .5), P3(e - 6, a, z + h * .22), .8); A.tige(P3(ri, a, z), P3(76, a, z), 2)
    A.lumiere((0, 0, 0), 20); anneau(A, (0, 0, 392), Z, 46, 60, 16, 64, 18); hampes(A, 6, 112, 262, 54, 386, 1.1, 0, False); hampes(A, 6, 116, -236, 142, -18, 1.2, 0); hampes(A, 6, 142, 18, 112, 238, 1.2, 0); antenne(A, (0, 0, 398), Z, 136, 1.2)
def renouveau(A):
    """Sanctuaire de Renouveau : quatre mains en coupe autour de la lumiere, bras de reparation. 646 x 714."""
    for k in range(4):
        a = 90 * k + 45; A.bras([P3(30, a, -240), P3(140, a, -226), P3(262, a, -110), P3(300, a, 60), P3(252, a, 230), P3(160, a, 330), P3(96, a, 362)], [(0, 34), (.2, 50), (.42, 60), (.65, 40), (.88, 17), (1, 4.2)], [(0, 24), (.2, 26), (.42, 25), (.65, 19), (.88, 11), (1, 4)], rad)
        for d in (-17, 17): A.bras([P3(284, a, -40), P3(296, a + d * .8, 50), P3(272, a + d * 1.5, 150), P3(214, a + d * 1.8, 236)], [(0, 28), (.4, 19), (1, 3.8)], [(0, 17), (.4, 12), (1, 3.8)], rad)
        A.bras([P3(40, a + 45, -240), P3(110, a + 45, -262), P3(124, a + 45, -312), P3(90, a + 45, -346)], [(0, 26), (.4, 19), (1, 3.8)], [(0, 20), (.4, 14), (1, 3.8)], rad)
    A.tourne([(1, -346), (14, -322), (52, -282), (92, -246), (94, -222), (66, -200), (28, -190), (1, -186)]); A.fondre(3.4, 10, 38000)
    creuser(A, [(P3(560, 90 * k + 45, z), -P3(1, 90 * k + 45, 0), Z, l, h) for k in range(4) for z, l, h in ((-96, 46, 92), (44, 44, 128), (190, 30, 78))] + [(P3(300, 90 * k, -226), -P3(1, 90 * k, 0), Z, 48, 26) for k in range(4)], 4)
    anneau(A, (0, 0, 0), Z, 168, 222, 50, 136, 56); anneau(A, (0, 0, -156), Z, 60, 88, 28, 84, 26); anneau(A, (0, 0, 236), Z, 96, 122, 26, 96, 30); A.lumiere((0, 0, 0), 30); hampes(A, 8, 84, -144, 184, -24, 1.9, 22.5); hampes(A, 8, 186, 26, 112, 226, 1.4, 22.5, False)
    for k in range(4):
        a = 90 * k; A.tige(P3(220, a + 45, 0), P3(276, a + 45, 0), 6); poutre(A, P3(220, a, 2), P3(318, a, 10), 14, 8); poutre(A, P3(316, a, 6), P3(316, a, 96), 9, 6, P3(1, a + 90, 0)); A.tige(P3(316, a, 96), P3(276, a, 128), 2); A.tige(P3(276, a, 128), P3(246, a, 118), 1.2, r2=.5); grappe(A, P3(319, a, 6), P3(1, a, 0), Z, 22, 24, k); antenne(A, P3(316, a, 96), Z, 46, .9)
def verrou(A):
    """Verrou Gravitationnel : sphere armillaire, trois anneaux inclines pris entre deux serres. 399 x 414."""
    for s in (1, -1):
        for k in range(3): a = 120 * k + (60 if s < 0 else 0); A.bras([P3(16, a, 150 * s + 14), P3(78, a, 158 * s + 14), P3(150, a + 8, 108 * s + 14), P3(176, a + 18, 34 * s + 14)], [(0, 20), (.35, 24), (.7, 14), (1, 3)], [(0, 14), (.35, 14), (.7, 9), (1, 3)], lambda p: Vector((p.x, p.y, (p.z - 14) * 1.2)))
        A.tourne([(1, 14 + 214 * s), (6, 14 + 196 * s), (20, 14 + 176 * s), (34, 14 + 158 * s), (28, 14 + 142 * s), (1, 14 + 136 * s)][::s])
    A.fondre(2.0, 8, 24000); creuser(A, [(P3(120, 120 * k + (60 if s < 0 else 0) + 3, 330 * s + 14), P3(-.12, 120 * k + (60 if s < 0 else 0) + 3, -s), P3(1, 120 * k + (60 if s < 0 else 0) + 3, 0), 20, 46) for s in (1, -1) for k in range(3)], 2.6)
    c = (0, 0, 14); anneau(A, c, Z, 128, 148, 22, 128, 48); anneau(A, c, (.62, .18, .76), 98, 116, 20, 112, 40); anneau(A, c, (-.5, .66, .56), 70, 86, 18, 96, 32); A.lumiere(c, 27)
    for k in range(6): a = 60 * k + 30; A.boite(P3(158, a, 14), P3(1, a, 0), Z, 26, 15, 9); grappe(A, P3(171, a, 14), P3(1, a, 0), Z, 13, 17, k); A.tige(P3(172, a, 14), P3(196, a, 14), 1.3, r2=.4)
    for s in (1, -1): A.tige((0, 0, 14 + 140 * s), (0, 0, 14 + 92 * s), 3.4); A.tige((0, 0, 14 + 92 * s), (0, 0, 14 + 56 * s), 1.6, r2=.5)
def bastion(A):
    """Bastion hangar : deux croissants perces de baies, tour centrale a anneau. 606 x 386 x 492."""
    for b in (0, 180):
        A.bras(arc(b + 12, b + 168, 10, lambda t: 222 + 26 * math.sin(math.pi * t), lambda t: 6 + 40 * (abs(t - .5) * 2) ** 3), [(0, 4.5), (.16, 30), (.5, 56), (.84, 30), (1, 4.5)], [(0, 4.5), (.16, 26), (.5, 48), (.84, 26), (1, 4.5)], rad); A.bras([P3(236, b + 90, -20), P3(176, b + 90, -84), P3(80, b + 90, -92), P3(20, b + 90, -80)], [(0, 60), (.4, 40), (1, 34)], [(0, 40), (.4, 26), (1, 26)], HAUT)
    for a in (0, 90, 180, 270): A.bras([P3(26, a, -70), P3(66, a, 10), P3(58, a, 100), P3(28, a + 10, 168), P3(14, a + 24, 210)], [(0, 26), (.3, 20), (.7, 12), (1, 3.4)], [(0, 18), (.3, 15), (.7, 9), (1, 3.4)], rad); A.bras([P3(30, a + 45, -84), P3(74, a + 45, -108), P3(66, a + 47, -146), P3(40, a + 49, -172)], [(0, 24), (.4, 18), (1, 3.4)], [(0, 18), (.4, 13), (1, 3.4)], rad)
    A.tourne([(1, -172), (18, -144), (58, -108), (74, -84), (66, -62), (30, -50), (1, -46)]); A.fondre(2.7, 9, 32000)
    creuser(A, [(P3(520, b + 90, 4), -P3(1, b + 90, 0), Z, 170, 36) for b in (0, 180)], 30, BAIE); creuser(A, [(P3(520, b + 90 + d, 8), -P3(1, b + 90 + d, 0), Z, 66, 18) for b in (0, 180) for d in (-46, 46)] + [(P3(240, b + 90 + d, 300), (0, 0, -1), P3(1, b + 90 + d, 0), 56, 22) for b in (0, 180) for d in (-40, -14, 14, 40)], 3.6)
    anneau(A, (0, 0, 30), Z, 78, 112, 42, 104, 36); anneau(A, (0, 0, 132), Z, 28, 43, 18, 72, 18); A.lumiere((0, 0, 30), 18); hampes(A, 8, 102, 50, 40, 126, 1.2, 22.5, False)
    for a in (0, 180): poutre(A, P3(110, a, 28), P3(214, a, 28), 15, 9); poutre(A, P3(214, a - 13, 28), P3(214, a + 13, 28), 26, 12); A.tige(P3(220, a, 34), P3(262, a, 38), 3, r2=2.2); antenne(A, P3(214, a, 40), Z, 60, 1)
    for b in (90, 270): poutre(A, P3(110, b, 24), P3(190, b, 14), 13, 8); [antenne(A, P3(250, b + d, 44), Z, 44, .8) for d in (-9, 9)]; [grappe(A, P3(246, b + d, 52), Z, P3(1, b + d, 0), 24, 20, d + 40) for d in (-27, 27)]
    for d in (0, 90, 180, 270): A.tige(P3(112, d + 45, 30), P3(148, d + 45, 34), 3.2, r2=2)
def pilier(A):
    """Pilier de Flamme : brasier entre quatre lames, huit cornes de tir. 485 x 575."""
    for k in range(4):
        a = 90 * k + 45; A.bras([P3(18, a, -190), P3(70, a, -130), P3(102, a, -20), P3(90, a + 8, 90), P3(52, a + 20, 200), P3(40, a + 30, 292)], [(0, 14), (.25, 28), (.5, 27), (.78, 15), (1, 3.2)], [(0, 12), (.25, 17), (.5, 15), (.78, 10), (1, 3.2)], rad)
        a = 90 * k; A.bras([P3(40, a, -96), P3(110, a, -92), P3(176, a, -52), P3(206, a, -8), P3(214, a, 0)], [(0, 26), (.4, 23), (.75, 14), (1, 8)], [(0, 18), (.4, 15), (.75, 11), (1, 8)], HAUT); A.bras([P3(178, a, -44), P3(222, a, -66), P3(238, a, -30), P3(236, a, 12)], [(0, 12), (.5, 9), (1, 3)], [(0, 10), (.5, 8), (1, 3)], rad); A.bras([P3(44, a, -80), P3(118, a, -36), P3(150, a, 40), P3(146, a, 104)], [(0, 18), (.4, 15), (.8, 9), (1, 7)], [(0, 13), (.4, 11), (.8, 8), (1, 7)], rad)
    A.tourne([(1, -276), (6, -246), (18, -206), (44, -158), (62, -122), (60, -92), (38, -74), (1, -68)]); A.fondre(2.1, 9, 30000)
    creuser(A, [(P3(260, 90 * k + 45 + d, z), -P3(1, 90 * k + 45 + d, 0), Z, l, h) for k in range(4) for z, d, l, h in ((-76, 0, 22, 54), (24, 3, 22, 78))] + [(P3(130, 90 * k, 200), (0, 0, -1), P3(1, 90 * k, 0), 18, 40) for k in range(4)], 2.8)
    anneau(A, (0, 0, -20), Z, 58, 84, 34, 96, 32); anneau(A, (0, 0, 150), Z, 40, 54, 18, 72, 20); A.lumiere((0, 0, 40), 26)
    for k in range(4):
        a = 90 * k; anneau(A, P3(216, a, 1), P3(1, a, 0), 5, 10, 16, 32); A.tige(P3(206, a, 1), P3(226, a, 1), 3.4, r2=2.4); anneau(A, P3(146, a, 110), P3(1, a, 0), 4, 8, 13, 28); A.tige(P3(138, a, 110), P3(156, a, 110), 2.8, r2=2); hampes(A, 1, 80, -34, 52, 146, 1, a + 22, False); hampes(A, 1, 80, -34, 52, 146, 1, a + 68, False); antenne(A, P3(40, a + 75, 286), Z, 1.0, .3)
def monolithe(A):
    """Sanctuaire Monolithe : stele sombre gravee, halo vertical et deux ailes. 664 x 637."""
    X = (1, 0, 0)
    for s in (1, -1):
        A.bras([(30, 26 * s, -250), (40, 130 * s, -210), (34, 236 * s, -90), (20, 286 * s, 60), (6, 258 * s, 200), (-6, 196 * s, 296)], [(0, 28), (.25, 44), (.5, 40), (.78, 22), (1, 4)], [(0, 20), (.25, 22), (.5, 19), (.78, 12), (1, 4)], lambda p: Vector((0, p.y, p.z * .4)))
        A.bras([(40, 40 * s, -230), (-90, 90 * s, -220), (-210, 100 * s, -170), (-300, 66 * s, -96)], [(0, 26), (.4, 23), (.8, 12), (1, 4)], [(0, 18), (.4, 15), (.8, 9), (1, 4)], HAUT); A.bras([(50, 40 * s, -230), (170, 80 * s, -216), (270, 84 * s, -150), (312, 50 * s, -70)], [(0, 24), (.4, 20), (.8, 11), (1, 4)], [(0, 17), (.4, 14), (.8, 9), (1, 4)], HAUT)
    A.tourne([(1, -316), (12, -296), (46, -262), (78, -230), (72, -204), (44, -190), (1, -186)], c=(20, 0, 0)); A.fondre(3.1, 9, 30000)
    creuser(A, [((14, 600 * s, z), (0, -s, 0), Z, 30, h) for s in (1, -1) for z, h in ((-70, 84), (56, 104))] + [((20, 160 * s, -400), (0, 0, 1), (0, 1, 0), 26, 80) for s in (1, -1)], 3.4)
    for z0, z1, w, e in ((-196, 40, 78, 34), (-160, 170, 60, 28), (-120, 286, 40, 22)): A.boite((20, 0, (z0 + z1) / 2), Z, (0, 1, 0), z1 - z0, w, e, b=.18)
    for z in range(-150, 150, 26): A.boite((-1, 0, z), (0, 1, 0), Z, 34 - abs(z) * .08, 3, 6); A.boite((41, 0, z), (0, 1, 0), Z, 34 - abs(z) * .08, 3, 6)
    anneau(A, (20, 0, 60), X, 152, 186, 40, 144, 60); anneau(A, (20, 0, 60), X, 106, 122, 20, 112, 40); A.lumiere((-14, 0, 60), 15)
    for k in range(8): t = math.radians(45 * k + 22.5); d = Vector((0, math.cos(t), math.sin(t))); A.tige(Vector((20, 0, 60)) + d * 120, Vector((20, 0, 60)) + d * 154, 2)
    for s in (1, -1): A.tige((20, 184 * s, 60), (20, 262 * s, 60), 5); poutre(A, (16, 214 * s, 60), (16, 214 * s, 150), 10, 6, X); antenne(A, (16, 214 * s, 150), Z, 80, 1); A.tige((20, 34 * s, -150), (20, 96 * s, -70), 2.2)
    antenne(A, (20, 0, 286), Z, 32, .9)
LISTE = {f.__name__: f for f in (seminaire, scriptorium, escorte, fonderie, orici, creuset, extracteur, port, renouveau, verrou, bastion, pilier, monolithe)}
