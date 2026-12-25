'use strict';
const {get,copy,full,create,revise,units,majors,friends,enemy,filter,byId,op,apply,repair,action,single,self,target,first,who,planet,well,has,buffed,not,test,when,pass,and,or,area,nearby,spawn,expire,pulse,event,delay,keep,spell,source,buff,ground,shipItem,ship,tag,hint,stackMod,surface,ahead,at,make,closer}=require('./core.cjs');
const {local,vanish}=require('./service.cjs');
const hives=['wraith_capital_hiveship','wraith_titan_superhive','wraith_capital_hiveship_kamikaze','wraith_cruiser_todd_hive'];
const hiveTag=tag('hive',hives,'wraith_capital_hiveship_name');
const hurt=or(has('has_missing_hull',{percentage_missing_threshold:0.1}),has('has_missing_armor',{percentage_missing_threshold:0.1}));

// 23. Le ravitailleur emporte une charge d’une moisson réelle. La charge
// n'est dépensée qu'au contact d'unités endommagées, après la récolte.
const tender=full('wraith_tender'),rations=tender+'_cargo',cull='wraith_capital_hiveship_cull_planet',prep='sgr89_wraith_civil_3';
const supplyText=['Ravitailleur Wraith','Wraith supply ship','Accompagnez une Ruche pendant sa moisson. La réserve de stase est consommée automatiquement quand des vaisseaux proches ont besoin de soins.','Escort a hive during a culling. Stasis reserves are consumed automatically when nearby ships need healing.'];
ship('wraith',tender,'wraith_cruiser_support_marshal',supplyText,u=>{
  u.build.prerequisites=[[prep]];
  u.abilities=[{abilities:[tender]}];
});
spell(tender,'wraith_item_planet_culling_pit.unit_item',supplyText,{passive:{time_actions:[
  pulse('fixed_one',[area('range','wounded',repair('feed')),single(self,apply(tender+'_spent'))],
    and(test(self,buffed(rations)),not(test(self,buffed(tender+'_spent'))),nearby('wounded')))]},
  filters:{wounded:filter(units,['self'],{constraints:[hurt]})},values:{range:8200,feed:650,spent:3}});
buff(tender+'_spent',{active_duration:'spent'});
revise(cull,'action_data_source',d=>{
  if(!d.target_filters.some(f=>f.target_filter_id===tender))d.target_filters.push({target_filter_id:tender,target_filter:byId([tender],['self'])});
});
revise(cull+'_on_planet','buff',b=>{
  // Une seule livraison à la mise en route. La Puissance des capacités
  // de la Ruche ne multiplie pas le nombre de charges.
  const list=b.trigger_event_actions;
  if(!list.some(t=>JSON.stringify(t).includes(rations)))list.push(event('on_buff_started',
    area('drain_planet_heal_range',tender,apply(rations),{radius_origin_unit:who('previous_spawner')})));
});
buff(rations,{...keep,time_actions:[pulse('fixed_one',expire,test(self,buffed(tender+'_spent')))]},tender);
hint(prep,tender);

// 24. Une vraie navette quitte la Ruche, rejoint la Fosse, charge, puis revient la soigner.
// Elle disparaît si la Ruche est détruite ou quitte le système.
const pit='wraith_item_planet_culling_pit',transport=full('wraith_shuttle'),loaded=transport+'_loaded',
  route=transport+'_route',ready=transport+'_ready',pre='wraith_research_v7_culling_pack';
spell(transport+'_pit',pit+'.unit_item',['Quai de récolte','Culling dock','Les navettes des Ruches peuvent embarquer les réserves de cette Fosse.','Hive shuttles may load reserves at this culling pit.'],{item:true,passive:{}});
revise(pit,'unit_item',item=>{item.ability=transport+'_pit';});
const pull=attractor_unit=>action('start_attract_to_unit',{attractor_unit,max_linear_speed_value:'flight',time_to_max_linear_speed_value:'fixed_one'});
const stop=action('stop_attract_to_unit'),home=who('previous_spawner');
local('wraith',transport,'wraith_corvette_scout',
  ['Navette de récolte','Culling shuttle','Rejoint une Fosse de récolte puis rapporte des réserves à la Ruche qui l’a lancée.','Travels to a culling pit and brings supplies back to the hive that launched it.'],u=>{
    delete u.ai;u.ship_roles=[];u.user_interface.can_attack=false;u.user_interface.can_move=false;
  },{make_dead_on_parent_buff_made_dead:true,
    trigger_event_actions:[event('on_buff_started',pull(planet()))],
    time_actions:[
      pulse('fixed_one',[single(self,apply(loaded)),stop,pull(home)],and(not(test(self,buffed(loaded))),closer(self,planet(),'pitdock'))),
      pulse('fixed_one',[single(home,repair('food')),single(self,vanish)],and(test(self,buffed(loaded)),closer(self,home,'dock')))]});
