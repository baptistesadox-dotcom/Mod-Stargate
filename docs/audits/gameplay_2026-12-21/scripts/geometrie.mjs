// Une carte par bloc utilisé dans le tournoi. Rotations et changements de doctrine conservent le même graphe.
import {generateSymmetric1v1Map,generateFfaMap,createRng} from '../../../../scripts/simulator/match_engine.mjs';
import {sizes,formats,ecos,blocks} from './grille.mjs';
import {sum,avg,med,uniq,round,count,csv,saveJson} from './base.mjs';
import assert from 'node:assert/strict';
import os from 'node:os';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const groups={},rows=[],checks=[];
function walk(home,chart){
 const d=new Int16Array(chart.length).fill(-1);d[home]=0;
 const queue=[home];
 for(let k=0;k<queue.length;k++)for(const u of chart[queue[k]].neighbors)if(d[u]<0){d[u]=d[queue[k]]+1;queue.push(u)}
 return d;
}
for(const {m,z,seed,biome,militia} of blocks(100,200)){
 const rng=createRng(seed),map=m?generateFfaMap(8,rng,ecos[biome],militia,sizes[z]):generateSymmetric1v1Map(sizes[z],rng,ecos[biome],militia);
 const here=groups[m+'_'+z]??={m,z,h:[],n:0,def:0,asym:0,zero:0,holes:0,repeat:0,self:0};
 here.n++;
 const homes=map.filter(t=>t.isHome).sort((a,b)=>a.homeOf-b.homeOf);
 assert.equal(homes.length,m?8:2);assert.equal(map.length,parseInt(sizes[z]));
 for(const [k,p] of map.entries()){
  assert.equal(p.id,k);
  here.self+=+p.neighbors.includes(k);here.repeat+=+(p.neighbors.length!==new Set(p.neighbors).size);
  here.asym+=p.neighbors.filter(j=>!map[j].neighbors.includes(k)).length;
 }
 const matrix=homes.map(x=>walk(x.id,map));
 if(matrix.some(d=>d.includes(-1)))here.holes++;
 for(const [k,h] of homes.entries()){
  const d=matrix[k],p=here.h[k]??={steps:[],deg:[],reachable:[],early:[],free:[],mil:[],ast:[],moons:[]};
  const ds=homes.filter(x=>h!==x).map(x=>d[x.id]);p.steps.push(Math.min(...ds));
  const open=map.filter(x=>!x.isHome&&d[x.id]===1);
  p.deg.push(open.length);here.zero+=+(open.length===0);here.def+=+(open.length===1);
  p.reachable.push(map.filter(x=>!x.isHome&&d[x.id]>=0&&d[x.id]<=2).length);
  p.mil.push(Math.min(...open.map(x=>x.militiaSup)));
  p.ast.push(sum(open.map(x=>x.metalAst+x.crysAst)));
  let free=0,early=0;
  for(const x of map)if(!x.isHome&&d[x.id]<=3){
    const path=matrix.map(o=>o[x.id]),best=Math.min(...path);
    if(best===d[x.id]){
      const weight=1/path.filter(t=>t===best).length;early+=weight;free+=+(weight===1);
    }
  }
  p.free.push(free);p.early.push(early);
 }
}
for(const t of Object.values(groups)){
 const head={Format:formats[t.m],Mondes:parseInt(sizes[t.z]),Cartes:t.n};
 for(const [i,p] of t.h.entries())rows.push({...head,Siège:i+1,Sorties_neutres:round(avg(p.deg)),Neutres_à_deux_sauts:round(avg(p.reachable)),Milice_immédiate_min:round(avg(p.mil)),Astéroïdes_immédiats:round(avg(p.ast)),Neutres_exclusifs_à_trois_sauts:round(avg(p.free)),Neutres_pondérés_à_trois_sauts:round(avg(p.early)),Adversaire_le_plus_proche:round(avg(p.steps)),Distance_min:Math.min(...p.steps),Distance_max:Math.max(...p.steps)});
 const spread=k=>{const b=t.h.map(h=>avg(h[k]));return round(Math.max(...b)-Math.min(...b),4)};
 checks.push({...head,Discontinues:t.holes,Arcs_non_réciproques:t.asym,Boucles:t.self,Voisins_répétés:t.repeat,Départs_sans_sortie:t.zero,Part_une_sortie_pct:round(100*t.def/(t.h.length*t.n)),Différence_sorties:spread('deg'),Différence_territoire_pondéré:spread('early'),Différence_milice:spread('mil'),Différence_distance:spread('steps')});
}
csv('geometrie',rows);csv('controle_cartes',checks);
console.log('Cartes',sum(checks.map(t=>t.Cartes)),'discontinues',sum(checks.map(t=>t.Discontinues)),'écarts',checks.filter(t=>t.Différence_distance||t.Différence_territoire_pondéré||t.Différence_milice).length);
