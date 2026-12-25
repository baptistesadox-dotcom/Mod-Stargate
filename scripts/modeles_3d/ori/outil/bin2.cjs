// Lecture des .mesh BIN2 de Sins Rebellion (mod Stargate Races 1). node bin2.cjs f.mesh sortie.json
const fs=require('fs');
function lire(f){const b=fs.readFileSync(f);let q=14;const i32=()=>{const v=b.readUInt32LE(q);q+=4;return v},fl=()=>{const v=b.readFloatLE(q);q+=4;return v},v3=()=>[fl(),fl(),fl()],str=()=>{const n=i32(),s=b.toString('utf16le',q,q+2*n);q+=2*n;return s};
 const m={rayon:fl(),max:v3(),min:v3(),mats:[],points:[]};const nm=i32();for(let i=0;i<nm;i++){const t=[0,0,0,0,0].map(str);q+=68;m.mats.push(t)}
 const np=i32();for(let i=0;i<np;i++){const nom=str(),p=v3(),d=[v3(),v3(),v3()];m.points.push({nom,p,d})}
 const nv=i32();m.v=[];for(let i=0;i<nv;i++,q+=68){const g=k=>b.readFloatLE(q+4*k);m.v.push([g(0),g(1),g(2),g(3),g(4),g(5),g(13),g(14),g(15),g(16),g(9),g(10),g(11),g(12)])}
 m.q=q;m.b=b;const nt=i32();m.t=[];for(let i=0;i<nt;i++,q+=16)m.t.push([0,4,8,12].map(k=>b.readUInt32LE(q+k)));m.reste=b.length-q;m.nt=nt;return m;}
module.exports={lire};
if(require.main===module){const m=lire(process.argv[2]);console.log(process.argv[2],'sommets',m.v.length,'tri',m.nt,'reste',m.reste,'mats',m.mats.map(x=>x.join('|')),'taille',m.max.map((x,i)=>Math.round(x-m.min[i])),'indice max',Math.max(...m.t.slice(0,5000).flatMap(t=>t.slice(0,3))),'mat max',Math.max(...m.t.map(t=>t[3])), 'uv2',m.v.slice(0,3).map(v=>v.slice(6)));
 const p=[...new Set(m.points.map(x=>x.nom))];console.log('   ',p.join(', '))}
