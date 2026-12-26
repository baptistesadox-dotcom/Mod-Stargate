"""Bagues lumineuses des trois gros conduits qui partent de la sphere d'Heru'ur. Piece attachee, dans le repere de la coque : doree en mode offensif, bleue en mode defensif."""
import sys, os; ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [ICI, os.path.join(ICI, 'goa_sphere')]
from outils import *
import peinture
COPIES = []


def construire():
    A = Acier(); A.miroir = True; z = .080 * W
    for k in range(3):
        ax = Matrix.Rotation(rad(120 * k), 3, 'Z') @ Vector((-1, 0, 0))
        for i in range(7): A.tour(ax * (.176 * W + 60 + i * 66) + Vector((0, 0, z)), ax, [(0, 34.8), (1, 36.4), (9, 36.4), (10, 34.8)], JAUNE, 16, ouvert=True)
    return A


SPECIAL = {'jaune': peinture.lentille}
HABIT = {'tuile': 520, 'hublots': False, 'teintes': {}, 'variantes': {'bleu': {'jaune': peinture.lentille_bleue}}}
