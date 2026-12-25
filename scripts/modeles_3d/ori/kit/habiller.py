# habiller.py -- <forme.blend> <dossier> <taille> : matiere ori (coque veinee en 3D, bandes du mod 1), depliage, cuisson.
import sys, os; ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI); from kit import *; import time
a = sys.argv[sys.argv.index('--') + 1:]; DOS, N = a[1], int(a[2]); os.makedirs(DOS, exist_ok=True); bpy.ops.wm.open_mainfile(filepath=a[0]); S = bpy.context.scene; o = next(x for x in S.objects if x.type == 'MESH'); NOM = o.name; [bpy.data.objects.remove(x) for x in list(S.objects) if x != o]; T0 = time.time(); dit = lambda *x: print('ETAPE', *x, round(time.time() - T0, 1), 's', flush=True)
COE = [tuple(o['coeurs'][i:i + 4]) for i in range(0, len(o['coeurs']), 4)]; L = max(o.dimensions); SG = os.path.join(ICI, '..', 'sgr1'); G = lambda *c: tuple((v / 255 / 12.92) if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4 for v in c)
F = float(a[3]) if len(a) > 3 else 1.; ECH = 66. * F   # F = 1 : ecailles de 66 unites et nervures d'une unite, comme sur les vaisseaux ; plus grand pour les structures geantes                    # taille d'une ecaille, en unites du jeu
bpy.context.view_layer.objects.active = o; o.select_set(True); m = o.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 75; bpy.ops.object.modifier_apply(modifier='n'); o.data.uv_layers.new(name='UV'); o.data.uv_layers.active = o.data.uv_layers['UV']; o.data.uv_layers['UV'].active_render = True
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(58), island_margin=0, area_weight=.3); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
from bpy_extras.mesh_utils import mesh_linked_uv_islands
uv = o.data.uv_layers['UV'].data; ar = [p.area for p in o.data.polygons]; il = mesh_linked_uv_islands(o.data)
for i in il:
    k = {SOMBRE: .4, COEUR: .15, BAIE: .5}.get(o.data.polygons[i[0]].material_index, 1.25 if o.data.polygons[i[0]].material_index in (SUP, LIG, DEL) else 1)
    if k != 1:
        for f in i:
            for j in o.data.polygons[f].loop_indices: uv[j].uv = uv[j].uv * k
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=2.5 / N, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); dit('depliage', len(il), 'ilots')
def charge(f, coupe=None, nom=None):
    i = bpy.data.images.load(os.path.join(SG, f), check_existing=True); i.alpha_mode = 'CHANNEL_PACKED'; i.colorspace_settings.name = 'Non-Color'
    if not coupe: return i
    w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); p = p.reshape(h, w, 4)[::-1]; x0, y0, x1, y1 = [int(c * s) for c, s in zip(coupe, (w, h, w, h))]; c = p[y0:y1, x0:x1][::-1].copy(); c[..., 3] = 1; j = bpy.data.images.new(nom, c.shape[1], c.shape[0], alpha=True, float_buffer=False); j.colorspace_settings.name = 'Non-Color'; j.pixels.foreach_set(c.ravel()); j.update(); j.pack(); return j
