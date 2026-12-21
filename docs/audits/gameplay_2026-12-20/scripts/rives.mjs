// Isoler l'effet de l'ordre de parcours. Biomes, puissances, joueurs, voisins et graines restent identiques.
import assert from 'node:assert/strict';
import os from 'node:os';
import {gzipSync} from 'node:zlib';
import {frIds,ids,saveJson,save,round,sum,avg,group,csv} from './base.mjs';
import {makeMatch,data,blocks,opts} from './laboratoire.mjs';
import {raw} from './lecture.mjs';
import {graphs} from './topologies.mjs';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const original=graphs[0][2], gd=data('traces');
const swap=[1,0,10,11,12,13,14,15,16,17,2,3,4,5,6,7,8,9];
for(const n of original){
 const other=original[swap[n.id]];
 assert.equal(other.biome,n.biome);
 assert.deepEqual(n.neighbors.map(x=>swap[x]).sort(),[...other.neighbors].sort());
}
function remap(planets,opts){
 const {permutation}=opts;
 const clone=new Array(planets.length);
 for(const p of planets){
  const k=permutation[p.id];
  clone[k]={...p,id:k,neighbors:p.neighbors.map(n=>permutation[n])};
 }
 return clone;
}
const {simulateFullMatch}=await makeMatch('traces',remap);
const history=new Map([...raw('traces')].filter(o=>o.m===0&&o.z===2).map(o=>[o.key+'#'+o.rot,o]));
const labels=['ordre du tracé','numéros échangés','numéros tirés au sort'];
const runs=[],report=[];
const max=Number(process.argv[2]||40);
for(const block of blocks(max,0)){
 if(block.z!==2)continue;
 let x=(block.seed+1245)>>>0;
 const mix=original.map(t=>t.id);
 for(let i=mix.length-1;i>0;i--){
  x=(Math.imul(x,1664525)+1013904223)>>>0;
  const j=Math.floor((x/4294967296)*(i+1));[mix[i],mix[j]]=[mix[j],mix[i]];
 }
 for(const rot of [0,1]){
  const h=history.get(block.key+'#'+rot),[f,o]=opts(block,rot,'traces');
  for(const [k,perm] of [null,swap,mix].entries()){
   const test=k>0||block.b===0?simulateFullMatch(gd,f,{...o,permutation:perm||original.map(t=>t.id)}):null;
   const w=test?ids.indexOf(test.winnerFaction):h.w;
   if(!k)assert.equal(w,h.w);
   runs.push({k,key:block.key,rot,w,first:+(ids[w]===f[0]),same:+(w===h.w),e:test?+(test.winReason==='elimination'):h.e});
  }
 }
}
for(const [k,ar] of Object.entries(group(runs,x=>x.k))){
 const p=avg(ar.map(x=>x.first)),bl=Object.values(group(ar,x=>x.key)).map(b=>avg(b.map(x=>x.first)));
 const r=1.96*Math.sqrt(sum(bl.map(t=>(t-p)**2))/(bl.length-1)/bl.length);
 const pct=x=>round(x*100);
 report.push({Étiquettes:labels[k],Blocs:bl.length,Duels:ar.length,Siège_1_pct:pct(p),Siège_2_pct:pct(1-p),Bas_95_siège_1:pct(p-r),Haut_95_siège_1:pct(p+r),Vainqueur_différent_pct:pct(1-avg(ar.map(t=>t.same))),Élimination_pct:pct(avg(ar.map(t=>t.e)))});
}
csv('rives',report);saveJson('essais/rives.json',{blocs_par_paire:max,comparaisons:runs.length,reprises:runs.length/3,contrôles:56,nouveaux:runs.length*2/3});
save('essais/rives.json.gz',gzipSync(JSON.stringify(runs)));console.log(report);
