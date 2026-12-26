"""Boule de plasma du vaisseau-mere d'Heru'ur, avec ses deux lentilles (sommet et bouche du dessous). Piece attachee, centree sur elle-meme : elle tourne dans sa cage doree.
Deux peintures : « soleil » (mode offensif) et « bleu » (mode defensif). Aucune ombre cuite, puisque la boule tourne sous des nervures fixes."""
import sys, os; ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [ICI, os.path.join(ICI, 'goa_sphere')]
from outils import *
import peinture
RS, ZS = .185 * W, .060 * W
COPIES = []


def construire():
    A = Acier(); A.miroir = True; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=RS - 1); A.fermer(bm, VITRE, 0, 0, oriente=True); Z = lambda r: math.sqrt(RS ** 2 - r * r)
    A.tour((0, 0, Z(84)), (0, 0, 1), [(15, 62), (25, 55), (32, 37), (35, 6)], JAUNE, 48); A.tour((0, 0, -Z(150)), (0, 0, -1), [(33, 78), (40, 66), (47, 42), (50, 8)], JAUNE, 48)
    return A


SPECIAL = {'vitre': peinture.soleil, 'jaune': peinture.lentille}
HABIT = {'tuile': 520, 'hublots': False, 'teintes': {}, 'variantes': {'bleu': {'vitre': peinture.bleu, 'jaune': peinture.lentille_bleue}}}
