# planche.py -- sortie colonnes largeur im1 im2...
import bpy,sys,numpy as np
a=sys.argv[sys.argv.index('--')+1:]; out,nc,W=a[0],int(a[1]),int(a[2]); L=[]
for f in a[3:]:
    i=bpy.data.images.load(f); w,h=i.size; i.scale(W,round(h*W/w)); p=np.empty(i.size[0]*i.size[1]*4,np.float32); i.pixels.foreach_get(p); p=p.reshape(i.size[1],i.size[0],4); L.append(p)
H=max(p.shape[0] for p in L); nr=-(-len(L)//nc); T=np.ones((nr*H,nc*W,4),np.float32); T[...,:3]=.2
for k,p in enumerate(L):
    r,c=divmod(k,nc); y=(nr-1-r)*H; al=p[...,3:]; T[y:y+p.shape[0],c*W:c*W+W,:3]=p[...,:3]*al+T[y:y+p.shape[0],c*W:c*W+W,:3]*(1-al)
i=bpy.data.images.new('o',nc*W,nr*H); i.pixels.foreach_set(T.ravel()); i.filepath_raw=out; i.file_format='PNG'; i.save()
