// Une série peut reprendre à la dernière tranche validée si elle est interrompue.
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {gzipSync,gunzipSync} from 'node:zlib';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {ids,save,saveJson,out,fromOut,read,sim,sum} from './base.mjs';
import {data,makeMatch,blocks,opts,compact,sizes,fields} from './grille.mjs';
import assert from 'node:assert/strict';
const args=process.argv.slice(2);
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const hashed=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
if(isMainThread){
 const th=Number(process.env.AUDIT_THREADS||10);
 const stamp=fromOut('donnees/empreintes.json'),hash=stamp.liste[0].empreinte_complete+'-'+stamp.simulateur;
 const cfgs=args.length?args:['actuel:100:200'];
 for(const cfg of cfgs){
  const [v,ds,fsz,who='tous']=cfg.split(':'),nd=Number(ds),nf=Number(fsz);
  assert.ok(/^[a-z0-9_]+$/.test(v)&&nd>=0&&nf>=0&&(nd%20)===0&&(nf%40)===0);
  const target='essais/'+v;
  const meta=target+'.json',zfile=target+'.jsonl.gz';
  if(fs.existsSync(path.join(out,meta))){
   const old=fromOut(meta);assert.equal(old.hash,hash);assert.equal(old.cfg,cfg);assert.equal(old.sha256,hashed(path.join(out,zfile)));
   console.log('Série déjà présente',v,old.n);continue;
  }
  const jobs=[...blocks(nd,nf,who)].filter(x=>v!=='commun'||x.z>=3);
  const n=sum(jobs.map(x=>x.factions.length)),nseg=Math.max(nd/20,nf/40),pieces=[];
  console.log(v,n,'parties',jobs.length,'blocs',th,'fils');
  let done=0,next=1;const t0=Date.now();
  function note(k){done+=k;if(done>=.1*next*n){console.log(v,Math.floor(done*100/n)+'%',done,Math.round((Date.now()-t0)/1000)+'s');next++}}
  for(let k=0;k<nseg;k++){
   const name=target+'-'+k+'.part.gz',file=path.join(out,name);
   const part=jobs.filter(b=>Math.floor(b.b/(b.m?40:20))===k);
   const count=sum(part.map(t=>t.factions.length));
   if(fs.existsSync(file)&&fs.existsSync(file+'.json')){
    const st=fromOut(name+'.json');
    assert.ok(st.hash===hash&&st.cfg===cfg&&st.n===count&&st.sha256===hashed(file));
    pieces.push(file);note(count);continue;
   }
   const chunks=Array.from({length:th},()=>[]);
   let batch=0;
   for(const cls of Object.values(Object.groupBy(part,b=>b.m+'-'+b.z))){
    for(const job of cls)chunks[batch++%th].push(job);
   }
   const results=await Promise.all(chunks.map(part=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:{v,part}});
    let buf=null;
    w.on('message',msg=>{if(typeof msg==='number')note(msg);else buf=msg;});
    w.on('error',reject);w.on('exit',c=>c||!buf?reject(new Error('worker '+c)):resolve(buf));
   })));
   const output=Buffer.concat(results);
   assert.equal(gunzipSync(output).toString().trimEnd().split('\n').length,count);
   save(name,output);saveJson(name+'.json',{cfg,n:count,hash,sha256:hashed(file)});pieces.push(file);
  }
  assert.equal(done,n);
  save(zfile,Buffer.concat(pieces.map(f=>fs.readFileSync(f))));
  saveJson(meta,{cfg,n,duels:jobs.filter(j=>!j.m).length*2,libres:jobs.filter(j=>j.m).length*8,blocs:jobs.length,planetes:sizes,hash,sha256:hashed(path.join(out,zfile)),fields});
  // Les fragments sont des sorties temporaires propres à cette exécution.
  for(const file of pieces){
   assert.ok(path.dirname(file)===path.join(out,'essais')&&/^[a-z0-9_]+-\d+\.part\.gz$/.test(path.basename(file)));
   fs.unlinkSync(file);fs.unlinkSync(file+'.json');
  }
  console.log(v,done,'terminé');
 }
}else{
 try{
 const {v,part}=workerData;
 const {simulateFullMatch}=await makeMatch(v), gd=data(v);
 const lines=[];let progress=0;
 for(const block of part){
  for(let k=0;k<block.factions.length;k++){
   const [f,o]=opts(block,k,v);
   const r=simulateFullMatch(gd,f,o);
   assert.equal(r.nWorlds,parseInt(sizes[block.z]));assert.ok(f.includes(r.winnerFaction));
   const ps=r.players.map(p=>compact(p,v==='actuel'));
   lines.push(JSON.stringify([block.key,k,ids.indexOf(r.winnerFaction),+(r.winReason==='elimination'),r.durationSec,ps]));
   if(++progress===25){parentPort.postMessage(progress);progress=0;}
  }
 }
 parentPort.postMessage(progress);parentPort.postMessage(gzipSync(lines.join('\n')+'\n',{level:5}));
 }catch(e){console.error(e.message,String(e.stack).split('\n').slice(-5).map(x=>x.slice(0,144)));throw new Error(e.message)}
}
