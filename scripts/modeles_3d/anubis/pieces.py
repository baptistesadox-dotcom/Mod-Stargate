"""Pieces de la forme deployee, dans le repere du jeu (x, y haut, z avant). Chaque piece : tableaux V (pos, normale, uv), I, matiere (0 = titan d'origine, 1 = superarme)."""
import numpy as np, os
from math import *
W = os.environ['W']; TAN = tan(radians(15)); PENTE = 68 / 154; NM = np.array((PENTE, 1)) / hypot(PENTE, 1)     # normale d'une facette (rho, y)
plan = lambda r: 167 + (239 - r) * PENTE
class Piece:
    def __init__(s): s.V, s.I, s.M = [], [], []
    def tri(s, V, I, m): k = sum(len(v) for v in s.V); s.V.append(np.asarray(V, float)); s.I.append(np.asarray(I) + k); s.M += [m] * len(I)
    def quad(s, P, uv, m=1, n=None, lisse=None):
        """4 points dans l'ordre du contour ; n : direction exterieure voulue."""
        P = np.asarray(P, float); nn = np.cross(P[1] - P[0], P[2] - P[0]); nn = nn if np.linalg.norm(nn) > 1e-6 else np.cross(P[2] - P[0], P[3] - P[0]); nn /= np.linalg.norm(nn); nn = -nn if n is not None and nn @ np.asarray(n, float) < 0 else nn; N = np.repeat(nn[None], 4, 0) if lisse is None else np.asarray(lisse, float); s.tri(np.hstack([P, N, np.asarray(uv, float)]), [[0, 1, 2], [0, 2, 3]], m)
    def fin(s): return np.vstack(s.V), np.vstack(s.I), np.array(s.M)
