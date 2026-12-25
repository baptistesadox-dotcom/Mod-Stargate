// node uv.cjs <racine> : les meshes du mod ont-ils le depliage du mod 1 ? (textures d'origine directement utilisables)
const fs=require('fs'),path=require('path'),R=process.argv[2],X=require(path.join(R,'scripts/audit_complet/mesh.cjs')),{lire}=require('./bin2.cjs'),S=path.join(__dirname,'..'),M=path.join(R,'mod/SGR2_Lore_Overhaul');
const P=[...fs.readFileSync(S+'/paires.txt','utf8').trim().split(/\s+/),'ReplicatorBattlecruiser:sgr_replicator_battlecruiser','ReplicatorCruiser:sgr_replicator_cruiser','ReplicatorSpider:sgr_replicator_spider','ReplicatorBattlecruiser:replicator_battlecruiser','ReplicatorCruiser:replicator_cruiser','ReplicatorSpider:replicator_spider'];
for(const p of P){const[a,b]=p.split(':');const A=lire(S+'/tout/'+a+'.mesh'),B=X.open(path.join(M,'meshes',b+'.mesh'));const q=(u,v)=>(Math.round(u*500)+5000)*20000+Math.round(v*500)+5000;const s=new Set(),s2=new Set();for(const v of A.v)for(const du of[-1,0,1])for(const dv of[-1,0,1]){s.add(q(v[6]+du/500,v[7]+dv/500));s2.add(q(v[6]+du/500,1-v[7]+dv/500))}
 let n=0,n2=0;for(const o of B.v){const u=B.b.readFloatLE(o+40),v=B.b.readFloatLE(o+44);if(s.has(q(u,v)))n++;if(s2.has(q(u,v)))n2++}
 // parties et materiaux
 const b0=B.b;let k=1;for(;k<9;k++)if(b0.readUInt32LE(B.p0-10*k-8)===k&&b0.readUInt32LE(B.p0-10*k-4)===0)break;const pr=[];for(let i=k;i>0;i--){const o=B.p0-10*i;pr.push(b0.readUInt16LE(o)+':'+b0.readUInt32LE(o+6)/3)}
 let z=B.p1,mt=[];const nm=b0.readUInt32LE(z);z+=8;for(let i=0;i<nm&&i<20;i++){const l=b0.readUInt32LE(z);z+=4;mt.push(b0.toString('latin1',z,z+l));z+=l}
 const t=B.v.length;console.log(b.padEnd(34),'tri',String(A.nt).padStart(6),String(B.i.length/3).padStart(6),'uv',(n/t).toFixed(2),'inv',(n2/t).toFixed(2),pr.join(' '),mt.join(' '))}
