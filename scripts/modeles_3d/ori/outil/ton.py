# ton.py -- <prefixe png> <gain lineaire> : assombrit la coque sans toucher aux lumieres (l'original est garde en _clr0)
import bpy,sys,os,shutil,numpy as np
a=sys.argv[sys.argv.index('--')+1:]; f,g=a[0],float(a[1]); o=f+'_clr0.png'
if not os.path.exists(o): shutil.copy2(f+'_clr.png',o)
def lire(p): i=bpy.data.images.load(p); i.colorspace_settings.name='Non-Color'; n=i.size[0]; q=np.empty(n*n*4,np.float32); i.pixels.foreach_get(q); return q.reshape(n,n,4)
c=lire(o); m=lire(f+'_msk.png'); r=c.shape[0]//m.shape[0]; e=np.clip(np.repeat(np.repeat(m[...,2],r,0),r,1)*3,0,1)[...,None]; k=c[...,:3]*(g**(1/2.2)*(1-e)+e); c[...,:3]=k; n=c.shape[0]; i=bpy.data.images.new('x',n,n,alpha=False); i.colorspace_settings.name='Non-Color'; i.pixels.foreach_set(c.ravel()); i.filepath_raw=f+'_clr.png'; i.file_format='PNG'; i.save(); print('TON',f[-30:],g)