def uvr(z, u0, u1, v0, v1): x0, y0, x1, y1 = Z[z]; return [((x0 + (x1 - x0) * u) / 2048, (y0 + (y1 - y0) * v) / 2048) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
Z = {'A': (0, 2, 2048, 510), 'B': (0, 512, 1024, 1536), 'C': (1030, 520, 2040, 1530), 'D': (4, 1540, 2044, 1660), 'E': (0, 1668, 1500, 2044), 'F': (1510, 1668, 2044, 2044)}
def cyl(p, r, y0, y1, zone, tours, n=48, haut=None):
    for i in range(n):
        a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n; q = lambda t, y: (r * sin(t), y, r * cos(t)); nn = lambda t: (sin(t), 0, cos(t)); u = (i % (n // tours)) / (n // tours); p.quad([q(a, y1), q(b, y1), q(b, y0), q(a, y0)], uvr(zone, u, u + tours / n, 0, 1), 1, nn((a + b) / 2), [nn(a), nn(b), nn(b), nn(a)])
        if haut is not None: h = lambda t, y: (haut * sin(t), y, haut * cos(t)); p.quad([q(a, y1), q(b, y1), h(b, y1), h(a, y1)], uvr('C', .1 + .02 * (i % 30), .12 + .02 * (i % 30), .1, .2), 1, (0, 1, 0))
b = open(W + '/anubis/titan.bin', 'rb').read(); nv, nt = np.frombuffer(b, np.uint32, 2); V0 = np.frombuffer(b, np.float32, nv * 8, 8).reshape(-1, 8).astype(float); I0 = np.frombuffer(b, np.uint32, nt * 3, 8 + nv * 32).reshape(-1, 3).astype(int); P0 = np.frombuffer(b, np.uint32, nt, 8 + nv * 32 + nt * 12)
DOME = int(np.nonzero(np.bincount(P0) == 7200)[0][0]); NB = np.bincount(P0)[P0]; BRAS = NB == 90; ANNEAU = (NB == 2736) | (NB == 14); Z3 = lambda s: np.zeros(int(s.sum()), int); fixe = (P0 != DOME) & ~BRAS & ~ANNEAU; corps = (V0, I0[fixe], Z3(fixe)); dome = (V0, I0[P0 == DOME], np.zeros(7200, int)); bras_tous = (V0, I0[BRAS], Z3(BRAS)); anneau_seul = (V0, I0[ANNEAU], Z3(ANNEAU))
J = I0[P0 == DOME]; T = V0[J, :3]; C = T.mean(1); ang = np.degrees(np.arctan2(C[:, 0], C[:, 2])) % 360; sec = (ang // 30).astype(int); mid = np.radians(sec * 30 + 15)
rho = np.einsum('tvi,ti->tv', T[..., [0, 2]], np.stack([np.sin(mid), np.cos(mid)], 1)); lat = np.einsum('tvi,ti->tv', T[..., [0, 2]], np.stack([np.cos(mid), -np.sin(mid)], 1)); ecart = T[..., 1] - plan(rho)
N3 = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N3 = N3 / np.maximum(1e-9, np.linalg.norm(N3, axis=1, keepdims=True))
_h = np.hypot(T[..., 0], T[..., 2]); petale = ((_h.min(1) > 89.5) | ((_h.max(1) > 105) & (np.abs(N3[:, 1]) < .3))) & (T[..., 1].min(1) > 166.5) & (ecart.max(1) > .4) & ~((np.abs(rho - 239).max(1) < .6)); lot = np.round((ang - 15) / 60).astype(int) % 6   # chaque arete va au petale le plus proche
if __name__ == '__main__':
    for k in range(0, 12, 2): q = petale & (lot == k // 2); print('petale', k, q.sum(), 'rho', rho[q].min().round(1), rho[q].max().round(1), 'lat', [(int(x), np.abs(lat[q][np.abs(rho[q] - x) < 4]).max().round(1) if (np.abs(rho[q] - x) < 4).any() else None) for x in (98, 120, 170, 240)], 'ecart', ecart[q].min().round(1), ecart[q].max().round(1))
CR = 10.; dn = lambda r, e: (r + NM[0] * e, plan(r) + NM[1] * e)                          # point (rho, y) a la distance e de la facette
def secteur(a): s, c = sin(a), cos(a); return lambda r, y, l: (r * s + l * c, y, r * c - l * s)
def noyau():
    p = Piece(); cou = (T[..., 1].max(1) < 124.6) & (np.hypot(T[..., 0], T[..., 2]).max(1) < 202); R3 = np.hypot(T[..., 0], T[..., 2]); dedans = (R3.min(1) > 181) & (R3.max(1) < 202.6) & (T[..., 1].max(1) < 204) & (np.abs(N3[:, 1]) < .3); k = ~petale & ~cou & ~dedans; p.tri(V0, J[k], 0)
    for j in range(6):
        g = secteur(radians(60 * j + 15)); d = lambda r, e, l: g(*dn(r, e), l); f = lambda r: r * TAN + .5; r0, r1 = 86., 238.5; n = g(NM[0], NM[1], 0)
        p.quad([d(r0, -CR, -f(r0)), d(r0, -CR, f(r0)), d(r1, -CR, f(r1)), d(r1, -CR, -f(r1))], uvr('C', 0, 1, 0, 1), 1, n)                # fond du logement
        for s in (-1, 1): p.quad([d(r0, -.25, s * f(r0)), d(r1, -.25, s * f(r1)), d(r1, -CR, s * f(r1)), d(r0, -CR, s * f(r0))], uvr('D', 0, .25, 0, .9), 1, g(0, 0, -s))
        p.quad([d(239, -.05, -f(r1)), d(239, -.05, f(r1)), d(r1, -CR, f(r1)), d(r1, -CR, -f(r1))], uvr('C', 0, .5, 0, .06), 1, g(-1, 0, 0)); p.quad([d(r0, 8, -f(r0)), d(r0, 8, f(r0)), d(r0, -CR, f(r0)), d(r0, -CR, -f(r0))], uvr('C', 0, .3, .5, .6), 1, g(1, 0, 0))
    for i in range(24):
        a, b = 2 * pi * i / 24, 2 * pi * (i + 1) / 24; q = lambda r, t_: (r * sin(t_), plan(r) - 15, r * cos(t_)); m_ = (a + b) / 2; p.quad([q(76, a), q(76, b), q(232, b), q(232, a)], uvr('E', .02 * i, .02 * i + .02, .1, .9), 1, (.4 * sin(m_), .9, .4 * cos(m_)))
    cyl(p, RC, -20, 125, 'E', 4, 48)
    for i in range(48): a, b = 2 * pi * i / 48, 2 * pi * (i + 1) / 48; q = lambda r, t_: (r * sin(t_), 124.2, r * cos(t_)); p.quad([q(RC - 2, a), q(RC - 2, b), q(204, b), q(204, a)], uvr('C', .02 * i, .02 * i + .02, .3, .4), 1, (0, -1, 0))
    return p.fin()
RP, RM, RC = 164., 170., 156.   # cylindre : panneaux, montants, cou (plus fin que le cou d'origine de 201, comme dans la serie)
def etage():
    """Cylindre : 24 panneaux terre cuite entre des montants noirs en relief."""
    p = Piece(); n = 24; w = 2 * pi / n
    for k in range(n):
        a, b, c = k * w, k * w + w * .56, (k + 1) * w; q = lambda r, t_, y: (r * sin(t_), y, r * cos(t_)); N = lambda t_: (sin(t_), 0, cos(t_)); u = (k % 8) / 8
        p.quad([q(RP, a, 112), q(RP, b, 112), q(RP, b, -20), q(RP, a, -20)], uvr('A', u + .002, u + .123, 0, 1), 1, N((a + b) / 2))
        p.quad([q(RM, b, 114), q(RM, c, 114), q(RM, c, -20), q(RM, b, -20)], uvr('E', u, u + .06, 0, 1), 1, N((b + c) / 2))
        for x, s in ((b, -1), (c, 1)): p.quad([q(RP, x, 114), q(RM, x, 114), q(RM, x, -20), q(RP, x, -20)], uvr('E', u, u + .01, 0, 1), 1, (s * cos(x), 0, -s * sin(x)))
        for r0, r1, a0, a1, y in ((RC - 4, RP, a, c, 112), (RP - 3, RM, b, c, 114)): p.quad([q(r0, a0, y), q(r0, a1, y), q(r1, a1, y), q(r1, a0, y)], uvr('C', u * .8, u * .8 + .1, .1, .2), 1, (0, 1, 0))
    return p.fin()
def petales(j=0):
    p = Piece(); q = petale & (lot == j); p.tri(V0, J[q], 0); g = secteur(radians(60 * j + 15)); d = lambda r, e, l: g(*dn(r, e), l); r0, r1 = 97.5, 239.; f = lambda r: r * TAN - .6; b, h = -CR + 1, .5; p.quad([d(r0, h, -f(r0)), d(r0, h, f(r0)), d(r1, h, f(r1)), d(r1, h, -f(r1))], uvr('C', .02, .98, .02, .98), 1, g(NM[0], NM[1], 0))   # couvercle sous le relief, qui ne couvre pas tout le bout
    r2, e2 = 122., 6.   # petit bloc plein au bout : le relief d'origine y est ouvert
    p.quad([d(r0, e2, -f(r0)), d(r0, e2, f(r0)), d(r2, e2 - 1.5, f(r2)), d(r2, e2 - 1.5, -f(r2))], uvr('C', .1, .5, .1, .4), 1, g(NM[0], NM[1], 0)); p.quad([d(r0, e2, -f(r0)), d(r0, e2, f(r0)), d(r0, h, f(r0)), d(r0, h, -f(r0))], uvr('C', .1, .5, .5, .6), 1, g(-1, 0, 0)); p.quad([d(r2, e2 - 1.5, -f(r2)), d(r2, e2 - 1.5, f(r2)), d(r2, h, f(r2)), d(r2, h, -f(r2))], uvr('C', .1, .5, .6, .7), 1, g(1, 0, 0))
    for s in (-1, 1): p.quad([d(r0, e2, s * f(r0)), d(r2, e2 - 1.5, s * f(r2)), d(r2, h, s * f(r2)), d(r0, h, s * f(r0))], uvr('C', .1, .5, .7, .8), 1, g(0, 0, s))
    p.quad([d(r0, b, -f(r0)), d(r0, b, f(r0)), d(r1, b, f(r1)), d(r1, b, -f(r1))], uvr('C', .02, .98, .02, .98), 1, g(-NM[0], -NM[1], 0))
    for s in (-1, 1): p.quad([d(r0, h, s * f(r0)), d(r1, h, s * f(r1)), d(r1, b, s * f(r1)), d(r0, b, s * f(r0))], uvr('D', .3, .7, .05, .95), 1, g(0, 0, s))
    p.quad([d(r1, h, -f(r1)), d(r1, h, f(r1)), d(r1, b, f(r1)), d(r1, b, -f(r1))], uvr('C', 0, .3, .2, .3), 1, g(1, 0, 0)); p.quad([d(r0, h, -f(r0)), d(r0, h, f(r0)), d(r0, b, f(r0)), d(r0, b, -f(r0))], uvr('C', 0, .3, 0, .1), 1, g(-1, 0, 0)); return p.fin()
LONG = 80.   # longueur de la pointe ; fermee, elle est ecrasee contre le bout du petale (sinon elle s'en detache a mi-course)
def pointe(j=0):
    p = Piece(); g = secteur(radians(60 * j + 15)); d = lambda r, e, l: g(*dn(r, e), l); r0, r1 = 99. - LONG, 99.; l1 = 97.5 * TAN - 2; b, h = -CR + 2, 1.
    top = lambda e, n, z: (p.quad([d(r0, e, -2), d(r0, e, 2), d(r1, e, l1), d(r1, e, -l1)], uvr('C', .3, .8, z, z + .45), 1, n)); top(h, g(NM[0], NM[1], 0), .05); top(b, g(-NM[0], -NM[1], 0), .5)
    for s in (-1, 1): p.quad([d(r0, h, s * 2), d(r1, h, s * l1), d(r1, b, s * l1), d(r0, b, s * 2)], uvr('D', .7, .95, .05, .95), 1, g(0, 0, s))
    p.quad([d(r0, h, -2), d(r0, h, 2), d(r0, b, 2), d(r0, b, -2)], uvr('D', 0, .02, 0, 1), 1, g(-1, 0, 0)); return p.fin()
def grille():
    """Puits tapisse d'une grille lumineuse (comme dans l'episode), et sa margelle nervuree."""
    p = Piece(); n = 45; q = lambda r, t_, y: (r * sin(t_), y, r * cos(t_))
    for k in range(n):
        a, b = 2 * pi * k / n, 2 * pi * (k + 1) / n; m = (a + b) / 2; u = (k % 15) / 15; e = 1 / 15
        p.quad([q(72, a, 243), q(72, b, 243), q(72, b, 153), q(72, a, 153)], uvr('B', u, u + e, 0, .6), 1, (-sin(m), 0, -cos(m)), [(-sin(x), 0, -cos(x)) for x in (a, b, b, a)])
        p.quad([q(0, a, 158), q(72, a, 158), q(72, b, 158)] + [q(0, b, 158)], uvr('E', u * .5, u * .5 + .03, .4, .6), 1, (0, 1, 0))
        for (r0, y0), (r1, y1), v in (((72, 243), (80, 247), .1), ((80, 247), (88, 246), .3), ((88, 246), (108, 230), .6), ((108, 230), (108, 218), .9)): s = np.array(((y0 - y1) * sin(m), r1 - r0, (y0 - y1) * cos(m))); p.quad([q(r0, a, y0), q(r0, b, y0), q(r1, b, y1), q(r1, a, y1)], uvr('F', u, u + e, v - .1, v + .1), 1, s)
    return p.fin()
def boite(p, a, x, y0, y1, r0, r1, bouts=True):
    """Bloc plein dans l'axe du bras d'angle a : demi-largeur x, de y0 a y1, du rayon r0 au rayon r1."""
    g = secteur(a); c = lambda r, y, l: g(r, y, l); N = lambda r, y, l: g(r, y, l)
    p.quad([c(r0, y1, -x), c(r0, y1, x), c(r1, y1, x), c(r1, y1, -x)], uvr('C', .02, .4, .02, .9), 1, (0, 1, 0)); p.quad([c(r0, y0, -x), c(r0, y0, x), c(r1, y0, x), c(r1, y0, -x)], uvr('C', .5, .9, .02, .9), 1, (0, -1, 0))
    for s in (-1, 1): p.quad([c(r0, y1, s * x), c(r1, y1, s * x), c(r1, y0, s * x), c(r0, y0, s * x)], uvr('C', .02, .9, .4, .8), 1, N(0, 0, s))
    if bouts:
        for r, s in ((r0, -1), (r1, 1)): p.quad([c(r, y1, -x), c(r, y1, x), c(r, y0, x), c(r, y0, -x)], uvr('C', .1, .5, .1, .5), 1, N(s, 0, 0))
def anneau():
    """Secteurs exterieurs et poutres (moitie basse des bras). Ouverts la ou passait le bras ferme : un bloc plein relie chaque secteur au suivant, et la poutre recoit son dessus."""
    p = Piece(); p.tri(V0, I0[ANNEAU], 0)
    for k in range(8): a = radians(45 * k); boite(p, a, 44, -100, -18, 446, 634); g = secteur(a); p.quad([g(326, -52, -40), g(326, -52, 40), g(698, -52, 40), g(698, -52, -40)], uvr('C', .02, .3, .02, .98), 1, (0, 1, 0)); p.quad([g(698, -52, -40), g(698, -52, 40), g(698, -107, 40), g(698, -107, -40)], uvr('C', .1, .5, .1, .4), 1, g(1, 0, 0)); p.quad([g(326, -52, -40), g(326, -52, 40), g(326, -79, 40), g(326, -79, -40)], uvr('C', .1, .5, .5, .7), 1, g(-1, 0, 0))
    return p.fin()
def angle_bras(I): c = V0[I, :3].mean((0, 1)); return round(degrees(atan2(c[0], c[2])) / 45) % 8
_b = [I0[P0 == k] for k in np.unique(P0[BRAS])]; _b = {angle_bras(x): x for x in _b}; assert len(_b) == 8
def bras(k):
    p = Piece(); p.tri(V0, _b[k], 0); boite(p, radians(45 * k), 51.4, -50.6, 3.4, 497.5, 700); g = secteur(radians(45 * k)); p.quad([g(697.4, -50.6, -52), g(697.4, -50.6, 52), g(697.4, -107, 52), g(697.4, -107, -52)], uvr('C', .1, .6, .1, .4), 1, g(-1, 0, 0)); return p.fin()   # interieur plein : ses bouts et son dessous n'existaient pas
CHARNIERE = (522., 4.)   # la ou sont maintenant les tourelles lourdes : elles ne quittent pas le bras
def pose_bras(k, angle):
    m = radians(45 * k); u, y = np.array((sin(m), 0, cos(m))), np.array((0, 1., 0)); l = np.array((cos(m), 0, -sin(m))); t_ = radians(-angle); f = lambda v: (v @ l) * l + (v @ u) * (cos(t_) * u + sin(t_) * y) + (v @ y) * (-sin(t_) * u + cos(t_) * y); H = u * CHARNIERE[0] + y * CHARNIERE[1]; return np.stack([f(e) for e in np.eye(3)]), H - f(H)
# Poses. Convention du jeu : v' = v * R + p (vecteurs lignes). a = angle du petale au-dessus de l'horizontale exterieure ; h = montee du noyau.
CH = (240., 158.); FERME = degrees(atan2(68, -154))
def pose_petale(j, angle, h, ecrase=None):
    m = radians(60 * j + 15); s, c = sin(m), cos(m); u, l, y = np.array((s, 0, c)), np.array((c, 0, -s)), np.array((0, 1., 0)); t = radians(angle - FERME); f = lambda v: (v @ l) * l + (v @ u) * (cos(t) * u + sin(t) * y) + (v @ y) * (-sin(t) * u + cos(t) * y); R = np.stack([f(e) for e in np.eye(3)]); H = u * CH[0] + y * CH[1]; P = H - f(H) + y * h
    if ecrase is not None: v = (-u * 154 + y * 68) / hypot(154, 68); q = u * dn(99., 0)[0] + y * dn(99., 0)[1]; S = np.eye(3) - (1 - ecrase) * np.outer(v, v); P = (1 - ecrase) * (q @ v) * v @ R + P; R = S @ R
    return R, P
haut = lambda h: (np.eye(3), np.array((0, h, 0.)))
ETATS = {'ferme': dict(a=FERME, h=0, e=-12, g=-92, t=.02, d=0, b=0), 'arme': dict(a=78, h=55, e=40, g=55, t=1, d=-30, b=6.5), 'etoile': dict(a=9, h=85, e=62, g=85, t=1, d=-100, b=21)}
def poses(nom): q = ETATS[nom]; return {'noyau': haut(q['h']), 'etage': haut(q['e']), 'grille': haut(q['g']), 'anneau': haut(q['d']), **{f'petale_{j}': pose_petale(j, q['a'], q['h']) for j in range(6)}, **{f'pointe_{j}': pose_petale(j, q['a'], q['h'], q['t']) for j in range(6)}, **{f'bras_{k}': pose_bras(k, q['b']) for k in range(8)}}
def toutes(): return {'noyau': noyau(), 'etage': etage(), 'grille': grille(), 'anneau': anneau(), **{f'petale_{j}': petales(j) for j in range(6)}, **{f'pointe_{j}': pointe(j) for j in range(6)}, **{f'bras_{k}': bras(k) for k in range(8)}}
