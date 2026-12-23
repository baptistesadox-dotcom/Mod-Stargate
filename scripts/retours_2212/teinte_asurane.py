# Repeint une couleur ancienne aux teintes asuranes : coque gris acier sombre, zones lumineuses rouge orange. Le detail d'origine est conserve.
import os, sys, struct, numpy as np
def read(p):
    b=open(p,'rb').read(); w,h=struct.unpack('<HH',b[12:16]); n=b[16]//8; a=np.frombuffer(b,np.uint8,w*h*n,18+b[0]).reshape(h,w,n)
    return (a if b[17]&0x20 else a[::-1])[...,:3][...,::-1].astype(np.float32)/255
def write(p,a):
    h,w=a.shape[:2]; c=np.full((h,w,4),255,np.uint8); c[...,:3]=np.clip(a[...,::-1]*255+.5,0,255); open(p,'wb').write(struct.pack('<BBBHHBHHHHBB',0,0,2,0,0,0,0,0,w,h,32,0x28)+c.tobytes())
c=read(sys.argv[1]); m=read(sys.argv[2])[...,2]
if m.shape!=c.shape[:2]: k=c.shape[0]//m.shape[0]; m=np.repeat(np.repeat(m,k,0),k,1)
l=c@np.array([.2126,.7152,.0722],np.float32)
# Plaques claires ramenees vers le gris moyen : la coque asurane reste sombre.
B=os.environ.get('TEINTE')=='B'  # B : rouge marque ; sinon rouge discret et coque plus sombre
k=1. if B else .86
g=np.where(l<.3,l*1.04,.312+(l-.3)*.38)*k
coque=g[...,None]*np.array([.98,.985,1.03],np.float32)
# Peintures colorees d'origine (jaune, bleu, brun) : liseres rouge sombre.
ch=c.max(2)-c.min(2); p=np.clip((ch-.07)/.13,0,1)[...,None]; coque=coque*(1-p)+((.16+.75*g) if B else (.055+.52*g))[...,None]*np.array([1.,.20,.13],np.float32)*p
v=np.clip(.45+.6*l,0,1)[...,None]; feu=v*np.array([1.,.24,.13],np.float32)
t=np.clip((m-.03)/.2,0,1)[...,None]; t=t*t*(3-2*t)
write(sys.argv[3],coque*(1-t)+feu*t); print('  ',c.shape,'lumineux %.2f %%'%(100*(t>.5).mean()))
