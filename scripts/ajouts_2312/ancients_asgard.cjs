'use strict';
const { unit,get,revise,full,races,units,majors,friends,enemy,filter,byId,op,apply,hit,action,single,self,target,first,who,planet,well,has,buffed,not,test,when,pass,area,nearby,spawn,expire,pulse,event,delay,keep,at,here,travel,and,localized,graphic,copy,spell,source,buff,ground,shipItem,tag,hint,giveAM }=require('./core.cjs');

// 08. La géométrie des défenses de surface reprend celle de l’avant-poste antarctique.
const laros=full('laros'),citadel='ancients_research_citadel_defense';
spell(laros,'ancients_orbital_drone_defense',
  ['Temple de Laros','Temple of Laros','Les mini-drones du temple interceptent automatiquement les chasseurs et bombardiers près de la planète.','The temple automatically launches mini-drones against approaching fighters and bombers.'],
  {item:true,values:{range:13000,interval:4,damage:65,pen:100,count:6,speed:4500},filters:{wings:filter(['strikecraft'])},
    ads:{effect_alias_bindings:[
      {alias_name:laros+'_travel',alias_binding:{particle_effect:'ancients_drone_glow',sounds:['weapon_muzzle_phase_medium_missile']}},
      {alias_name:laros+'_impact',alias_binding:{particle_effect:'ancients_beam_impact'}}]},
    passive:{time_actions:[pulse('interval',area('range','wings',[hit(),op('play_weapon_effects',{effect_alias_binding:'action_data_source',mesh_point:'center',
      effects:{projectile_travel_effect:laros+'_travel',hit_hull_effect:laros+'_impact',hit_shield_effect:laros+'_impact'}})],{max_target_count_value:'count',...travel('speed')}))]}});
ground('ancients',laros,'ancients_orbital_drone_defense','defense',citadel);hint(citadel,laros);

// 09. Filtrer les bâtiments qui ont réellement une réserve d’antimatière.
const lantia=full('lantia'),ocean='ancients_research_planet_upgrade_oceanic';
spell(lantia,ocean+'.research_subject',
  ['Plateforme sous-marine de Lantia','Lantia subsea platform','Monde océanique. Le forage géothermique ravitaille en antimatière les vaisseaux alliés à proximité.','Ocean world. Geothermal energy restores antimatter to friendly ships in low orbit.'],
  {item:true,values:{range:13000,interval:4,recharge:12},filters:{docked:filter(units,friends,{constraints:[has('has_missing_antimatter',{amount_missing_threshold:1})]})},
    passive:{time_actions:[pulse('interval',area('range','docked',giveAM('recharge')))]}});
ground('ancients',lantia,ocean+'.research_subject','utility',ocean,{types:['oceanic']});hint(ocean,lantia);

// 10. Même circuit que la Clairvoyance du jeu de base : vision et détection sur le monde
// et son puits, à deux sauts. Les récompenses de prospection restent à gagner.
const kino=full('kino'),destiny='ancients_destiny',jump='ancients_research_upgrade_destiny_ftl';
spell(kino,'ancients_capital_colony_remote_scan.ability',
  ['Kino du Destinée','Destiny Kino','Lâchez un Kino sur une planète neutre, jusqu’à deux sauts. Il révèle le monde et retransmet l’activité en orbite avant la colonisation. Les découvertes enfouies demandent encore une prospection.','Release a Kino over a neutral world up to two jumps away. It reveals the planet and relays orbital activity before colonization. Buried discoveries still require a planetary survey.'],
  {item:true,values:{cd:55,jumps:2,duration:75},filters:{world:filter(['planet'],['none'],{exemptions:['is_not_explored']})},
    aim:'world',cast:true,active:{range:undefined,between_gravity_well_range:'jumps',targeting_ui:'pick_gravity_well'},actions:[single(target,apply(kino)),single(well(target),apply(kino+'_feed'))]});
buff(kino,{active_duration:'duration',provides_detection:true},kino);
buff(kino+'_feed',{active_duration:'duration',provides_detection:true});
shipItem('ancients',kino,'ancients_capital_colony_remote_scan.ability','utility',[tag('destiny',[destiny],unitName(destiny))],jump,kino);
function unitName(id){return get(unit(id).skin_groups[0].skins[0],'unit_skin').skin_stages[0].gui.name;}
hint(jump,kino);

// 11. Ciblage explicite : une Aurora ou un transport asuran n’est pas un assemblage de blocs.
const orilla=full('orilla'),arg='asgard_research_arg_disruptor';
const blocks=get('sgr_asurans','player').buildable_units.filter(id=>id.startsWith('asurans_replicator_'));
blocks.push('asurans_replicator_spider');
spell(orilla,arg+'.research_subject',
  ['Disrupteur d’Orilla','Orilla disruptor','Module de base stellaire. L’impulsion désassemble les blocs des Réplicateurs proches. Les coques Aurora sont épargnées.','Starbase module. The pulse breaks apart nearby Replicator blocks. Aurora hulls are unaffected.'],
  {item:true,values:{range:12000,cd:70,damage:1400,pen:800},filters:{blocks:byId(blocks)},cast:nearby('blocks'),
    ads:{effect_alias_bindings:[{alias_name:orilla+'_wave',alias_binding:{particle_effect:'asgard_capital_oneill_annihilate_swarm_activate'}}]},
    actions:[single(self,op('play_point_effect',{effect_definition:{binding:'action_data_source',mesh_point:'center',effect:orilla+'_wave'}})),
      area('range','blocks',hit('damage','pen','hull_and_armor_only'))]});
