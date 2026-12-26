"""Peintures de la sphere : plasma (soleil captif), or grave, obsidienne. Chaque fonction recoit les outils de habiller.py et rend les sorties clr, orm, msk."""
RS, ZS = .185 * 2800, .060 * 2800


def _bruit(o, ech, detail, rug=.6, tors=0.0, dec=(0, 0, 0)):
    X, lie = o['X'], o['lie']; m = X('Mapping'); m.inputs['Location'].default_value = dec; m.inputs['Scale'].default_value = (ech / RS,) * 3; lie(o['co'], m.inputs[0]); n = X('TexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rug; n.inputs['Distortion'].default_value = tors; lie(m.outputs[0], n.inputs['Vector']); return n.outputs[0]


def _degrade(o, v, L):
    n = o['X']('ValToRGB'); e = n.color_ramp.elements
    while len(e) < len(L): e.new(.5)
    for q, (p, c) in zip(e, L): q.position = p; q.color = (*o['srgb'](*c), 1)
    o['lie'](v, n.inputs[0]); return n.outputs[0]


def _sortie(o, coul, ao, rug, met, lueur):
    X, lie = o['X'], o['lie']; r = X('CombineColor'); m = X('CombineColor'); m.inputs[0].default_value = m.inputs[1].default_value = 0
    for i, v in enumerate((ao, rug, met)): lie(v, r.inputs[i]) if hasattr(v, 'links') else setattr(r.inputs[i], 'default_value', v)
    lie(lueur, m.inputs[2]) if hasattr(lueur, 'links') else setattr(m.inputs[2], 'default_value', lueur); return {'clr': coul, 'orm': r.outputs[0], 'msk': m.outputs[0]}


def soleil(o, teintes=((0, (60, 18, 4)), (.20, (150, 70, 14)), (.42, (232, 148, 50)), (.66, (255, 198, 98)), (.85, (255, 226, 150)), (1, (255, 244, 214)))):
    """Soleil captif : surface doree et granuleuse, grandes taches plus chaudes. Teintes tirees vers le jaune : le jeu rougit les lueurs."""
    M = o['M']; a = _bruit(o, 1.7, 3, .5, .4, (1.7, .2, 4.1)); g = _bruit(o, 6.5, 4, .55, .9, (.4, 2.2, 7.3)); b = _bruit(o, 3.6, 5, .6, 1.5, (3.1, .7, 1.9)); c = M('SUBTRACT', 1, M('ABSOLUTE', M('MULTIPLY', M('SUBTRACT', b, .5), 4.2)), borne=True)   # c : filaments
    v = M('ADD', M('MULTIPLY', M('SUBTRACT', a, .30), 1.05), M('ADD', M('MULTIPLY', M('SUBTRACT', g, .30), .62), M('MULTIPLY', M('POWER', c, 6), .24))); v = M('MULTIPLY', v, 1.12, borne=True)
    return _sortie(o, _degrade(o, v, teintes), 1.0, .32, 0.0, M('ADD', .10, M('MULTIPLY', M('POWER', v, 1.2), .95), borne=True))


def bleu(o):
    """Meme matiere que le soleil, en bleu : energie pure."""
    return soleil(o, ((0, (5, 12, 58)), (.20, (18, 48, 150)), (.42, (58, 122, 232)), (.66, (112, 182, 255)), (.85, (176, 220, 255)), (1, (232, 246, 255))))


def dore(o):
    """Or grave : registres horizontaux, colonnes de signes et patine, comme les pyramides des Ha'tak."""
    M, X, lie = o['M'], o['X'], o['lie']; s = X('SeparateXYZ'); lie(o['co'], s.inputs[0]); x, y, z = s.outputs[0], s.outputs[1], M('ADD', s.outputs[2], 4000); an = M('MULTIPLY', M('ARCTAN2', y, x), 57.2958)
    pas = lambda v, p, l: M('LESS_THAN', M('FRACT', M('DIVIDE', v, p)), l); rang = M('FLOOR', M('DIVIDE', z, 44)); n = _bruit(o, 5, 6, .65); k = _bruit(o, 26, 3, .5)
    col = M('FLOOR', M('DIVIDE', M('ADD', an, M('MULTIPLY', rang, 3.7)), 4.0)); h = M('FRACT', M('MULTIPLY', M('SINE', M('ADD', M('MULTIPLY', rang, 12.9898), M('MULTIPLY', col, 78.233))), 43758.5)); u = M('FRACT', M('DIVIDE', M('ADD', an, M('MULTIPLY', rang, 3.7)), 4.0)); v = M('FRACT', M('DIVIDE', z, 44))
    boite = M('MULTIPLY', M('MULTIPLY', M('GREATER_THAN', u, .24), M('LESS_THAN', u, M('ADD', .46, M('MULTIPLY', h, .34)))), M('MULTIPLY', M('GREATER_THAN', v, .28), M('LESS_THAN', v, M('ADD', .50, M('MULTIPLY', M('FRACT', M('MULTIPLY', h, 7)), .34))))); signe = M('MULTIPLY', boite, M('GREATER_THAN', h, .38)); bande = M('GREATER_THAN', M('FRACT', M('DIVIDE', rang, 3)), .5)
    g = M('MAXIMUM', pas(z, 44, .055), M('MULTIPLY', M('MULTIPLY', signe, bande), .8)); t = M('SUBTRACT', M('ADD', .50, M('MULTIPLY', n, .46)), M('MULTIPLY', g, .40)); t = M('MULTIPLY', t, M('ADD', .30, M('MULTIPLY', o['AO'], .72))); t = M('MULTIPLY', t, M('ADD', .9, M('MULTIPLY', k, .2)))
    return _sortie(o, _degrade(o, t, [(0, (24, 14, 5)), (.42, (112, 74, 24)), (.76, (176, 128, 50)), (1, (214, 172, 92))]), 1.0, M('ADD', .30, M('MULTIPLY', n, .24)), .92, 0.0)


def obsidienne(o):
    """Verre volcanique noir, veines d'energie."""
    M = o['M']; b = _bruit(o, 4.4, 7, .6, 2.0, (1.3, 5.7, .4)); c = M('SUBTRACT', 1, M('ABSOLUTE', M('MULTIPLY', M('SUBTRACT', b, .5), 7)), borne=True); v = M('POWER', c, 9); n = _bruit(o, 3, 4)
    return _sortie(o, _degrade(o, M('MULTIPLY', v, M('GREATER_THAN', n, .46)), [(0, (15, 14, 18)), (.35, (70, 26, 8)), (.7, (236, 118, 26)), (1, (255, 206, 120))]), 1.0, .16, .35, M('MULTIPLY', M('MULTIPLY', v, M('GREATER_THAN', n, .46)), .9, borne=True))


def _lentille(o, c1, c2):
    """Lumiere unie, un peu plus vive par endroits."""
    M = o['M']; n = _bruit(o, 9, 3, .5); return _sortie(o, _degrade(o, n, [(.3, c1), (.7, c2)]), 1.0, .4, 0.0, .95)


def lentille(o): return _lentille(o, (255, 214, 132), (255, 238, 190))
def lentille_bleue(o): return _lentille(o, (126, 194, 255), (206, 234, 255))
