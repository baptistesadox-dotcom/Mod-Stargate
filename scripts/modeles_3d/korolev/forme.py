"""Conversion Korolev du BC-304 : piece ajoutee a la coque quand le module est equipe. Nom, tricolore, postes de rearmement sur les deux hangars.
Unite = 1/8 d'unite de jeu, posee sur les surfaces relevees du modele tauri_bc304_daedalus (x = -z du jeu, y = x du jeu, z = y du jeu)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from armement import *
import commun
ROUGEP, BLEUP = ORANGE, VERT   # peinture mate : les matieres « rouge » et « bleu » de l'atelier sont des lumieres
C = lambda *c: s_(*c)
HABIT = {**HABIT, 'tuile': 260, 'salete': .22, 'reduits': {METAL: .6}, 'teintes': {**TEINTES, 'clair': (C(70, 72, 70), .58, .5, .8, .5, 0), 'moyen': (C(50, 52, 51), .6, .5, .8, .4, 0), 'fonce': (C(33, 34, 34), .64, .45, .6, 0, 0), 'metal': (C(92, 94, 96), .42, .8, .15, 0, 0), 'blanc': (C(206, 207, 204), .6, .05, .35, 0, 0), 'orange': (C(168, 30, 30), .6, .05, .35, 0, 0), 'vert': (C(26, 66, 150), .6, .05, .35, 0, 0)}}
NOM = 'KOROLEV'


def bande(A, x0, x1, P, e, mat):
    """Peinture en ceinture : plaques minces le long de P = [(y, z)]."""
    for p, q in zip(P, P[1:]): n = Vector((0, -(q[1] - p[1]), q[0] - p[0])).normalized(); n = n if n.y * (p[0] + q[0]) + n.z * 8 > 0 else -n; A.prisme([(x0, *p), (x1, *p), (x1, *q), (x0, *q)], n * e, mat, 0)


def poste(A):
    """Poste de rearmement sur un hangar : tablier, trois F-302, ratelier de missiles, reservoirs, bras."""
    A.boite(196, 1000, 508, 672, 14, 32, MOYEN, 1); T = plan(A, 32, 1); blindage(T, 200, 996, 512, 668, 5, (60, 120), (36, 70), (1, 3), 1.6, .03, mat=FONCE); [T.plaque(x - 2, x + 2, 516, 664, 4.4, BLANC, 0) for x in (212, 440, 668, 896)]; [T.plaque(212, 896, y - 2, y + 2, 4.4, BLANC, 0) for y in (518, 662)]
    for x in (326, 554, 782): f302(A, (x, 594, 40), 90, 1.75); [feu(A, (x + a, 656, 34), 5, JAUNE) for a in (-78, 78)]; T.plaque(x - 14, x + 14, 524, 540, 5, JAUNE, 0)
    # ratelier et reservoirs vers l'arriere
    for i in range(3):
        for j in range(2): A.tour((914, 536 + i * 24, 46 + j * 20), (1, 0, 0), [(0, 1), (12, 7), (60, 7), (64, 9), (74, 9)], BLANC if j else METAL, 8)
    A.boite(906, 990, 522, 598, 32, 38, METAL, 0); [A.boite(x, x + 5, 520, 600, 32, 84, CLAIR, 0) for x in (930, 966)]; [A.tour((912, y, 50), (1, 0, 0), [(0, 8), (8, 16), (66, 16), (74, 8)], CLAIR, 12) for y in (624, 654)]
    # portique leger et bras
    poutre(A, (212, 522, 104), (896, 522, 104), 16, 57, 1.8); [barre(A, (x, 522, 30), (x, 522, 104), 5, METAL) for x in (212, 440, 668, 896)]
    for x in (440, 668): bras_fin(A, [(x, 526, 104), (x + 26, 566, 130), (x + 40, 606, 78)], 6); projecteur(A, (x - 40, 530, 98), (0, .5, -1), 5)
    [feu(A, (x, 522, 114), 4.5, ROUGE) for x in (212, 896)]


def construire():
    A = Acier(); A.miroir = True; poste(A)
    # tricolore autour du cou
    P = [(0, 134), (112, 134), (166, 116), (192, 66), (214, 14), (230, -8), (230, -38)]; [bande(A, x, x + 34, P, 7, m) for x, m in ((-420, BLANC), (-386, BLEUP), (-352, ROUGEP))]
    A.miroir = False
    # flancs des hangars : nom et filets
    for s in (1, -1):
        n, v, u = Vector((0, .6 * s, .8)), Vector((0, -.8 * s, .6)), Vector((-s, 0, 0)); b = Vector((0, 760 * s, -56)); F = Face(A, b + Vector((420 if s > 0 else 100, 0, 0)), u, v); F.n = n; F.plaque(0, 320, 10, 112, 9, FONCE, .8); commun.texte(A, NOM, F.pt(18, 30, 9), u, 62, 284, 2.4, BLANC, v=v, res=5); [F.plaque(18, 302, 15 + i * 4, 19 + i * 4, 10.6, m, 0) for i, m in enumerate((ROUGEP, BLEUP, BLANC))]
    return A
