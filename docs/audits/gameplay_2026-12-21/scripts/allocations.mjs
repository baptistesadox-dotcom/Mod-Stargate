// Départ Avancé. Les lots sont analysés comme dotations et ne sont jamais exportés en fichiers de jeu.
import {ids,frIds,rows,entry,out,ent,at,lookup,csv,saveJson,round,avg,med,sum,uniq,count,group,price,starter,player,formation,fromOut} from './base.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv')), catalog=tab('unites'), budget=tab('departs_variantes');
const prototypes=fromOut('essais/listes_natives.json'), script=entry('advanced_start_mode','start_mode');
const series=[],details=[],forced=[],vtest=[],pool=[],indices=[],slots=[];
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
const value=ar=>sum(ar.map(k=>ent(k).build?.supply_cost||0));
for(const [i,id] of ids.entries()){
 const Faction=frIds[i],p=player(id),tp=p.home_planet.random_fixture_filling.includes('swamp')?'swamp':'terran',h=p.home_planet.levels[0].modifier_values;
 const members=new Set([...p.structures,...p.buildable_units,...p.buildable_strikecraft,p.structure_builder?.ship]);
 const priceFleet=ar=>['credits','metal','crystal'].map(k=>sum(ar.map(t=>ent(t).build?.price?.[k]||0))).join('/');
 function inspectLevels(Mode,type,t,source,fleet,home=true){
  const pt=p.planet_types.find(q=>q.planet_type===type);
  assert.ok(pt?.can_ever_be_colonized,type+id);
  const proper={};
  const pref={Mode,Faction,Type:type,Origine:home?'monde mère':'colonie'};
  const d=entry(id,'player'),from=d.raw.split('\n').findIndex(v=>v.includes('"planet_type": "'+type+'"'));
  for(const [k,v] of Object.entries(t)){
   const a=pt.tracks[k]||[],l=a.length-1;
   if(!a.length&&!v)continue;
   const good=v>=0&&v<=l;
   proper[k]=a[Math.max(0,Math.min(v,l))];
   indices.push({...pref,Piste:k,Demandé:v,Dernier_niveau:l,Valide:good,Variante_bornée:good?v:l,Effet_au_niveau_borné:good?'':proper[k],Source:source,Piste_source:at(d,'"'+k+'": [',Math.max(0,from))});
  }
  if(Mode==='profil')return;
  const s=(type)=>sum(fleet.map(t=>ent(t).structure).filter(t=>t?.slot_type===type).map(t=>t.slots_required||0));
  const places=(v,k)=>(v?.[k]||0)+(home?h[k]?.additive||0:0);
  const a=places(proper.logistics,'max_civilian_structure_slots'),b=places(proper.defense,'max_military_structure_slots');
  const civ=s('civilian'),mil=s('military');
  slots.push({...pref,Civil_disponible:a,Civil_demandé:civ,Solde_civil:a-civ,Défense_disponible:b,Défense_demandée:mil,Solde_défense:b-mil,Déficit:civ>a||mil>b,Base:'Pistes bornées et bonus mère. Structures offertes comptées à leur coût normal. Hors effets des recherches et composants.',Source:source});
 }
 inspectLevels('profil',tp,p.home_planet.starting_track_levels,at(entry(id,'player'),'"starting_track_levels"'),[]);
 for(const Mode of ['basic','normal','quick','advanced']){
  const c=starter(id,Mode),d=entry(Mode+'_start_mode','start_mode');
  const start=d.raw.split('\n').findIndex(l=>l.includes('"'+id+'"'));
  const all=formation(c),tech=c.starting_research?.starting_research_subjects||[];
  inspect(c,Mode,Faction);
  inspectLevels(Mode,tp,c.home_planet.home_planet_track_levels||p.home_planet.starting_track_levels,at(d,'"home_planet_track_levels"',start),all);
  const extra=c.additional_starting_planets,more=extra?.count?remote(i):[],n=extra?.count||0;
  if(n){
   assert.equal(Mode,'advanced');
   for(const g of extra.allowed_planet_types)inspectLevels(Mode,g.planet_type,extra.starting_planet_track_levels,at(d,'"starting_planet_track_levels"',start),more,false);
   const from=d.raw.split('\n').findIndex((l,k)=>k>=start&&l.includes('granted_planets_units_in_gravity_wells'));
   for(const k of uniq(more))details.push({Faction,ID:k,Quantité:more.filter(v=>v===k).length,Dans_liste:members.has(k),Monde:'Chaque colonie accordée',Statut:members.has(k)?'natif':'absent du catalogue de cette faction',Source:at(d,'"'+k+'"',from)});
  }
  pool.push({Mode,Faction,tech,home:all,extra:more,n});
  for(let colonies=0;colonies<=n;colonies++){
   const ar=[...all,...Array(colonies).fill(more).flat()];
   const allowed=slots.filter(t=>t.Faction===Faction&&t.Mode===Mode&&t.Origine==='colonie');
   const startMax=Math.max(...p.max_supply.levels.filter(l=>(l.prerequisites||[]).flat().every(r=>tech.includes(r))).map(l=>l.max_supply));
   const score=value(ar);
   series.push({Mode,Faction,Colonies:colonies,Max_colonies:n,Distance_max_sauts:extra?.max_jumps,Types_admis:allowed.length,Types_avec_déficit_brut:allowed.filter(x=>x.Déficit).length,Dotation_mère:value(all),Par_colonie:value(more),Ravitaillement_total:score,Base_hors_bonus:startMax,Solde_hors_bonus:startMax-score,Prix_reproduction_partiel:priceFleet(ar),Hors_catalogue:uniq(ar.filter(k=>!members.has(k))),Composition:count(ar),Jeton:p.starting_free_unit_build_kinds||[],Source:at(d,'"'+id+'"')});
  }
 }
}
csv('attributions_colonies',details);csv('capacites_forcees',forced);csv('dotations',series);
csv('indices_departs',indices);csv('places_departs',slots);
csv('indices_hors_piste',indices.filter(r=>!r.Valide),Object.keys(indices[0]));
const bilan={configurations:pool.length,colonies:details.length,hors_liste:details.filter(x=>!x.Dans_liste).length,forces:forced.length,forces_inconnues:forced.filter(x=>!x.Disponible).length,niveaux:indices.length,depassements:indices.filter(r=>!r.Valide).map(t=>[t.Faction,t.Mode,t.Type,t.Piste,t.Demandé,t.Dernier_niveau]),deficit:count(slots.filter(t=>t.Déficit).map(t=>t.Origine+' '+t.Faction))};
saveJson('essais/dotations_avancees.json',{bilan,arène:pool});console.log(bilan);
