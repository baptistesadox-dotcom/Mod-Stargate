// Axe 6 : départs, économie, ravitaillement, victoires de faction.
import * as b from './base.mjs';
const {ent,list,flat,sum,round,uniq}=b;
const start=[],vic=[],eco=[];
const cnt=c=>Array.isArray(c)?c[0]:c??1;
for(const mode of ['normal','quick','advanced','basic']){const s=ent(mode+'_start_mode','start_mode');
  for(const f of b.factions){const c=s.faction_configurations.find(x=>x.player_definition_id===f);if(!c){start.push({Mode:mode,Faction:b.label[f],Absent:true});continue}
    const units=[];const add=(x,k)=>list(x).forEach(g=>list(g?.required_units).forEach(u=>units.push([k,u.unit??u,cnt(u.count)])));
    const hp=c.home_planet||{};add(hp.starting_units_in_formations,'formation');add(hp.starting_units_in_hyperspace,'hyper');add(hp.starting_units_in_gravity_well,'puits');
    const ships=units.filter(([,u])=>ent(u)?.build?.supply_cost);
    start.push({Mode:mode,Faction:b.label[f],Ressources:b.price(c.starting_assets||c.default_starting_assets||{}),Exotiques:b.exo(c.starting_exotics||c.default_starting_exotics),Unités:units.map(([,u,n])=>n+'×'+u),RavVaisseaux:sum(ships.map(([,u,n])=>n*ent(u).build.supply_cost)),ValeurVaisseaux:sum(ships.map(([,u,n])=>n*b.worth(ent(u).build.price))),ValeurStructures:sum(units.filter(([,u])=>!ent(u)?.build?.supply_cost).map(([,u,n])=>n*b.worth(ent(u)?.build?.price))),Recherches:list(c.starting_research_subjects||c.research_subjects||c.starting_research).length,ValeurRecherches:sum(flat(c.starting_research_subjects||c.research_subjects||c.starting_research).map(r=>b.worth(ent(r,'research_subject')?.price))),Pistes:hp.starting_track_levels,Composants:hp.starting_planet_components,CapitalGratuit:c.free_starting_capital_ship??c.starting_free_unit_build_kinds??'',Clés:Object.keys(c)})}}
b.csv('departs',start);
for(const f of b.factions){const p=b.player(f),v=p.factional_victory;if(!v){vic.push({Faction:b.label[f],Absent:true});continue}
  const it=ent(v.objective_unit_item,'unit_item');
  vic.push({Faction:b.label[f],Objectifs:v.objectives_required,CompteÀRebours:v.victory_countdown_in_seconds,Objet:v.objective_unit_item,Prix:b.price(it?.price),Exo:b.exo(it?.exotic_price),ExoTotal:b.exoN(it?.exotic_price)*v.objectives_required,ValeurTotale:b.worth(it?.price)*v.objectives_required,TempsObjet:it?.build_time,Hôte:v.objective_item_buildable_unit,Prérequis:flat(it?.build_prerequisites),Clés:Object.keys(v)})}
b.csv('victoires',vic);
console.log('--- départs');for(const s of start)console.log(s.Mode,s.Faction,s.Absent?'ABSENT':[s.Ressources,s.Exotiques,'rav '+s.RavVaisseaux,'val '+s.ValeurVaisseaux,'struct '+s.ValeurStructures,'rech '+s.Recherches+'/'+s.ValeurRecherches,JSON.stringify(s.Pistes),'comp '+list(s.Composants).length,'libre '+JSON.stringify(s.CapitalGratuit)].join(' | '));
console.log('--- exemple clés',start[0].Clés.join(','));
for(const s of start.filter(s=>s.Mode==='advanced'))console.log(s.Faction,s.Unités.join(', '));
console.log('--- victoires');for(const v of vic)console.log(Object.values(v).map(x=>Array.isArray(x)?x.join('+'):x).join(' | '));
// Ravitaillement
for(const f of b.factions){const p=b.player(f),L=p.max_supply.levels;const add=sum(b.load('cumul_recherches').filter(c=>c.f===f&&c.m.modifier_type==='max_supply'&&c.m.value_behavior==='additive').map(c=>c.m.value));const R=L.flatMap(l=>flat(l.prerequisites)).map(r=>ent(r,'research_subject'));
  const it=b.load('objets').filter(o=>o.Faction===b.label[f]&&o.Modificateurs.some(m=>/max_supply/.test(m))).map(o=>o.ID+' '+o.Modificateurs.find(m=>/max_supply/.test(m))+' '+o.Prix+' '+o.Exo+' '+o.Planètes.length+' mondes');
  eco.push({Faction:b.label[f],Paliers:L.map(l=>l.max_supply),PaliersRecherche:R.map(r=>'T'+r.tier),PrixRecherches:R.map(r=>b.price(r.price)),RechercheAdditive:add,Objets:it})}
b.csv('ravitaillement',eco);console.log('--- ravitaillement');for(const e of eco)console.log(Object.values(e).map(x=>Array.isArray(x)?x.join(' ; '):x).join(' | '));