C1 = (.572, .794, .706, .938); PCL, PDA, PNM = (charge(f'OriDeliverance-{k}.dds', C1, 'p' + k) for k in ('cl', 'da', 'nm'))
class M:
    """Petit ecrivain de matieres : chaque sortie sert a une carte."""
    def __init__(s, nom): m = bpy.data.materials[nom]; m.use_nodes = True; s.nt = m.node_tree; s.nt.nodes.clear(); s.co = s.n('TexCoord').outputs['Object']; s.gn = s.n('NewGeometry')
    def n(s, t, **k):
        x = s.nt.nodes.new('ShaderNode' + t); [setattr(x, c, v) for c, v in k.items()]; return x
    def l(s, a, b): s.nt.links.new(a, b)
    def m(s, op, x, y=0., z=None, borne=False):
        q = s.n('Math', operation=op, use_clamp=borne)
        for i, v in enumerate((x, y) if z is None else (x, y, z)):
            if hasattr(v, 'links'): s.l(v, q.inputs[i])
            else: q.inputs[i].default_value = v
        return q.outputs[0]
    def rampe(s, v, a, b): return s.m('DIVIDE', s.m('SUBTRACT', v, a), b - a, borne=True)     # 0 en a, 1 en b
    def rvb(s, r, g=None, b=None):
        q = s.n('CombineColor')
        for i, v in enumerate((r, r if g is None else g, r if b is None else b)):
            if hasattr(v, 'links'): s.l(v, q.inputs[i])
            else: q.inputs[i].default_value = v
        return q.outputs[0]
    def mul(s, c, d):
        q = s.n('Mix', data_type='RGBA', blend_type='MULTIPLY'); q.inputs[0].default_value = 1
        for i, v in ((6, c), (7, d)):
            if hasattr(v, 'links'): s.l(v, q.inputs[i])
            else: q.inputs[i].default_value = (*v, 1)
        return q.outputs[2]
    def mel(s, f, c, d):
        q = s.n('Mix', data_type='RGBA'); s.l(f, q.inputs[0]) if hasattr(f, 'links') else setattr(q.inputs[0], 'default_value', f)
        for i, v in ((6, c), (7, d)):
            if hasattr(v, 'links'): s.l(v, q.inputs[i])
            else: q.inputs[i].default_value = (*v, 1)
        return q.outputs[2]
    def bruit(s, e, det=4, dep=0): t = s.n('TexNoise'); t.inputs['Scale'].default_value = e; t.inputs['Detail'].default_value = det; p = s.n('Mapping'); p.inputs['Location'].default_value = (dep, dep * .7, dep * .3); s.l(s.co, p.inputs[0]); s.l(p.outputs[0], t.inputs['Vector']); return t
    def ao(s, d, n=12): q = s.n('AmbientOcclusion', samples=n); q.inputs['Distance'].default_value = d; return q.outputs['AO']
    def img(s, i, vec=None, boite=0): t = s.n('TexImage', image=i, extension='MIRROR' if boite else 'EXTEND'); t.projection = 'BOX' if boite else 'FLAT'; t.projection_blend = .12 if boite else 0; s.l(vec, t.inputs[0]); q = s.n('SeparateColor'); s.l(t.outputs[0], q.inputs[0]); return t, q
    def lueur(s):
        """Lumiere du coeur recue par la paroi, comme les cartes « il » du mod 1."""
        tot = 0
        for x, y, z, r in COE: v = s.n('VectorMath', operation='SUBTRACT'); v.inputs[0].default_value = (x, y, z); s.l(s.co, v.inputs[1]); d = s.n('VectorMath', operation='LENGTH'); s.l(v.outputs[0], d.inputs[0]); u = s.n('VectorMath', operation='NORMALIZE'); s.l(v.outputs[0], u.inputs[0]); p = s.n('VectorMath', operation='DOT_PRODUCT'); s.l(u.outputs[0], p.inputs[0]); s.l(s.gn.outputs['Normal'], p.inputs[1]); q = s.m('DIVIDE', d.outputs['Value'], r * 5.5); tot = s.m('ADD', tot, s.m('DIVIDE', s.m('MAXIMUM', p.outputs['Value'], 0), s.m('ADD', .35, s.m('MULTIPLY', q, q))))
        return s.m('MULTIPLY', tot, .20, borne=True) if COE else 0
SORT = {}
def fin(s, nom, clr, ao, rug, met, feu, haut=None, dist=1., nor=None, force=1.):
    b = s.n('BsdfPrincipled'); e = s.n('Emission'); out = s.n('OutputMaterial'); bv = s.n('Bevel', samples=4); bv.inputs['Radius'].default_value = L * .0012
    if nor is not None: s.l(nor, b.inputs['Normal'])
    elif haut is not None: bu = s.n('Bump'); bu.inputs['Strength'].default_value = force; bu.inputs['Distance'].default_value = dist; s.l(haut, bu.inputs['Height']); s.l(bv.outputs[0], bu.inputs['Normal']); s.l(bu.outputs[0], b.inputs['Normal'])
    else: s.l(bv.outputs[0], b.inputs['Normal'])
    SORT[nom] = (s.nt, b, e, out, {'clr': clr, 'orm': s.rvb(ao, rug, met), 'msk': s.rvb(0., 0., feu)})
