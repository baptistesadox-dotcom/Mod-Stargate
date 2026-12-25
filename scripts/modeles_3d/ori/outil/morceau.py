# morceau.py -- sortie colonnes largeur fichier@x0,y0,x1,y1 ... : gros plan sur un morceau d'image (y depuis le haut)
import bpy,sys,os,numpy as np
a=sys.argv[sys.argv.index('--')+1:]; out,nc,W=a[0],int(a[1]),int(a[2]); L=[]
for s in a[3:]:
    f,c=s.rsplit('@',1); c=[float(x) for x in c.split(',')]; i=bpy.data.images.load(os.path.abspath(f),check_existing=True); i.alpha_mode='CHANNEL_PACKED'; i.colorspace_settings.name='Non-Color'; w,h=i.size; p=np.empty(w*h*4,np.float32); i.pixels.foreach_get(p); p=p.reshape(h,w,4)[::-1]; q=p[int(c[1]*h):int(c[3]*h),int(c[0]*w):int(c[2]*w)]; H,V=q.shape[:2]; yy=(np.arange(W)*H/W).astype(int); xx=(np.arange(W)*V/W).astype(int); print('MORCEAU',f[-40:],w,q.shape); L.append(q[yy][:,xx])
nr=-(-len(L)//nc); T=np.ones((nr*W,nc*W,4),np.float32)
for k,p in enumerate(L): r,c=divmod(k,nc); T[r*W:(r+1)*W,c*W:c*W+W,:3]=p[...,:3]
i=bpy.data.images.new('o',nc*W,nr*W); i.colorspace_settings.name='Non-Color'; i.pixels.foreach_set(T[::-1].ravel()); i.filepath_raw=out; i.file_format='PNG'; i.save()
