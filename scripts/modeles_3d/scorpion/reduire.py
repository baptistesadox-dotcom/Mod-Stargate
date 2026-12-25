# reduire.py -- s1.blend cible sortie.blend vues : decimation + rendus rapproches avant/apres
import bpy,sys,math,numpy as np
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:]; bpy.ops.wm.open_mainfile(filepath=a[0]); S=bpy.context.scene; o=next(x for x in S.objects if x.type=='MESH')
S.render.engine='BLENDER_WORKBENCH'; S.display.shading.light='STUDIO'; S.display.shading.show_cavity=True; S.display.shading.cavity_type='BOTH'
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; c.data.type='ORTHO'; c.data.clip_end=2e4; c.data.clip_start=1; S.render.resolution_x,S.render.resolution_y=1400,900
V={'haut':((0,0,1),(0,1,0),(1038,0,0),2150),'bas':((0,0,-1),(0,1,0),(1038,0,0),2150),'z1':((-1,-.9,.6),(0,0,1),(500,0,100),900),'z2':((-1,-.8,.5),(0,0,1),(1150,-250,130),1000),'z3':((1,-.9,.5),(0,0,1),(1800,-150,130),1200),'z4':((-.4,-1,-.8),(0,0,1),(900,0,50),1500),'arr':((1,0,0),(0,0,1),(1038,0,150),1250),'cote':((0,-1,0),(0,0,1),(1038,0,150),2150),'av':((-1,0,0),(0,0,1),(1038,0,150),1250)}
def vues(p,l):
    for n in l:
        k,h,ce,e=V[n]; z=Vector(k).normalized(); x=Vector(h).cross(z).normalized(); c.matrix_world=Matrix.Translation(Vector(ce)+z*4000)@Matrix((x,z.cross(x),z)).transposed().to_4x4(); c.data.ortho_scale=e; S.render.filepath=a[3]+'/'+p+n+'.png'; bpy.ops.render.render(write_still=True)
l=a[4].split(','); vues('a_',l)
bpy.context.view_layer.objects.active=o; m=o.modifiers.new('d','DECIMATE'); m.ratio=float(a[1])/len(o.data.polygons); m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d'); print('TRI',len(o.data.polygons)); vues('b_',l)
bpy.ops.wm.save_as_mainfile(filepath=a[2])
