// Épreuves distinctes du tournoi. Une faction unique à tous les sièges dans les miroirs.
// Les huit tracés sont des approximations des cartes installées. Seuls changent les numéros des puits.
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {gzipSync} from 'node:zlib';
import os from 'node:os';
import {sizes,formats,ecos,profils,makeMatch,blocks,opts,data} from './grille.mjs';
import {ids,frIds,rows,saveJson,save,fromOut,round,avg,med,sum,group,count,csv,uniq} from './base.mjs';
import assert from 'node:assert/strict';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const charts=fromOut('donnees/bilan_traces.json'),perm=['original','inversé','mélangé'];
if(!isMainThread){
 try{
 const model=await makeMatch('actuel'),stage=await makeMatch('cartes'),g=data('actuel'),lines=[];
 for(const a of workerData){
  const [roster,opt]=a.tag==='miroir'?[Array(a.m?8:2).fill(ids[a.f]),{seed:a.seed,ecoBias:ecos[a.b%4],militiaMult:1,mapSize:sizes[a.z],doctrines:Array(a.m?8:2).fill(profils[Math.floor(a.b/4)%5]),marketsEnabled:true,raidsEnabled:true}]:opts(a,a.rot,'actuel');
  const results=[];
  for(const order of a.tag==='miroir'?['original']:a.z===2&&!a.m?perm:perm.slice(0,1)){
    const r=(a.tag==='miroir'?model:stage).simulateFullMatch(g,roster,a.tag==='miroir'?opt:{...opt,maxTimeSec:a.m?7200:5400,chart:a.z,order});
    assert.ok(r.winnerIdx>=0&&r.winnerIdx<roster.length);
    assert.equal(r.nWorlds,a.tag==='miroir'?parseInt(sizes[a.z]):charts[4*a.m+a.z].Nœuds_simulés);
    results.push([order,r.winnerIdx,+(r.winReason==='elimination'),r.durationSec]);
  }
  lines.push([a.tag,a.m,a.z,a.seed,a.b,roster.map(t=>ids.indexOf(t)),results]);
 }
 parentPort.postMessage(lines);
 }catch(e){console.error(e.message,String(e.stack).split('\n').slice(-5).map(x=>x.slice(0,144)));throw new Error(e.message)}
}else{
 const n=Number(process.argv[2]||20),k=Number(process.argv[3]||20),th=Number(process.env.AUDIT_THREADS||3);
 assert.ok(n%20===0&&k%20===0);
 const jobs=[];
 for(const m of [0,1])for(let z=0;z<6;z++)for(let f=0;f<8;f++)for(let b=0;b<n;b++)jobs.push({tag:'miroir',m,z,f,b,seed:90400000+1000000*m+100000*z+f*1000+b});
 for(const a of blocks(k,k*2))if(a.z<4)for(let rot=0;rot<a.factions.length;rot++)jobs.push({...a,tag:'tracé',rot});
 const parts=Array.from({length:th},()=>[]);
 for(const [i,t] of jobs.entries())parts[i%th].push(t);
 console.log('Mesures des sièges',jobs.length,'plus',k*28*2*2,'permutations');
 const base=(await Promise.all(parts.map(part=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:part});let buf;
  w.on('message',msg=>{buf=msg});w.on('error',reject);w.on('exit',c=>c||!buf?reject(new Error('worker '+c)):resolve(buf));
 })))).flat();
 assert.equal(base.length,jobs.length);
 const buckets={},races=[],stats=[],all=[];
 for(const [tag,m,z,seed,b,roster,res] of base)for(const [order,w,e,t] of res){
  const key=[tag,m,z,order].join('-'),c=buckets[key]??={tag,m,z,order,rows:[]};
  c.rows.push({roster,w,e,t,swap:w!==res[0][1]});
 }
 const pct=(n,d=1)=>round(100*n/d);
 for(const {tag,m,z,order,rows:ar} of Object.values(buckets)){
  const real=tag==='tracé',site=charts[m*4+z];
  const head={Format:formats[m],Test:tag,Taille:real?site.Nœuds_simulés:parseInt(sizes[z]),Carte:real?site.Nom:sizes[z],Numérotation:order};
  const shares=Array.from({length:m?8:2},(_,seat)=>pct(ar.filter(x=>x.w===seat).length,ar.length));
  stats.push({...head,Parties:ar.length,Éliminations:sum(ar.map(x=>x.e)),Durée_moy_min:round(avg(ar.map(x=>x.t))/60),Premier_différent_pct:pct(ar.filter(x=>x.swap).length,ar.length),...Object.fromEntries(shares.map((r,j)=>['Siège_'+(j+1)+'_pct',r])),Amplitude_pts:round(Math.max(...shares)-Math.min(...shares))});
  for(let f=0;f<8;f++){
   const games=ar.filter(t=>t.roster.includes(f));
   const b=games.filter(t=>t.roster[t.w]===f);
   const p={...head,Faction:frIds[f],N:games.length};
   if(real)races.push({...p,Taux_pct:pct(b.length,games.length),Victoires_militaires:sum(b.map(x=>x.e))});
   else all.push({...p,...Object.fromEntries(shares.map((q,j)=>['Siège_'+(j+1)+'_pct',pct(games.filter(g=>g.w===j).length,games.length)]))});
  }
 }
 csv('controle_sieges',stats);csv('cartes_factions',races);csv('miroirs',all);
 save('essais/positions.json.gz',gzipSync(JSON.stringify(base)));
 const summary={par_miroir:n,par_paire:k,par_bloc_libre:k*2,parties:sum(stats.map(t=>t.Parties)),miroirs:sum(stats.filter(t=>t.Test==='miroir').map(t=>t.Parties)),sur_tracés:sum(stats.filter(t=>t.Test==='tracé').map(t=>t.Parties))};
 saveJson('essais/positions.json',summary);console.log(summary);
}
