# blender -b --factory-startup -P voix_origine.py -- sortie.json part nb : compare chaque voix du mod et son original EaW
import sys,os,json,re
import numpy as np, aud
a=sys.argv[sys.argv.index('--')+1:];A=r'D:\SteamLibrary\steamapps\workshop\content\32470\1145741406\Data\Audio\Speech';M=r'C:\Users\baptiste\Mod-Stargate\mod\SGR2_Lore_Overhaul\sounds';k0,n0=int(a[1]),int(a[2])
slug=lambda s:re.sub(r'^_+|_+$','',re.sub(r'[^a-z0-9]+','_',s.lower()));I={}
for v in sorted(os.listdir(A)):
    p=os.path.join(A,v)
    if not os.path.isdir(p):continue
    F=sorted(os.path.join(d,f) for d,_,L in os.walk(p) for f in L if f.lower().endswith('.wav') and not re.search(r'_ger(\b|_|\d|\.)',f,re.I))
    for f in F:
        b=re.sub(r'_ENG$','',os.path.splitext(os.path.basename(f))[0],flags=re.I);i='sgr_eaw_vox_'+slug(v)+'_'+slug(b);j=i;k=2
        while j in I:j=i+'_'+str(k);k+=1
        I[j]=f
V=sorted(f[:-4] for f in os.listdir(M) if f.startswith('sgr_eaw_vox_') and f.endswith('.ogg'))[k0::n0]
def mes(p):
    s=aud.Sound.file(p);q,c=s.specs;d=s.data();d=d.reshape(-1,d.shape[-1] if d.ndim>1 else 1);m=np.abs(d);return [int(q),int(c),round(float(m.max()),3),round(float((m>=.999).mean()),5),round(float(np.sqrt((d.mean(1)**2).mean())),4)]
R=[]
for k in V:
    try:R.append([k,mes(I[k]) if k in I else None,mes(os.path.join(M,k+'.ogg'))])
    except Exception as e:R.append([k,None,None,str(e)[:60]])
json.dump(R,open(a[0],'w'));print('FINI',len(R),'sans original',sum(1 for r in R if r[1] is None))
