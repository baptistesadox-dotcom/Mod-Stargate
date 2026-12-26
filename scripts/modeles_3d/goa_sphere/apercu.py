# blender -b -P goa_sphere/apercu.py -- <sortie> [vues] : apercu rapide (Workbench, aucune cuisson).
# Vues : d = camera du dessin, h = dessus, H = un secteur de pres, i = interieur d'une ouverture, B = dessous a plat, b = dessous, c = cote, p = ouverture entre deux groupes, f = trou du bras central, s = collier et sphere, n = creux entre deux bras.
import bpy, sys, os, math, time, importlib.util
from mathutils import Vector, Matrix
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ICI); a = sys.argv[sys.argv.index('--') + 1:]; t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); import formes
sp = importlib.util.spec_from_file_location('forme', ICI + '/goa_sphere/forme.py'); f = importlib.util.module_from_spec(sp); sys.modules['forme'] = f; sp.loader.exec_module(f)
A = f.construire(); d, s = formes.objets(A, 'k'); S = bpy.context.scene; W = f.W
tri = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)
for M in f.COPIES: r = d.copy(); r.data = d.data; r.matrix_world = M; S.collection.objects.link(r)
print('TRIANGLES', tri(d) * (1 + len(f.COPIES)) + tri(s), 'secteur', tri(d), 'temps', round(time.time() - t0, 1), flush=True)
G = {'clair': .42, 'moyen': .3, 'sombre': .05, 'metal': .3, 'fonce': .13, 'blanc': .8, 'rouge': (1, .05, .03), 'bleu': (.2, .5, 1), 'jaune': (1, .75, .3), 'orange': (.75, .5, .14), 'vert': (.4, .26, .1), 'vitre': (1, .62, .2)}
for n, c in G.items(): m = bpy.data.materials['at_' + n]; m.diffuse_color = (*c, 1) if isinstance(c, tuple) else (c, c, c, 1)
S.render.engine = 'BLENDER_WORKBENCH'; q = S.display.shading; q.light = 'STUDIO'; q.color_type = 'MATERIAL'; q.show_cavity = True; q.cavity_type = 'BOTH'; q.curvature_ridge_factor = 1.2; q.curvature_valley_factor = 1.4; q.show_shadows = True; q.shadow_intensity = .55; q.show_backface_culling = True
w = bpy.data.worlds.new('w'); S.world = w; w.color = (.62, .66, .72); q.background_type = 'WORLD'; S.display.render_aa = '8'
c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera = c; c.data.clip_start = 5; c.data.clip_end = 1e6


def dessin(px):
    """Camera retrouvee sur le dessin d'origine (1000 x 654)."""
    e, D = math.radians(22.54), 2.4879 * W; v = Vector((0, math.cos(e), -math.sin(e))); up = Vector((0, math.sin(e), math.cos(e))); x = Vector((1, 0, 0)); R = Matrix.Rotation(math.radians(-127.52), 4, 'Z')
    c.data.type = 'PERSP'; c.data.sensor_width = 36; c.data.lens = 1588.99 / 1000 * 36; c.data.shift_x, c.data.shift_y = .03256, -.01056
    c.matrix_world = R @ (Matrix.Translation(-v * D) @ Matrix((x, up, -v)).transposed().to_4x4()); S.render.resolution_x, S.render.resolution_y = 1000, 654; S.render.resolution_percentage = px


def ortho(z, up, m, e, X=1200, Y=900):
    c.data.type = 'ORTHO'; c.data.shift_x = c.data.shift_y = 0; z = Vector(z).normalized(); x = Vector(up).cross(z).normalized(); y = z.cross(x); c.data.ortho_scale = e
    c.matrix_world = Matrix.Translation(Vector(m) + z * 9000) @ Matrix((x, y, z)).transposed().to_4x4(); S.render.resolution_x, S.render.resolution_y = X, Y; S.render.resolution_percentage = 100


for n in (a[1] if len(a) > 1 else 'dh'):
    if n == 'd': dessin(140)
    elif n == 'h': ortho((0, 0, 1), (-1, 0, 0), (0, 0, 0), 3800, 1200, 960)
    elif n == 'H': ortho((0, 0, 1), (-1, 0, 0), (-760, 620, 0), 1560, 1300, 1300)
    elif n == 'b': ortho((-.5, .75, -.8), (0, 0, 1), (0, 0, 0), 3300)
    elif n == 'c': ortho((-.35, 1, .1), (0, 0, 1), (0, 0, 150), 3000, 1200, 500)
    elif n == 'p': ortho((-.62, 1, .5), (0, 0, 1), (-420, 720, 200), 1500)
    elif n == 'f': ortho((-1, .28, 1.1), (0, 0, 1), (-820, 60, 330), 1250)
    elif n == 's': ortho((-.4, .5, 1), (0, 0, 1), (-250, 200, 480), 1300)
    elif n == 'i': ortho((-.15, 1, .3), (0, 0, 1), (-560, 760, 130), 1050)
    elif n == 'B': ortho((0, 0, -1), (-1, 0, 0), (0, 0, 0), 3800, 1200, 960)
    elif n == 'n': ortho((-1, .55, .5), (0, 0, 1), (-1060, 500, 150), 1200)
    S.render.filepath = f'{a[0]}/g_{n}.png'; bpy.ops.render.render(write_still=True)
print('FAIT', round(time.time() - t0, 1), flush=True)
