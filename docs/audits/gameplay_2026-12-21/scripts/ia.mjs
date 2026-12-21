// Confronter les décisions du simulateur aux prérequis, aux listes déclarées et aux budgets possibles.
import {raw,tailles,formats} from './lecture.mjs';
import {player,ids,frIds,rows,entry,out,ent,at,lookup,csv,saveJson,round,avg,med,sum,uniq,count,group,price} from './base.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv'));
const ai=lookup('uniforms/player_ai.uniforms'),def=ai.obj.research_labs;
const capacities=[],labItems=[],visits=[],plans=[],choices=[],pathways=[],stat=[],signal=[];
const list=tab('unites'), subjects=tab('recherches'),components=tab('composants');
const exos=tab('raffineries'),titan=tab('itineraires_titans').filter(t=>t.Scénario==='déclaré');
const perPlanet=Math.floor(def.labs_per_planet*def.military_lab_share), cap=Math.floor(def.labs_max*def.military_lab_share);
assert.equal(def.labs_max,52);assert.equal(cap,26);
const data=ids.map((k,f)=>{
 const p=player(k),lab=p.structures.find(x=>x.endsWith('_lab_military')),d=p.ai.priority_scheduler_overrides.entries;
 const Faction=frIds[f],req=p.research.research_domains.military.research_tiers.map(t=>t.required_research_points);
 const items=p.planet_components.map(oid=>[oid,ent(oid,'unit_item')]);
 const all=items.map(([id,it])=>{const ms=(it.planet_modifiers||[]).filter(t=>t.modifier_type==='military_research_points');if(!ms.length)return;
  const row=components.find(t=>t.Faction===Faction&&t.ID===id);
  const pts=ms[0].values[0],source=entry(id,'unit_item');
  const present=JSON.stringify(p.ai).includes('"'+id+'"');
  labItems.push({Faction,ID:id,Points:pts,Limite:it.max_count_on_unit,Mondes:row.Mondes,Coût:price(it.price),Temps_s:it.build_time,Prérequis:row.Prérequis,Conditions_monde:row.Prérequis_par_monde,Nommé_dans_IA:present,Valeur_IA:it.item_ai_valuation,Source:at(source,'"military_research_points"')});
  return {id,pts,present};
 }).filter(Boolean);
 const listed=all.filter(t=>t.present);
 const line=d.find(t=>t.id==='military_labs_floor'),doctrine=line?.doctrine||{};
 const missing=Math.max(0,req[4]-cap),similar=all.filter(t=>t.pts<=3&&!t.id.includes('irradiated')).sort((a,b)=>b.pts-a.pts)[0];
 const militaryTier=p.research.research_domains.military.research_tiers,tree=entry(k,'player');
 const maxTrack=Math.max(...p.planet_types.flatMap(t=>(t.tracks.research||[]).map(r=>r.military_research_points_per_population||0)));
 capacities.push({Faction,Part_militaire:def.military_lab_share,Plafond_global:def.labs_max,Quote_part:cap,Points_par_labo:ent(lab).research_provider.provided_research_points.military,Places_par_labo:ent(lab).structure.slots_required,Seuils:req,Plancher_priorité:line.priority,Plancher_maximum:doctrine.max_total,Cible_T4:req[4],Déficit_si_part_fixe:missing,Option_illustrative:similar?.id,Points_option:similar?.pts,Nombre_théorique:similar?Math.ceil(missing/similar.pts):null,Options_nommées_IA:listed.map(t=>t.id),Points_population_max:maxTrack,Source:at(tree,'"military_labs_floor"'),Réglage:at(ai,'"labs_max"')});
 for(const n of [3,5,8,10,12,15,17,20,30]){
  const labs=Math.min(def.labs_at_start+n*def.labs_per_planet,def.labs_max,n*def.labs_per_planet_cap);
  const points=Math.floor(labs*def.military_lab_share);
  const tier=pts=>req.findLastIndex(t=>t<=pts);
  for(const plan of ['laboratoires seuls','un objet sur un monde sur deux','un objet par monde']){
   const slots=plan==='laboratoires seuls'?0:plan==='un objet par monde'?n:Math.floor(n/2);
   const max=points+(similar?.pts||0)*slots;
   stat.push({Faction,Plan:plan,Mondes_éligibles:n,Laboratoires:labs,Militaires:points,Objets:slots,Points_totaux:max,Palier_atteignable:tier(max),Manque_T4:Math.max(0,req[4]-max),Hypothèse:'Sans astéroïdes, places disponibles, pas de bonus externe, équipement indiqué dans laboratoires.csv'});
  }
 }
 const ultimate=exos.find(t=>t.Faction===Faction).Ultime;
 const route=titan.filter(t=>t.Faction===Faction).map(row=>[row.ID,row.Chaîne_industrielle.split(' | ')]);
 const aid=uniq([...route.flatMap(x=>x[1]),ultimate]);
 for(const x of aid){const t=subjects.find(t=>t.ID===x&&t.Faction===Faction);signal.push({Faction,Recherche:x,Nom:t.Nom_FR,Palier:t.Palier,Phase:t.Branche,Durée_s:t.Durée_s,Rang_IA:t.Rang_IA,Titans:route.filter(([k,r])=>r.includes(x)).map(r=>r[0]),Est_ultime:x===ultimate,Source:t.Source})}
 return {ultimate,route,req,aid,eco:exos.find(t=>t.Faction===Faction).Déblocage};
});
csv('laboratoires',capacities);csv('points_planetaires',labItems);csv('scenarios_laboratoires',stat);csv('priorites_industrielles',signal);
const bucket=new Map();
for(const trial of ['actuel']){
 for(const race of raw(trial)){
  const {m,z,p}=race;
  for(const cell of p){
   const f=cell[0],d=data[f],s=new Set(cell[18]);
   const key=trial+'-'+f+'-'+m+'-'+z;
   const it=bucket.get(key)??{trial,f,m,z,n:0,industry:0,titans:0,unlocked:0,titanNoUnlock:0,titanNoRf:0,over:0,overMil:0,peak:[],mil:[],civ:[],t4:0,t4Excess:0,built:{},techs:{},supply:0,ships:0,observed:0,incident:0,metal:0,without:0,capLow:0,tempo:[],q:0};
   bucket.set(key,it);
   it.n++;it.industry+=+(cell[10]!=null);it.unlocked+=+s.has(d.ultimate);
   it.over+=+(cell[21]+cell[22]>def.labs_max);it.overMil+=+(cell[21]>cap);
   it.mil.push(cell[21]);it.civ.push(cell[22]);it.peak.push(cell[3]);
   if(cell[11]!=null){it.t4++;if(cell[21]+cell[22]>def.labs_max)it.t4Excess++}
   if(cell[6]>0){it.titans++;if(!s.has(d.ultimate))it.titanNoUnlock++;if(!cell[10])it.titanNoRf++}
   const sv=cell[16][1800],sv5=cell[16][300];
   if(sv){
    it.observed++;
    it.incident+=+(sv[3]<500&&sv[4]>=1500&&sv[5]>=1500);
    it.metal+=+(sv[4]<200&&sv[5]>1500);
    it.capLow+=+(sv[9]===0);
    it.without+=+(sv5&&sv5[1]===sv[1]);
   }
   for(const [id,n] of Object.entries(cell[17])){
    const h=it.built[id]??={n:0,occ:0,supply:ent(id).build?.supply_cost||0};
    h.n+=n;h.occ++;it.supply+=n*h.supply;it.ships+=n;
   }
   for(const k of d.aid)if(s.has(k))it.techs[k]=(it.techs[k]||0)+1;
  }
 }
}
const pct=(k,n)=>n?round(k*100/n):null;
for(const t of bucket.values()){
 const {f,trial,m,z,n}=t, Faction=frIds[f],d=data[f],arg={Essai:trial,Faction,Format:formats[m],Carte:tailles[z],N:n};
 visits.push({...arg,Usines:t.industry,Déblocages_ultime:t.unlocked,Ultime_pct:pct(t.unlocked,n),Titans:t.titans,Titans_sans_déblocage_ultime:t.titanNoUnlock,Titans_sans_usine_orbitale:t.titanNoRf,Labs_mil_médiane:med(t.mil),Labs_civ_médiane:med(t.civ),Plus_de_52_pct:pct(t.over,n),Plus_de_26_militaires_pct:pct(t.overMil,n),Techs_T4:t.t4,T4_avec_plus_de_52:t.t4Excess,Actifs_30_min:t.observed,Crédits_faibles_stocks_hauts_30min_pct:pct(t.incident,t.observed),Métal_faible_cristal_haut_30min_pct:pct(t.metal,t.observed),Sans_capital_30min_pct:pct(t.capLow,t.observed),Ravitaillement_identique_5_30min_pct:pct(t.without,t.observed)});
 for(const k of d.aid)plans.push({...arg,Recherche:k,Présence:t.techs[k]||0,Taux_pct:pct(t.techs[k]||0,n),Ultime:k===d.ultimate});
 for(const u of list.filter(o=>o.Faction===Faction&&o.Origine==='construction')){
  const h=t.built[u.ID]||{occ:0,n:0,supply:+u.Ravitaillement};
  choices.push({...arg,ID:u.ID,Nom:u.Nom_FR,Type:u.Type,Présence:h.occ,Fréquence_pct:pct(h.occ,n),Unités:h.n,Part_du_nombre_pct:pct(h.n,t.ships),Ravitaillement:h.supply*h.n,Part_du_ravitaillement_pct:pct(h.supply*h.n,t.supply),Total_flottes_construites:t.supply});
 }
}
csv('decisions',visits);csv('decisions_industrie',plans);csv('recrutement',choices);
const values=visits.filter(t=>t.Essai==='actuel');
const summarise=ar=>Object.fromEntries(['N','Titans','Titans_sans_déblocage_ultime','Titans_sans_usine_orbitale','Techs_T4','T4_avec_plus_de_52'].map(k=>[k,sum(ar.map(t=>t[k]))]));
const summary={tous:summarise(values),par_peuple:Object.fromEntries(frIds.map(k=>[k,summarise(values.filter(t=>t.Faction===k))]))};
saveJson('donnees/bilan_ia.json',summary);console.log(summary.tous);
