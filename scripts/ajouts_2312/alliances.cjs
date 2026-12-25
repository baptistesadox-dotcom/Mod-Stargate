'use strict';
const {get,full,copy,unit,create,revise,units,friends,races,filter,byId,op,apply,hit,action,single,self,target,first,who,planet,well,has,buffed,not,test,when,pass,and,area,nearby,spawn,expire,pulse,event,delay,keep,spell,source,buff,ground,shipItem,skill,tag,hint,stackMod,translate,phrases,add,base,path,pending,parse,read,graphic,enemy,travel}=require('./core.cjs');
const {temporary,localScan,scan}=require('./service.cjs');
function extend(item,reward,id,fr,en){
  revise(item,'unit_item',i=>{i.ability=id;});
  for (const k of [get(item,'unit_item').description,get(reward,'npc_reward').gui.description]) {
    const next=[fr,en].map((s,i)=>phrases[i][k].includes(s)?phrases[i][k]:phrases[i][k]+'\n'+s);
    translate(k,...next);
  }
}

// 35. L'accord tollan conserve ses effets. La batterie tire, à la cadence du canon
// tollan, sur un vaisseau ennemi en train de bombarder la planète.
const cannon=full('tollan'),grid='sgr_item_tollan_orbital_grid',ion=get('tollan_phase_ion_cannon','weapon');
const fire=op('play_weapon_effects',{effect_alias_binding:'action_data_source',mesh_point:'center',effects:copy(ion.effects)});
const art=get('npc_tollan_ion_cannon','unit_skin').skin_stages[0].effects.effect_alias_bindings.filter(a=>Object.values(ion.effects).includes(a.alias_name));
const ionText=['Canon à ions tollan','Tollan ion cannon','La batterie de surface riposte automatiquement au premier vaisseau qui bombarde la planète.','The surface battery automatically fires back at the first ship to bombard the planet.'];
spell(cannon,grid+'.unit_item',ionText,{item:true,
  values:{damage:ion.damage,pen:ion.penetration,cycle:ion.cooldown_duration,watch:22000,speed:ion.firing.travel_speed},
  filters:{raiders:filter(units,enemy,{constraints:[has('is_bombing_planet')]})},ads:{effect_alias_bindings:art},
  passive:{time_actions:[pulse('cycle',area('watch','raiders',[fire,hit()],{max_target_count_value:'fixed_one',...travel('speed')}))]}});
extend(grid,'sgr_npc_tollan_orbital_grid_reward',cannon,...ionText.slice(2));

// 36. Les vétérans de Dakara fournissent la commande. La destination est
// une planète équipée d'une Porte alliée, y compris au-delà du système.
const wing=full('bratac'),call=wing+'_call',jaffa='sgr_item_free_jaffa_dakara_veterans';
const patrol=['Planeur de Bra’tac','Bra’tac’s glider','Patrouille jaffa de défense locale. Les planeurs repartent à la fin de leur mission.','Local Jaffa air patrol. The gliders withdraw when their mission ends.'];
temporary(races,wing,'goauld_interceptor_deathglider',patrol,100,(u,s)=>{
  // Les chasseurs sans porte-avions s'autodétruisent. La patrouille indépendante
  // garde le modèle et les armes du planeur et suit les règles d'une corvette.
  const light=unit('goauld_corvette_alkesh');
  delete u.strikecraft;delete u.virtual_supply_cost;
  u.tags=['corvette'];u.target_filter_unit_type='corvette';
  u.user_interface=copy(light.user_interface);
  u.ship_roles=copy(light.ship_roles);
  // Une escadrille n'a pas d'hyperpropulsion : la patrouille en a besoin pour arriver.
  u.hyperspace=copy(light.hyperspace);u.ai_attack_target=copy(light.ai_attack_target);
  s.skin_stages[0].effects.hyperspace_effects=copy(get('goauld_corvette_alkesh','unit_skin').skin_stages[0].effects.hyperspace_effects);
  u.ai.attack_target_type_groups_matching_weapon=u.weapons.weapons[0].weapon;
});
const jText=['Renforts de Bra’tac','Bra’tac’s reinforcements','Appelez une patrouille de planeurs sur un monde à vous ou allié équipé d’une Porte active. Aucun chantier requis.','Call a glider patrol to a friendly world with a working gate. No shipyard is required.'];
spell(call,jaffa+'.unit_item',jText,{item:true,values:{cd:200},filters:{gate:filter(['planet'],friends,
  {constraints:[has('has_mutation',{mutation:'mem_has_phase_stabilizer'}),not(buffed(full('anubis_jam_blocked')))]})},
  actions:single(target,spawn(wing,5)),active:{targeting_type:'unit_targeted',targeting_ui:'pick_gravity_well',target_filters:['gate']}});