const pitFilter=filter(['planet'],['self'],{constraints:[buffed(transport+'_pit_watch')]});
source(route,{flight:1300,launch:3200,dock:3800,pitdock:surface(1.8,planet()),rest:95,life:90,food:720},{pit:pitFilter});
buff(route,{...keep,make_dead_on_current_spawner_ownership_changed_from_buff_ownership:true,
  time_actions:[pulse('fixed_one',[single(self,apply(ready)),at(ahead('launch'),make(transport,transport+'_life'))],
    and(test(self,hurt),pass('pit',planet()),not(test(self,buffed(ready)))))],
  trigger_event_actions:[event('on_current_spawner_hyperspace_started',action('make_buff_dead',{buff:'all_child_buffs'}))]});
buff(ready,{...keep,active_duration:'rest'});
buff(loaded,{...keep},{...get(transport+'_pit','ability').gui,name:transport+'_name'});
revise(pre,'research_subject',r=>{
  const l=r.buff_providers??=[];
  if(!l.some(p=>p.buff===route))l.push({scope:'all_owned_units',all_owned_units_target_filter:byId(hives,['self']),action_data_source:route,buff:route});
});
hint(pre,transport);

// 25. Vérifier la cible au choix ET à l'exécution pour le tir déjà engagé.
// Les missiles, tirs plasma et toutes les autres capacités restent inchangés.
const jammer=full('hive_jammer'),network='wraith_research_queen_telepathic_network';
spell(jammer,network+'.research_subject',['Brouilleur de téléportation asgard','Asgard transporter jammer','Protégez cette Ruche de la téléportation des ogives des BC-304. Activez le brouilleur à leur approche.','Block nuclear warheads beamed onto this hive by BC-304s. Activate when they approach.'],
  // Automatique : un BC-304 ennemi arrive à portée de téléportation (7 200).
  {item:true,values:{cd:75,duration:20,alert:7600},filters:{nukers:byId(['tauri_bc304','tauri_bc304_daedalus','sgr94_sun_tzu'])},cast:nearby('nukers','alert'),actions:single(self,apply(jammer))});
buff(jammer,{active_duration:'duration'},jammer);
shipItem('wraith',jammer,network+'.research_subject','defense',[hiveTag],network,jammer);
hint(network,jammer);
const nuke='tauri_ability_nuke_teleport';
revise(nuke,'action_data_source',d=>{
  const f=d.target_filters.find(f=>f.target_filter_id==='nuke_tp_target_filter').target_filter;
  const c=f.constraints??=[];if(!JSON.stringify(c).includes(jammer))c.push(not(buffed(jammer)));
});
revise(nuke,'ability',a=>{a.active_actions.actions.constraint=not(test(target,buffed(jammer)));});

// 26. Le traceur s'éteint au premier saut terminé ; la détection reste
// sur le puits d'arrivée, sans suivre les sauts ultérieurs.
const mark=full('runner_tag'),hunt='wraith_research_intergalactic_hunt';
spell(mark,hunt+'.research_subject',['Traceur des Coureurs','Runner tracker','Marquez un vaisseau ennemi. Au prochain saut, la balise révèle son système d’arrivée puis se détache.','Mark an enemy ship. At its next jump the device reveals the arrival system, then detaches.'],
  {item:true,values:{cd:90,range:9500,sight:24},filters:{prey:filter(units)},aim:'prey',cast:true,actions:single(target,apply(mark))});
buff(mark,{trigger_event_actions:[event('on_current_spawner_hyperspace_stopped',[single(well(),apply(mark+'_well')),single(planet(),apply(mark+'_well')),expire])]},mark,true);
buff(mark+'_well',{active_duration:'sight',provides_detection:true});
shipItem('wraith',mark,hunt+'.research_subject','utility',[hiveTag],hunt,mark);hint(hunt,mark);
