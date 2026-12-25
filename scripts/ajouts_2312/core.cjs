// Les seules sorties sont dans la surcouche du mod. Les quatre niveaux de lecture
// et les sauvegardes sont ceux des autres générateurs du dépôt.
'use strict';
const o = require('../research_effects/overlay.cjs');
const { fs, path, read, parse, base, layers, pending, entity: get, revise, create, translate, assert } = o;
const copy = structuredClone, units = ['corvette','frigate','cruiser','capital_ship','super_capital_ship','titan'];
const majors = units.slice(3), friends = ['self','ally'], enemy = ['enemy'];
const races = ['tauri','ancients','asgard','goauld','goauld_baal','wraith','asurans','ori'];
const player = x => 'sgr_' + x;
const edit = (race, fn) => revise(player(race),'player',p => { fn(p); });
const add = (a,id,after) => { if (!a.includes(id)) a.splice(after && a.includes(after) ? a.indexOf(after)+1 : a.length,0,id); };
const unit = id => get(id,'unit');
const full = str => 'sgr94_' + str;
const names = (id,fr,en) => {
  translate(id+'_name',fr,en);
  translate(id+'_name_uppercase',fr.toLocaleUpperCase('fr'),en.toUpperCase());
};
function localized(id,labels) {
  const [fr,en,desc,eng] = labels;
  names(id,fr,en);
  translate(id+'_description',desc,eng);
  return {name:id+'_name',description:id+'_description'};
}
const skill = (id,ability) => revise(id,'unit',u => {
  u.abilities ??= [{abilities:[]}];
  for (const group of u.abilities) add(group.abilities,ability);
});
function graphic(source) {
  const [id,kind] = source.split('.');
  const obj = kind ? get(id,kind) : get(unit(id).skin_groups[0].skins[0],'unit_skin').skin_stages[0].gui;
  const {hud_icon,tooltip_picture} = obj.gui||obj;
  assert(hud_icon, source);
  return {hud_icon,...(tooltip_picture?{tooltip_picture}:{})};
}
// Le moteur accepte 30 etiquettes de vaisseaux : jeu 14 + M.E.M 13 + trois flottes asuranes. Plus aucune place :
// les objets reserves a un vaisseau reprennent mem_hero2, sans limite de construction hors des Goa'uld.
const HERO='mem_hero2';
function tag(key,ids) {
  const old=full(key), file='uniforms/unit_tag.uniforms';
  const data = pending.get(file) || parse(read(path.join(base,file)));
  data.unit_tags=data.unit_tags.filter(t=>t.name!==old);
  pending.set(file,data);
  for(const id of ids) revise(id,'unit',u=>{u.tags=u.tags.filter(t=>t!==old);add(u.tags,HERO);});
  return HERO;
}
function ship(race,id,source,labels,mutate,{group='buildable_units',skin=unit(source).skin_groups[0].skins[0],after=source}={}) {
  const u=copy(unit(source)), s=copy(get(skin,'unit_skin'));
  const keys=localized(id,labels);
  for(const stage of s.skin_stages) if(stage.gui) Object.assign(stage.gui,keys);
  u.skin_groups=[{skins:[id]}];
  mutate(u,s);
  // Une unite creee sur place n'occupe pas la flotte : cout virtuel du modele, et jamais ressuscitable
  // (le moteur exige sinon un vrai cout). Une unite envoyee par spawn_units garde un vrai cout (voir temporary).
  if(!u.build?.supply_cost) { const src=unit(source); if(u.build) delete u.build.supply_cost; u.virtual_supply_cost??=src.build?.supply_cost||src.virtual_supply_cost; assert(u.virtual_supply_cost,id+' cout de flotte');
    const plain=o=>{for(const k in o) if(k==='can_ever_be_resurrected') delete o[k]; else if(o[k]&&typeof o[k]==='object') plain(o[k]);}; plain(u); }
  create(id,'unit_skin',s);
  create(id,'unit',u);
  for(const r of [].concat(race)) edit(r,p=>{add(p[group],id,after);});
  return u;
}
function shipItem(race,id,source,group,tags,pre,ability,options={}) {
  const gui=get(id,'ability').gui;
  const item={version:0,item_type:'ship_component',...graphic(source),name:gui.name,description:gui.description,
    build_time:45,price:{credits:1200,metal:250,crystal:300},required_unit_tags:tags,
    ...(pre?{build_prerequisites:[[pre]]}:{}),max_count_on_unit:1,build_group_id:group,ability,...options};
  create(id,'unit_item',item);
  for(const r of [].concat(race)) edit(r,p=>{add(p.ship_components,id);});
}
const worlds = get('sgr_item_tollan_orbital_grid','unit_item').planet_type_groups[0].planet_types;
function ground(race,id,source,group,pre,{types=worlds,extra={}}={}) {
  const {name,description}=get(id,'ability').gui;
  create(id,'unit_item',{version:0,item_type:'planet_component',...graphic(source),name,description,
    build_time:75,price:{credits:1600,metal:400,crystal:350},max_count_on_unit:1,build_group_id:group,
    planet_type_groups:[{planet_types:types,...(pre?{build_prerequisites:[[pre]]}:{})}],ability:id,...extra});
  for(const r of [].concat(race)) edit(r,p=>{add(p.planet_components,id);});
}
function hint(research,id) {
  const subject=get(research,'research_subject');
  const label = o.exists(id,'unit') ? get(id,'unit_skin').skin_stages[0].gui.name : id+'_name';
  const texts = o.phrases.map((d,i)=> {
    const orig=d[subject.description], n=d[label];
    assert(orig&&n, research+' '+id);
    const line = (i?'Unlocks — ':'Débloque — ')+n;
    return orig.includes(line) ? orig : orig+'\n'+line;
  });
  translate(subject.description,...texts);
}
const who = (unit_type,redirection) => ({unit_type,...(redirection?{redirection}:{})});
const self=who('current_spawner'), first=who('first_spawner'), target=who('target'), dest=who('operand_destination');
const planet=(unit=self)=>({...unit,redirection:'current_gravity_well_primary_fixture'});
const well=(unit=self)=>({...unit,redirection:'current_gravity_well'});
const owner=owned_unit=>({player_type:'unit_owner',owned_unit});
const filter=(unit_types,ownerships=enemy,extra={})=>({...unit_types?.length&&{unit_types},ownerships,...extra});
// Filtre par modèle d'unité, avec la contrainte qu'emploie le jeu de base.
// Le moteur accepte de 2 à 5 branches par « ou » : les listes longues sont imbriquées.
const anyOf=list=>list.length===1?list[0]:list.length<=5?{constraint_type:'composite_or',constraints:list}
  :anyOf(Array.from({length:Math.ceil(list.length/4)},(_,i)=>anyOf(list.slice(i*4,i*4+4))));