extend(jaffa,'sgr_npc_free_jaffa_dakara_veterans_reward',call,...jText.slice(2));

// 37. Récompense indépendante des tunnels économiques et de la cellule infiltrée.
const cell=full('tokra'),tk='sgr_npc_tokra',picture='sgr_item_tokra_infiltrated_cell.unit_item';
spell(cell,picture,['Base souterraine tok’ra','Tok’ra underground base','Les cristaux d’excavation abritent un réseau d’espions. Il signale les flottes et les mouvements sur les routes des systèmes voisins.','Excavation crystals shelter an intelligence network. It reports fleets and lane traffic in neighboring systems.'],
  {item:true,values:{interval:8,duration:10},passive:{time_actions:[pulse('interval',[scan(cell+'_watchpoint'),
    action('use_unit_operators_on_phase_lanes',{gravity_well_origin_unit:self,max_jump_distance_value:'fixed_one',operators:[apply(cell+'_watchpoint')]})])]}});
buff(cell+'_watchpoint',{active_duration:'duration',provides_detection:true});
const cellGui=get(cell,'ability').gui;
const token=copy(get(jaffa,'unit_item'));
delete token.planet_modifiers;
Object.assign(token,cellGui,{ability:cell});
create(cell,'unit_item',token);
translate(cell+'_reward_description','Installez un réseau d’espions grâce aux cristaux d’excavation tok’ra. Surveille les systèmes voisins et leurs routes. Réputation 2 • 6 influence • Réutilisation 15 min.','Install an intelligence network with Tok’ra tunnel crystals. Monitors neighboring systems and lanes. Reputation 2 • 6 influence • Cooldown 15 min.');
create(cell,'npc_reward',{version:0,type:'planet_component',item:cell,gui:{hud_icon:cellGui.hud_icon,name:cellGui.name,description:cell+'_reward_description'}});
revise(tk,'player',p=>{
  // Le jeu n'a que quatre places, une par niveau (0 a 3) : la base remplace les reserves des tunnels.
  const rep=p.npc.reputation,mine={reward:cell,required_reputation_level:2,influence_point_cost:6,cooldown_duration:900};
  rep.rewards=[...rep.rewards.filter(r=>r.required_reputation_level!==2),mine].sort((a,b)=>a.required_reputation_level-b.required_reputation_level);
});

// 39. Artéfact de prospection. Seule la tentative de moisson l'arme ;
// le champ ne touche ni les autres chasseurs ni les Darts d'un allié.
const emp=full('m7g677'),artId='sgr_thors_hammer_planet_artifact',lock=emp+'_field';
spell(emp,'ancients_item_planet_antarctica_outpost.unit_item',
  ['Générateur de M7G-677','M7G-677 field generator','En cas de tentative de récolte, le champ électromagnétique neutralise les Darts ennemis en approche de la surface.','During a culling attempt the electromagnetic field disables enemy Darts approaching the surface.'],
  {item:true,values:{range:15000,duration:4,window:25,stop:-1},
   filters:{darts:byId(['wraith_strikecraft_dart'])},passive:{time_actions:[
     pulse('fixed_one',single(self,apply(lock)),test(self,buffed('wraith_capital_hiveship_cull_planet_on_planet')))]}});
buff(lock,{active_duration:'window',make_dead_on_source_ability_released:true,
   time_actions:[pulse('fixed_one',area('range','darts',apply(emp)))]},emp);
buff(emp,{active_duration:'duration',unit_mutations:['disable_can_use_weapons','disable_can_use_active_abilities'],
   unit_modifiers:[stackMod('max_linear_speed','stop')]},emp,true);
const artifact=copy(get(artId,'unit_item'));
delete artifact.planet_modifiers;
Object.assign(artifact,get(emp,'ability').gui,{ability:emp});
artifact.tooltip_icon=artifact.hud_icon;
create(emp,'unit_item',artifact);
const file='uniforms/galaxy_generator.uniforms',catalog=parse(read(path.join(base,file)));
add(catalog.fillings.artifacts,emp);
pending.set(file,catalog);
