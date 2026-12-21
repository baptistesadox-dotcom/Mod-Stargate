import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {ids,saveJson,csv,label,sum,round,group} from './base.mjs';
import {sizes,makeMatch,data,ecos,profils} from './laboratoire.mjs';
import os from 'node:os';
const rep=+(process.argv[2]||20);
const controls=['normal','inverse','ordre','mixte'];
if(isMainThread){
 try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
 const jobs=[];
 for(const m of [2,8])for(let f=0;f<8;f++)for(let z=0;z<4;z++)for(let b=0;b<rep;b++){
  jobs.push({m,f,z,b,seed:70500000+m*100000+z*10000+f*1000+b});
 }
 const n=+(process.env.AUDIT_THREADS||3), batches=Array.from({length:n},()=>[]);
 jobs.forEach((v,i)=>batches[i%n].push(v));
 const data=(await Promise.all(batches.map(jobs=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:jobs});w.once('message',resolve);w.once('error',reject);w.on('exit',c=>{if(c)reject(Error(c))});
 })))).flat().sort((a,b)=>a.seed-b.seed);
 saveJson('essais/miroirs.json',data);
 const stats=[];
 for(const g of Object.values(group(data,r=>r.m+'/'+r.z))){
  for(const key of controls){
   const {m,z}=g[0], wins=Array.from({length:m},(_,i)=>g.filter(t=>t[key][0]===i).length);
   const pcts=wins.map(n=>round(100*n/g.length,2));
   stats.push({Joueurs:m,Taille:sizes[z],Ordre:key,N:g.length,Sièges_pct:pcts,Premier:pcts[0],Dernier:pcts.at(-1),Ecart:round(Math.max(...pcts)-Math.min(...pcts)),Eliminations:g.filter(t=>t[key][1]).length});
  }
 }
 csv('miroirs',stats);console.table(stats.map(t=>[t.Joueurs,t.Taille,t.Ordre,t.N,t.Premier,t.Dernier,t.Ecart]));
}else{
 const g=data('normal'),{simulateFullMatch}=await makeMatch();
 const rows=workerData.map(o=>{
  const {m,f,z,b,seed}=o;
  const factions=Array(m).fill(ids[f]);
  for(let variant of controls){
   const r=simulateFullMatch(g,factions,{variant,seed,mapSize:sizes[z],ecoBias:ecos[b%4],militiaMult:1,doctrines:Array(m).fill(profils[b%5])});
   o[variant]=[r.winnerIdx,+(r.winReason==='elimination')];
  }return o;
 });parentPort.postMessage(rows);
}
