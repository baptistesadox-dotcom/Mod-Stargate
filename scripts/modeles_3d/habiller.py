# blender -b -P habiller.py -- <vaisseau> <dossier> <taille> : deplie, peint et cuit les textures, puis enregistre <dossier>/<vaisseau>.blend (un seul maillage, une matiere).
# Options : SGR_CPU=1 (variable d'environnement) cuit au processeur, pour laisser la carte graphique au jeu ; forme.COPIES = matrices des copies de la moitie (par defaut un reflet) ; forme.SPECIAL = {matiere: fonction} remplace la peinture d'une matiere ; forme.OCCULTANT = True : les pieces uniques font de l'ombre sans etre cuites ; HABIT['variantes'] = {nom: {matiere: fonction}} cuit d'autres peintures dans <vaisseau>_<nom>_*.png.
import bpy, sys, os, math, time, random
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); a = sys.argv[sys.argv.index('--') + 1:]; NOM, DOS, N = a[0], a[1], int(a[2]); sys.path.insert(0, ICI); sys.path.insert(0, os.path.join(ICI, NOM)); os.makedirs(DOS, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); import formes, forme; T0 = time.time(); dit = lambda *x: print('ETAPE', *x, round(time.time() - T0, 1), 's', flush=True)
S = bpy.context.scene; A = forme.construire(); d, s = formes.objets(A, NOM); L = [d, s]; from mathutils import Matrix; COP = getattr(forme, 'COPIES', [Matrix.Diagonal((1, -1, 1, 1))]); CPU = bool(os.environ.get('SGR_CPU'))
P = {'tuile': 620, 'teintes': {}, 'hublots': True}; P.update(getattr(forme, 'HABIT', {}))

# ---- 0. Faces cachees : aucune ligne de vue vers l'exterieur, donc inutiles
from mathutils import Vector; from mathutils.bvhtree import BVHTree; import bmesh
def semis(f, no, g=random.Random(1)):
    """Points au hasard sur une grande face : elle peut n'etre visible que dans un interstice."""
    n = min(160, int(f.calc_area() / 22)); v = [w.co for w in f.verts]; T = [(v[0], v[i], v[i + 1], ((v[i] - v[0]).cross(v[i + 1] - v[0])).length + 1e-9) for i in range(1, len(v) - 1)]; r = []
    for a, b, c, w in g.choices(T, [t[3] for t in T], k=n): s, t = g.random(), g.random(); s, t = (1 - s, 1 - t) if s + t > 1 else (s, t); r.append(a + (b - a) * s + (c - a) * t + no * .05)
    return r
def nettoyer():
    V, F = [], []
    for o, q in [(d, Matrix.Identity(4))] + [(d, q) for q in COP] + [(s, Matrix.Identity(4))]:
        b = len(V); V += [q @ v.co for v in o.data.vertices]; F += [[b + i for i in p.vertices] for p in o.data.polygons]
    arbre = BVHTree.FromPolygons(V, F); n = 90; R = [Vector((math.sqrt(1 - z * z) * math.cos(t), math.sqrt(1 - z * z) * math.sin(t), z)) for z, t in ((1 - 2 * (i + .5) / n, i * 2.39996) for i in range(n))]; ote = 0
    for o in L:
        me = o.data; bm = bmesh.new(); bm.from_mesh(me); mort = []
        for f in bm.faces:
            c = f.calc_center_median(); no = f.normal; g = no * (.05 + 1.05 * max(abs((v.co - c).dot(no)) for v in f.verts)); pts = [c + g] + [c.lerp(v.co, .86) + g for v in f.verts] + [p + g for p in semis(f, no)]   # g : une face gauche doit etre regardee d'un peu plus haut
            if not any(arbre.ray_cast(p, r)[0] is None for r in R if r.dot(no) > .03 for p in pts): mort.append(f)
        ote += len(mort); bmesh.ops.delete(bm, geom=mort, context='FACES'); bm.to_mesh(me); bm.free()
    return ote
dit('faces cachees retirees', nettoyer())
L = [o for o in L if len(o.data.polygons)]   # l'ensemble des pieces uniques peut etre vide
OCC = getattr(forme, 'OCCULTANT', False)      # les pieces uniques font seulement de l'ombre
if OCC: L = [d]

