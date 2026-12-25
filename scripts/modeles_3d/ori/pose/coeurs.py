import bpy,json,sys,numpy as np
D=sys.argv[sys.argv.index('--')+1]; R={}
for n in sys.argv[sys.argv.index('--')+2:]:
    bpy.ops.wm.open_mainfile(filepath=f'{D}/cuit/{n}.blend'); o=next(x for x in bpy.context.scene.objects if x.type=='MESH'); c=list(o.get('coeurs',[])); R[n]=[[round(v,2) for v in c[i:i+4]] for i in range(0,len(c),4)]
    if n in ('purificateur','sanctuaire'):
        V=np.array([v.co for v in o.data.vertices])
        for y,r in {'purificateur':[(-45,93)],'sanctuaire':[(-66,278),(-928,278)]}[n]:
            d=np.hypot(V[:,0],V[:,1]-y); q=abs(d-r)<r*.09; R[n].append([0,y,round(float((V[q,2].min()+V[q,2].max())/2),1),r]); print(n,y,V[q,2].min().round(),V[q,2].max().round(),q.sum())
json.dump(R,open(f'{D}/coeurs.json','w'),indent=1); print('COEURS',{k:len(v) for k,v in R.items()})
