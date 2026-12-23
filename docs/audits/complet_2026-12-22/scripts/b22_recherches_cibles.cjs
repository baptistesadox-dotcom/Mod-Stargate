// Chaque recherche : ses bonus touchent-ils au moins une unite / arme que la faction possede ?
const {E,PJ,COURT,T,couche}=require('./lib.cjs');
const wt=new Map();const tags=w=>{if(!wt.has(w)){const W=E(w,'weapon');wt.set(w,W||{})}return wt.get(w)};
for(const p of PJ){const j=E(p,'player');const us=[...new Set([...(j.buildable_units||[]),...(j.faction_buildable_units||[]),...(j.structures||[]),...(j.buildable_strikecraft||[]),...(j.ability_created_units||[]),...(j.units_created_by_abilities||[])])];
 const infos=us.map(u=>{const U=E(u,'unit');return U&&{u,k:U.build?.build_kind,t:U.target_filter_unit_type,tags:new Set(U.tags||[]),w:(U.weapons?.weapons||[]).map(w=>[w.weapon,tags(w.weapon)])}}).filter(Boolean);
 const armes=new Set(infos.flatMap(i=>i.w.map(x=>x[0])));const T1=new Set(infos.flatMap(i=>i.w.flatMap(x=>x[1].tags||[])));const TT=new Set(infos.flatMap(i=>[i.k,i.t,...i.tags]));
 let n=0,inerte=[];for(const r of [...new Set([...(j.research?.research_subjects||[])])]){const R=E(r,'research_subject');if(!R)continue;for(const m of R.weapon_modifiers||[]){n++;const okT=!m.tags||m.tags.some(t=>T1.has(t));const okW=!m.weapon_type||[...armes].some(w=>tags(w).weapon_type===m.weapon_type);if(!okT||!okW)inerte.push(r+' "'+T(R.name)+'" arme '+JSON.stringify(m.tags||m.weapon_type)+' '+m.modifier_type)}
  for(const m of R.unit_modifiers||[]){n++;const f=m.tags;if(f&&!f.some(t=>TT.has(t)))inerte.push(r+' "'+T(R.name)+'" unite '+JSON.stringify(f)+' '+m.modifier_type);if(m.unit_definition_id&&!us.includes(m.unit_definition_id))inerte.push(r+' cible '+m.unit_definition_id)}
  for(const m of R.unit_factory_modifiers||[]){n++;const f=m.build_kinds;if(f&&!infos.some(i=>f.includes(i.k)))inerte.push(r+' "'+T(R.name)+'" chantier '+JSON.stringify(f)+' '+m.modifier_type)}}
 console.log(COURT[p],'bonus lus',n,'| sans cible',inerte.length);for(const x of inerte)console.log('    ',x)}
