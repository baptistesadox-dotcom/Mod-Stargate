'use strict';
const {get,full,copy,revise,units,friends,enemy,filter,byId,op,apply,action,single,self,target,first,who,planet,well,has,buffed,not,test,when,pass,and,area,nearby,spawn,expire,pulse,event,delay,keep,spell,source,buff,ground,shipItem,skill,tag,hint,stackMod,surface,ahead,at,make}=require('./core.cjs');
const {local,localScan,yard,scan}=require('./service.cjs');

// 16. Les capteurs sont placés sur les chantiers en orbite et à la surface.
const ter=full('ter'),relay='goauld_research_unlock_item_planet_tactical_relay';
const sensors=[stackMod('detection_range','radius','additive'),stackMod('detection_quality','quality','additive')];
spell(ter,relay+'.research_subject',['Réseau TER','TER sensor network','Le réseau interphase révèle les intrus occultés près de la planète et de ses chantiers.','Transphase sensors reveal cloaked intruders around the planet and its shipyards.'],
  {item:true,values:{radius:12000,quality:4,duration:5,interval:3},filters:{yards:filter(['structure','starbase'],friends,{constraints:[has('is_unit_factory')]})},
   passive:{unit_modifiers:sensors,time_actions:[pulse('interval',localScan('yards',apply(ter)))]}});
buff(ter,{unit_modifiers:sensors,active_duration:'duration'},ter);
ground(['goauld','goauld_baal'],ter,relay+'.research_subject','defense',relay);hint(relay,ter);

// 18. Le bombardement est lu sur les vaisseaux ennemis eux-mêmes, comme le font les
// capacités de siège du jeu de base. Le verrou couvre toute la sortie : un seul croiseur à la fois.
const base=full('tartarus'),guard=base+'_guard',kull='goauld_cruiser_kull_assault',legions='goauld_research_anubis_kull_doctrine';
local('goauld',guard,kull,['Garnison Kull de Tartarus','Tartarus Kull garrison','Sortie locale contre les assaillants. La garnison regagne le complexe à la fin de sa mission.','Local defensive sortie. The garrison returns to the complex when its mission ends.'],u=>{
  u.weapons.weapons=u.weapons.weapons.filter(w=>!w.weapon.includes('planet_bombing'));
  u.weapons.max_range_weapon_index=0;
  u.ship_roles=['attack_ship'];
});
spell(base,legions+'.research_subject',
  ['Complexe de Tartarus','Tartarus complex','Au premier bombardement, un croiseur Kull sort défendre ce monde. Il reste dans le système pendant sa mission.','When bombardment starts, a Kull assault cruiser defends the planet. It cannot leave the system.'],
  {item:true,values:{reserve:120,life:90,watch:22000,exit:surface(1.7)},filters:{raid:filter(units,enemy,{constraints:[has('is_bombing_planet')]})},
   passive:{time_actions:[pulse('fixed_one',[single(self,apply(base+'_locked')),at(ahead('exit'),make(guard,guard+'_life'))],
     and(not(test(self,buffed(base+'_locked'))),nearby('raid','watch')))]}});
buff(base+'_locked',{...keep,active_duration:'reserve'});
ground('goauld',base,legions+'.research_subject','defense',legions);hint(legions,base);

// 19. La fenêtre de brouillage est réévaluée localement. Un saut, la perte du
// vaisseau ou la fin de l'émission libère la planète dans les secondes qui suivent.
const jam=full('anubis_jam'),down=jam+'_blocked',anubis='goauld_titan_anubis';
const gates=['ancients_orbital_spacegate','tauri_midway_station','tauri_orbital_stargate','ori_orbital_supergate'];
const jamTick=[single(planet(),apply(down)),localScan('gates',apply(jam+'_gate'))];
spell(jam,anubis,
  ['Brouillage local des Portes','Local gate interference','Brouille les Portes du système pendant l’émission. Le saut du vaisseau-mère coupe le signal. Les routes ordinaires restent disponibles.','Disrupts gates in this system while transmitting. Jumping ends transmission. Ordinary lanes remain available.'],
  {values:{cd:130,duration:50,linger:3},filters:{gates:byId(gates,['enemy','self','ally'])},
   actions:single(self,apply(jam)),active:{stop_use_type:'on_spawned_buff_removed'}});
skill(anubis,jam);
buff(jam,{active_duration:'duration',make_dead_on_source_ability_released:true,
  time_actions:[pulse('fixed_one',jamTick)],trigger_event_actions:[
    event('on_buff_started',jamTick),event('on_current_spawner_hyperspace_started',expire)]},jam);
buff(down,{active_duration:'linger'},jam,true);
buff(jam+'_gate',{active_duration:'linger',unit_mutations:['disable_can_use_active_abilities']},jam,true);
revise('sgr_ability_gate_travel','action_data_source',d=>{
  const c=d.target_filters.find(t=>t.target_filter_id==='gate_planet').target_filter.constraints;
  if(!JSON.stringify(c).includes(down))c.push(not(buffed(down)));
});
// La porte renouvelle normalement le marqueur planétaire chaque seconde.
for(const id of ['ancients_orbital_spacegate_spawn_phase_lane_on_self','sgr86_ori_gate_on_self'])
  revise(id,'buff',b=>{b.time_actions[0].action_group.constraint=not(test(planet(),buffed(down)));});
revise('ancients_orbital_spacegate_spawn_phase_lane_on_planet','buff',b=>{
  b.time_actions=[pulse('fixed_one',expire,test(self,buffed(down)))];
});
revise('sgr_ability_gate_travel_trigger','buff',b=>{
  const started=b.trigger_event_actions.find(t=>t.trigger_event_type==='on_current_spawner_hyperspace_started');
  started.action_group.constraint=not(test(planet(),buffed(down)));
});

// 20. L’interrogatoire impose un contact rapproché avec un bâtiment léger.
const probe=full('mind_probe'),unlock='goauld_research_unlock_ship_titan_anubis';
spell(probe,unlock+'.research_subject',
  ['Sonde mentale d’Anubis','Anubis mind probe','Interrogez un captif d’un bâtiment léger pour révéler les mouvements de sa flotte dans les systèmes voisins.','Interrogate a captive from a light vessel to reveal fleet movements in neighboring systems.'],
  {item:true,values:{range:4400,cd:110,duration:25},filters:{light:filter(['corvette','frigate','cruiser'])},
   aim:'light',cast:true,actions:scan(probe,'fixed_one',target)});
buff(probe,{active_duration:'duration',provides_detection:true});
shipItem('goauld',probe,unlock+'.research_subject','utility',['capital_ship','titan'],unlock,probe);hint(unlock,probe);

// 21. Les mêmes terrains miniers que la mine de naquadah de Ba’al.
const erebus=full('erebus'),industry='goauld_research_baal_logistics';
yard('goauld_baal',erebus,industry+'.research_subject',industry,'goauld_cruiser_hatak',
  get('goauld_item_planet_naquadah_mine','unit_item').planet_type_groups[0].planet_types,
  ['Chantier de surface d’Erebus','Erebus ground shipyard','Sur un monde minier, lancez la construction d’un Ha’tak sur plateformes antigravitationnelles. Le bâtiment terminé rejoint l’orbite locale.','Assemble a Ha’tak on antigravity platforms on a mining world. The completed ship enters local orbit.']);
