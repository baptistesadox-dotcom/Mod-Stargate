// Ne reproduit ni l'économie ni la dispersion des flottes entre puits. Un combat mesure la pression de la flotte initiale réunie.
import {data,url,combatSource} from './laboratoire.mjs';
import {createRng} from '../../../../scripts/simulator/match_engine.mjs';
import {sum,frIds,ids,fromOut,saveJson,save,avg,round,group,csv,ent,count} from './base.mjs';
import assert from 'node:assert/strict';
import os from 'node:os';
import {gzipSync} from 'node:zlib';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const combat=await import(url(combatSource('effectif'))),ref=data('effectif'),full=data('normal');
const pools=fromOut('essais/dotations_avancees.json').arène,list=fromOut('essais/listes_natives.json');
const n=+(process.argv[2]||24),trials=[],out=[],versus=[],split=[];
const cases=['initial','sujets natifs','lots natifs','temps borné','renforts','renforts et jetons'];
const plans=cases.map((Cas,num)=>frIds.map((Faction,i)=>{
 const f=ref.factions[ids[i]],u=f.units,src=pools.filter(t=>t.Faction===Faction);
 const nat=list.find(z=>z.doctrine===ids[i]&&z.mode==='advanced').suggestion;
 const before=src[0],after=src[1],tech=new Set(!num?before.tech:num>=3?after.tech:nat);
 const units=[...(num>=4||num>=2&&i===3?after.flotte:before.flotte)];
 if(num>=2&&num<4&&i>=5)units.push(...Array(6).fill(['tauri_scout','asurans_frigate_scout','ori_scout'][i-5]));
 if(num===5&&[2,3].includes(i))units.push('goauld_capital_carrier');
 const mods=combat.computeFactionModifiers(f,tech);
 const hulls=units.filter(k=>!u[k].isScout).map(k=>{
  const mounts=ent(k).weapons?.weapons||[];
  const weapons=full.factions[ids[i]].units[k].weapons.map(w=>({...w,count:mounts.filter(m=>m.weapon===w.id&&!m.required_unit_item&&(m.required_research_prerequisites||[]).flat(Infinity).every(t=>tech.has(t))).length})).filter(w=>w.count>0);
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
saveJson('essais/avances.json',{blocs_par_paire:n,combats:trials.length,cas:cases});
save('essais/avances.json.gz',gzipSync(JSON.stringify(trials)));
console.table(split);