# ---- 1. Normales lisses ponderees, puis depliage commun des deux ensembles
for o in L:
    bpy.context.view_layer.objects.active = o; o.select_set(True); m = o.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 75; bpy.ops.object.modifier_apply(modifier='n'); o.data.uv_layers.new(name='UV')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
from bpy_extras.mesh_utils import mesh_linked_uv_islands
for o in L:                                                  # les creux sombres et les petites pieces cachees recoivent moins de points
    uv = o.data.uv_layers[0].data
    for il in mesh_linked_uv_islands(o.data):
        k = {formes.SOMBRE: .45, formes.FONCE: .36, **P.get('reduits', {})}.get(o.data.polygons[il[0]].material_index, 1)
        if k < 1:
            for i in il:
                for j in o.data.polygons[i].loop_indices: uv[j].uv = uv[j].uv * k
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='AXIS_ALIGNED', scale=True, margin_method='FRACTION', margin=2.2 / N, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
def aires():
    u = g = 0
    for o in L:
        me = o.data; uv = me.uv_layers[0].data
        for p in me.polygons:
            q = [uv[i].uv for i in p.loop_indices]; u += abs(sum(q[i].x * q[(i + 1) % len(q)].y - q[(i + 1) % len(q)].x * q[i].y for i in range(len(q)))) / 2; g += p.area
    return u, g
u, g = aires(); dit('depliage : remplissage', round(u * 100), '%, points par unite', round(math.sqrt(u * N * N / g), 2))

