// Ne reproduit ni l'économie ni la dispersion des flottes entre puits. Un combat mesure la pression de la flotte initiale réunie.
import {open as ref,full,model as combat,allowed} from './tactique.mjs';
import {createRng} from '../../../../scripts/simulator/match_engine.mjs';
import {sum,frIds,ids,fromOut,saveJson,save,avg,round,group,csv,ent,count} from './base.mjs';
import assert from 'node:assert/strict';
import os from 'node:os';
import {gzipSync} from 'node:zlib';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const pools=fromOut('essais/dotations_avancees.json').arène;
const n=+(process.argv[2]||24),trials=[],out=[],versus=[],split=[];
// Écarts de quantité et de composition. Aucune unité de l'essai complémentaire ne demande de nouvelle technologie.
const changes={
 'compléments à 330': [{},{},{},{},{},{tauri_cruiser_ares:2,tauri_frigate_tempest:3},{asurans_frigate_light:5,asurans_frigate_destroyer:2},{ori_frigate_knight:3,ori_cruiser_templar:2}],
 'compléments mixtes': [{},{},{},{},{},{tauri_cruiser_phoenix:3,tauri_cruiser_nyx:1},{asurans_cruiser_mirus:2,asurans_frigate_light:5},{ori_cruiser_crusader:2}],
 'une Ruche de moins': [{},{},{},{},{wraith_capital_hiveship:-1},{},{},{}],
 'une Ruche et soutien': [{},{},{},{},{wraith_capital_hiveship:-1,wraith_cruiser_heavy:2,wraith_frigate_light:3},{tauri_cruiser_phoenix:3,tauri_cruiser_nyx:1},{asurans_cruiser_mirus:2,asurans_frigate_light:5},{ori_cruiser_crusader:2}],
 'volumes réduits': [{ancients_frigate_light:-2},{asgard_frigate_light:-4},{goauld_corvette_alkesh:-6},{goauld_corvette_alkesh:-6},{wraith_capital_hiveship:-1,wraith_cruiser_heavy:2},{tauri_cruiser_phoenix:2,tauri_cruiser_nyx:1},{asurans_frigate_light:3,asurans_frigate_destroyer:2},{ori_frigate_knight:2,ori_cruiser_crusader:1}]
};
assert.ok(Object.values(changes).every(z=>z.length===8));
const cases=['rapide','rapide et jetons','avancé mère','avancé mère et jetons','avancé réuni','avancé réuni et jetons','avancé réuni sans recherches','avancé réuni et jetons sans recherches',...Object.keys(changes)];
const plans=cases.map((Cas,num)=>frIds.map((Faction,i)=>{
 const f=ref.factions[ids[i]],u=f.units,src=pools.find(t=>t.Faction===Faction&&t.Mode===(num<2?'quick':'advanced'));
 const tech=new Set(num<6||num>=8?src.tech:[]);
 const units=[...src.home,...Array(num>=4?src.n:0).fill(src.extra).flat()];
 if((num>=8||num%2===1)&&[2,3].includes(i))units.push('goauld_capital_carrier');
 for(const [id,k] of Object.entries(changes[Cas]?.[i]||{})){
  assert.ok((ent(id).build.prerequisites||[]).flat().every(q=>tech.has(q))&&u[id],Cas+' '+Faction+' '+id);
  if(k<0)for(let a=0;a>k;a--){const j=units.indexOf(id);assert.ok(j>=0);units.splice(j,1)}
  else units.push(...Array(k).fill(id));
 }
 const mods=combat.computeFactionModifiers(f,tech);
 const hulls=units.filter(k=>u[k]?.supply>0&&!u[k].isScout).map(k=>{
  const weapons=allowed(k,full.factions[ids[i]].units[k].weapons,tech);
  return {...u[k],weapons};
 });
 const make=()=>hulls.map(v=>combat.buildCombatUnitInstance(v,f,mods,1));
 const points=sum(hulls.map(u=>u.supply));assert.ok(points>0);
 return {Cas,Faction,make,points,tech:tech.size,comp:count(hulls.map(t=>t.id))};
}));
for(let i=0;i<7;i++)for(let j=i+1;j<8;j++)for(let k=0;k<n;k++){
 const seed=751907+k*100+i*10+j;
 for(const [idx,p] of plans.entries())for(const rev of [0,1]){
  const lhs=p[rev?j:i].make(),rhs=p[rev?i:j].make();lhs.forEach(t=>t.side=0);rhs.forEach(t=>t.side=1);
  const r=combat.resolveTacticalBattle(lhs,rhs,{rng:createRng(seed),maxSeconds:300,allowRetreatA:false,allowRetreatB:false});
  trials.push({idx,i,j,rev,seed,pt:r.winner===-1?.5:r.winner===rev?1:0,destroy:+(!lhs.some(x=>x.alive)||!rhs.some(x=>x.alive)),s:r.stats.duration});
 }
}
for(const [idx,ar] of plans.entries()){
 const sc=trials.filter(t=>t.idx===idx),o=[];
 for(const [i,p] of ar.entries()){
  const data=sc.filter(t=>t.i===i||t.j===i).map(t=>t.i===i?t:{...t,i,j:t.i,pt:1-t.pt});
  const summary=a=>({Combats:a.length,Gagnés:a.filter(t=>t.pt===1).length,Nuls:a.filter(t=>t.pt===.5).length,Points_pct:round(100*avg(a.map(t=>t.pt))),Destruction_pct:round(100*avg(a.map(t=>t.destroy))),Durée_moy_s:round(avg(a.map(t=>t.s)))});
  const row={Cas:p.Cas,Faction:p.Faction,Technologies:p.tech,Ravitaillement_hors_éclaireurs:p.points,Composition:p.comp};
  const item={...row,...summary(data)};o.push(item);out.push(item);
  for(const [j,g] of Object.entries(group(data,t=>t.j)))versus.push({...row,Adversaire:frIds[j],...summary(g)});
 }
 split.push({Cas:cases[idx],Combats:sc.length,Distance_moyenne_points:round(avg(o.map(t=>Math.abs(t.Points_pct-50)))),Destruction_pct:round(100*avg(sc.map(t=>t.destroy))),...Object.fromEntries(o.map(t=>[t.Faction,t.Points_pct]))});
}
assert.equal(trials.length,n*28*2*cases.length);
csv('avances',out);csv('avances_paires',versus);csv('avances_mesures',split);
saveJson('essais/avances.json',{changes,blocs_par_paire:n,combats:trials.length,cas:cases});
save('essais/avances.json.gz',gzipSync(JSON.stringify(trials)));
console.log('Combats',trials.length,'cas',cases.length);
