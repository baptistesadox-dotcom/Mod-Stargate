"""Hades, proposition B : anneau blinde a neuf chevrons autour d un fuseau central."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from bastion import *
HABIT = {**HABIT, 'tuile': 640}
R0 = 1500; P = lambda a, r=R0: (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)))


def construire():
    A = Acier(); A.miroir = False
    # anneau
    T = tore(A, (0, 0, 0), (0, 0, 1), R0, 330, 280, 36, .24, CLAIR, 1)
    for j in range(36): [vetir(F, 400 + j * 4 + i, f, 1.5, .55, 6) for i, (F, f) in enumerate(((T['ext'][j], (.3, .72)), (T['haut'][j], ()), (T['bas'][j], ()), (T['int'][j], (.5,))))]
    # neuf chevrons
    for i in range(9):
        A.poser(40 * i); w = [(-120, 168), (-150, 60), (-150, -60), (-120, -168), (120, -168), (150, -60), (150, 60), (120, 168)]
        A.empiler([[(R0 + x, y * k, z) for x, y in ((-200, -84), (176, -150), (232, -110), (232, 110), (176, 150), (-200, 84))] for z, k in ((-186, .84), (-150, 1), (150, 1), (186, .84))], CLAIR, 1); F = plan(A, 186, 1); F.forme([(R0 - 150, -40), (R0 + 150, -96), (R0 + 196, -60), (R0 + 70, 0), (R0 + 196, 60), (R0 + 150, 96), (R0 - 150, 40)], 12, MOYEN, 0); F.forme([(R0 - 60, -26), (R0 + 40, -34), (R0 + 40, 34), (R0 - 60, 26)], 20, FONCE, 0); F.forme([(R0 - 46, -16), (R0 + 28, -22), (R0 + 28, 22), (R0 - 46, 16)], 24, JAUNE, 0)
        G = bout(A, R0 + 232, 1); vetir(Paroi(A, (R0 + 232, -108, -146), (R0 + 232, 108, -146), (R0 + 232, 108, 146), (R0 + 232, -108, 146), (9e4, 0, 0)), 560 + i, (.3, .7), 1.4, .6); feu(A, (R0 + 210, 0, 188), 7)
    A.libre()
    # hangars dans l anneau, tourelles lourdes
    for a in (20, 100, 260, 340): A.poser(a - 180); gueule(A, -R0 - 168, 118, -76, 84, 150, .9, 3)
    A.libre()
    for i, a in enumerate((60, 140, 220, 300)): x, y = P(a); A.tour((x, y, 130), (0, 0, 1), [(0, 216), (70, 216), (84, 200)], CLAIR, 28, .8); tourelle_lourde(A, (x, y, 214), 1, a - 180, 1.5, 3, 340, 7 + i)
    for i, a in enumerate((60, 140, 220, 300)): x, y = P(a); A.tour((x, y, -130), (0, 0, -1), [(0, 110), (40, 110)], MOYEN, 20, .8); tourelle_pd(A, (x, y, -170), -1, a - 180, 2.2)
    # rayons
    for i, a in enumerate((0, 120, 240)):
        A.poser(a); bloc(A, 420, R0 - 140, -110, 110, -90, 90, 34, MOYEN, 600 + i * 7, 'hbgd', {}, (('g', .5, .55), ('d', .5, .55)), 1.4); [A.boite(x, x + 40, -126, 126, -104, 104, CLAIR, .8) for x in range(520, 1340, 190)]; [tuyau(A, [(430, y, 104), (R0 - 150, y, 104)], q, m, 6, 150) for y, q, m in ((-60, 11, BLANC), (56, 9, ORANGE))]
    for a in (60, 180, 300): A.poser(a); [poutre(A, (430, y, z), (R0 - 150, y * .8, z * .5), 54, 90, 5) for y, z in ((0, 120), (0, -120))]
    A.libre()
    # fuseau central
    N = 12; et = [(-820, -700, 150, -60, MOYEN), (-700, -520, 250, -50, CLAIR), (-520, -300, 360, -60, CLAIR)]
    for k, (z0, z1, r, ret, m) in enumerate(et): etage(A, reg(N, r - 50), z0, z1, -40, m, 640 + k * 13, (.5,), 1.4)
    etage(A, reg(N, 480), -300, 300, 0, CLAIR, 690, (.12, .3, .5, .7, .88), 1.6, .6); etage(A, reg(N, 540), -70, 70, 0, MOYEN, 710, (.5,), 1.5, .7)
    for k, (z0, z1, r, ret, m, f) in enumerate(((300, 380, 480, 90, CLAIR, ()), (380, 520, 340, 20, CLAIR, (.3, .7)), (520, 680, 270, 20, MOYEN, (.28, .7)), (680, 860, 200, 16, CLAIR, (.25, .5, .75)))): etage(A, reg(N, r), z0, z1, ret, m, 730 + k * 13, f, 1.4, .6)
    passerelle(A, (0, 0), 250, 860, 70, 12, 5); etage(A, reg(N, 190), 950, 1000, 60, MOYEN, 790, (), 1.2); parabole(A, (-50, 40, 1090), (-.6, .3, .75), 140, 46, 28, nerv=12); A.tour((-50, 40, 998), (0, 0, 1), [(0, 46), (70, 22)], MOYEN, 12); [mat_radio(A, p, q, 8) for p, q in (((90, 0, 1000), (96, 0, 1330)), ((20, -100, 1000), (24, -106, 1220)), ((0, 0, -820), (0, 0, -1120)))]; [dome_radar(A, (*P(a, 390), 380), 42) for a in (45, 165, 285)]
    [cellules(A, x, -140, 296, 2, 5, 50) for x in (-470, 366)] if False else None; [(A.poser(a), cellules(A, R0 - 70, -84, 142, 2, 3, 50)) for a in (180,)]; A.libre()
    return A
