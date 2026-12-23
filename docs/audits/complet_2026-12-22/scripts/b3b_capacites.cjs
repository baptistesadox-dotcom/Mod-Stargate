// Vaisseaux a niveaux : points de capacite disponibles contre rangs ; cout en antimatiere contre reserve
const {E,list,nom,COURT}=require('./lib.cjs');
const proprietaire={};for(const p of ['sgr_tauri','sgr_ancients','sgr_asgard','sgr_goauld','sgr_goauld_baal','sgr_wraith','sgr_asurans','sgr_ori']){const j=E(p,'player');for(const x of [...(j.buildable_units||[]),...(j.faction_buildable_units||[])])proprietaire[x]=p}
const am=(U,n)=>{const b=U.antimatter?.max_antimatter||0;const l=U.levels?.levels||[];let s=b;const v=l[Math.min(n,l.length-1)]?.unit_modifiers?.additive_values?.max_antimatter;return b+(v||0)};
const out=[];const dist={};
for(const u of list('unit',1)){const U=E(u,'unit');if(!U.abilities)continue;const type=U.levels?.type;const lv=U.levels?.levels?.length||0;
 let rangsTot=0,det=[];for(const g of [].concat(U.abilities)){for(const a of g.abilities||[]){const A=E(a,'ability');if(!A)continue;const src=A.level_source;const ds=A.action_data_source&&E(A.action_data_source,'action_data_source');
  let max=1;if(src==='internal_level'){max=A.level_prerequisites?.length||A.internal_levels?.length||(ds?.level_count)||0}
  const cid=A.active_actions?.antimatter_cost;const v=cid&&(ds?.action_values||[]).find(x=>x.action_value_id===cid)?.action_value?.values;
  if(src==='internal_level')rangsTot+=max;det.push(a+(src==='internal_level'?'×'+max:'')+(v?' am'+v[0]+'..'+v[v.length-1]:''));
  if(v){const r0=am(U,0),r1=am(U,99);if(v[0]>r0||v[v.length-1]>r1)out.push([proprietaire[u]?COURT[proprietaire[u]]:'-',u,a,'cout',v.join('/'),'reserve',r0+'..'+r1])}}}
 if(type){const pts=(U.levels.levels||[]).reduce((s,l)=>s+(l.ability_points??1),0);const k=U.build?.build_kind+' niv'+lv+' rangs'+rangsTot;(dist[k]??=[]).push((proprietaire[u]?COURT[proprietaire[u]]:'-')+':'+u)}}
console.log('Cout superieur a la reserve :',out.length);for(const r of out)console.log('  ',r.join(' | '));console.log();for(const k in dist)console.log(k,dist[k].length,dist[k].slice(0,9).join(', '));
const A=E('pirate_king_capital_ship_ion_bolt','ability');console.log(Object.keys(A).join(','),JSON.stringify(A.level_prerequisites||A.levels||'').slice(0,300));const u=E('tauri_bc304','unit')||{};console.log(Object.keys(u).join(','));
