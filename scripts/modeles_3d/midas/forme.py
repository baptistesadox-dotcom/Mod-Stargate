"""Midas, cargo commercial : porte-conteneurs, silhouette d'origine. Coque commune dans cargo.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from cargo import *


def construire():
    A = Acier(); coque(A, 'MIDAS'); A.miroir = False; r = random.Random(26); C = (CLAIR, MOYEN, CLAIR, FONCE, BLANC, ORANGE, MOYEN, VERT)
    for s in (1, -1):
        A.sens = 1; T0 = A.T
        for i in range(8):
            x = X0 + 17 + i * PAS
            for j in range(3):
                n = 2 if r.random() < .93 else 1
                for k in range(n):
                    if s > 0: caisse(A, x, 44 + j * 66, -69 + k * 54, 146, 62, 52, r.choice(C), i * 7 + j * 3 + k + 60, j == 2)
                    else: A.T = Matrix.Rotation(math.pi, 4, 'Z'); caisse(A, -x - 146, 44 + j * 66, -69 + k * 54, 146, 62, 52, r.choice(C), i * 5 + j * 3 + k, j == 2); A.T = T0
    return A
