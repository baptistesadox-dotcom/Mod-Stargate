"""Charge un vaisseau du mod Stargate Races 1 avec ses textures d'origine. Repere Blender : (x, -z, y), nez vers -Y."""
import bpy, numpy as np, os, struct
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def maillage(n):
    b = open(f'{D}/g/{n}.bin', 'rb').read(); nv, nt = struct.unpack('<II', b[:8]); v = np.frombuffer(b, np.float32, nv * 14, 8).reshape(nv, 14); t = np.frombuffer(b, np.uint32, nt * 3, 8 + nv * 56).reshape(nt, 3)
    P = np.stack([-v[:, 0], -v[:, 2], v[:, 1]], 1); N = np.stack([-v[:, 3], -v[:, 5], v[:, 4]], 1); t = t[:, [0, 2, 1]].astype(int)
    ok = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2]); t = t[ok]; me = bpy.data.meshes.new(n); me.from_pydata(P.tolist(), [], t.tolist())
    for nom, a in (('uv0', 6), ('uv1', 8)):
        u = me.uv_layers.new(name=nom); w = v[t.ravel()][:, [a, a + 1]].copy(); w[:, 1] = 1 - w[:, 1]; u.data.foreach_set('uv', w.astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(N.tolist()); me.update(); o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); return o
def tex(nt, f, uv, c=False):
    if not os.path.exists(f): return None
    i = bpy.data.images.load(f, check_existing=True); i.colorspace_settings.name = 'sRGB' if c else 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; t = nt.nodes.new('ShaderNodeTexImage'); t.image = i; u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = uv; nt.links.new(u.outputs[0], t.inputs[0]); s = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t.outputs[0], s.inputs[0]); return t, s
