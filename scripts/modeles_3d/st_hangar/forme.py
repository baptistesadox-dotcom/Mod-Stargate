"""Plateforme hangar F-302 : pont d envol, hangar blinde a deux travees, ilot lateral, quatre tourelles, F-302 au parking."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
HABIT = {**HABIT, 'tuile': 480}
JEU = {'unites': ['tauri_orbital_hangar_defense'], 'k': .14, 'x0': 0, 'cz': 39, 'armes': [[(-1836, 700, 118)], [(-1836, -700, 118)], [(1560, 760, 190)], [(1560, -940, 190)]], 'points': {'hangar': [[-250, y, 60] for y in (0, 150, 290, -150, -290, 220, -220)]}, 'hangar': [{'p': [-250, 0, 70], 'rot': [1, 0, 0, 0, 1, 0, 0, 0, 1]}]}


def construire():
    A = Acier(); A.miroir = True
    # coque porteuse
    A.enfilade([(-1900, [(0, 10), (560, 10), (640, -20), (560, -90), (0, -90)]), (-1500, [(0, 10), (720, 10), (800, -30), (640, -210), (0, -210)]), (1500, [(0, 10), (720, 10), (800, -30), (640, -300), (0, -300)]), (1800, [(0, 10), (640, 10), (700, -30), (560, -240), (0, -240)])], CLAIR, 1)
    F = facette(A, -1490, 1490, (640, -255), (800, -30), (0, 0)); peau2(F, 21, sauf=((20, F.L - 20, F.H * .62, F.H * .76),)); fenetres(F, 30, F.L - 30, F.H * .69, 6, 12, 3, .5); T = plan(A, -300, -1)
    for i, x in enumerate(range(-1300, 1500, 400)): A.enfilade([(x - 16, [(0, -330), (600, -330), (846, -30), (800, 10), (640, -230), (0, -250)]), (x + 16, [(0, -330), (600, -330), (846, -30), (800, 10), (640, -230), (0, -250)])], MOYEN, 0)
    # pont d envol : plaques, marquages discrets, brins, garde-corps
    T = plan(A, 10, 1); blindage(T, -1880, 640, 4, 214, 31, (90, 210), (44, 104), (.8, 1.6), 1.6, .02, mat=FONCE); blindage(T, -1480, 640, 234, 716, 32, (90, 210), (44, 120), (.8, 1.8), 1.6, .06, mat=MOYEN); T.plaque(-1860, 620, 216, 221, 2.6, BLANC, 0); [T.plaque(x, x + 46, -2, 2, 2.6, BLANC, 0) for x in range(-1840, 600, 120)]; [T.plaque(x, x + 5, 4, 210, 2.8, METAL, 0) for x in (-300, -220, -140, -60)]; [feu(A, (x, 226, 12), 3, JAUNE) for x in range(-1850, 620, 130)]; danger(T, -1890, -1870, 6, 540, 2.4, 22) if False else None
    garde(A, (-1480, 726, 12), (620, 726, 12), 13, 84, 1.2); [T.cadre(x, x + 190, 420, 640, 3.4, 5, METAL, FONCE, 0) for x in (-1160, -100)]; [T.plaque(x + 92, x + 97, 426, 634, 3, SOMBRE, 0) for x in (-1160, -100)]
    # tourelles avant
    A.boite(-1900, -1740, 620, 780, -60, 70, MOYEN, 1); moyenne(A, (-1836, 700, 70), 1, (-1, 0, 0), 2.1); A.boite(1470, 1650, 660, 860, -60, 60, MOYEN, 1) if False else None
    # hangar : deux travees blindees
    A.miroir = False; Z = [(-680, 10), (-680, 210), (-560, 330), (-300, 372), (0, 384), (300, 372), (560, 330), (680, 210), (680, 10)]
    for x in range(700, 1701, 200): cerce(A, x, Z[::-1], 34, 40, CLAIR, 1)
    A.empiler([[(x, y, z) for y, z in Q] for x, Q in ((560, [(y * .95, 10 + (z - 10) * .93) for y, z in Z]), (1740, [(y * .95, 10 + (z - 10) * .93) for y, z in Z]), (1800, [(y * .82, 10 + (z - 10) * .8) for y, z in Z]))], CLAIR, 1); z9 = [(y * .95, 10 + (z - 10) * .93) for y, z in Z]
    for i, (a, b) in enumerate(zip(z9, z9[1:])):
        for j, x in enumerate(range(720, 1521, 200)): G = facette(A, x, x + 160, a, b, (0, 60)); blindage(G, 2, G.L - 2, 4, G.H - 4, 300 + i * 9 + j, (40, 120), (24, 60), (2, 6)); fenetres(G, 12, G.L - 12, G.H * .5, 6, 12, i + j, .6) if i in (0, 7) and j % 2 == 0 else None
    # gueule du hangar : deux portes, cloison, eclairage
    A.empiler([[(x, y * k, 10 + (z - 10) * k) for y, z in Z] for x, k in ((560, 1.0), (520, 1.0))], MOYEN, 1); F = bout(A, 519, -1); q = [(y * .9, 14 + (z - 10) * .86) for y, z in Z]; F.forme(q, 2, SOMBRE, 0); F.plaque(-16, 16, 12, 338, 14, MOYEN, 1); [F.plaque(y, y + 6, 14, 300, 7, METAL, 0) for y in (-420, -210, 210, 420)]; [F.plaque(a, b, 262, 270, 8, METAL, 0) for a, b in ((-560, -20), (20, 560))]
    for s in (1, -1): [F.plaque(min(s * a, s * (a + 60)), max(s * a, s * (a + 60)), 296 - a * .05, 304 - a * .05, 9, JAUNE, 0) for a in (60, 190, 320, 440)]; [projecteur(A, (508, s * a, 360 - a * .08), (-1, 0, -.6), 7) for a in (150, 450)]; F.plaque(min(s * 30, s * 560), max(s * 30, s * 560), 14, 34, 5, ORANGE, 0)
    # ilot de commandement a tribord arriere (cote -Y)
    for k, (x0, x1, y0, y1, z0, z1, m) in enumerate(((760, 1500, -1000, -700, -180, 140, MOYEN), (820, 1360, -960, -720, 140, 230, CLAIR), (860, 1260, -930, -740, 230, 320, CLAIR), (900, 1180, -910, -760, 320, 420, MOYEN), (930, 1120, -920, -750, 420, 486, CLAIR))): bloc(A, x0, x1, y0, y1, z0, z1, 12, m, 80 + k, 'hgdav', {}, tuple((c, h, .6) for c in 'gdav' for h in ((.3, .8) if k == 0 else (.55,)))); garde(A, (x0 + 12, y0 + 4, z1), (x1 - 12, y0 + 4, z1), 12, 80, 1.2)
    A.boite(922, 930, -908, -762, 436, 466, SOMBRE, 0); [A.boite(918, 923, y, y + 18, 440, 464, VITRE, 0) for y in range(-906, -770, 22)]
    for x, y, z, h, r in ((1000, -830, 486, 260, 5), (1070, -860, 486, 160, 3.4), (1220, -830, 320, 200, 4), (1440, -760, 140, 230, 4)): mat_radio(A, (x, y, z), (x, y, z + h), r)
    [barre(A, (1000, -852, 486 + a), (1000, -808, 486 + a), 1.7, METAL, 3) for a in (90, 130, 170)]; parabole(A, (1300, -840, 280), (-.5, -.4, .75), 62, 21, 24, nerv=10); A.tour((1300, -840, 226), (0, 0, 1), [(0, 22), (44, 10)], MOYEN, 10); moyenne(A, (1560, -940, 140), 1, (1, 0, 0), 2.1); A.boite(1480, 1640, -1020, -860, 0, 140, MOYEN, 1); A.boite(1480, 1640, -870, -700, 0, 80, MOYEN, 1)
    # cote +Y : tourelle, cuves de carburant, modules de vie
    A.boite(1480, 1640, 680, 840, 0, 140, MOYEN, 1); moyenne(A, (1560, 760, 140), 1, (1, 0, 0), 2.1); [A.enfilade([(x, [(790, -40), (930, -40), (930, 20), (790, 20)]), (x + 26, [(790, -40), (930, -40), (930, 20), (790, 20)])], MOYEN, 0) for x in (760, 960, 1160, 1360)]; module_vie(A, (740, 880, 70), (1080, 880, 70), 58, 31); module_vie(A, (1090, 880, 70), (1430, 880, 70), 58, 33, CLAIR); [cuve(A, (x, 890, -90), 44) for x in (800, 910, 1020, 1130)]; tuyau(A, [(800, 890, -134), (800, 890, -148), (1130, 890, -148), (1130, 890, -134)], 5)
    # parking
    for i, (x, y, c) in enumerate(((-1010, 540, 215), (-820, 540, 215), (-630, 540, 215), (-440, 540, 215), (-900, -520, 145), (-710, -520, 145), (-520, -520, 145), (330, -380, 180), (330, 380, 180))): f302(A, (x, y, 14), c, 2.1)
    [A.boite(x, x + 40, y, y + 18, 11, 24, m, 0) for x, y, m in ((-1230, 600, ORANGE), (-240, 660, ORANGE), (160, -640, MOYEN), (220, -650, ORANGE), (-1180, -640, MOYEN), (160, 640, CLAIR))]; semer(plan(A, 10, 1), 60, 480, -690, -560, 12, 5, (16, 50), (10, 34), (MOYEN, CLAIR, FONCE, ORANGE)); semer(plan(A, 10, 1), 60, 480, 560, 700, 12, 6, (16, 50), (10, 34), (MOYEN, CLAIR, FONCE, ORANGE))
    # proue et poupe
    F = bout(A, -1900, -1); [projecteur(A, (-1898, y, -30), (-1, 0, -.1), 6) for y in (-420, -210, 0, 210, 420)]; G = bout(A, 1801, 1); G.cadre(-300, 300, -190, -20, 10, 12, MOYEN, SOMBRE, 0); [A.tour((1800, y, -105), (1, 0, 0), [(0, 52), (20, 52), (28, 40), (90, 66), (90, 58), (38, 24)], METAL, 20) for y in (-190, 0, 190)]; [A.tour((1840, y, -105), (1, 0, 0), [(0, 30), (4, 10)], BLEU, 14) for y in (-190, 0, 190)]
    G = bout(A, 1802, 1); blindage(G, -520, 520, 24, 250, 45, (60, 170), (30, 70), (2, 6)); fenetres(G, -420, 420, 268, 6, 12, 7, .6); blindage(G, -540, -320, -180, 0, 46, (50, 120), (30, 60), (2, 5)); blindage(G, 320, 540, -180, 0, 47, (50, 120), (30, 60), (2, 5))
    for s in (1, -1): H = Paroi(A, (-1890, s * 30, -88), (-1890, s * 540, -88), (-1510, s * 620, -200), (-1510, s * 30, -200), (-1700, 0, -9000)); blindage(H, 6, H.L - 6, 6, H.H - 6, 48 + s, (60, 180), (40, 90), (2, 5))
    texte(A, 'SGC', (900, -1002, 40), (1, 0, 0), 56, 180, 2, BLANC); [feu(A, (x, y, z), 5) for x, y, z in ((-1470, 730, 16), (-1470, -730, 16), (1780, 480, 300), (1780, -480, 300))]
    return A
