import {ids,player,ent,starter,formation,price,at,entry,label,sum,uniq,count,saveJson,csv} from './base.mjs';
import {loadAllGameData} from '../../../../scripts/simulator/data_loader.mjs';
import assert from 'node:assert/strict';
const g=loadAllGameData();
const modes=['basic','normal','quick','advanced'];
const summary=[],errors=[],fix=[],pools=[],check=[],grants=[];
const get=id=>ent(id,'research_subject');
for(const f of ids){
 const p=player(f),rs=new Set(p.research.research_subjects), v=g.factions[f];
 const formal=starter(f);
 for(const mode of modes){
  const c=starter(f,mode),pref={Mode:mode,Faction:label(f)},seq=c.starting_research?.starting_research_subjects||[];
  const other=seq.filter(t=>!rs.has(t)), dupe=seq.filter((t,i)=>seq.indexOf(t)!==i);
  const h=c.home_planet, tracks=h.home_planet_track_levels||p.home_planet.starting_track_levels;
  const techPre=t=>get(t)?.prerequisites?.flat()||[];
  const orphan=seq.filter(t=>rs.has(t)).flatMap(t=>techPre(t).filter(k=>!seq.includes(k)).map(k=>[k,t]));
  const fil=entry(mode+'_start_mode','start_mode');
  const start=fil.raw.split('\n').findIndex(l=>l.includes('"'+f+'"'));
  const all=formation(c);
  const supply=sum(all.map(t=>ent(t)?.build?.supply_cost??0));
  const unknown=all.filter(t=>![...p.structures,...p.buildable_units,...p.buildable_strikecraft,p.structure_builder?.ship].includes(t));
  const exo=sum((c.starting_exotics||[]).map(o=>o.count));
  for(let i=0;i<seq.length;i++){
    const t=seq[i], l=get(t);
    const why=[!rs.has(t)&&'hors arbre',seq.indexOf(t)!==i&&'répétition',rs.has(t)&&techPre(t).some(k=>!seq.includes(k))&&'antécédent absent'].filter(Boolean).join(' + ');
    const proof={...pref,Position:i+1,Sujet:t,Palier:l?.tier,Statut:why||'membre',Parents_absents:techPre(t).filter(k=>!seq.includes(k)),Source_configuration:at(fil,'"'+f+'"'),Premiere_occurrence:at(fil,'"'+t+'"',start)};
    grants.push(proof); if(why)errors.push(proof);
  }
  const eligible=seq.filter(t=>rs.has(t)), value=ar=>sum(uniq(ar).map(t=>get(t)?.research_time||0));
  const cap=ar=>Math.max(...p.max_supply.levels.filter(l=>(l.prerequisites||[]).flat().every(r=>ar.includes(r))).map(l=>l.max_supply));
  summary.push({...pref,Actifs_C_M_K:price(c.starting_assets),Exotiques:exo,Population:h.home_planet_starting_population,Commerce:tracks.commerce??0,Mines:tracks.mining??0,Logistique:tracks.logistics??0,Planetes_en_plus:c.additional_starting_planets?.count??0,Arrivee_s:h.starting_units_in_hyperspace_duration??0,Capital_gratuit:c.free_starting_capital_ship??'non précisé',Jeton_joueur:p.starting_free_unit_build_kinds||[],Ravitaillement_aligne_min:supply,Ravitaillement_aligné_max:sum([...(h.starting_units_in_formations||[]),h.starting_units_in_hyperspace,h.starting_units_in_gravity_well].flatMap(t=>(t?.required_units||[]).map(o=>(o.count?.[1]??o.count?.[0]??o.count??1)*(ent(o.unit??o)?.build?.supply_cost??0)))),Composition:count(all),Inconnues:unknown,Recherches:seq.length,Arbre_distinct:uniq(eligible).length,Hors_arbre:other.length,Doublons:dupe,Parents_absents:orphan.map(t=>t.join(' < ')),Temps_propre_s:value(eligible),Plafond_fixe_hors_bonus:cap(eligible),Source:at(fil,'"'+f+'"')});
  if(!['quick','advanced'].includes(mode))continue;
  const next=new Set(), locked=[];
  function add(t){
   if(next.has(t))return true;
   const o=get(t);
   if(!rs.has(t)||!o)return false;
   if(!techPre(t).every(add))return false;
   next.add(t);return true;
  }
  let rule='Conserver les sujets du peuple, dédupliquer et ajouter les antécédents explicites';
  if(other.length===0)seq.forEach(add);
  else if(mode==='quick'){
   const prefix=f.slice(4)+'_research_';
   for(const k of ['max_supply_0','planet_unlock_desert','planet_unlock_ice','planet_unlock_volcanic'])assert.ok(add(prefix+k));
   rule='Quatre sujets natifs T0, ravitaillement 0 et colonisation désert, glace, volcanique';
  }else{
   rule='Sujets natifs T0 et T1 hors options, produits et alliances conditionnels, avec leurs antécédents';
   for(const k of rs){
    const t=get(k);
    if(t.tier>1)continue;
    if(t.required_product||t.simulation_option_is_active||t.npc_alliance)locked.push(k);
    else add(k);
   }
  }
  const modified=[...next];
  assert.ok(modified.every(t=>rs.has(t)&&techPre(t).every(k=>next.has(k))));
  assert.ok(!modified.length||modified.every(t=>get(t).tier<=(mode==='quick'?1:2)));
  if(other.length)assert.ok(cap(modified)>cap(eligible));
  const rec={...pref,Regle:rule,N_avant:seq.length,N_distinct_propre:uniq(eligible).length,N_variante:modified.length,Ravitaillement_par_paliers_avant:cap(eligible),Ravitaillement_par_paliers_apres:cap(modified),Effort_propre_avant_s:value(eligible),Effort_variante_s:value(modified),Ajouts:modified.filter(t=>!seq.includes(t)),Retraits:other,Conditionnels_ignores:locked,Erreurs_apres:0};
  check.push(rec);
  fix.push({mode,doctrine:f,suggestion:modified});
 }
 const fdef=formation(formal);const start=[...v.startCapUnits,...v.startStructures.map(t=>t.uid),...v.arrivals.map(j=>j.uid)];
 const active=fdef.filter(k=>!v.units[k]?.isScout&&!k.includes('scout'));
 const plus=start.filter(i=>!active.includes(i));
 pools.push({Faction:label(f),Reel_declare:count(fdef),Modele_natif_hors_éclaireurs:count(start),Absents_hors_éclaireurs:count(active.filter(i=>!start.includes(i))),Ajout_jeton:plus,Arrivees:v.arrivals,Éclaireurs_en_ravitaillement:v.extraSupply,Pop_normale:formal.home_planet.home_planet_starting_population,Pop_simulee:v.initial.pop,Exotiques_declares:sum(formal.starting_exotics.map(x=>x.count)),Exotiques_simules:sum(Object.values(v.initExo)),Depart_recherche:formal.starting_research.starting_research_subjects,Depart_recherche_simule:v.starterTech});
}
csv('departs',summary);csv('attributions',grants);csv('departs_anomalies',errors,Object.keys(grants[0]));csv('departs_variantes',check);csv('ouvertures_simulees',pools);
saveJson('essais/listes_natives.json',fix);
console.log('32 configurations',sum(summary.map(r=>r.Hors_arbre)),sum(summary.map(r=>r.Doublons.length)),sum(summary.map(r=>r.Parents_absents.length)));
console.table(check.map(x=>[x.Mode,x.Faction,x.N_avant,x.N_distinct_propre,x.N_variante,x.Ravitaillement_par_paliers_avant,x.Ravitaillement_par_paliers_apres,x.Effort_variante_s]));
