# STL -> repere des plans (nez a X=0, tribord +Y, longueur 2076), allege. simplifier.py -- stl sortie.blend
import bpy,sys,math,bmesh,time,numpy as np
from mathutils import Matrix
a=sys.argv[sys.argv.index('--')+1:]; t=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.stl_import(filepath=a[0]); o=bpy.context.object; me=o.data
k=2076/621.52; me.transform(Matrix(((0,k,0,1038),(-k,0,0,0),(0,0,k,0),(0,0,0,1)))); o.matrix_world=Matrix()
bm=bmesh.new(); bm.from_mesh(me); print('NONMANIFOLD',sum(1 for e in bm.edges if not e.is_manifold))
bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.02)
print('SOUDE',len(bm.faces))
bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(1.5),verts=bm.verts[:],edges=bm.edges[:],use_dissolve_boundaries=False)
print('DISSOUS faces',len(bm.faces),'tri',sum(len(f.verts)-2 for f in bm.faces),time.time()-t)
bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
A=np.array([p.area for p in me.polygons]); print('aire',A.sum(),'tri<1',(A<1).sum())
bpy.ops.wm.save_as_mainfile(filepath=a[1]); print('ok',time.time()-t)