# --- Ivoire : ecailles aux bords courbes (Voronoi 3D deforme), sillons creuses, patine sombre autour des sillons
s = M('ivoire'); g = s.bruit(.55 / ECH, 0, 3.); w = s.n('VectorMath', operation='SCALE'); w.inputs['Scale'].default_value = ECH * 1.9; c0 = s.n('VectorMath', operation='SUBTRACT'); s.l(g.outputs['Color'], c0.inputs[0]); c0.inputs[1].default_value = (.5, .5, .5); s.l(c0.outputs[0], w.inputs[0]); co2 = s.n('VectorMath', operation='ADD'); s.l(s.co, co2.inputs[0]); s.l(w.outputs[0], co2.inputs[1])
def ecailles(e, graine):
    p = s.n('Mapping'); p.inputs['Location'].default_value = (graine, graine * 2, -graine); s.l(co2.outputs[0], p.inputs[0]); v = s.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value = 1 / e; s.l(p.outputs[0], v.inputs['Vector']); return s.m('MULTIPLY', v.outputs['Distance'], e)
d1, d2 = ecailles(ECH, 11.), ecailles(ECH * .42, 57.); lar = .62 * F; zone = s.rampe(s.bruit(1.1 / ECH, 1, 40.).outputs[0], .44, .50); v1 = s.m('SUBTRACT', 1, s.rampe(d1, lar * .5, lar * 1.5)); v2 = s.m('MULTIPLY', s.m('SUBTRACT', 1, s.rampe(d2, lar * .3, lar * 1.0)), s.m('MULTIPLY', zone, .8)); ner = s.m('MAXIMUM', v1, v2)
halo = s.m('MAXIMUM', s.m('SUBTRACT', 1, s.rampe(d1, 0, lar * 13)), s.m('MULTIPLY', s.m('SUBTRACT', 1, s.rampe(d2, 0, lar * 7)), zone)); large = s.m('SUBTRACT', 1, s.rampe(d1, 0, lar * 40)); b1, b2 = s.bruit(1 / (110 * F), 5), s.bruit(1 / (24 * F), 6); sale = s.rampe(s.m('ADD', s.m('MULTIPLY', b1.outputs[0], .62), s.m('MULTIPLY', b2.outputs[0], .38)), .36, .66); fil = s.bruit(.35, 3)
AO, AF = s.ao(L * .09), s.ao(L * .012, 6); pat = s.m('MULTIPLY', s.m('SUBTRACT', 1, s.m('ADD', s.m('MULTIPLY', s.m('MULTIPLY', halo, halo), .40), s.m('MULTIPLY', large, .26))), s.m('ADD', .70, s.m('MULTIPLY', sale, .32))); pat = s.m('MULTIPLY', pat, s.m('SUBTRACT', 1, s.m('MULTIPLY', ner, .66))); pat = s.m('MULTIPLY', pat, s.m('MULTIPLY', s.m('ADD', .40, s.m('MULTIPLY', AO, .60)), s.m('ADD', .62, s.m('MULTIPLY', AF, .38)))); pat = s.m('MULTIPLY', pat, s.m('ADD', .95, s.m('MULTIPLY', fil.outputs[0], .1)))
teinte = s.mel(sale, (.41, .357, .292), (.505, .461, .400)); haut = s.m('ADD', s.m('SUBTRACT', 1, ner), s.m('MULTIPLY', b2.outputs[0], .10)); fin(s, 'ivoire', s.mul(teinte, s.rvb(pat)), s.m('ADD', .15, s.m('MULTIPLY', s.m('MULTIPLY', AO, AF), .85)), s.m('ADD', .50, s.m('ADD', s.m('MULTIPLY', halo, .14), s.m('MULTIPLY', s.m('SUBTRACT', 1, sale), .12))), .10, s.m('MULTIPLY', s.lueur(), AO), haut, 1.5 * F)
# --- Panneau sombre : morceau grave du Delivrance, repete en miroir
s = M('panneau'); p = s.n('Mapping'); e = 1 / (92. * F); p.inputs['Scale'].default_value = (e, e, e); p.inputs['Location'].default_value = (.37, .21, .13); s.l(s.co, p.inputs[0]); c, cs = s.img(PCL, p.outputs[0], 1); d, ds = s.img(PDA, p.outputs[0], 1); nm, ns = s.img(PNM, p.outputs[0], 1); AO, AF = s.ao(L * .05), s.ao(L * .010, 6); k = s.m('MULTIPLY', s.m('MULTIPLY', s.m('ADD', .35, s.m('MULTIPLY', AO, .65)), s.m('ADD', .55, s.m('MULTIPLY', AF, .45))), s.m('ADD', .25, s.m('MULTIPLY', ns.outputs[2], .75))); g = s.n('Gamma'); s.l(c.outputs[0], g.inputs[0]); g.inputs[1].default_value = 2.2; sx = s.n('SeparateXYZ'); s.l(s.co, sx.inputs[0]); an = s.m('ADD', s.m('MULTIPLY', sx.outputs[0], .8), s.m('MULTIPLY', sx.outputs[1], .6)); rg = s.m('LESS_THAN', s.m('ABSOLUTE', s.m('SUBTRACT', s.m('FRACT', s.m('DIVIDE', sx.outputs[2], 11. * F)), .5)), .05); cl_ = s.m('GREATER_THAN', s.m('FRACT', s.m('DIVIDE', an, 1.9 * F)), .42); wn = s.n('TexWhiteNoise', noise_dimensions='2D'); vv = s.n('CombineXYZ'); s.l(s.m('FLOOR', s.m('DIVIDE', an, 1.9 * F)), vv.inputs[0]); s.l(s.m('FLOOR', s.m('DIVIDE', sx.outputs[2], 11. * F)), vv.inputs[1]); s.l(vv.outputs[0], wn.inputs[0]); zo = s.m('GREATER_THAN', s.bruit(1 / (26 * F), 1, 9.).outputs[0], .53); lum = s.m('MULTIPLY', s.m('MULTIPLY', s.m('MULTIPLY', rg, cl_), s.m('GREATER_THAN', wn.outputs[0], .45)), zo)
fin(s, 'panneau', s.mel(lum, s.mul(s.mul(g.outputs[0], (.60, .575, .565)), s.rvb(k)), G(255, 222, 170)), s.m('MULTIPLY', AO, s.m('ADD', .3, s.m('MULTIPLY', ns.outputs[2], .7))), .46, .6, s.m('MAXIMUM', s.m('MULTIPLY', lum, .55), s.m('MULTIPLY', s.m('MULTIPLY', s.lueur(), AO), .8)), s.m('ADD', ns.outputs[2], s.m('MULTIPLY', cs.outputs[0], 1.5)), 1.1 * F)
# --- Anneaux : bandes du mod 1, avec leur relief et leurs lumieres
for nom, f in (('sup', 'OriCapSupport'), ('lig', 'OriCapLight'), ('del', 'OriDeliverance')):
    s = M(nom); u = s.n('UVMap', uv_map='src').outputs[0]; c, cs = s.img(charge(f + '-cl.dds'), u); d, ds = s.img(charge(f + '-da.dds'), u); nm, ns = s.img(charge(f + '-nm.dds'), u); AO = s.ao(L * .05); g = s.n('Gamma'); s.l(c.outputs[0], g.inputs[0]); g.inputs[1].default_value = 2.2; feu = s.m('MULTIPLY', s.m('MAXIMUM', ds.outputs[1], ds.outputs[2]), 1.15, borne=True); k = s.m('MULTIPLY', s.m('ADD', .35, s.m('MULTIPLY', AO, .65)), s.m('ADD', .22, s.m('MULTIPLY', ns.outputs[2], .78))); x = s.mel(feu, s.mul(s.mul(g.outputs[0], (.50, .48, .475)), s.rvb(k)), g.outputs[0])
    y = s.m('SUBTRACT', 1, ns.outputs[1]); z = s.rvb(nm.outputs['Alpha'], y, 1.); q = s.n('NormalMap', uv_map='src'); q.inputs[0].default_value = 1.1; s.l(z, q.inputs[1]); fin(s, nom, x, s.m('MULTIPLY', AO, s.m('ADD', .3, s.m('MULTIPLY', ns.outputs[2], .7))), .42, s.m('MULTIPLY', .6, s.m('SUBTRACT', 1, feu)), s.m('ADD', s.m('MULTIPLY', feu, .9), s.m('MULTIPLY', s.m('MULTIPLY', s.lueur(), AO), .9), borne=True), nor=q.outputs[0])
