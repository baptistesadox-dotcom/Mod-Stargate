// Comptabilité d'un parcours autonome sans commerce, récompense de carte, remise ni vol de technologie.
// Les coûts des laboratoires supposent que tous les points sont obtenus par des laboratoires orbitaux.
import {out,ids,frIds,rows,entry,ent,at,round,sum,avg,uniq,group,count,csv,saveJson,starter,formation,player,price} from './base.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
const exos=[],routes=[],ledgers=[],eco=[],worlds=[],caps=[],tiers=[],res=[],wraith=[];
const flatten=v=>(v||[]).flat(Infinity);
const stocks=['credits','metal','crystal'],types=['offense','defense','economic','utility','ultimate'];
const bill=ar=>Object.fromEntries(stocks.map(k=>[k,sum(ar.map(p=>p?.price?.[k]||0))]));
const rares=ar=>Object.fromEntries(types.map(k=>[k,sum(ar.flatMap(z=>z?.exotic_price||[]).filter(z=>z.exotic_type===k).map(s=>s.count))]));
const pick=(obj,a=0)=>(obj?.values||[])[a]??obj?.value??0;
const addRates=(x,y,n=1)=>Object.fromEntries(stocks.map(k=>[k,(x?.[k]||0)+(y?.[k]||0)*n]));
const rate=p=>stocks.map(k=>round(p[k],3)).join('/');
function getProd(planet,com,mine,pop){
 const c=planet.commerce[com],m=planet.mining[mine];
 return {credits:(c?.credits_income_rate||0)+(c?.credits_income_rate_per_population||0)*pop,metal:(m?.metal_income_rate||0)+(m?.metal_income_rate_per_population||0)*pop,crystal:(m?.crystal_income_rate||0)+(m?.crystal_income_rate_per_population||0)*pop};
}
for(const [i,id] of ids.entries()){
 const Faction=frIds[i], p=player(id),cfg=starter(id), ships=formation(cfg), nat=entry(id,'player'), h=p.home_planet;
 const td=p.research.research_domains, rs=p.research.research_subjects, tech=k=>ent(k,'research_subject');
 const exotic=Object.fromEntries(p.buildable_exotics.map(t=>[t.exotic_name,t.exotic_definition]));
 const exoTech=flatten(exotic.ultimate.factory_build_prerequisites)[0];
 const orbital=p.structures.find(s=>s.endsWith('_factory_exotic'));
 const labs=Object.fromEntries(['civilian','military'].map(k=>[k,p.structures.find(s=>s.endsWith('_lab_'+k))]));
 const exempt=ships.filter(k=>ent(k).structure?.slot_type==='civilian');
 const time=cfg.home_planet.home_planet_starting_population[0], type=h.random_fixture_filling.includes('swamp')?'swamp':'terran',starting={...(cfg.home_planet.home_planet_track_levels||h.starting_track_levels)};
 const pt=p.planet_types.find(t=>t.planet_type===type).tracks;
 const requested=starting.logistics;
 // Les Wraith demandent un indice 1 inexistant. Calculer le seul cas défini sans préjuger du repli du jeu.
 if(!pt.logistics[requested]){assert.equal(pt.logistics.length,1);starting.logistics=0;}
 const origin=h.levels[0].income_rates, comp={};
 for(const c of h.starting_planet_components||[])for(const m of ent(c,'unit_item')?.planet_modifiers||[]){
  if(m.value_behavior!=='additive')continue;
  const k=stocks.find(t=>m.modifier_type.includes(t.slice(0,4)));
  if(k)comp[k]=(comp[k]||0)+pick(m);
 }
 const prod=getProd(pt,starting.commerce,starting.mining,time), net=addRates(addRates(origin,prod),comp);
 const free=pt.logistics[starting.logistics].max_civilian_structure_slots+(h.levels[0].modifier_values.max_civilian_structure_slots?.additive||0)-sum(exempt.map(k=>ent(k).structure.slots_required));
 const lab=k=>ent(labs[k]),cost=k=>ent(k)?.structure?.slots_required||0;
 const need=flatten(ent(orbital).build.prerequisites)[0], tier=tech(need)?.tier, needPoints=td.civilian.research_tiers[tier].required_research_points;
 const minus=free-needPoints*cost(labs.civilian)-cost(orbital);
 const noStart=free-(['_factory_capital','_factory_frigate'].map(t=>p.structures.find(k=>k.endsWith(t))).filter(k=>!ships.includes(k)).reduce((a,k)=>a+cost(k),0));
 const chosen=cfg.starting_exotics.reduce((o,t)=>(o[t.exotic_type]=t.count,o),{});
 eco.push({Faction,Monde:type,Population:time,Commerce:starting.commerce,Mines:starting.mining,Logistique:starting.logistics,Bases_C_M_K:rate(origin),Pistes_C_M_K:rate(prod),Composants_directs_C_M_K:rate(addRates(comp,{})),Crédits_s:round(net.credits,3),Métal_s:round(net.metal,3),Cristal_s:round(net.crystal,3),Valeur_initiale_60s:rate(addRates(cfg.starting_assets,net,60)),Plafond_fixe:p.max_supply.levels[0].max_supply,En_service_ou_en_route:sum(ships.map(t=>ent(t).build?.supply_cost||0)),Places_piste:pt.logistics[starting.logistics].max_civilian_structure_slots,Places_mère:h.levels[0].modifier_values.max_civilian_structure_slots.additive,Structures_civiles:exempt,Places_libres:free,Places_après_chantiers_de_base:noStart,Source:at(nat,'"starting_track_levels"'),Mode:at(entry('normal_start_mode','start_mode'),'"'+id+'"')});
 exos.push({Faction,Usine:orbital,Slots_usine:cost(orbital),Palier_civil:tier,Points_civils:needPoints,Places_labo:cost(labs.civilian),Places_libres_normales:free,Solde_si_une_seule_planète:minus,Solde_avec_les_deux_chantiers:minus-free+noStart,Déblocage:need,Rang_IA:p.ai.research_priorities.indexOf(need)+1||'',Recherche_s:tech(need).research_time,Construction_s:ent(orbital).build.build_time,Ultime:exoTech,Palier_ultime:tech(exoTech).tier,Domaine:tech(exoTech).domain,Rang_IA_ultime:p.ai.research_priorities.indexOf(exoTech)+1||'',Don_ultime:tech(exoTech).windfall?.exotics_given?.find(t=>t.exotic_type==='ultimate')?.count||0,Production_ultime_s:exotic.ultimate.factory_build_time,Prix_ultime:price(exotic.ultimate.factory_build_price),Source:at(entry(orbital),'"slots_required"'),Source_ultime:at(nat,'"'+exoTech+'"',nat.raw.split('\n').findIndex(l=>l.includes('"buildable_exotics"')))});
 const civilItems=[];
 for(const it of p.planet_components){
  const v=ent(it,'unit_item'),g=v.planet_type_groups?.find(g=>g.planet_types.includes(type));
  const points=v.planet_modifiers?.find(m=>m.modifier_type==='civilian_research_points'&&m.value_behavior==='additive')?.values?.[0]||0;
  if(g&&points&&!flatten(g.build_prerequisites).length&&!flatten(v.build_prerequisites).length)civilItems.push({it,points});
 }
 Object.assign(eco.at(-1),{Logistique_demandée:requested,Hypothèse:requested===starting.logistics?'indice défini':'projection au seul indice défini, repli du jeu inconnu'});
 const componentSlots=Math.max(0,pt.logistics[starting.logistics].max_planet_component_slots-h.starting_planet_components.length);
 const best=civilItems.sort((a,b)=>b.points-a.points).slice(0,componentSlots);
 const gained=Math.min(needPoints,sum(best.map(t=>t.points))),required=needPoints-gained;
 const freeAfterItems=noStart-required*cost(labs.civilian)-cost(orbital);
 const expansion=pt.logistics.findIndex((t,k)=>k>=starting.logistics&&freeAfterItems+t.max_civilian_structure_slots>=pt.logistics[starting.logistics].max_civilian_structure_slots);
 Object.assign(exos.at(-1),{Équipements_civils_sans_recherche:best.map(t=>t.it),Points_utiles:gained,Emplacements_objets_initialement_libres:componentSlots,Solde_avec_équipement_et_chantiers:freeAfterItems,Logistique_minimale_selon_ce_scénario:expansion>=0?expansion:'autres mondes ou bonus requis'});
 for(const type of p.planet_types.filter(o=>o.can_ever_be_colonized)){
  const s=type.tracks;
  if(!s.commerce?.length||!s.mining?.length)continue;
  for(let k=0;k<Math.max(s.commerce.length,s.mining.length);k++){
   const j=Math.min(k,s.commerce.length-1),m=Math.min(k,s.mining.length-1),z=getProd(s,j,m,200);
   worlds.push({Faction,Type:type.planet_type,Indice:k,Niveau_commerce:j,Niveau_mines:m,Population_test:200,Crédits_s:round(z.credits,4),Métal_s:round(z.metal,4),Cristal_s:round(z.crystal,4),Niveaux_max:k===Math.max(s.commerce.length,s.mining.length)-1,Source:at(nat,'"planet_type": "'+type.planet_type+'"')});
  }
 }
 for(const [d,domain] of Object.entries(td))for(const [j,t] of domain.research_tiers.entries()){
  const l=lab(d),n=t.required_research_points;
  tiers.push({Faction,Domaine:d,Palier:j,Points:n,Places_par_labo:l.structure.slots_required,Places_si_laboratoires_seuls:n*l.structure.slots_required,Acquisition_s:t.acquire_time,Prix:price(t.price),Exotiques:rares([t]),Modificateurs:t.player_modifiers,Source:at(nat,'"'+d+'"',nat.raw.split('\n').findIndex(l=>l.includes('"research_domains"')))});
 }
 for(const [j,t] of p.max_supply.levels.entries())caps.push({Faction,Indice:j,Maximum_déclaré:t.max_supply,Recherche:flatten(t.prerequisites),Source:at(nat,'"max_supply": '+t.max_supply,nat.raw.split('\n').findIndex(l=>l.includes('"max_supply"')))});
 const titans=p.buildable_units.filter(k=>ent(k).build?.build_kind==='titan'),yard=p.structures.find(t=>t.endsWith('_factory_titan'));
 assert.ok(titans.length&&yard,Faction);
 for(const uid of titans){
  for(const plan of ['déclaré',...(i===5?['deux branches imposées par hypothèse']:[]),...(i===4?['raffinage sur la Ruche']:[])]){
   const item='wraith_item_mobile_exotic_factory',mobile=plan.startsWith('raffinage');
   const tested={Faction,ID:uid,Scénario:plan}, ship=ent(uid), y=ent(yard), rf=mobile?ent(item,'unit_item'):ent(orbital).build;
   const need=new Set(), pending=new Set();
   function add(t){
    if(need.has(t))return;assert.ok(rs.includes(t)&&!pending.has(t),t);pending.add(t);
    flatten(tech(t).prerequisites).forEach(add);
    pending.delete(t);need.add(t);
   }
   flatten(ship.build.prerequisites).forEach(add);let shipOnly=Array.from(need);
   const groups=y.build.prerequisites||[];
   const admitted=groups.some(g=>g.every(t=>need.has(t)));
   if(groups.length>1)assert.ok(admitted);
   if(!admitted||plan.startsWith('deux branches'))flatten(groups).forEach(add);
   const military=[...need], extra=military.filter(k=>!shipOnly.includes(k));
   const objects=()=>[...need].map(tech);
   const basic=[...objects(),ship.build,y.build];
   const p0=rares(basic).ultimate;
   flatten(mobile?rf.build_prerequisites:rf.prerequisites).forEach(add);
   if(p0>0)add(exoTech);
   const tx=objects(), bills=[...tx,rf,y.build,ship.build], parts=[...need].map(k=>({type:'recherche',id:k,value:tech(k)}));
   const points={}, timeBy={}, tierReq={},scope=[];
   for(const [d,domain] of Object.entries(td)){
    const z=tx.filter(t=>t.domain===d),max=Math.max(-1,...z.map(t=>t.tier));
    const needed=domain.research_tiers.slice(0,max+1);
    const n=needed.at(-1)?.required_research_points||0;
    tierReq[d]=max;points[d]=n;timeBy[d]=sum(needed.map(t=>t.acquire_time))+sum(z.map(t=>t.research_time));
    const labDef=lab(d);
    assert.equal(labDef.research_provider.provided_research_points[d],1);
    bills.push(...needed,...Array(n).fill(labDef.build));
    for(const [i,v] of needed.entries())parts.push({type:'palier',id:d+' '+i,value:v});
    if(n)parts.push({type:'laboratoire',id:labs[d],value:labDef.build,n});
   }
   const needEx=rares(bills), given={...chosen};
   for(const t of tx)for(const e of t.windfall?.exotics_given||[])given[e.exotic_type]=(given[e.exotic_type]||0)+e.count;
   let extras=0,extraSecs=0;
   for(const code of types){
    const c=exotic[code],n=Math.max(0,needEx[code]-(given[code]||0));if(!n)continue;
    const cost={price:c.factory_build_price,build_time:c.factory_build_time};
    bills.push(...Array(n).fill(cost));extras+=n;extraSecs+=n*c.factory_build_time;
    parts.push({type:'raffinage',id:code,n,value:cost});
   }
   parts.push({type:'industrie',id:mobile?item:orbital,value:rf},{type:'chantier',id:yard,value:y.build},{type:'unité',id:uid,value:ship.build});
   const amount=bill(bills);
   for(const k of stocks)assert.equal(amount[k],sum(parts.map(t=>(t.n||1)*(t.value?.price?.[k]||0))));
   for(const v of parts){const t=v.value;ledgers.push({...tested,Poste:v.type,Objet:v.id,Nombre:v.n||1,Prix_unitaire:price(t.price),Temps_unitaire_s:t.build_time??t.research_time??t.acquire_time,Exotiques_unitaires:t.exotic_price||[]})}
   routes.push({...tested,Prérequis_unité:flatten(ship.build.prerequisites),Chantier:yard,Branche_ajoutée_par_chantier:extra,Recherches_unité_et_chantier:military.length,Sujets_unité_et_chantier_s:sum(military.map(t=>tech(t).research_time)),Construction_s:ship.build.build_time,Ultimes_unité_et_chantier:p0,Chaîne_industrielle:[...need],Palier_civil:tierReq.civilian,Palier_militaire:tierReq.military,Points_civils:points.civilian,Points_militaires:points.military,Emplacements_laboratoires:points.civilian*cost(labs.civilian)+points.military*cost(labs.military),Sujets_et_paliers_civils_s:timeBy.civilian,Sujets_et_paliers_militaires_s:timeBy.military,Ultimes_brutes:needEx.ultimate,Ultimes_reçues:given.ultimate||0,Ultimes_à_raffiner:Math.max(0,needEx.ultimate-(given.ultimate||0)),Tous_exotiques_à_raffiner:extras,Travail_raffinerie_s:extraSecs,Crédits:amount.credits,Métal:amount.metal,Cristal:amount.crystal,Source:at(entry(uid),'"prerequisites"'),Source_chantier:at(entry(yard),'"prerequisites"')});
  }
 }
}
const p=player('sgr_wraith'),bonus=p.research.research_subjects.flatMap(k=>ent(k,'research_subject')?.empire_modifiers||[]).filter(t=>t.modifier_type==='max_supply');
const byType=k=>sum(bonus.filter(t=>t.value_behavior===k).map(t=>t.value));
const extra=id=>ent(id,'unit_item').player_modifiers.empire_modifiers.find(k=>k.modifier_type==='max_supply')?.value;
const factor=ent('wraith_colonize','action_data_source').action_values.find(k=>k.action_value_id==='wraith_planet_supply_value').action_value.values[0];
const prov=ent('wraith_research_starting_space_faring_race','research_subject').buff_providers.find(k=>k.buff==='wraith_colonize_on_planet');
assert.equal(prov.action_data_source,'wraith_colonize');
assert.ok(entry(prov.buff,'buff').raw.includes('wraith_planet_supply_modifier'));
assert.ok(!entry('wraith_capital_hiveship_colonize','buff').raw.includes('wraith_planet_supply_modifier'));
const pm=starter('sgr_wraith').home_planet.home_planet_starting_population[0];
const parPoint=ent('wraith_colonize','action_data_source').action_values.find(k=>k.action_value_id==='wraith_planet_level_count').action_value.values[0];
for(const [size,n] of [5,10,20,30].entries())for(const pop of [100,200,300])for(const fraction of [0,.25,.5,1]){
 const colonies=n-1,eq=Math.floor(colonies*fraction),base=p.max_supply.levels[0].max_supply+extra('wraith_item_planet_origin_planet'),gain=byType('additive'),scalar=byType('scalar');
 const hunt=(colonies*pop+pm)*factor*parPoint,stasis=extra('wraith_item_planet_stasis_chambers')*eq,cloning=extra('wraith_item_planet_zpm_cloning_facility')*eq;
 wraith.push({Mondes:n,Colonies_sous_effet:colonies,Population_mère:pm,Population_par_colonie:pop,Ravitaillement_par_habitant:factor*parPoint,Part_double_équipement_pct:100*fraction,Colonies_double_équipement:eq,Socle_et_origine:base,Recherches_fixes:gain,Chasse:hunt,Stase:stasis,Clonage:cloning,Multiplicateur:1+scalar,Projection:round((base+gain+hunt+stasis+cloning)*(1+scalar)),Hypothèse:'Mère comprise au niveau de population initial, colonies compatibles et toute la recherche. Addition puis bonus proportionnel. Borne de sensibilité, hors contraintes de place et de budget.'});
}
for(const [name,ar] of Object.entries({economie:eco,raffineries:exos,pistes_planetes:worlds,paliers:tiers,capacites_flotte:caps,itineraires_titans:routes,postes_titans:ledgers,ravitaillement_wraith:wraith}))csv(name,ar);
console.log('Production',eco.map(t=>[t.Faction,t.Crédits_s,t.Métal_s,t.Cristal_s,t.Places_libres].join(' ')).join(' / '));
console.log('Routes',routes.map(t=>[t.ID,t.Scénario,t.Recherches_unité_et_chantier,t.Sujets_unité_et_chantier_s,t.Ultimes_à_raffiner,t.Crédits].join(' ')).join('\n'));
