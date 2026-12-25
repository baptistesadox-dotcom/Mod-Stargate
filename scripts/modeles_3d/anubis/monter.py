import sys, os; sys.path.insert(0, os.environ['W'] + '/scripts'); from titan import *; import pieces as Q
def monter(X=1000, Y=620, ech=32):
    bpy.ops.wm.read_factory_settings(use_empty=True); ma = matiere('titan', T + 'GoauldTitanAnubis_', 3, 1, 3.6); mb = matiere('arme', W + '/anubis/tex/arme_', 2.4, .8, 1.8); S, c = scene(X, Y, ech); O = {n: objet(n, V, I, [ma, mb], M) for n, (V, I, M) in Q.toutes().items()}; objet('corps', *Q.corps[:2], [ma, mb], Q.corps[2]); F_ = [objet(n, *x[:2], [ma, mb], x[2]) for n, x in (('dome', Q.dome), ('anneau0', Q.anneau_seul), ('bras0', Q.bras_tous))]; vide = bpy.data.objects.new('vide', None); S.collection.objects.link(vide); [setattr(o, 'parent', vide) for o in O.values()]; S.render.film_transparent = True; return S, c, O, F_
B = np.array(((0, 0, -1), (1, 0, 0), (0, 1, 0)), float)    # colonne : jeu -> Blender
def placer(O, A, Bp, t):
    """Meme calcul que le jeu : interpolation lineaire de la matrice et de la position."""
    for n, o in O.items(): R = A[n][0] * (1 - t) + Bp[n][0] * t; p = A[n][1] * (1 - t) + Bp[n][1] * t; M = Matrix.Identity(4); K = B @ R.T @ B.T; k = B @ p; [M.__setitem__(i, (*K[i], k[i])) for i in range(3)]; o.matrix_parent_inverse = M   # matrice entiere, comme dans le jeu (matrix_world la simplifierait)
