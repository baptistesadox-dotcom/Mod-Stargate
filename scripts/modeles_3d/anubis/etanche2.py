import sys, os, math, numpy as np; from mathutils.bvhtree import BVHTree; from mathutils import Vector
for f in sys.argv[sys.argv.index('--') + 1:]:
    q = np.fromfile(f, np.float32).reshape(-1, 3); T = BVHTree.FromPolygons([tuple(v) for v in q.tolist()], [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(q) // 3)]); g = np.random.default_rng(11); tot = ciel = 0
    for _ in range(60000):
        t, e = g.uniform(0, 2 * math.pi), math.asin(g.uniform(-.95, .95)); r = g.uniform(1250, 2400); de = Vector((r * math.cos(t) * math.cos(e), r * math.sin(e), r * math.sin(t) * math.cos(e))); vers = Vector((g.uniform(-720, 720), g.uniform(-230, 330), g.uniform(-720, 720))); d = (vers - de).normalized(); o = de; vu = 0
        for _ in range(40):
            h = T.ray_cast(o, d)
            if h[0] is None: break
            vu = 1
            if h[1].dot(d) < 0: vu = 2; break
            o = h[0] + d * .02
        tot += vu > 0; ciel += vu == 1
    print('ETANCHE', os.path.basename(f), 'rayons', tot, 'ciel', ciel, '= %.3f %%' % (100 * ciel / max(1, tot)))
