"""Dock de reparation : tour verticale, quatre galeries de service en arc ouvertes vers l avant, cinq bras de reparation, ateliers, modules de vie."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from acier import *
HABIT = {**HABIT, 'tuile': 460}
BRAS = [((-150, 60, 640), (-420, 150, 760), (-560, 60, 620), (-690, 20, 560)), ((-150, -60, 1010), (-330, -210, 1160), (-520, -160, 1080), (-640, -80, 990)), ((-150, -60, 60), (-400, -170, 190), (-560, -70, 70), (-700, -30, 0)), ((-150, 60, -420), (-370, 210, -300), (-540, 160, -420), (-660, 60, -500)), ((-150, -40, -860), (-400, -120, -740), (-540, -60, -860), (-680, 0, -900))]
JEU = {'unites': ['tauri_orbital_repair_platform'], 'k': .13, 'armes': [], 'points': {f'ability.{i}': [list(b[-1])] for i, b in enumerate(BRAS)}}


def construire():
    A = Acier(); A.miroir = False
    # tour centrale : troncons alternes, tranchees techniques
    N = [(-1240, -1010, 150, MOYEN), (-960, -560, 178, CLAIR), (-510, -90, 178, CLAIR), (-40, 430, 178, CLAIR), (480, 900, 178, CLAIR), (950, 1180, 150, MOYEN)]
    A.tour((0, 0, -1200), (0, 0, 1), [(0, 120), (2360, 120)], FONCE, 8)
    for k, (z0, z1, r, m) in enumerate(N):
        B = pile(A, (0, 0, z0), (0, 0, 1), [(0, r * .9), (16, r), (z1 - z0 - 16, r), (z1 - z0, r * .9)], 8, m, .8)
        for i, F in enumerate(B[1]): L = (F.L * .28, F.L * .74) if r > 160 else (F.L * .5,); W = Paroi(A, F.pt(0, 0), F.pt(0, F.H), F.pt(F.L, F.H), F.pt(F.L, 0), F.pt(F.L / 2, F.H / 2, 900)); peau2(W, 400 + k * 9 + i, sauf=tuple((6, W.L - 6, y - 6, y + 6) for y in L), n=6); [fenetres(W, 10, W.L - 10, y, graine=k * 9 + i + int(y), plein=.6) for y in L]
    for z in (-985, -535, -65, 455, 925): [A.tige((132 * math.cos(t), 132 * math.sin(t), z - 26), (132 * math.cos(t), 132 * math.sin(t), z + 26), 7, METAL, 6) for t in (math.pi / 6 * i for i in range(12))]
    # galeries en arc
    for k, (z, R, t1) in enumerate(((-985, 500, 118), (-535, 560, 128), (455, 560, 128), (925, 480, 112))):
        n = 16; Q = arc(A, (0, 0, z), R, 120, 26, -t1, t1, n, CLAIR, 1); Pt = lambda t, r, h=0: Vector((r * math.cos(math.radians(t)), r * math.sin(math.radians(t)), z + h))
        for i in range(n):
            a, b = lerp(-t1, t1, i / n), lerp(-t1, t1, (i + 1) / n); F = Q['ext'][i]; F.plaque(4, F.L - 4, 5, F.H - 5, 3, MOYEN if i % 4 == 0 else CLAIR, .5); garde(A, Pt(a, R + 56, 13), Pt(b, R + 56, 13), 13, 60, 1.1); garde(A, Pt(a, R - 56, 13), Pt(b, R - 56, 13), 13, 60, 1.1); H = Q['haut'][i]; semer(H, 8, H.L - 8, 18, H.H - 18, 3, k * 20 + i, (10, 40), (6, 26), (MOYEN, CLAIR, FONCE, METAL, ORANGE)); i % 2 == 0 and feu(A, Pt(a, R + 62, -4), 3, JAUNE)
            G = Q['bas'][i]; G.plaque(6, G.L - 6, 24, G.H - 24, 8, MOYEN, .5)
        for t in (-90, -30, 30, 90): poutre(A, Pt(t, 165), Pt(t, R - 58), 44, 62, 3.6)
        for t in (-60, 0, 60): A.T = Matrix.Rotation(math.radians(t), 4, 'Z'); bloc(A, R - 50, R + 120, -86, 86, z + 13, z + 13 + (92 if t else 128), 14, MOYEN if t else CLAIR, 440 + k * 7 + int(t / 60), 'hgdav', {}, (('v', .6, .6), ('g', .6, .6), ('d', .6, .6))); mat_radio(A, (R + 90, 60, z + 105 + (0 if t else 36)), (R + 90, 60, z + 220), 2.6) if k % 2 == 0 else A.tour((R + 20, 0, z + 105 + (0 if t else 36)), (0, 0, 1), [(0, 26), (14, 26), (30, 20), (40, 8)], BLANC, 14); A.libre()
        for t in (-t1, t1): bloc(A, *sorted((Pt(t, R).x - 40, Pt(t, R).x + 40)), *sorted((Pt(t, R).y - 62, Pt(t, R).y + 62)), z - 30, z + 40, 12, MOYEN, 470 + k, 'hbgdav'); feu(A, Pt(t, R, 42), 4.5); projecteur(A, Pt(t, R, 20) + Vector((-44, 0, 0)), (-1, -.3 if t > 0 else .3, -.1), 6)
    # montants verticaux
    for t in (-104, -45, 45, 104): c = Vector((610 * math.cos(math.radians(t)), 610 * math.sin(math.radians(t)), 0)) * .915; poutre(A, c + Vector((0, 0, -985)), c + Vector((0, 0, 925 if abs(t) < 90 else 455)), 46, 116, 4)
    [tuyau(A, [(x, y, -1100), (x, y, 1080)], q, m, 6, 190) for x, y, q, m in ((186, 40, 8, BLANC), (188, 14, 6, METAL), (186, -20, 9, METAL), (184, -44, 5, ORANGE))]
    # bras de reparation
    for P in BRAS: A.boite(-204, -140, P[0][1] - 46, P[0][1] + 46, P[0][2] - 50, P[0][2] + 40, MOYEN, 1); bras_fin(A, P, 17)
    # modules de vie et cuves, a l arriere
    for i, z in enumerate((-300, -170, 60, 190, 320)): module_vie(A, (300, -150 if i % 2 else -170, z), (300, 170, z), 54, 480 + i, BLANC if i % 2 else CLAIR); A.boite(170, 256, -26, 26, z - 22, z + 22, MOYEN, 1)
    # sommet et base
    bloc(A, -110, 110, -110, 110, 1180, 1260, 14, CLAIR, 490, 'hgdav', {}, tuple((c, .55, .65) for c in 'gdav')); bloc(A, -76, 76, -76, 76, 1260, 1320, 10, MOYEN, 491, 'hgdav', {}, tuple((c, .55, .7) for c in 'gdav')); mat_radio(A, (0, 0, 1320), (0, 0, 1740), 7); [barre(A, (0, -36 + 8 * i, 1400 + 70 * i), (0, 36 - 8 * i, 1400 + 70 * i), 2, METAL, 3) for i in range(4)]; [mat_radio(A, (60 * a, 60 * b, 1260), (90 * a, 90 * b, 1460), 3) for a, b in ((1, 1), (-1, 1), (1, -1))]; parabole(A, (150, 0, 1240), (.8, 0, .6), 80, 28, 26, nerv=10)
    A.tour((0, 0, -1240), (0, 0, -1), [(0, 130), (60, 100), (70, 60), (150, 50)], METAL, 16, 1); poutre(A, (0, 0, -1380), (0, 0, -1560), 60, 60, 4); A.boite(-70, 70, -70, 70, -1420, -1380, MOYEN, 1); [(poutre(A, (0, 60 * s, -1400), (0, 200 * s, -1400), 30, 40, 2.4), A.boite(-150, 150, min(200 * s, 212 * s), max(200 * s, 212 * s), -1406, -1394, METAL, 0), [solaire(A, (x, 212 * s, -1400), (0, s, 0), (1, 0, .4), 520, 130, 16, 4, 3) for x in (-76, 76)]) for s in (1, -1)]; [A.tour((30 * a, 30 * b, -1560), (0, 0, -1), [(0, 18), (10, 18), (14, 13), (44, 24), (44, 20), (16, 8)], METAL, 14) for a in (1, -1) for b in (1, -1)]
    return A
