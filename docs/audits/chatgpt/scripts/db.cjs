let c=require('./core.cjs')
const {fs,path,out,K,E,V,log,uniq}=c
const {files,records}=JSON.parse(fs.readFileSync(out+'/cache.json'))
let J={},L={},B={},I={},D={},M={},H={},R={}
for(let a of files){let k=a.id.toLowerCase();(I[a.t]??={})[k]??=a; L[a.f]??=a.layer}
for(let [l,f,o] of records){
let a=path.basename(f),id=a.replace(/\.[^.]+$/,''),t=a.split('.').at(-1)
if(l==4)(B[t]??={})[id]=o
J[f]??=o;(D[t]??={})[id]??=o
if(t=='entity_manifest')for(let k of o.ids)(M[id]??={})[k]=l
if(t=='localized_text')for(let [k,v] of E(o)){(H[id]??={})[k]??=v;(R[id]??={})[k]??=l}
}
let ai=D.uniforms.player_ai,U=D.unit,S=D.research_subject,W=D.weapon,G=D.unit_skin,ex=(t,k)=>I[t]?.[k?.toLowerCase()]?.layer,r=x=>Number.isFinite(x)?+x.toFixed(3):null
module.exports={...c,files,records,J,L,B,I,D,M,H,R,ai,U,S,W,G,ex,r}
