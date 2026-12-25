# opaque.py -- sortie colonnes largeur images... : planche d'images, sans tenir compte de la transparence, noms affiches dans l'ordre
import bpy,sys,os,numpy as np
a=sys.argv[sys.argv.index('--')+1:]; out,nc,W=a[0],int(a[1]),int(a[2]); L=[]
for f in a[3:]:
    i=bpy.data.images.load(os.path.abspath(f)); i.alpha_mode='CHANNEL_PACKED'; print('IMG',os.path.basename(f),list(i.size)); i.colorspace_settings.name='Non-Color'; i.scale(W,W); p=np.empty(W*W*4,np.float32); i.pixels.foreach_get(p); L.append(p.reshape(W,W,4))
nr=-(-len(L)//nc); T=np.ones((nr*W,nc*W,4),np.float32)
for k,p in enumerate(L): r,c=divmod(k,nc); T[(nr-1-r)*W:(nr-r)*W,c*W:c*W+W,:3]=p[...,:3]
i=bpy.data.images.new('o',nc*W,nr*W); i.colorspace_settings.name='Non-Color'; i.pixels.foreach_set(T.ravel()); i.filepath_raw=out; i.file_format='PNG'; i.save()
