// Axe 7 : configuration IA croisée avec les catalogues.
import * as b from './base.mjs';
const {ent,list,flat,uniq,sum}=b;const U=b.uniform('player_ai');const seen=new Set(b.load('ia_coques_vues'));const inst=b.load('ia_objets_installes');
const issues=[],never=[];const mark=(f,t,d)=>issues.push({Faction:b.label[f],Type:t,Détail:d});
const add=b.load('cumul_recherches');
for(const f of b.factions){const p=b.player(f),S=new Set(b.subjects(f)),I=new Set(b.items(f)),Us=new Set(b.units(f));
  const cap=p.max_supply.levels.at(-1).max_supply+sum(add.filter(c=>c.f===f&&c.m.modifier_type==='max_supply'&&c.m.value_behavior==='additive').map(c=>c.m.value));
  const lc=U.capital_doctrine?.late_cap||U.force_design?.late_cap;const late=JSON.stringify(U).match(/"minimum_supply_cap":(\d+),"minimum_fielded/);
  if(late&&cap<+late[1])mark(f,'plafond de flotte inférieur au seuil « late_cap »',`${cap} < ${late[1]}`);
  for(const r of p.ai.research_priorities)if(!S.has(r))mark(f,'priorité de recherche hors arbre',r);
  b.walk(p.ai.priority_scheduler_overrides,(v,k,q)=>{if(typeof v==='string'&&/^(\d+)$/.test(k)&&/items|structures|requires_in_well/.test(q)&&!I.has(v)&&!Us.has(v))mark(f,'règle IA vers un contenu hors catalogue',q+' '+v)});
  const planetRule=new Set(b.strings(p.ai.priority_scheduler_overrides).filter(([v])=>I.has(v)).map(([v])=>v));
  const pi=[...I].filter(i=>ent(i,'unit_item').item_type==='planet_component');mark(f,'composants planétaires connus de la règle IA',`${[...planetRule].filter(x=>pi.includes(x)).length}/${pi.length}`);
  for(const u of [...list(p.buildable_units),...list(p.faction_buildable_units)]){const o=ent(u);if(!o.build?.supply_cost)continue;if(!seen.has(u)){const pre=flat(o.build.prerequisites).map(r=>ent(r,'research_subject'));never.push({Faction:b.label[f],Unité:u,Nom:b.nameOf(u),Kind:o.build.build_kind,Palier:Math.max(-1,...pre.map(r=>r?.tier??-1)),Ravitaillement:o.build.supply_cost,Exotiques:b.exo(o.build.exotic_price),RègleIA:o.player_ai||'',Prioritaire:flat(o.build.prerequisites).some(r=>p.ai.research_priorities.includes(r))})}
    if(!o.player_ai&&['capital_ship','cruiser','titan'].includes(o.build.build_kind))mark(f,'gros vaisseau sans réglage player_ai',u)}
  // laboratoires nécessaires
  const L=U.research_labs;for(const d of ['civilian','military'])p.research.research_domains[d].research_tiers.forEach((t,i)=>{if(i>=2)mark(f,'planètes nécessaires à l’IA (labos seuls)',`${d} T${i} : ${t.required_research_points} pts → ${Math.ceil(t.required_research_points/(L.labs_per_planet*(d==='military'?L.military_lab_share:1-L.military_lab_share)))} planètes`)})}
b.csv('ia_config',issues);b.csv('ia_jamais_construites',never);
for(const[k,v]of Object.entries(Object.groupBy(issues,i=>i.Type))){console.log('##',k,v.length);if(/planètes nécessaires/.test(k)){for(const f of b.factions)console.log('  ',b.label[f],v.filter(x=>x.Faction===b.label[f]).map(x=>x.Détail.replace('civilian','civ').replace('military','mil')).join(' ; '))}else v.slice(0,30).forEach(x=>console.log('  ',x.Faction,x.Détail))}
for(const f of b.factions)console.log(b.label[f],'jamais vues :',never.filter(n=>n.Faction===b.label[f]).map(n=>n.Unité.replace(/^[a-z]+_/,'')+'(T'+n.Palier+(n.Prioritaire?'*':'')+')').join(', '));