shipItem('asgard',orilla,arg+'.research_subject','offense',['starbase'],arg,orilla);hint(arg,orilla);

// 13 et 14. Un statut de recherche suit chaque grand vaisseau dès sa mise en service.
// Une seconde après sa naissance, il cherche dans son système le laboratoire d'Heimdall
// ou un cristal livré au chantier. Le marqueur « posted » interdit une seconde affectation :
// un navire déjà en service ne s'entraîne pas en revenant.
const lab=full('heimdall'),store='sgr89_asgard_civil_3',box=full('memory_crystal');
const cargo=box+'_aboard',hangar=box+'_yard',record=box+'_record',beacon=box+'_beacon',posted=box+'_posted',used=box+'_used';
const capitalYards=['asgard_orbital_factory_capital','asgard_orbital_factory_titan'];
const crewFilter=filter(majors,['self']),veteran=experience_value=>op('give_experience',{experience_value});
spell(lab,store+'.research_subject',
  ['Laboratoire souterrain d’Heimdall','Heimdall’s underground laboratory','Centre de sauvegarde. Les nouveaux vaisseaux capitaux et Titans achevés dans ce système reçoivent un équipage vétéran.','Consciousness archive. Capital ships and titans completed in this system receive veteran crews.'],
  {item:true,passive:{}});
ground('asgard',lab,store+'.research_subject','utility',store);hint(store,lab);

const crystal={hud_icon:graphic(store+'.research_subject').hud_icon,...localized(box,['Cristal de sauvegarde asgard','Asgard memory crystal',
  'À la perte d’un vaisseau capital ou d’un Titan, une balise marque l’épave. Approchez-en un autre pour récupérer le cristal, puis ramenez-le près d’un chantier de capitaux ou de Titans. Le prochain grand vaisseau construit dans ce système reçoit un équipage vétéran.',
  'When a capital ship or titan is lost, a beacon marks the wreck. Bring another one close to recover the crystal, then return it to a capital or titan shipyard. The next large ship built in that system receives a veteran crew.'])};
source(record,{lab:960,saved:1800,pickup:2500,dock:5000,search:240,brief:3},
  {collector:filter(majors,['self'],{constraints:[not(buffed(cargo))]}),yard:byId(capitalYards,['self'])},
  {effect_alias_bindings:[{alias_name:beacon,alias_binding:{particle_effect:'scanning_derelict_loot'}}]});
buff(record,{...keep,make_dead_on_current_spawner_made_dead:false,make_dead_on_current_spawner_ownership_changed_from_buff_ownership:true,
  time_actions:[delay('fixed_one',[
    when(test(planet(),buffed(lab+'_watch')),single(self,veteran('lab'))),
    when(test(planet(),buffed(hangar)),single(self,veteran('saved'))),
    when(test(planet(),buffed(hangar)),single(planet(),apply(used))),
    single(self,apply(posted))],not(test(self,buffed(posted))))],
  trigger_event_actions:[event('on_current_spawner_made_dead',at(here,{operator_type:'create_buff_agent',buff_on_agent:beacon}))]});
buff(posted,{...keep});
// La balise est un point fixe à la position de l'épave, visible par son effet.
buff(beacon,{active_duration:'search',time_actions:[pulse('fixed_one',area('pickup','collector',apply(cargo),{max_target_count_value:'fixed_one'}))],
  trigger_event_actions:[event('on_child_buff_started',expire),
    event('on_buff_started',action('start_buff_effect',{effect_definition:{binding:'action_data_source',mesh_point:'center',effect:beacon}}))]});
buff(cargo,{...keep,make_dead_on_current_spawner_ownership_changed_from_buff_ownership:true,
  time_actions:[pulse('fixed_one',[single(planet(),apply(hangar)),expire],and(nearby('yard','dock'),not(test(planet(),buffed(hangar)))))]},crystal);
buff(hangar,{...keep,make_dead_on_current_spawner_ownership_changed_from_buff_ownership:true,
  time_actions:[pulse('fixed_one',expire,test(self,buffed(used)))]},crystal);
buff(used,{active_duration:'brief'});
revise(store,'research_subject',r=>{
  const list=r.buff_providers??=[];
  if(!list.some(p=>p.buff===record)) list.push({scope:'all_owned_units',all_owned_units_target_filter:crewFilter,action_data_source:record,buff:record});
});
hint(store,box);
