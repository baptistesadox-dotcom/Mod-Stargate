// Épreuves tactiques distinctes du tournoi stratégique. Les flottes sont générées une seule fois
// par bloc puis réutilisées des deux côtés et pour les variantes de matériel.
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {data,url,combatSource} from './laboratoire.mjs';
import {createRng} from '../../../../scripts/simulator/match_engine.mjs';
import {ids,frIds,rows,ent,out,player,save,saveJson,csv,count,uniq,sum,avg,round,med,group} from './base.mjs';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const iterTarget=Number(process.argv[2]||24), iterFull=Number(process.argv[3]||24);
const model=await import(url(combatSource('effectif')));
const open=data('effectif'),full=data('normal');
const routes=rows(path.join(out,'donnees/parcours.csv'));
const targets=[],arena=[],records=[],lineup=[],tally=new Map();
const randChoice=(r,ar)=>ar[Math.floor(r()*ar.length)];
const dual=(i,k)=>open.factions[ids[i]].units[k];
const eligible=routes.map(o=>({...o,i:frIds.indexOf(o.Faction),tier:Math.max(0,+o.Civil,+o.Militaire)})).filter(o=>{
 const u=dual(o.i,o.ID);
 return u&&!u.isScout&&!u.isColonyShip&&u.supply>0&&['cruiser','frigate','capital','titan','superheavy','corvette'].includes(u.role)&&u.supply&&(u.totalBaseDps||u.squadCap||u.abilities.length);
});
const zeroTech=Array.from({length:8},(_,i)=>new Set());
const tech=ids.map((id,i)=>Array.from({length:5},(_,t)=>new Set(Object.values(open.factions[id].research).filter(r=>r.tier<=t).map(r=>r.id))));
function design(i,tier,budget,seed,withTitan=false){
 const r=createRng(seed), f=open.factions[ids[i]],used={},picks=[];
 const available=eligible.filter(o=>o.i===i&&o.tier<=tier).map(o=>f.units[o.ID]);
 let left=budget;
 function possible(u){return u.supply<=left&&u.tags.every(tag=>f.globalLimits[tag]==null||(used[tag]||0)<f.globalLimits[tag])}
 function add(u){
  const level=['titan','capital'].includes(u.role)?Math.min(u.levels.length,1+tier*2):1;
  picks.push([u.id,level]);
  for(const tag of u.tags)used[tag]=(used[tag]||0)+1;
  left-=u.supply;
 }
 if(withTitan){const list=available.filter(u=>u.role==='titan'&&possible(u));if(list.length)add(randChoice(r,list))}
 let goal=left*.35,cap=0;
 while(cap<goal){
  const a=available.filter(u=>u.role==='capital'&&possible(u)&&u.supply<=Math.max(70,goal*1.35));
  if(!a.length)break;
  const u=randChoice(r,a);cap+=u.supply;add(u);
 }
 while(left>0){
  const a=available.filter(u=>!['titan','capital'].includes(u.role)&&possible(u));if(!a.length)break;
  const thin=a.filter(u=>u.role!=='corvette'||r()<.32);
  add(randChoice(r,thin.length?thin:a));
 }
 assert.ok(picks.length,'aucune ligne pour '+i+' t'+tier);return {i,picks,budget,placed:budget-left};
}
function ships(d,scope,tier,experiment=''){
 const f=open.factions[ids[d.i]], mods=model.computeFactionModifiers(f,tier<0?zeroTech[d.i]:tech[d.i][tier]);
 return d.picks.map(([id,n])=>{
  let u=f.units[id];let v={...u};
  if(scope==='options')v.weapons=full.factions[ids[d.i]].units[id].weapons;
  if(scope==='sans_escadres'){v.squads=[];v.squadCap=full.factions[ids[d.i]].units[id].squadCap}
  if(scope==='sans_capacites')v.abilities=[];
  if(scope==='recherches'){
   const mounted=ent(id).weapons?.weapons||[];
   const fixed=full.factions[ids[d.i]].units[id].weapons;
   v.weapons=fixed.map(w=>({...w,count:mounted.filter(m=>m.weapon===w.id&&!m.required_unit_item&&(m.required_research_prerequisites||[]).flat(Infinity).every(t=>mods.unlocked.has(t))).length})).filter(w=>w.count>0);
  }
  if(experiment.startsWith('flèche')&&id==='wraith_cruiser_destroyer'){
    const range=experiment.includes('8600 m')?8600:experiment.includes('8000 m')?8000:86000;
    v.weapons=u.weapons.map(x=>x.range===86000?{...x,range}:x);
  }
  if(experiment.includes('Sokar')&&n===10&&id==='goauld_capital_sokar'){
    if(experiment.includes('cadence'))v.amLevels=u.amLevels.map((lv,j)=>j===9?{...lv,wpnCdBonus:-.09}:lv);
    if(experiment.includes('coque'))v.levels=u.levels.map((lv,j)=>j===9?{...lv,hull:6930}:lv);
  }
  const actor=model.buildCombatUnitInstance(v,f,mods,n);
  if(experiment.includes('index')&&id==='wraith_cruiser_destroyer')actor.maxRange=8000;
  return actor;
 });
}
function fight(A,B,seed,reverse){
 const opt={rng:createRng(seed),maxSeconds:300,allowRetreatA:false,allowRetreatB:false};
 for(const a of A)a.side=reverse?1:0;for(const b of B)b.side=reverse?0:1;
 const r=model.resolveTacticalBattle(...(reverse?[B,A]:[A,B]),opt);
 let side=reverse?1:0;
 const hp=ar=>sum(ar.filter(u=>u.alive).map(u=>u.hull+u.shield+u.armor));
 return [r.winner===-1?.5:r.winner===side?1:0,r.stats.duration,r.stats.supplyLost[side],r.stats.supplyLost[1-side],round(hp(A)),round(hp(B)),round(r.stats.gunDmg[side]),round(r.stats.gunDmg[1-side]),round(r.stats.scDmg[side]),round(r.stats.scDmg[1-side]),round(r.stats.abDmg[side]),round(r.stats.abDmg[1-side]),+(!hp(A)||!hp(B))];
}
const flip=v=>[1-v[0],v[1],v[3],v[2],v[5],v[4],v[7],v[6],v[9],v[8],v[11],v[10],v[12]];
const facts=(ar,flat=ar.map(v=>v.r))=>{
 const series=k=>flat.map(v=>v[k]),n=ar.length;
 return {Combats:n,Engagés_moy:round(avg(ar.map(v=>v.a))),Ennemis_moy:round(avg(ar.map(v=>v.b))),Gagnés:series(0).filter(v=>v===1).length,Nuls:series(0).filter(v=>v===.5).length,Points_pct:round(100*avg(series(0))),Destruction_pct:round(100*avg(series(12))),Durée_s:round(med(series(1))),Perdus:round(avg(series(2))),Détruits:round(avg(series(3))),PV_restants:round(avg(series(4))),PV_adverses:round(avg(series(5))),Dégâts_canons:round(avg(series(6))),Dégâts_escadrilles:round(avg(series(8))),Dégâts_capacités:round(avg(series(10)))};
};
const scopes=['ouverts','recherches','options','sans_escadres'];
const targetProbes=[
 ['Jan’tak',3,'goauld_cruiser_jantak',10,1],['Hor’kesh',3,'goauld_cruiser_horkesh',10,1],
 ['flèche 86000 m',4,'wraith_cruiser_destroyer',3,1],['flèche 8600 m',4,'wraith_cruiser_destroyer',3,1],['flèche 8000 m',4,'wraith_cruiser_destroyer',3,1],['flèche 86000 m index',4,'wraith_cruiser_destroyer',3,1],
 ['Sokar 9',2,'goauld_capital_sokar',1,9],['Sokar 10',2,'goauld_capital_sokar',1,10],['Sokar 10 cadence',2,'goauld_capital_sokar',1,10],['Sokar 10 coque',2,'goauld_capital_sokar',1,10],['Sokar 10 cadence et coque',2,'goauld_capital_sokar',1,10],
 ['Dédale',5,'tauri_bc304_daedalus',1,6],['BC-304 série',5,'tauri_bc304',1,6],
 ['Prieur',7,'ori_prior_ship',1,1],['Porte-vaisseaux',2,'goauld_capital_carrier',1,1],
 ['Colonie Asurans',6,'asurans_capital_colony',1,1],['Episcor',0,'ancients_capital_colony',1,1],
];
for(let sample=0;sample<iterTarget;sample++)for(let j=0;j<8;j++){
 const seed=1401345+100*sample+j;
 for(const [probe,i,id,n,level] of targetProbes){
  const size=dual(i,id).supply*n;
  const d={i,picks:Array.from({length:n},()=>[id,level])};
  // Le duel du héros Sokar ajoute deux Ha'tak et un Tel'tak. Les deux BC-304 ont la même escorte.
  if(probe.includes('Sokar'))d.picks.push(['goauld_cruiser_hatak',1],['goauld_cruiser_hatak',1],['goauld_corvette_teltak',1]);
  if(probe==='Dédale'||probe==='BC-304 série')d.picks.push(['tauri_frigate_tempest',1],['tauri_frigate_tempest',1],['tauri_corvette_railgun',1]);
  const budget=sum(d.picks.map(([k])=>dual(i,k).supply));
  const enemy=design(j,2,budget,seed);
  for(const rev of [false,true]){
   const r=fight(ships(d,'ouverts',-1,probe),ships(enemy,'ouverts',-1),seed+834,rev);
   targets.push({probe,j,a:budget,b:enemy.placed,r,seed,rev});
  }
 }
}
for(const [probe,obs] of Object.entries(group(targets,t=>t.probe))){
 const [k,i,id,n,level]=targetProbes.find(t=>t[0]===probe);
 for(const enemy of ['Ensemble',...frIds]){
  const ar=enemy==='Ensemble'?obs:obs.filter(t=>frIds[t.j]===enemy);
  records.push({Test:probe,Faction:frIds[i],ID:id,Nombre:n,Niveau:level,Adversaire:enemy,...facts(ar)});
 }
}
csv('combats_cibles',records);
console.log('Cas',records.filter(t=>t.Adversaire==='Ensemble').map(t=>[t.Test,t.Points_pct,t.Détruits]));
for(let tier=1;tier<=4;tier++){
 const budget=[0,200,360,540,720][tier];
 for(let sample=0;sample<iterFull;sample++)for(let i=0;i<7;i++)for(let j=i+1;j<8;j++){
  const seed=18104510+tier*100000+100*sample+10*i+j;
  const A=design(i,tier,budget,seed,tier===4),B=design(j,tier,budget,seed+987641,tier===4);
  lineup.push([seed,tier,i,j,A.picks,B.picks]);
  for(const scope of scopes)for(const rev of [false,true]){
   const r=fight(ships(A,scope,tier),ships(B,scope,tier),seed+5411,rev);
   arena.push({tier,scope,i,j,a:A.placed,b:B.placed,seed,rev,r});
  }
 }
 console.log('Palier',tier,'terminé');
}
const summary=[],detail=[];
for(let tier=1;tier<=4;tier++)for(const scope of scopes)for(let i=0;i<8;i++){
 const keep=arena.filter(t=>t.tier===tier&&t.scope===scope&&(t.i===i||t.j===i)).map(v=>v.i===i?v:{...v,i,j:v.i,a:v.b,b:v.a,r:flip(v.r)});
 const row={Niveau_tech:tier,Variante:scope,Faction:frIds[i]};
 summary.push({...row,...facts(keep)});
 for(let j=0;j<8;j++)if(j!==i)detail.push({...row,Adversaire:frIds[j],...facts(keep.filter(v=>v.j===j))});
}
csv('arene',summary);csv('arene_confrontations',detail);
const meta={séries_ciblées:iterTarget,séries_par_paire:iterFull,combats_ciblés:targets.length,combats_collectifs:arena.length,compositions:lineup.length};
saveJson('essais/arene.json',meta);
save('essais/arene.json.gz',gzipSync(JSON.stringify({targets,arena,lineup})));
console.log(meta);
