import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {gzipSync} from 'node:zlib';
import os from 'node:os';
import {ids,save,saveJson} from './base.mjs';
import {data,makeMatch,blocks,opts,worlds,variants} from './laboratoire.mjs';
import assert from 'node:assert/strict';
const args=process.argv.slice(2);
if(isMainThread){
 try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
 const configs=args.length?args:[
 'normal:100:200','historique:40:80','instant:40:80:goa','proposition:60:120:goa','coque:40:80:goa','revenus:40:80:goa',
 'siege:40:80','long:40:80','priorite:40:80:tauri','pistes:40:80:goa'];
 const threads=+(process.env.AUDIT_THREADS||7);
 for(const cfg of configs){
  const [variant,nd,nf,subset='tous']=cfg.split(':');
  assert.ok(variants.includes(variant)&&/^\d+$/.test(nd)&&/^\d+$/.test(nf));
  const expected=variant==='traces'?(await import('./topologies.mjs')).counts:worlds;
  const jobs=[...blocks(+nd,+nf,subset)];
  const starts=Date.now(); let nb=0;
  const n=jobs.reduce((s,j)=>s+j.factions.length,0);
  console.log(variant,n,'parties',jobs.length,'blocs');
  const chunks=Array.from({length:threads},()=>[]);
  jobs.forEach((v,j)=>chunks[j%threads].push(v));
  let milestone=1;
  const responses=await Promise.all(chunks.map(part=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:{variant,part}});
    let result=null;
    w.on('message',msg=>{
     if(typeof msg==='number'){nb+=msg;if(nb/n>=milestone/4){console.log(variant,milestone*25+'%',Math.floor((Date.now()-starts)/1000)+'s');milestone++}}
     else result=msg;
    }); w.on('error',reject); w.on('exit',c=>c||!result?reject(new Error('worker '+c)):resolve(result));
  })));
  assert.equal(nb,n);
  save('essais/'+variant+'.jsonl.gz',Buffer.concat(responses));
  saveJson('essais/'+variant+'.json',{cfg,n,duels:jobs.filter(j=>!j.m).length*2,libres:jobs.filter(j=>j.m).length*8,blocs:jobs.length,planetes:expected});
 }
}else{
 try{
 const {variant,part}=workerData;
 const expected=variant==='traces'?(await import('./topologies.mjs')).counts:worlds;
 const {simulateFullMatch}=await makeMatch(variant), gd=data(variant);
 let lines=[],progress=0;
 for(const block of part){
  for(let k=0;k<block.factions.length;k++){
   const [f,o]=opts(block,k,variant);
   const r=simulateFullMatch(gd,f,o);
   assert.equal(r.nWorlds,expected[block.m][block.z]); assert.ok(ids.includes(r.winnerFaction));
   const ps=r.players.map(p=>{
    const t=p.stats;
    const a= [ids.indexOf(p.factionId),p.alive?1:0,p.planetsEnd,p.peakMaxSupply,p.techsDone,p.maxTier,p.titanBuiltAt,p.starbasesBuilt,t.firstColony,t.firstPaidCap,t.firstExotic,t.firstT4,r.scoreFleet[p.idx],t.bomb,t.fiction,t.extra];
    if(['normal','regles','effectif'].includes(variant))a.push(t.sv,t.built,t.studies,p.supplyKilled,p.supplyLost,t.labMil,t.labCiv);
    return a;
   });
   lines.push(JSON.stringify([block.key,k,ids.indexOf(r.winnerFaction),+(r.winReason==='elimination'),r.durationSec,ps]));
   if(++progress===100){parentPort.postMessage(progress);progress=0;}
  }
 }
 parentPort.postMessage(progress);parentPort.postMessage(gzipSync(lines.join('\n')+'\n',{level:5}));
 }catch(e){console.error(e.message,String(e.stack).split('\n').slice(-5).map(x=>x.slice(0,150)));throw new Error(e.message)}
}