# ---- 2. Plan de panneaux : decoupe irreguliere, repetable, dessinee ici (aucune image exterieure)
def panneaux(n=2048, tuile=620, graine=5):
    r = random.Random(graine); k = n / tuile; H = np.zeros((n, n), np.float32); T = np.full((n, n), .5, np.float32); W = np.zeros((n, n), np.float32); D = np.zeros((n, n), np.float32); R = []
    def couper(x, y, w, h, p=0):
        g, l = max(w, h), min(w, h); stop = g < 26 or (g < 95 and l < 60 and r.random() < .34)
        if stop: R.append((x, y, w, h)); return
        t = r.choice((.33, .4, .5, .5, .6, .67))
        if w > h * 1.15 or (w > h * .8 and r.random() < .5): couper(x, y, w * t, h, p + 1); couper(x + w * t, y, w * (1 - t), h, p + 1)
        else: couper(x, y, w, h * t, p + 1); couper(x, y + h * t, w, h * (1 - t), p + 1)
    couper(0, 0, tuile, tuile); q = lambda v: int(round(v * k)); e = max(1, q(.45))
    for x, y, w, h in R:
        X0, X1, Y0, Y1 = q(x), q(x + w), q(y), q(y + h); z = (slice(Y0 + e, Y1 - e), slice(X0 + e, X1 - e)); H[z] = .62 + r.uniform(-.1, .1); T[z] = min(1, max(0, r.gauss(.5, .17)))
        if w > 14 and h > 14 and r.random() < .5: b = e + q(r.uniform(1.4, 2.6)); c = max(1, q(.35)); H[Y0 + b:Y1 - b, X0 + b:X1 - b] -= .13; H[Y0 + b + c:Y1 - b - c, X0 + b + c:X1 - b - c] += .13
        m = r.random()
        if m < .13 and w > 16 and h > 9:                     # grille d'aeration
            x0, x1, y0, y1 = X0 + q(w * .2), X1 - q(w * .2), Y0 + q(h * .28), Y1 - q(h * .28); pas = max(3, q(1.7))
            for v in range(y0, y1 - 1, pas): H[v:v + pas // 2, x0:x1] = .3; D[v:v + pas // 2, x0:x1] = 1
        elif m < .26 and w > 12 and h > 12:                  # trappe
            x0, y0 = X0 + q(w * r.uniform(.15, .4)), Y0 + q(h * r.uniform(.15, .4)); x1, y1 = x0 + q(w * .4), y0 + q(h * .4); c = max(1, q(.4)); H[y0:y1, x0:x1] = .4; H[y0 + c:y1 - c, x0 + c:x1 - c] = .78; T[y0 + c:y1 - c, x0 + c:x1 - c] *= r.uniform(.75, 1.25)
        elif m < .36:                                        # rivets
            for v in range(X0 + q(2), X1 - q(1.5), q(3.4)):
                for y1 in (Y0 + q(1.6), Y1 - q(2)): H[y1:y1 + max(1, q(.55)), v:v + max(1, q(.55))] = .9
        elif m < .62 and w > 22:                             # rangee de petits hublots, une partie allumee
            y1 = Y0 + q(h * r.uniform(.3, .65)); l, hh = max(2, q(1.25)), max(1, q(.75))
            for v in range(X0 + q(4), X1 - q(4), q(3.1)):
                if r.random() < .8: H[y1:y1 + hh, v:v + l] = .35; D[y1:y1 + hh, v:v + l] = .8; W[y1:y1 + hh, v:v + l] = r.choice((0, 0, .5, 1, 1))
    return H, T, W, np.clip(D + (H < .05), 0, 1)
def image(nom, plans, n):
    i = bpy.data.images.new(nom, n, n, alpha=True, float_buffer=False, is_data=True); px = np.ones((n, n, 4), np.float32)
    for k, p in enumerate(plans): px[..., k] = np.clip(p, 0, 1)
    i.pixels.foreach_set(px.ravel()); i.update(); i.pack(); return i
H, T, W, D = panneaux(tuile=P['tuile']); IH = image('plan_a', (H, T, W), 2048); ID = image('plan_b', (D, D, D), 2048); dit('panneaux')
def rayures(n=2048, graine=8):
    """Metal brosse : milliers de rayures en biais, raccordables, sombres et claires, plus quelques griffures vives."""
    g = np.random.default_rng(graine); R = np.zeros((n, n), np.float32)
    for nb, (l0, l1), f, sg in ((52000, (40, 260), .055, 0), (5200, (60, 420), .13, 0), (620, (50, 300), .34, 1)):
        L_ = g.integers(l0, l1, nb); an = np.radians(g.normal(40, 7 if not sg else 13, nb)); x, y = g.random(nb) * n, g.random(nb) * n; w = (np.abs(g.normal(0, 1, nb)) if sg else g.normal(0, 1, nb)) * f; k = np.concatenate([np.arange(q) for q in L_]); id_ = np.repeat(np.arange(nb), L_); fondu = np.minimum(1, np.minimum(k, L_[id_] - k) / 14); np.add.at(R, ((y[id_] + k * np.sin(an[id_])).astype(int) % n, (x[id_] + k * np.cos(an[id_])).astype(int) % n), (w[id_] * fondu).astype(np.float32))
    return np.clip(.5 + R * .5, 0, 1)
if P.get('brosse'): r_ = rayures(); IB = image('rayures', (r_, r_, r_), 2048); dit('rayures')

# ---- 2 bis. Un seul objet cuit (deux cuissons separees deborderaient l'une sur l'autre), puis projection des plans s'il y en a
S.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in pr.devices]; S.cycles.device = 'CPU' if CPU else 'GPU'; S.cycles.use_denoising = False
RF = []; IM = {}
for q in COP: r = d.copy(); r.data = d.data.copy(); r.matrix_world = q; r.name = 'reflet'; S.collection.objects.link(r); RF.append(r)
bpy.ops.object.select_all(action='DESELECT'); d.select_set(True); s.select_set(not OCC); bpy.context.view_layer.objects.active = d; bpy.ops.object.join(); L = [d]
PL = getattr(forme, 'PLANS', None)
if PL:
    import projection; a4, c3 = projection.projeter(S, d, N, PL, dit); IP = bpy.data.images.new('projete', N, N, alpha=True, float_buffer=True, is_data=True); IP.pixels.foreach_set(a4.ravel()); IP.update(); IL = bpy.data.images.new('lueurs', N, N, alpha=True, float_buffer=True); IL.colorspace_settings.name = 'Non-Color'; z = np.ones((N, N, 4), np.float32); z[..., :3] = c3; IL.pixels.foreach_set(z.ravel()); IL.update(); IP.pack(); IL.pack(); del a4, c3, z

