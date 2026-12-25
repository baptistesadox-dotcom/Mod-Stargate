import sys, os; sys.path.insert(0, os.environ['W'] + '/scripts'); from monter import *
i0, i1, pas = (int(v) for v in sys.argv[sys.argv.index('--') + 1:]); S, c, O, F_ = monter(960, 540, 12); S.render.use_persistent_data = True; F, A, E = (Q.poses(k) for k in ('ferme', 'arme', 'etoile'))
# 16 images/s. Memes regles que le jeu : l'Oeil est termine a 1.6 s et lance son pouvoir (etat « arme » pendant 3 s) ; delai .2 s puis mouvement de 2.8 s a chaque changement de cible
def etat(s):
    s -= 1.6
    if s < .2: return F, A, 0
    if s < 3: return F, A, min(1, (s - .2) / 2.8)
    if s < 3.2: return A, E, 0
    return A, E, min(1, (s - 3.2) / 2.8)
for i in range(i0, i1, pas):
    s = i / 16; o = s < 1.6; [setattr(x, 'hide_render', not o) for x in F_]; [setattr(x, 'hide_render', o) for x in O.values()]
    placer(O, *etat(s)); g = math.radians(-62 + 24 * i / 160); vise(c, (2650 * math.cos(g), 2650 * math.sin(g), 1050), (0, 0, 40)); S.render.filepath = W + f'/anubis/f/{i:04d}.png'; bpy.ops.render.render(write_still=True)
print('FILM', i0, pas)
