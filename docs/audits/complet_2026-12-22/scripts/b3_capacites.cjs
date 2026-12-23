// Vaisseaux a niveaux : nombre de rangs de capacite / niveaux, antimatiere, portee ; anomalies face au jeu de base
const {E,PJ,COURT,list,couche,nom,T,read,index}=require('./lib.cjs');
const unites=list('unit',1);const R=[];
const lire=a=>{const A=E(a,'ability');return A};
for(const u of unites){const U=E(u,'unit');if(!U?.abilities)continue;const kinds=U.build?.build_kind;const niv=U.health?.levels?.length||1;const am=U.antimatter?.max_antimatter??(U.antimatter&&JSON.stringify(U.antimatter).slice(0,60));
 for(const g of [].concat(U.abilities)){const abs=g.abilities||[];for(const a of abs){const A=lire(a);if(!A){R.push([u,kinds,niv,a,'CAPACITE ABSENTE']);continue}
  const ds=A.action_data_source&&E(A.action_data_source,'action_data_source');const cost=A.active_actions?.antimatter_cost;let cv=null;if(cost&&ds){const x=(ds.action_values||[]).find(v=>v.action_value_id===cost);cv=x?.action_value?.values}
  R.push([u,kinds,niv,a,'rangs',A.level_source,g.max_ability_level??g.max_level??'',JSON.stringify(A.level_prerequisites||'').slice(0,80),'am',cost,JSON.stringify(cv),'reserve',am])}}}
console.log(R.length,'couples unite/capacite');const ls={};for(const r of R)ls[r[5]]=(ls[r[5]]||0)+1;console.log(ls);for(const r of R.slice(0,14))console.log(r.join(' | '));
console.log(R.filter(r=>r[4]==='CAPACITE ABSENTE').map(r=>r.join(' ')).join('\n'));