# --- Modele venu d'Empire at War : ses propres dessins, passes en coque ivoire ou en metal selon leur couleur d'origine
if 'image' in o:
    s = M('eaw'); im = bpy.data.images.load(o['image']); im.colorspace_settings.name = 'Non-Color'; c, cs = s.img(im, s.n('UVMap', uv_map='src').outputs[0]); c.extension = 'REPEAT'; rr, vv_, bb = cs.outputs; mx = s.m('MAXIMUM', s.m('MAXIMUM', rr, vv_), bb); mn = s.m('MINIMUM', s.m('MINIMUM', rr, vv_), bb); sat = s.m('DIVIDE', s.m('SUBTRACT', mx, mn), s.m('ADD', mx, .02)); chaud = s.m('SUBTRACT', rr, bb)
    froid = s.rampe(s.m('SUBTRACT', bb, rr), .16, .30); orange = s.m('MULTIPLY', s.rampe(sat, .66, .8), s.m('MULTIPLY', s.rampe(mx, .62, .8), s.m('GREATER_THAN', chaud, .3))); feu = s.m('MAXIMUM', froid, orange) if NOM == 'purificateur' else froid
    claire = s.m('MULTIPLY', s.rampe(mx, .30, .46), s.m('SUBTRACT', 1, feu)) if NOM == 'purificateur' else s.m('MULTIPLY', s.m('MULTIPLY', s.rampe(chaud, .05, .13), s.rampe(mx, .16, .30)), s.m('SUBTRACT', 1, feu))
    sx = s.n('SeparateXYZ'); s.l(s.co, sx.inputs[0]); sy = s.n('CombineXYZ'); s.l(s.m('ABSOLUTE', sx.outputs[0]), sy.inputs[0]); s.l(sx.outputs[1], sy.inputs[1]); s.l(sx.outputs[2], sy.inputs[2]); s.co = sy.outputs[0]
    g = s.bruit(.55 / ECH, 0, 3.); w = s.n('VectorMath', operation='SCALE'); w.inputs['Scale'].default_value = ECH * 1.9; c0 = s.n('VectorMath', operation='SUBTRACT'); s.l(g.outputs['Color'], c0.inputs[0]); c0.inputs[1].default_value = (.5, .5, .5); s.l(c0.outputs[0], w.inputs[0]); co2 = s.n('VectorMath', operation='ADD'); s.l(s.co, co2.inputs[0]); s.l(w.outputs[0], co2.inputs[1]); d1 = ecailles(ECH, 11.); ner = s.m('SUBTRACT', 1, s.rampe(d1, lar * .5, lar * 1.5)); halo = s.m('SUBTRACT', 1, s.rampe(d1, 0, lar * 13)); large = s.m('SUBTRACT', 1, s.rampe(d1, 0, lar * 40)); b1, b2 = s.bruit(1 / (110 * F), 5), s.bruit(1 / (24 * F), 6); sale = s.rampe(s.m('ADD', s.m('MULTIPLY', b1.outputs[0], .62), s.m('MULTIPLY', b2.outputs[0], .38)), .36, .66); AO, AF = s.ao(L * .07), s.ao(L * .010, 6)
    des = s.m('ADD', .30, s.m('MULTIPLY', s.rampe(mx, .22, .72), .74)); pat = s.m('MULTIPLY', s.m('MULTIPLY', s.m('SUBTRACT', 1, s.m('ADD', s.m('MULTIPLY', s.m('MULTIPLY', halo, halo), .36), s.m('MULTIPLY', large, .22))), s.m('ADD', .72, s.m('MULTIPLY', sale, .32))), s.m('SUBTRACT', 1, s.m('MULTIPLY', ner, .6))); ombre = s.m('MULTIPLY', s.m('ADD', .42, s.m('MULTIPLY', AO, .58)), s.m('ADD', .62, s.m('MULTIPLY', AF, .38))); iv = s.mul(s.mel(sale, (.44, .386, .318), (.55, .503, .438)), s.rvb(s.m('MULTIPLY', pat, des)))
    p = s.n('Mapping'); p.inputs['Scale'].default_value = (e, e, e); s.l(s.co, p.inputs[0]); q, qs = s.img(PCL, p.outputs[0], 1); nm, ns = s.img(PNM, p.outputs[0], 1); g = s.n('Gamma'); s.l(q.outputs[0], g.inputs[0]); g.inputs[1].default_value = 2.2; me_ = s.mul(s.mul(g.outputs[0], (.50, .48, .475)), s.rvb(s.m('ADD', .55, s.m('MULTIPLY', s.rampe(mx, .02, .34), .75)))); cor = s.mul(s.mel(claire, me_, iv), s.rvb(ombre)); g2 = s.n('Gamma'); s.l(c.outputs[0], g2.inputs[0]); g2.inputs[1].default_value = 1.6; cor = s.mel(feu, cor, g2.outputs[0]); haut = s.m('ADD', s.m('MULTIPLY', claire, s.m('ADD', s.m('SUBTRACT', 1, ner), s.m('MULTIPLY', s.rampe(mx, .22, .72), .9))), s.m('MULTIPLY', s.m('SUBTRACT', 1, claire), s.m('ADD', ns.outputs[2], s.m('MULTIPLY', s.rampe(mx, .02, .34), .8))))
    fin(s, 'eaw', cor, s.m('ADD', .15, s.m('MULTIPLY', s.m('MULTIPLY', AO, AF), .85)), s.mel(claire, (.46, .46, .46), (.56, .56, .56)), s.mel(claire, (.6, .6, .6), (.1, .1, .1)), s.m('MAXIMUM', s.m('MULTIPLY', feu, .55), s.m('MULTIPLY', s.lueur(), AO)), haut, 1.6 * F)
