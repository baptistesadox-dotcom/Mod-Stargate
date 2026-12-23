// Série 2, validée le 22/12/2026 : rangs de capacité (G05), Dédale (G11), objets sans effet (G10), armes oubliées (G16).
'use strict';
module.exports=({entity,revise,create,exists,translate,assert})=>{
  const rangs=[0,2,4,6,8];
  const niveaux=(d,vals)=>{for(const [id,v] of Object.entries(vals)){const a=d.action_values.find(x=>x.action_value_id===id);assert(a,id);const r=a.action_value;if(r.ratio&&r.ratio.ratio_type==='per_spell_power'){const b=r.ratio.ratio_values[0]/r.values[0];r.ratio.ratio_values=v.map(x=>+(x*b).toFixed(6))}r.values=v}
    // Le moteur exige level_count = nombre de rangs, et autant de valeurs que de rangs partout, constantes comprises.
    d.level_count=rangs.length;for(const {action_value:r} of d.action_values)for(const [o,k] of [[r,'values'],[r.ratio,'ratio_values']])if(o?.[k]?.length===1)o[k]=rangs.map(()=>o[k][0])};
  const ranger=a=>{a.level_source='internal_level';delete a.level_prerequisites;a.min_required_unit_levels=rangs};
  const texte=(id,fr,en)=>translate(id+'_description',fr,en);
  // Sermon : Vaisseau de Prêcheur et Arche
  revise('ori_ability_prior_sermon','ability',ranger);
  revise('ori_ability_prior_sermon','action_data_source',d=>niveaux(d,{sermon_spd_pen:[-.25,-.28,-.31,-.34,-.37],sermon_wcd_pen:[.25,.28,.31,.34,.37],sermon_shreg_pen:[-.4,-.45,-.5,-.55,-.6],sermon_ally_sh:[650,780,910,1040,1170]}));
  // Vague psychique : Vaisseau d'Adria
  revise('ori_ability_adria_psychic_wave','ability',ranger);
  revise('ori_ability_adria_psychic_wave','action_data_source',d=>niveaux(d,{adria_wave_dmg:[550,690,830,970,1110],adria_wave_stun_dur:[4.5,4.9,5.3,5.7,6.1]}));
  texte('ori_ability_adria_psychic_wave','Déchaîne une onde psychique d\'Ascension sur un rayon de 6 500 : 550 à 1 110 dégâts haute pénétration selon le rang, et neutralisation des armes et capacités ennemies pendant 4,5 à 6,1 s.','Unleashes an Ascended psychic shockwave across 6,500 range, dealing 550 to 1,110 high-penetration damage by rank and disabling enemy weapons and abilities for 4.5 to 6.1 s.');
  // Bouclier réactif : données propres aux Ori, celles des Anciens ne changent pas
  const sacre='ori_ability_sacred_shield';
  if(!exists(sacre,'action_data_source'))create(sacre,'action_data_source',structuredClone(entity('ancients_ability_energy_absorptive_shield','action_data_source')));
  revise(sacre,'action_data_source',d=>niveaux(d,{energy_absorptive_shield_stack_buff_value:[.01,.0115,.013,.0145,.016]}));
  revise(sacre,'ability',a=>{ranger(a);a.action_data_source=sacre});
  texte(sacre,'Absorbe les tirs ennemis dans le noyau Ori afin d\'amplifier la puissance de feu du vaisseau : +15 à +24 % de dégâts des armes à énergie au maximum, selon le rang.','Absorbs incoming enemy fire into the ship\'s Ori core, amplifying outgoing weapon power: up to +15% to +24% energy weapon damage, by rank.');
  // Versions de capital : les petites coques gardent leur capacité à valeur fixe
  const copie=(id,neuf,vals,hotes,fr,en)=>{
    if(!exists(neuf,'action_data_source'))create(neuf,'action_data_source',structuredClone(entity(id,'action_data_source')));
    if(!exists(neuf,'ability'))create(neuf,'ability',structuredClone(entity(id,'ability')));
    revise(neuf,'action_data_source',d=>niveaux(d,vals));
    revise(neuf,'ability',a=>{ranger(a);a.action_data_source=neuf;a.gui.description=neuf+'_description'});
    texte(neuf,fr,en);
    for(const h of hotes)revise(h,'unit',u=>{let n=0;for(const g of u.abilities)g.abilities=g.abilities.map(x=>x===id||x===neuf?(n++,neuf):x);assert.equal(n,1,h)})};
  copie('asurans_ability_nanite_corrode','sgr94_nanite_corrode_capital',{cor_arm_pen:[-45,-55,-65,-75,-85],cor_wcd_pen:[.28,.31,.34,.37,.4],cor_spd_pen:[-.22,-.25,-.28,-.31,-.34]},['asurans_capital_antaeus','asurans_replicator_battlecruiser'],
    'Enveloppe les navires ennemis dans un rayon de 3 000 d\'une nuée nanite pendant 14 s. Selon le rang : −45 à −85 de solidité d\'armure, +28 à +40 % de recharge des armes et −22 à −34 % de vitesse.','Blankets enemy ships within 3,000 radius in devouring nanites for 14 s. By rank: -45 to -85 armor strength, +28% to +40% weapon cooldown, and -22% to -34% speed.');
  copie('asurans_ability_energy_absorb','sgr94_energy_absorb_capital',{eabs_sh:[950,1150,1350,1550,1750],eabs_shreg:[.4,.45,.5,.55,.6],eabs_wcd:[-.18,-.2,-.22,-.24,-.26]},['asurans_replicator_battleship'],
    'Siphonne l’énergie des tirs ennemis dans le treillis Réplicateur : 950 à 1 750 boucliers immédiatement selon le rang, puis 1 % du maximum par seconde, +40 à +60 % de régénération des boucliers et −18 à −26 % de recharge des armes pendant 10 secondes.','Siphons enemy fire into the Replicator lattice: 950 to 1,750 shields at once by rank, then 1% of the maximum every second, +40% to +60% shield regeneration and -18% to -26% weapon cooldown for 10 seconds.');
  // Dédale : référence = le BC-304, pour rester stable si le script est relancé
  const ref=entity('tauri_bc304','unit');
  revise('tauri_bc304_daedalus','unit',u=>{u.health.levels.forEach((l,i)=>{const r=ref.health.levels[i];l.max_hull_points=Math.round(r.max_hull_points*1.1);l.max_armor_points=Math.round(r.max_armor_points*1.1);l.max_shield_points=Math.round(r.max_shield_points*1.2)});u.build.price={credits:4450,metal:860,crystal:780}});
  // Objets : condition de montage
  const arme=t=>({constraint_type:'has_weapon',weapon_tag:t});
  revise('tauri_planet_bombing_mark9','weapon',w=>{if(!w.tags.includes('mem_weapon_custom'))w.tags.push('mem_weapon_custom')});
  for(const [i,c] of [['tauri_item_asgard_beam_capacitors',arme('beam')],['tauri_item_horizon_bomb_rack',arme('mem_weapon_custom')],['tauri_item_mark9_racks',arme('missile')],['asurans_item_drone_overloader',arme('mem_drone')],['asurans_item_beam_condenser',{constraint_type:'composite_or',constraints:[arme('beam'),arme('laser')]}],['asurans_item_spider_hangar_bays',{constraint_type:'is_carrier'}]])revise(i,'unit_item',o=>{o.owner_constraint=c});
  // Armes asuranes
  for(const w of ['main','large'])revise('asurans_core_destiny_pulse_'+w+'__asurans_capital_colony','weapon',o=>{if(!o.tags.includes('pulse'))o.tags.push('pulse')});
  const dard='sgr94_asurans_spider_plasma';if(!exists(dard,'weapon'))create(dard,'weapon',structuredClone(entity('wraith_strikecraft_dart_plasma','weapon')));
  revise(dard,'weapon',o=>{if(!o.tags.includes('pulse'))o.tags.push('pulse')});
  revise('asurans_replicator_spider','unit',u=>{u.weapons.weapons.forEach(m=>{if(m.weapon==='wraith_strikecraft_dart_plasma')m.weapon=dard})});
};
