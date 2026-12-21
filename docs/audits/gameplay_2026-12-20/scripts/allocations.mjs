// Départ Avancé. Les lots sont analysés comme dotations et ne sont jamais exportés en fichiers de jeu.
import {ids,frIds,rows,entry,out,ent,at,lookup,csv,saveJson,round,avg,med,sum,uniq,count,group,price,starter,player,formation,fromOut} from './base.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv')), catalog=tab('unites'), budget=tab('departs_variantes');
const prototypes=fromOut('essais/listes_natives.json'), script=entry('advanced_start_mode','start_mode');
const series=[],details=[],forced=[],vtest=[],pool=[];
function inspect(o,Mode,Faction){
 if(!o||typeof o!=='object')return;
 if(o.options?.forced_leveled_up_ability){
  const k=o.options.forced_leveled_up_ability;
  const lists=ent(o.unit).abilities.flatMap(t=>t.abilities);
  forced.push({Mode,Faction,ID:o.unit,Imposée:k,Disponible:lists.includes(k),Source:at(entry(o.unit),k)});
 }
 for(const v of Object.values(o))inspect(v,Mode,Faction);
}
function remote(i){
 const h=starter(ids[i],'advanced').additional_starting_planets;
 return [...h.granted_planets_units_in_gravity_wells.required_units,...h.granted_planets_units_in_formations.flatMap(t=>t.required_units)].flatMap(t=>{
  assert.equal(t.count[0],t.count[1]);return Array(t.count[0]).fill(t.unit);
 });
}
const sentry=['tauri_orbital_defense_railgun','asurans_orbital_defense_beam','ori_orbital_defense_flame'];
const scouts=['tauri_scout','asurans_frigate_scout','ori_scout'];
const more=[
 {tauri_frigate_morpheus:8,tauri_frigate_tempest:4,tauri_cruiser_phoenix:3},
 {asurans_frigate_light:6,asurans_cruiser_mirus:5},
 {ori_frigate_knight:5,ori_cruiser_templar:4,ori_inquisitor:2}
];
const effort=keys=>sum(uniq(keys).map(k=>ent(k,'research_subject').research_time));
const value=ar=>sum(ar.map(k=>ent(k).build?.supply_cost||0));
const medianRef=med(budget.filter(t=>t.Mode==='advanced'&&+t.N_distinct_propre>0).map(t=>+t.Effort_variante_s));
for(const [i,id] of ids.entries()){
 const Faction=frIds[i],cfg=starter(id,'advanced'),home=formation(cfg),extra=cfg.additional_starting_planets;
 const fileStart=script.raw.split('\n').findIndex(l=>l.includes('"'+id+'"'));
 const subStart=script.raw.split('\n').findIndex((l,k)=>k>=fileStart&&l.includes('granted_planets_units_in_gravity_wells'));
 const p=player(id),members=new Set([...p.structures,...p.buildable_units,...p.buildable_strikecraft,p.structure_builder?.ship]);
 for(const m of ['basic','normal','quick','advanced'])inspect(starter(id,m),m,Faction);
 const native=prototypes.find(t=>t.mode==='advanced'&&t.doctrine===id).suggestion;
 const before=remote(i),nat=i===3?remote(2):i<5?before:[id.slice(4)+'_orbital_lab_civilian',id.slice(4)+'_orbital_lab_military',sentry[i-5],scouts[i-5],scouts[i-5]];
 const extras=i<5?[]:Object.entries(more[i-5]).flatMap(([k,n])=>Array(n).fill(k));
 for(const k of uniq(before))details.push({Faction,ID:k,Quantité:before.filter(v=>v===k).length,Dans_liste:members.has(k),Monde:'Chaque colonie accordée',Statut:members.has(k)?'natif':'absent du catalogue de cette faction',Source:at(script,'"'+k+'"',subStart)});
 assert.ok([...nat,...extras].every(k=>members.has(k)));
 const changed=uniq([...nat,...extras].filter(k=>!before.includes(k)));
 const missing=changed.flatMap(k=>ent(k).build.prerequisites?.flat()||[]).filter(k=>!native.includes(k));
 assert.equal(missing.length,0);
 const startTech=cfg.starting_research.starting_research_subjects;
 // L'effort du profil médian sert de borne de test sur les trois nouvelles factions.
 // Commencer par les prérequis, le ravitaillement, les mondes et les exotiques.
 const keep=new Set(), tech=k=>ent(k,'research_subject');
 const add=k=>{if(keep.has(k))return;assert.ok(native.includes(k));(tech(k).prerequisites||[]).flat().forEach(add);keep.add(k)};
 if(i<5)native.forEach(add);
 else{
  for(const k of native.filter(k=>/max_supply_|planet_unlock_(desert|ice|volcanic)|unlock_exotic_factory/.test(k)))add(k);
  for(const k of changed)(ent(k).build.prerequisites||[]).flat().forEach(add);
  for(;;){
   const feasible=native.filter(k=>!keep.has(k)&&(tech(k).prerequisites||[]).flat().every(r=>keep.has(r))&&effort([...keep,k])<=medianRef);
   if(!feasible.length)break;
   const byDomain=t=>effort([...keep].filter(k=>tech(k).domain===tech(t).domain));
   const pref=t=>byDomain(t)+tech(t).tier*500+(tech(t).player_modifiers?.empire_modifiers?.length?-25:0);
   const pick=feasible.sort((a,b)=>pref(a)-pref(b)||native.indexOf(a)-native.indexOf(b))[0];add(pick);
  }
  assert.ok(effort([...keep])<=medianRef);
 }
 assert.ok([...keep].every(k=>(tech(k).prerequisites||[]).flat().every(r=>keep.has(r))));
 const cost=(fleet,field)=>sum(fleet.map(k=>ent(k).build?.price?.[field]||0));
 const outlay=ar=>['credits','metal','crystal'].map(k=>cost(ar,k)).join('/');
 for(const variant of ['déclaré','recherches natives','colonies natives','dotation expérimentale']){
  const n=extra.count,arm=variant==='dotation expérimentale',cor=variant==='colonies natives'||arm;
  const bundle=cor?nat:before,origin=arm?[...home,...extras]:home,all=[...origin,...Array(n).fill(bundle).flat()];
  const researches=variant==='déclaré'?startTech:arm?[...keep]:native,own=uniq(researches.filter(k=>p.research.research_subjects.includes(k)));
  const bad=bundle.filter(k=>!members.has(k));
  const ex=arm?12:sum(cfg.starting_exotics.map(t=>t.count));
  const fleet=all.filter(k=>ent(k).build?.supply_cost>0);
  series.push({Faction,Variante:variant,Colonies:n,Rayon_sauts:extra.max_jumps,Dotation_étrangère_distincte:uniq(bad).length,Exemplaires_étrangers_si_complet:n*bad.length,
    Exotiques:ex,Technologies_natives:own.length,Temps_offert_s:effort(own),Coût_recherches_C_M_K:['credits','metal','crystal'].map(q=>sum(own.map(k=>tech(k).price?.[q]||0))).join('/'),
    Sujets_militaires:own.filter(k=>tech(k).domain==='military').length,Ravitaillement_origine:value(origin),Par_colonie:value(bundle),Total_théorique:value(all),Total_si_étrangers_ignorés:value(all.filter(k=>members.has(k))),
    Vaisseaux_C_M_K:outlay(fleet),Prix_catalogue_C_M_K:outlay(all),Bases:all.filter(k=>k.includes('starbase')).length,Chantiers:all.filter(k=>/factory_(capital|frigate)/.test(k)).length,Labos:all.filter(k=>k.includes('_lab_')).length,
    Colonie:count(bundle),Renforts_origine:arm?count(extras):{},Source:at(script,'"'+id+'"')});
  if(variant==='dotation expérimentale'||variant==='déclaré')pool.push({Faction,variant,flotte:fleet.filter(k=>members.has(k)),tech:own});
 }
 vtest.push({Faction,colonies:count(nat),ajouts:count(extras),recherches:[...keep],cible_si_modifié:medianRef,coût_s:effort([...keep]),écart_à_la_médiane_s:effort([...keep])-medianRef});
}
assert.ok(forced.every(t=>t.Disponible));assert.equal(details.filter(t=>!t.Dans_liste).length,20);
csv('dotations',series);csv('colonies_offertes',details);csv('capacites_imposees',forced);saveJson('essais/dotations_avancees.json',{série:vtest,arène:pool});
console.log('Capacités imposées',forced.length,'Médiane',medianRef,'s');
console.log(series.filter(t=>['déclaré','dotation expérimentale'].includes(t.Variante)).map(t=>[t.Faction,t.Total_théorique,t.Temps_offert_s,t.Vaisseaux_C_M_K]));