s = M('sombre'); AO = s.ao(L * .03); fin(s, 'sombre', s.mul(G(66, 66, 72), s.rvb(s.m('ADD', .35, s.m('MULTIPLY', AO, .65)))), AO, .5, .6, s.m('MULTIPLY', s.lueur(), .5))
s = M('baie'); p = s.n('Mapping'); p.inputs['Scale'].default_value = (e * 2.2,) * 3; s.l(s.co, p.inputs[0]); c, cs = s.img(PCL, p.outputs[0], 1); sep = s.n('SeparateXYZ'); s.l(s.co, sep.inputs[0]); ra = s.m('GREATER_THAN', s.m('PINGPONG', s.m('DIVIDE', sep.outputs[2], L * .016), 1), .72); AO = s.ao(L * .05); fin(s, 'baie', s.mel(ra, s.mul(G(96, 88, 80), s.rvb(s.m('MULTIPLY', AO, cs.outputs[0]))), G(255, 208, 140)), AO, .5, .4, s.m('ADD', .05, s.m('MULTIPLY', ra, .42)))
s = M('coeur'); fin(s, 'coeur', s.rvb(1., .50, .13) if NOM == 'pilier' else s.rvb(.93, .96, 1.), 1., .5, 0., 1.); dit('matieres')
S.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(x, 'use', x.type != 'CPU') for x in pr.devices]; S.cycles.device = 'GPU'; S.cycles.use_denoising = False; IM = {}
for cle in ('clr', 'orm', 'msk', 'nrm'):
    i = bpy.data.images.new(NOM + '_' + cle, N, N, alpha=False, float_buffer=cle == 'nrm'); i.colorspace_settings.name = 'sRGB' if cle == 'clr' else 'Non-Color'; IM[cle] = i
    for nom, (nt, b, e, out, so) in SORT.items():
        [nt.links.remove(x) for x in list(out.inputs[0].links)]
        if cle == 'nrm': nt.links.new(b.outputs[0], out.inputs[0])
        else:
            [nt.links.remove(x) for x in list(e.inputs[0].links)]; nt.links.new(so[cle], e.inputs[0]) if hasattr(so[cle], 'links') else setattr(e.inputs[0], 'default_value', (*so[cle], 1)); nt.links.new(e.outputs[0], out.inputs[0])
        c = nt.nodes.get('cible') or nt.nodes.new('ShaderNodeTexImage'); c.name = 'cible'; c.image = i; nt.nodes.active = c
    S.cycles.samples = {'clr': 12, 'orm': 8, 'msk': 6, 'nrm': 8}[cle]; bpy.ops.object.bake(type='NORMAL' if cle == 'nrm' else 'EMIT', margin=max(2, N // 512), margin_type='EXTEND', use_clear=True, **({'normal_space': 'TANGENT'} if cle == 'nrm' else {})); i.filepath_raw = f'{DOS}/{NOM}_{cle}.png'; i.file_format = 'PNG'; i.save(); x = np.empty(N * N * 4, np.float32); i.pixels.foreach_get(x); x = x.reshape(-1, 4)[:, :3]; q = x.max(1) > .01; dit('cuisson', cle, 'rempli %.2f' % q.mean(), 'mediane', np.median(x[q], 0).round(2))
    if cle == 'clr' and (q.mean() < .3 or np.median(x[q], 0).max() < .2): print('Error: cuisson noire'); sys.exit(3)
f = bpy.data.materials.new(NOM); f.use_nodes = True; nt = f.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); t = {}
for cle in IM: t[cle] = nt.nodes.new('ShaderNodeTexImage'); t[cle].image = IM[cle]
l = nt.links.new; l(t['clr'].outputs[0], b.inputs['Base Color']); x = nt.nodes.new('ShaderNodeSeparateColor'); l(t['orm'].outputs[0], x.inputs[0]); l(x.outputs[1], b.inputs['Roughness']); l(x.outputs[2], b.inputs['Metallic']); k = nt.nodes.new('ShaderNodeNormalMap'); k.uv_map = 'UV'; l(t['nrm'].outputs[0], k.inputs[1]); l(k.outputs[0], b.inputs['Normal']); y = nt.nodes.new('ShaderNodeSeparateColor'); l(t['msk'].outputs[0], y.inputs[0]); z = nt.nodes.new('ShaderNodeMath'); z.operation = 'MULTIPLY'; z.inputs[1].default_value = 3.2; l(y.outputs[2], z.inputs[0]); l(z.outputs[0], b.inputs['Emission Strength']); l(t['clr'].outputs[0], b.inputs['Emission Color'])
o.data.materials.clear(); o.data.materials.append(f); o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.data.uv_layers.remove(o.data.uv_layers['src']); [bpy.data.images.remove(i) for i in list(bpy.data.images) if i not in IM.values()]; [bpy.data.materials.remove(m) for m in list(bpy.data.materials) if m != f]; bpy.ops.wm.save_as_mainfile(filepath=f'{DOS}/{NOM}.blend'); dit('FINI', NOM, len(o.data.polygons), 'triangles')