# ---- 3. Peinture procedurale : (couleur, rugosite, metal, relief des panneaux, hublots, eclat)
def srgb(*c): return tuple((v / 255 / 12.92) if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4 for v in c)
Q = {'clair': (srgb(166, 171, 178), .5, .38, 1, 1, 0), 'moyen': (srgb(131, 136, 144), .54, .4, .9, .7, 0), 'fonce': (srgb(70, 75, 83), .5, .45, .5, 0, 0), 'sombre': (srgb(36, 38, 43), .66, .4, .7, 0, 0), 'metal': (srgb(118, 119, 122), .34, .85, .1, 0, 0), 'rouge': (srgb(255, 42, 16), .5, 0, 0, 0, .8), 'bleu': (srgb(70, 178, 255), .4, 0, 0, 0, .85), 'jaune': (srgb(255, 214, 120), .5, 0, 0, 0, 1), 'orange': (srgb(255, 140, 30), .5, 0, 0, 0, 1), 'vert': (srgb(60, 255, 90), .5, 0, 0, 0, .9), 'vitre': (srgb(255, 226, 170), .3, 0, 0, 0, .75), 'blanc': (srgb(226, 228, 230), .5, .1, .15, 0, 0)}
Q.update(P['teintes']); SORTIES = {}; OUTILS = {}; GEO = bpy.data.images.new('geo', N, N, alpha=False, float_buffer=True); GEO.colorspace_settings.name = 'Non-Color'
for nom, (coul, rug, met, rel, hub, ecl) in Q.items():
    m = bpy.data.materials['at_' + nom]; m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); X = lambda t, **k: noeud(nt, t, k)
    def noeud(nt, t, k):
        n = nt.nodes.new('ShaderNode' + t)
        for c, v in k.items():
            if c[0] == 'i' and c[1:].isdigit(): n.inputs[int(c[1:])].default_value = v
            else: setattr(n, c, v)
        return n
    def lie(a, b): nt.links.new(a, b)
    def M(op, a, b=0.0, c=None, borne=False):
        n = X('Math', operation=op, use_clamp=borne)
        for i, v in enumerate((a, b) if c is None else (a, b, c)):
            if hasattr(v, 'links'): lie(v, n.inputs[i])
            else: n.inputs[i].default_value = v
        return n.outputs[0]
    co = X('TexCoord').outputs['Object']; geo = X('NewGeometry')
    def plan(img, ech, dec=(0, 0, 0)):
        k = X('Mapping'); k.inputs['Scale'].default_value = (ech / P['tuile'],) * 3; k.inputs['Location'].default_value = dec; lie(co, k.inputs[0]); t = X('TexImage', image=img, projection='BOX', projection_blend=.0, interpolation='Linear'); lie(k.outputs[0], t.inputs[0]); return t
    p1, p2 = plan(IH, 1, (.13, .5, .5)), plan(IH, 2.7, (.4, .21, .37)); q1 = plan(ID, 1, (.13, .5, .5)); r1, r2 = X('SeparateColor'), X('SeparateColor'); lie(p1.outputs[0], r1.inputs[0]); lie(p2.outputs[0], r2.inputs[0]); sd = X('SeparateColor'); lie(q1.outputs[0], sd.inputs[0])
    if PL: pj = X('TexImage', image=IP); lie(X('UVMap', uv_map='UV').outputs[0], pj.inputs[0]); ps = X('SeparateColor'); lie(pj.outputs[0], ps.inputs[0]); PW = M('MULTIPLY', ps.outputs[2], P.get('fidelite', 1) if nom in ('clair', 'moyen', 'fonce') else 0); libre = M('SUBTRACT', 1, M('MULTIPLY', PW, .82)); lu = X('TexImage', image=IL); lie(X('UVMap', uv_map='UV').outputs[0], lu.inputs[0]); eclair = M('MULTIPLY', pj.outputs[1], P.get('lueurs', 1) if nom in ('clair', 'moyen', 'fonce') else 0)
    else: libre = 1.0
    haut = M('MULTIPLY', M('ADD', r1.outputs[0], M('MULTIPLY', r2.outputs[0], .28)), libre)
    if PL: haut = M('ADD', haut, M('MULTIPLY', M('MULTIPLY', ps.outputs[1], PW), P.get('creux', 1.5)))
    ton = X('Attribute', attribute_name='ton').outputs['Fac']
    # Ombres larges, ombres fines et aretes : calculees une fois dans l'image « geo », relues ensuite.
    ao = X('AmbientOcclusion', samples=2, inside=False); ao.inputs['Distance'].default_value = 46; ao2 = X('AmbientOcclusion', samples=1); ao2.inputs['Distance'].default_value = 7; gi = X('TexImage', image=GEO); lie(X('UVMap', uv_map='UV').outputs[0], gi.inputs[0]); gs = X('SeparateColor'); lie(gi.outputs[0], gs.inputs[0]); AO = M('POWER', gs.outputs[0], 1.25); AF = gs.outputs[1]
    bv = X('Bevel', samples=2); bv.inputs['Radius'].default_value = 1.7; dp = X('VectorMath', operation='DOT_PRODUCT'); lie(bv.outputs[0], dp.inputs[0]); lie(geo.outputs['Normal'], dp.inputs[1]); gc = X('CombineColor'); lie(ao.outputs['AO'], gc.inputs[0]); lie(ao2.outputs['AO'], gc.inputs[1]); lie(M('MULTIPLY', M('SUBTRACT', 1, dp.outputs['Value']), 7, borne=True), gc.inputs[2]); arete = M('MULTIPLY', gs.outputs[2], M('POWER', AF, 3))
    n1 = X('TexNoise'); n1.inputs['Scale'].default_value = .017; n1.inputs['Detail'].default_value = 5; lie(co, n1.inputs['Vector']); mp = X('Mapping'); mp.inputs['Scale'].default_value = (.006, .085, .085); lie(co, mp.inputs[0]); n2 = X('TexNoise'); n2.inputs['Scale'].default_value = 1; n2.inputs['Detail'].default_value = 4; lie(mp.outputs[0], n2.inputs['Vector']); n3 = X('TexNoise'); n3.inputs['Scale'].default_value = .5; n3.inputs['Detail'].default_value = 3; lie(co, n3.inputs['Vector'])
    sale = M('MULTIPLY', M('ADD', M('MULTIPLY', n1.outputs[0], .5), M('MULTIPLY', n2.outputs[0], .62)), 1)
    usure = M('MULTIPLY', arete, M('GREATER_THAN', n3.outputs[0], .43))
    v = M('MULTIPLY', M('ADD', 1, M('MULTIPLY', ton, .1)), M('ADD', 1, M('MULTIPLY', M('SUBTRACT', r1.outputs[1], .5), M('MULTIPLY', libre, .34 * rel)))); v = M('MULTIPLY', v, M('ADD', .9, M('MULTIPLY', r2.outputs[1], .2)) if rel > .3 else 1); v = M('MULTIPLY', v, M('SUBTRACT', 1, M('MULTIPLY', M('MULTIPLY', sd.outputs[0], libre), .52 * rel))); v = M('MULTIPLY', v, M('ADD', .68 - P.get('salete', 0) * .55, M('MULTIPLY', sale, .58 + P.get('salete', 0)))); v = M('MULTIPLY', v, M('ADD', .3, M('MULTIPLY', AO, .7))); v = M('MULTIPLY', v, M('ADD', 1, M('MULTIPLY', usure, .75)))
    if P.get('brosse') and nom in P['brosse']: ry = X('SeparateColor'); lie(plan(IB, P['tuile'] / 2300, (.31, .17, .53)).outputs[0], ry.inputs[0]); rai = M('MULTIPLY', M('SUBTRACT', ry.outputs[0], .5), 2); v = M('MULTIPLY', v, M('ADD', 1, M('MULTIPLY', rai, P['brosse'][nom]))); haut = M('ADD', haut, M('MULTIPLY', rai, P['brosse'][nom] * .35))
    if PL: v = M('MULTIPLY', v, M('ADD', M('SUBTRACT', 1, PW), M('MULTIPLY', PW, M('MULTIPLY', ps.outputs[0], 1.6))))
    fz = X('SeparateXYZ'); lie(geo.outputs['Normal'], fz.inputs[0]); flanc = M('LESS_THAN', M('ABSOLUTE', fz.outputs[2]), .55); feu = M('MULTIPLY', M('MULTIPLY', r1.outputs[2], flanc), hub if P['hublots'] else 0)
    if PL: feu = M('MULTIPLY', feu, M('SUBTRACT', 1, PW))
    c1 = X('Mix', data_type='RGBA', blend_type='MULTIPLY'); c1.inputs['Factor'].default_value = 1; c1.inputs[6].default_value = (*coul, 1); g1 = X('CombineColor'); lie(v if not ecl else M('ADD', 1, 0), g1.inputs[0]); lie(M('MULTIPLY', v, 1.0) if not ecl else M('ADD', 1, 0), g1.inputs[1]); lie(M('MULTIPLY', v, 1.0) if not ecl else M('ADD', 1, 0), g1.inputs[2]); lie(g1.outputs[0], c1.inputs[7])
    c2 = X('Mix', data_type='RGBA'); lie(M('GREATER_THAN', feu, .1), c2.inputs['Factor']); lie(c1.outputs[2], c2.inputs[6]); c2.inputs[7].default_value = (*srgb(255, 224, 168), 1)
    if PL and not ecl: c4 = X('Mix', data_type='RGBA'); lie(eclair, c4.inputs['Factor']); lie(c2.outputs[2], c4.inputs[6]); g4 = X('Gamma'); lie(lu.outputs[0], g4.inputs[0]); g4.inputs[1].default_value = 2.5; lie(g4.outputs[0], c4.inputs[7]); c2 = c4
    ro = M('ADD', M('ADD', rug - .1, M('MULTIPLY', sale, .2)), M('MULTIPLY', M('SUBTRACT', r1.outputs[1], .5), .16 * rel), borne=True); ro = M('SUBTRACT', ro, M('MULTIPLY', usure, .16), borne=True); me = M('ADD', met, M('MULTIPLY', usure, .35), borne=True)
    orm = X('CombineColor'); lie(M('ADD', .12, M('MULTIPLY', M('MULTIPLY', AO, M('ADD', .35, M('MULTIPLY', AF, .65))), .88)), orm.inputs[0]); lie(ro, orm.inputs[1]); lie(me, orm.inputs[2])
    msk = X('CombineColor'); msk.inputs[0].default_value = 0; msk.inputs[1].default_value = 0; lie(M('ADD', M('ADD', M('MULTIPLY', feu, .8), M('MULTIPLY', eclair, .8) if PL else 0.0), ecl, borne=True), msk.inputs[2])
    bu = X('Bump'); bu.inputs['Strength'].default_value = min(1, .85 * rel) if rel else 0; bu.inputs['Distance'].default_value = 1.15 * P.get('grain', 1); lie(haut, bu.inputs['Height']); ar = X('Bevel', samples=4); ar.inputs['Radius'].default_value = 1.1; lie(ar.outputs[0], bu.inputs['Normal']); bs = X('BsdfPrincipled'); lie(bu.outputs[0], bs.inputs['Normal'])
    em = X('Emission'); out = X('OutputMaterial'); so = {'geo': gc.outputs[0], 'clr': c2.outputs[2], 'orm': orm.outputs[0], 'msk': msk.outputs[0]}; OUTILS[nom] = dict(nt=nt, X=X, M=M, lie=lie, co=co, AO=AO, AF=AF, arete=arete, srgb=srgb, bs=bs, noeud=noeud); nom in getattr(forme, 'SPECIAL', {}) and so.update(forme.SPECIAL[nom](OUTILS[nom])); SORTIES[nom] = (nt, em, out, bs, so)