const byId=(ids,ownerships=enemy,extra={})=>{
  const list=ids.map(unit_definition=>({constraint_type:'has_definition',unit_definition}));
  return filter(null,ownerships,{...extra,constraints:[anyOf(list),...extra.constraints||[]]});
};
const has=(constraint_type,rest={})=>({constraint_type,...rest});
const buffed=buff=>has('has_buff',{buff,include_pending_buffs:true});
const not=constraint=>has('composite_not',{constraint});
const and=(...constraints)=>has('composite_and',{constraints});
const or=(...constraints)=>has('composite_or',{constraints});
const test=(unit,unit_constraint)=>has('unit_passes_unit_constraint',{unit,unit_constraint});
const pass=(target_filter_id,unit=dest)=>has('unit_passes_target_filter',{unit,target_filter_id});
const nearby=(target_filter_id,radius_value='range',radius_origin_unit=self)=>has('has_valid_targets_in_radius',{radius_origin_unit,radius_value,target_count_value:'fixed_one',target_filter_id});
const when=(constraint,action)=>({...action,constraint});
const op=(operator_type,extra={})=>({operator_type,...extra});
const apply=(buff,opts)=>op('apply_buff',{buff,...opts});
const hit=(damage_value='damage',penetration_value='pen',damage_affect_type='hull_and_armor_and_shields')=>op('apply_damage',{damage_source:'ability',damage_affect_type,damage_value,penetration_value});
const repair=(repair_value,affect_type='hull_and_armor_only')=>op('repair_damage',{affect_type,repair_value});
const action=(action_type,extra={})=>({action_type,...extra});
const single=(destination_unit,...operators)=>action('use_unit_operators_on_single_unit',{destination_unit,operators});
const area=(radius_value,filterId,operators,opts={})=>action('use_unit_operators_on_units_in_radius_of_unit',{
  radius_origin_unit:self,radius_value,operators_constraint:pass(filterId),operators:[].concat(operators),...opts});
const event=(trigger_event_type,actions,constraint)=>({trigger_event_type,action_group:{...(constraint?{constraint}:{}),actions:[].concat(actions)}});
const pulse=(execution_interval_value,actions,constraint)=>({execution_interval_value,action_group:{...(constraint?{constraint}:{}),actions:[].concat(actions)}});
const delay=(first_action_delay_time_value,actions,constraint)=>({first_action_delay_time_value,execution_interval_count_value:'fixed_one',action_group:{...(constraint?{constraint}:{}),actions:[].concat(actions)}});
const expire=action('make_buff_dead',{buff:'current_buff'});
const keep={stacking_limit:{stacking_limit:'fixed_one',stacking_limit_met_behavior:'preserve_existing_buff'},stacking_ownership_type:'for_all_players',restart_other_stacked_buffs_when_started:false};
const refresh={stacking_limit:{stacking_limit:'fixed_one',stacking_limit_met_behavior:'restart_existing_buff'},stacking_ownership_type:'for_all_players',restart_other_stacked_buffs_when_started:true};
function buff(id,definition,ui,negative=false){
  const b={version:0,...refresh,...definition};
  if(ui) {
    const {name,hud_icon}=typeof ui==='string'?get(ui,'ability').gui:ui;
    b.gui={name,hud_icon,visibility_scope:negative?'negative':'positive'};
  }
  create(id,'buff',b);
  return id;
}
const vals=values=>Object.entries(values).map(([action_value_id,v])=>({action_value_id,action_value:typeof v==='object'?v:{values:[v]}}));
// Rayon de surface d’un monde, multiplié par k : sert aux distances de sortie et d’amarrage.
const surface=(k,transform_unit=self)=>({transform_type:'surface_radius',transform_unit,values:[k]});
const source=(id,values={},filters={},more={})=>create(id,'action_data_source',{version:0,level_count:1,
  ...Object.keys(values).length&&{action_values:vals(values)},
  ...Object.keys(filters).length&&{target_filters:Object.entries(filters).map(([target_filter_id,target_filter])=>({target_filter_id,target_filter}))},...more});
