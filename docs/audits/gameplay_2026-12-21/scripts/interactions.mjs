// Examen des effets indirects. Le parcours s'arrête aux références de conditions et ne les compte pas comme un effet produit.
import {ids,frIds,rows,entry,out,ent,at,lookup,csv,saveJson,round,avg,med,sum,uniq,count,group,price} from './base.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv')), abilities=tab('capacites').filter(t=>frIds.includes(t.Faction));
const common=lookup('uniforms/target_filter.uniforms');
const fs=tab('filtres').map(t=>{
 const c=common.obj.common_target_filters.find(k=>k.target_filter_id===t.Filtre);
 const local=t.Local==='true', found=local||!!c;
 return {...t,Résolu:found,Origine:local?'locale':c?'commune':'à vérifier',Source_effective:local?t.Source:at(common,t.Filtre),Portée_effective:local?t.Définition:c?.target_filter};
});
assert.ok(fs.every(t=>t.Résolu));csv('filtres_resolus',fs);
const controls=[];
function check(id,type,spec,needle,test,verdict,explanation,procedure){
 const obj=entry(id,type),a=abilities.find(t=>t.ID===id);
 assert.ok(obj.raw.includes(needle),id+': '+needle);
 assert.ok(test(obj.obj,obj.raw),id);
 controls.push({Faction:a?.Faction,ID:id,Point:spec,Statut:verdict,Preuve:at(obj,needle),Conclusion:explanation,Essai:procedure});
}
check('ancients_frigate_light_triage','ability','Seuil automatique','percentage_missing_threshold',(d,s)=>s.includes('weapon_has_target')&&s.includes('0.1')&&abilities.find(k=>k.ID==='ancients_frigate_light_triage').Description_FR.includes('90 %'),'confirmé','La condition exige une arme avec cible et 10 % de coque manquante. Les 90 % restants annoncés concordent.','Avec une cible et le lancement automatique, descendre à 91, 89 puis 74 % de coque. Répéter sans cible.');
check('ancients_ability_destiny_solar_recharge','ability','Seuil automatique','percentage_missing_threshold',(d,s)=>s.includes('0.35'),'confirmé','35 % de bouclier perdu est bien le seuil.','Déclencher à 34 puis 36 % de perte, en comparant planète et étoile.');
check('ancients_item_planet_antarctica_outpost','unit_item','Pertes par bombardement','bombing_population_damage_taken',d=>d.planet_modifiers.find(k=>k.modifier_type==='bombing_population_damage_taken').values[0]===-.3,'précision utile','Réduction de 30 % des pertes de population. Ne pas promettre autant pour les PV de la planète.','Rejouer les mêmes tirs avec et sans l’objet. Relever population et PV séparément.');
check('asgard_item_planet_hala_projector','action_data_source','Seuil du soin','percentage_missing_threshold',d=>d.target_filters.find(t=>t.target_filter_id==='sgr86_hala_aid').target_filter.constraints[0].percentage_missing_threshold===.25,'confirmé','Le filtre du soin exige 25 % de bouclier manquant et certaines classes alliées.','Placer deux croiseurs à 24 et 26 % de perte et une frégate à 30 %. Mesurer la restauration.');
check('asgard_ability_capital_shield_regeneration','ability','Seuils automatiques','percentage_missing_threshold',(d,s)=>s.includes('0.9')&&s.includes('0.2'),'confirmé','Les conditions expriment 90 et 20 % de boucliers manquants, soit 10 et 80 % restants.','Comparer en combat et hors combat, au-dessus et en dessous de 100 antimatières.');
for(const suff of ['','_capital']){
 const id='asurans_ability_seize_control'+suff, b='asurans_buff_seize_control'+suff;
 check(id,'action_data_source','Réserve de flotte','per_build_or_virtual_supply',(d,s)=>d.target_filters[0].target_filter.unit_types.includes('capital_ship')===!!suff&&s.includes('current_spawner'),'condition présente','Le coût se calcule sur la cible au moment du transfert. Les types admis sont '+ent(id,'action_data_source').target_filters[0].target_filter.unit_types.join(', ')+'.','Rejouer à ravitaillement libre égal au coût puis inférieur d’une place. Épuiser la coque en cours d’effet, puis survivre au-delà.');
 const e=entry(b,'buff');
 assert.ok(e.raw.includes('on_current_spawner_try_make_dead')&&e.raw.includes('player_has_available_supply')&&e.raw.includes('sgr86_resistance'));
 controls.at(-1).Preuve+=' | '+at(e,'player_has_available_supply')+' | '+at(e,'on_current_spawner_try_make_dead');
}
check('sgr_ability_arg_disruptor','action_data_source','Cibles du bonus','sgr86_blocks',(d,s)=>[...s.matchAll(/"unit_definition":\s*"asurans_replicator_/g)].length===7,'choix de conception','Le bonus de 120 se limite à sept identifiants. Il ne couvre ni tout le peuple asuran ni les vaisseaux capturés d’une autre classe.','Tirer sur un croiseur réplicateur, une Aurore asurane et une coque assimilée. Relever la variation du blindage puis de la coque.');
check('ori_ability_origin_aura','action_data_source','Effet de groupe','origin_ally_shield_bonus',(d,s)=>s.includes('origin_enemy_dmg_debuff')&&ent('ori_ability_origin_aura_on_ally','buff').stacking_limit.stacking_limit==='fixed_one','condition présente','Les deux filtres englobent les escadrilles. Le bonus allié a une limite de un.','Comparer un puis deux Prieurs, à 6 400 et à 6 600 de distance. Attendre la fin de l’effet en quittant le rayon.');
controls.at(-1).Preuve+=' | '+at(entry('ori_ability_origin_aura_on_ally','buff'),'fixed_one');
check('ori_ability_prior_sermon','action_data_source','Seuil et réserve','sgr86_sermon_min',(d,s)=>s.includes('sgr86_required_am')&&s.includes('sermon_ally_sh'),'condition présente','Deux ennemis et 90 antimatières pour le lancement automatique, dont 65 consommées.','Laisser un puis deux ennemis valides. Tester à 89 puis 90 et 91 antimatières et attendre le délai de relance.');
csv('interactions',controls);
const registry=[], chains=[], support=[], seen=new Map();
function walk(v,f){if(!v||typeof v!=='object')return;if(Array.isArray(v)){for(const p of v)walk(p,f);return} f(v);for(const q of Object.values(v))walk(q,f)}
function describe(id){
 if(seen.has(id))return seen.get(id);
 const a=entry(id,'ability'),ads=entry(a.obj.action_data_source||id,'action_data_source');
 const ops=[],triggers=[],filters=[],effects=[],constraints=[],all=new Set(),details=[],statuses=[];
 function parse(obj,k){
  if(!obj.obj)return;
  walk(obj.obj,p=>{
   if(p.constraint_type)constraints.push(p.constraint_type);
   if(p.trigger_event_type)triggers.push(p.trigger_event_type);
   if(p.target_filter_id)filters.push(p.target_filter_id);
   if(p.operator_type){
    ops.push(p.operator_type);
    if(p.operator_type==='apply_buff'&&typeof p.buff==='string'&&!all.has(p.buff)){
      all.add(p.buff);const b=entry(p.buff,'buff');
      if(!b.obj)statuses.push(p.buff);
      details.push({ID:id,Émis_par:k,Buff:p.buff,Durée:b.obj?.active_duration,Limite:b.obj?.stacking_limit?.stacking_limit,Comportement:b.obj?.stacking_limit?.stacking_limit_met_behavior,Propriétaires:b.obj?.stacking_ownership_type,Source:b.source});
      parse(b,p.buff);
    }
   }
   for(const [key,value] of Object.entries(p))if(/^buff_.*_modifier_id$/.test(key)&&typeof value==='string')effects.push(value);
  });
 }
 parse(a,id);
 const rules=[];
 if(ads.obj)for(const [k,ar] of Object.entries(ads.obj))if(k.startsWith('buff_')&&k.endsWith('_modifiers')){
  const name=k.slice(0,-1);
  for(const record of ar){const mod=record[name];if(!mod||!effects.includes(record[name+'_id']))continue;
   const val=ads.obj.action_values?.find(t=>t.action_value_id===mod.value_id)?.action_value?.values;
   rules.push([mod.modifier_type,mod.value_behavior,val?.join('/')||mod.value_id||''].join(' '));
  }
 }
 const item={Opérations:uniq(ops),Déclencheurs:uniq(triggers),Filtres_traversés:uniq(filters),Contraintes:uniq(constraints),Buffs_appliqués:[...all],Modificateurs:uniq(rules),Introuvables:statuses,Source_données:ads.obj?ads.source:'',Source:a.source};
 seen.set(id,item);chains.push(...details);return item;
}
const hosts=tab('unites').filter(t=>frIds.includes(t.Faction));
for(const a of abilities){
 const direct=a.Supports.split(' | ').filter(id=>hosts.some(u=>u.Faction===a.Faction&&u.ID===id));
 const classified=a.Simulation!=='non classée sur porteur direct';
 registry.push({Faction:a.Faction,ID:a.ID,Nom:a.Nom_FR,Porteurs_directs:direct,Supports:a.Supports,Classe_modèle:classified?a.Simulation:'',...describe(a.ID)});
}
for(const f of frIds){
 const ar=registry.filter(t=>t.Faction===f),d=ar.filter(t=>t.Porteurs_directs.length);
 support.push({Faction:f,Capacités:ar.length,Directes:d.length,Classées_modèle:d.filter(t=>t.Classe_modèle).length,Hors_classement_dont_objets:ar.filter(t=>!t.Classe_modèle).length,Directes_hors_classement:d.filter(t=>!t.Classe_modèle).map(t=>t.ID)});
}
csv('effets_capacites',registry);csv('chaine_effets',chains);csv('couverture_capacites',support);
const summary={définitions:seen.size,liens:chains.length,chaînes_non_résolues:uniq(registry.flatMap(t=>t.Introuvables)),filtres:count(fs.map(t=>t.Origine)),directes:uniq(registry.filter(t=>t.Porteurs_directs.length).map(t=>t.ID)).length,classées:uniq(registry.filter(t=>t.Classe_modèle).map(t=>t.ID)).length};
saveJson('donnees/bilan_interactions.json',summary);console.log(summary);
