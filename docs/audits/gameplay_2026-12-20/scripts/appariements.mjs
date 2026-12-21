// Ne comparer deux variantes qu'aux mêmes graines / paires et au même nombre de blocs.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {raw,fn,tailles,formats} from './lecture.mjs';
import {temoin,variants,blocks} from './laboratoire.mjs';
import {createRng} from '../../../../scripts/simulator/match_engine.mjs';
import {out,ids,frIds,rows,saveJson,fromOut,round,avg,med,sum,group,count,csv,uniq} from './base.mjs';
const reps=Number(process.argv[2]||599);
const list=fromOut('donnees/bilan_simulations.json').totals.map(t=>t.Essai);
const comparer=[],diffs=[],global=[],marginal=[],tolerance=[],winners=[],arbs=[],under=[],all={};
const meta={};let runs=0;
for(const v of list){
 const {cfg}=fromOut('essais/'+v+'.json'),[name,a,b,s='tous']=cfg.split(':');
 meta[v]={nd:+a,nf:+b,s};
 const cohort={};
 for(const {key,rot,w,e,t,p,m,z,b,i,j} of raw(v)){
  const batch=cohort[key]??={m,z,b,i,j,total:m?8:2,scores:new Uint8Array(8),vic:new Int8Array(m?8:2).fill(-1)};
  assert.equal(batch.vic[rot],-1);batch.vic[rot]=w;batch.scores[w]++;
 }
 all[v]=cohort;
}
const add=(a,b)=>{if(all[a]&&all[b]&&a!==b&&!comparer.some(([p,q])=>p===a&&q===b))comparer.push([a,b])};
for(const v of list)if(v!=='traces'&&v!=='normal')add(temoin(v),v);
add('mixte','regles');add('normal','effectif');add('regles','effectif');
add('priorites','alternative');add('chantier','alternative');add('effectif','financement');
const last=(vals,q)=>vals[Math.round((vals.length-1)*q)];
for(const [base,v] of comparer){
 const nd=Math.min(meta[base].nd,meta[v].nd),nf=Math.min(meta[base].nf,meta[v].nf);
 const refName=temoin(base);
 const a=all[base],b=all[v],ref=all[refName];
 const detail={Témoin:base,Essai:v,Blocs_par_paire:nd,Blocs_à_huit:nf};
 const cells=Array.from({length:8},(_,j)=>({m:j>>2,z:j%4,groups:new Map(),n:0}));
 let nm=0,allR=0,swaps=[0,0],nr=[0,0];
 for(const block of blocks(nd,nf)){
  const {key,m,z}=block;
  const left=a[key]||ref?.[key],right=b[key]||left;
  assert.ok(right&&left&&left.total===right.total);
  const c=cells[m*4+z],id=left.i*10+left.j;
  if(!c.groups.has(id))c.groups.set(id,[]);
  c.groups.get(id).push([left,right]);c.n++;
  if(b[key]&&a[key]){
   nm+=left.total;nr[m]+=left.total;
   swaps[m]+=sum([...left.vic].map((w,j)=>+(w!==right.vic[j])));
  }
  allR+=left.total;
 }
 const current=[],cb=[];
 for(const cell of cells){
  const {m,z}=cell,n=m?nf:nd*7;
  const sets=[...cell.groups.values()];
  for(const set of sets)assert.equal(set.length,m?nf:nd);
  const scale=m?1/nf:1/(nd*7); // Chaque attribution d'un bloc pèse 1/(nombre de blocs impliquant une faction).
  const qa=m?12.5:50,den=100/(m?8:2)*scale;
  const rx=(q)=>Array.from({length:8},(_,k)=>sum(sets.flatMap(set=>set.map(row=>row[q].scores[k])))*den);
  const raft=rx(0), after=rx(1);
  assert.ok(Math.abs(sum(after)-(m?100:400))<1e-5);
  for(let f=0;f<8;f++){
   const h={...detail,Carte:tailles[z],Format:formats[m],Faction:frIds[f],Référence_pct:round(raft[f]),Variante_pct:round(after[f]),Effet_points:round(after[f]-raft[f]),Distance_relative_initiale_pct:round(100*Math.abs(raft[f]/qa-1)),Distance_relative_finale_pct:round(100*Math.abs(after[f]/qa-1))};current.push(h);diffs.push(h);
  }
  const scores=new Float64Array(16);
  cb.push({qa,sets,den,scores,n:m?nf:nd});
 }
 const rng=createRng(7139112);
 const dist=[];
 for(let rep=0;rep<reps;rep++){
  let delta=0;
  for(const c of cb){
   const {sets,scores,n,den,qa}=c;scores.fill(0);
   for(const set of sets)for(let k=0;k<n;k++){
    const [l,r]=set[Math.floor(rng()*n)];
    if(l.m){for(let q=0;q<8;q++){scores[q]+=l.scores[q];scores[q+8]+=r.scores[q]}}
    else{scores[l.i]+=l.scores[l.i];scores[l.j]+=l.scores[l.j];scores[l.i+8]+=r.scores[l.i];scores[l.j+8]+=r.scores[l.j]}
   }
   for(let f=0;f<8;f++)delta+=(Math.abs(scores[8+f]*den/qa-1)-Math.abs(scores[f]*den/qa-1))*100;
  }
  dist.push(delta/64);
 }
 dist.sort((x,y)=>x-y);
 const before=avg(current.map(t=>t.Distance_relative_initiale_pct)),after=avg(current.map(t=>t.Distance_relative_finale_pct));
 const byMode=current=>avg(current.map(t=>t.Distance_relative_finale_pct-t.Distance_relative_initiale_pct));
 const low=last(dist,.025),up=last(dist,.975);
 const record={...detail,Matchs_directement_appariés:nm,Matchs_inchangés_réutilisés:allR-nm,Dispersion_initiale_pct:round(before),Dispersion_finale_pct:round(after),Écart:round(after-before),Bas_bootstrap:round(low),Haut_bootstrap:round(up),Duel:round(byMode(current.filter(t=>t.Format===formats[0]))),Libre:round(byMode(current.filter(t=>t.Format===formats[1]))),Changement_de_vainqueur_duel_pct:round(swaps[0]*100/nr[0]),Changement_de_premier_libre_pct:round(swaps[1]*100/nr[1]),Répétitions:reps,Diagnostic:up<0?'rapprochement dans le modèle':low>0?'éloignement dans le modèle':'sens non établi'};
 global.push(record);
 for(const Faction of frIds){
  const s=current.filter(t=>t.Faction===Faction),duel=s.filter(t=>t.Format===formats[0]),ffa=s.filter(t=>t.Format===formats[1]);
  marginal.push({...detail,Faction,Écart_duel_pts:round(avg(duel.map(t=>t.Effet_points))),Écart_libre_pts:round(avg(ffa.map(t=>t.Effet_points))),Écart_au_repère_initial_pct:round(avg(s.map(t=>t.Distance_relative_initiale_pct))),Écart_au_repère_final_pct:round(avg(s.map(t=>t.Distance_relative_finale_pct))),Delta_distance:round(byMode(s))});
 }
}
for(const [name,ar] of Object.entries({comparaisons:global,sensibilite:marginal,sensibilite_par_carte:diffs}))csv(name,ar);
saveJson('donnees/bilan_apparie.json',{global,marginal});
console.log(global.map(t=>[t.Témoin,t.Essai,t.Écart,t.Bas_bootstrap,t.Haut_bootstrap].join(' ')).join('\n'));