const spell=(id,graphicId,labels,{values={},filters={},ads={},actions,aim,cast,pre,item=false,passive,active={},settings={}}={})=>{
  source(id,values,filters,ads);
  const a={version:0,action_data_source:id,gui:{...graphic(graphicId),...localized(id,labels)},...settings};
  if(item) a.level_source='unit_item';
  if(pre) Object.assign(a,{level_source:'research_prerequisites_per_level',level_prerequisites:[[[pre]]]});
  if(passive) {
    a.passive_actions={persistant_buff:id+'_watch'};
    buff(id+'_watch',{...keep,make_dead_on_source_ability_released:true,make_dead_on_current_spawner_ownership_changed_from_buff_ownership:true,...passive});
  }
  if(actions){
    const auto_cast={enabled_by_default_behavior:cast?'always':'never'};
    if(cast && cast!==true) auto_cast.caster_constraint=cast;
    if(aim) auto_cast.target_definitions=[{target_filter:aim}]; // le jeu l'exige, même si l'automatique est coupé
    a.active_actions={cooldown_time:'cd',actions:{actions:[].concat(actions)},auto_cast,
      ...aim&&{targeting_type:'unit_targeted',target_filters:[aim],range:'range'},...active};
    // Vers un autre système : le jeu de base choisit une planète à portée, ou reste manuel.
    if(a.active_actions.targeting_ui==='pick_gravity_well'){
      const jumps=a.active_actions.between_gravity_well_range;
      if(jumps) Object.assign(auto_cast,{type:'pick_planet_within_gravity_well_distance',gravity_well_distance_range:jumps});
      else delete a.active_actions.auto_cast;
    }
    // « Fin quand l'effet disparaît » : le jeu veut savoir quel effet surveiller.
    if(/^on_spawned_buff/.test(a.active_actions.stop_use_type||'')&&!a.active_actions.watched_buff){
      const applied=[].concat(actions).flatMap(x=>x.operators||[]).find(x=>x.operator_type==='apply_buff');
      assert(applied,id+' : aucun effet à surveiller'); a.active_actions.watched_buff=applied.buff;
    }
    if(aim&&a.active_actions.range)a.gui.targeting={targeting_type:'range',values:{range:'range'}};
  }
  create(id,'ability',a);
};
const spawn=(id,num=1,extra={})=>op('spawn_units',{units:{required_units:[{unit:id,count:[num,num]}]},
  in_hyperspace:true,arrival_delay_value:'fixed_one',owner_player:owner(self),constrain_available_supply_to_owner_player:false,check_research_prerequisites:false,...extra});
// Création sur place : même circuit que la batterie de missiles déployée du jeu de base.
// Le statut posé sur l'unité porte sa durée de vie.
const here={position_type:'unit_position',unit:self};
const ahead=(distance_value,unit=self)=>({position_type:'distance_in_direction_from_position',distance_value,
  direction:{direction_type:'unit_forward',unit},source_position:{position_type:'unit_position',unit}});
const at=(position,...position_operators)=>action('use_position_operators_on_single_position',{position,position_operators});
const make=(unit_to_create,buff_on_created_unit)=>({operator_type:'create_unit',unit_to_create,buff_on_created_unit,unit_forward:{direction_type:'unit_forward',unit:self}});
const travel=travel_speed_value=>({travel_time:{travel_time_source:'speed_and_distance',travel_speed_value}});
const closer=(unit_a,unit_b,compare_value)=>has('distance_between_units_comparison',{unit_a,unit_b,compare_value,comparison_type:'less_than'});
const stackMod=(modifier_type,value_id,value_behavior='scalar')=>({modifier_type,value_behavior,value_id});
const giveAM=antimatter_restore_value=>op('restore_antimatter',{antimatter_restore_value});
const killed=op('make_dead');
module.exports={...o,get,copy,units,majors,friends,enemy,races,player,edit,add,unit,full,names,localized,graphic,skill,tag,ship,shipItem,worlds,ground,hint,who,self,first,target,dest,planet,well,owner,filter,byId,has,buffed,not,and,or,test,pass,nearby,when,op,apply,hit,repair,action,single,area,event,pulse,delay,expire,keep,refresh,buff,vals,source,spell,spawn,stackMod,giveAM,killed,surface,here,ahead,at,make,travel,closer};
