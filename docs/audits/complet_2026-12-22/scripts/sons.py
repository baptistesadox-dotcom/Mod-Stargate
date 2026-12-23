# blender -b --factory-startup -P sons.py -- audio.json sortie part nb
import sys,json,os
import numpy as np, aud
a=sys.argv[sys.argv.index('--')+1:];L=json.load(open(a[0],encoding='utf8'));k,n=int(a[2]),int(a[3]);import random
L1=[x for x in L if x[0]==0];L4=[x for x in L if x[0]==3];random.seed(1);random.shuffle(L4);J=(L1+[x for x in L if x[0]==1]+L4[:900])[k::n];out=[]
for l,p in J:
    try:
        s=aud.Sound.file(p);r,c=s.specs;d=s.data();d=d.reshape(-1,d.shape[-1] if d.ndim>1 else 1);m=np.abs(d);pic=float(m.max()) if m.size else 0
        mono=d.mean(1);w=max(1,int(r*.05));nn=len(mono)//w;e=np.sqrt((mono[:nn*w].reshape(nn,w)**2).mean(1)) if nn else np.array([np.sqrt((mono**2).mean()) if len(mono) else 0]);rms=float(np.sqrt((mono**2).mean())) if len(mono) else 0;fort=float(np.percentile(e,95)) if len(e) else 0
        sat=float((m>=.999).mean());debut=int(np.argmax(m.max(1)>pic*.05))/r if m.size and pic>0 else 0;fin=0
        if m.size and pic>0:
            z=np.nonzero(m.max(1)>pic*.01)[0];fin=(len(d)-1-z[-1])/r
        saut=float(abs(mono[-1]-mono[0])) if len(mono) else 0
        out.append([l,os.path.basename(p),int(r),int(d.shape[1]),round(len(d)/r,3),round(pic,3),round(rms,4),round(fort,4),round(sat,5),round(debut,3),round(fin,2),round(float(mono.mean()) if len(mono) else 0,4),round(saut,3)])
    except Exception as ex: out.append([l,os.path.basename(p),'ERREUR',str(ex)[:80]])
json.dump(out,open(a[1]+'/sons_%d.json'%k,'w'));print('FINI',k,len(out))