dit('matieres')

# ---- 4. Cuisson
CARTES = [('geo', 'Non-Color', ''), ('clr', 'sRGB', ''), ('orm', 'Non-Color', ''), ('msk', 'Non-Color', ''), ('nrm', 'Non-Color', '')] + [(c, e, '_' + v) for v in P.get('variantes', {}) for c, e in (('clr', 'sRGB'), ('orm', 'Non-Color'), ('msk', 'Non-Color'))]
for cle, esp, var in CARTES:
    if var and cle == 'clr':
        for k, g in P['variantes'][var[1:]].items(): nt = OUTILS[k]['nt']; SORTIES[k][4].update(g(OUTILS[k]))   # nt : les outils de dessin ecrivent dans l'arbre courant
    i = GEO if cle == 'geo' else bpy.data.images.new(NOM + var + '_' + cle, N, N, alpha=False, float_buffer=cle == 'nrm'); i.colorspace_settings.name = esp
    if not var: IM[cle] = i
    for nom, (nt, em, out, bs, so) in SORTIES.items():
        for l in list(out.inputs[0].links): nt.links.remove(l)
        if cle == 'nrm': nt.links.new(bs.outputs[0], out.inputs[0])
        else: nt.links.new(so[cle], em.inputs[0]); nt.links.new(em.outputs[0], out.inputs[0])
        c = nt.nodes.get('cible') or nt.nodes.new('ShaderNodeTexImage'); c.name = 'cible'; c.image = i; nt.nodes.active = c
    S.cycles.samples = {'geo': 20, 'clr': 3, 'orm': 2, 'msk': 2, 'nrm': 6}[cle]
    for k, o in enumerate(L):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='NORMAL' if cle == 'nrm' else 'EMIT', margin=max(2, N // 680), margin_type='EXTEND', use_clear=k == 0, **({'normal_space': 'TANGENT', 'normal_r': 'POS_X', 'normal_g': 'POS_Y', 'normal_b': 'POS_Z'} if cle == 'nrm' else {}))
    if cle == 'geo': i.update(); i.pack(); dit('cuisson geo'); continue
    i.filepath_raw = os.path.join(DOS, f'{NOM}{var}_{cle}.png'); i.file_format = 'PNG'; i.save(); dit('cuisson', cle + var)

# ---- 5. Maillage final : moitie, reflet et pieces uniques, une seule matiere
f = bpy.data.materials.new(NOM); f.use_nodes = True; nt = f.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); t = {}
for cle in ('clr', 'orm', 'msk', 'nrm'): t[cle] = nt.nodes.new('ShaderNodeTexImage'); t[cle].image = IM[cle]
nt.links.new(t['clr'].outputs[0], b.inputs['Base Color']); x = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t['orm'].outputs[0], x.inputs[0]); nt.links.new(x.outputs[1], b.inputs['Roughness']); nt.links.new(x.outputs[2], b.inputs['Metallic']); k = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t['nrm'].outputs[0], k.inputs[1]); nt.links.new(k.outputs[0], b.inputs['Normal']); y = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t['msk'].outputs[0], y.inputs[0]); z = nt.nodes.new('ShaderNodeMath'); z.operation = 'MULTIPLY'; z.inputs[1].default_value = 4; nt.links.new(y.outputs[2], z.inputs[0]); nt.links.new(z.outputs[0], b.inputs['Emission Strength']); nt.links.new(t['clr'].outputs[0], b.inputs['Emission Color'])
bpy.ops.object.select_all(action='DESELECT')
for r, q in zip(RF, COP):
    r.matrix_world = Matrix.Identity(4); r.data.transform(q)
    if q.determinant() < 0: r.data.flip_normals()
for o in [d] + RF: o.data.materials.clear(); o.data.materials.append(f); o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.select_set(True)
bpy.context.view_layer.objects.active = d; bpy.ops.object.join()
if hasattr(forme, 'COPIES'):   # soude les coutures entre secteurs, pour une lumiere continue
    bm = bmesh.new(); bm.from_mesh(d.data); B = [v for v in bm.verts if v.is_boundary]; bmesh.ops.remove_doubles(bm, verts=B, dist=.02); bm.to_mesh(d.data); bm.free(); m = d.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 75; bpy.ops.object.modifier_apply(modifier='n')
d.name = NOM; [d.data.materials.pop() for _ in range(len(d.data.materials) - 1)]
OCC and bpy.data.objects.remove(s); [bpy.data.objects.remove(x) for x in list(S.objects) if x.type == 'MESH' and not len(x.data.polygons)]
[bpy.data.materials.remove(m) for m in list(bpy.data.materials) if m.name.startswith('at_')]; print('FINAL triangles', sum(len(p.vertices) - 2 for p in d.data.polygons), 'sommets', len(d.data.vertices), 'matieres', len(d.data.materials)); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(DOS, NOM + '.blend')); dit('fini')
