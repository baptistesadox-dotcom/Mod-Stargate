'use strict';
const {full,ship,op,single,delay,self,spell,copy,unit,spawn,buff,ground,edit,get,hint,filter,action,when,pass}=require('./core.cjs');
const vanish=op('make_dead',{skip_awarding_experience:true,skip_death_sequence:true,skip_player_statistics:true});
// Auxiliaires issus d'une capacité, jamais placés dans un chantier ni comptés
// deux fois dans le ravitaillement. Ils restent dans le système de déploiement.
function temporary(races,id,model,labels,life,configure=()=>{},more={}) {
  const skill=id+'_service';
  const u=ship(races,id,model,labels,(h,s)=>{
    h.abilities=[{abilities:[skill]}];
    h.can_join_fleet=false;
    delete h.cloak_ability;
    h.build??={build_kind:'corvette',build_group_id:'corvette',build_time:1};
    delete h.build.prerequisites;
    delete h.build.auto_cast_instead_of_rally_when_built;
    delete h.build.exotic_price;
    h.build.price={credits:0}; h.build.supply_cost=1; // spawn_units exige un cout > 0
    for(const l of h.health.levels) l.experience_given_on_death=0;
    configure(h,s);
  },{group:'ability_created_units'});
  const {passive={},values={},...rest}=more;
  // L'unité arrive par l'hyperespace ; l'interdiction de saut n'est posée qu'une fois sur place.
  spell(skill,id,labels,{values:{...values,lifetime:life,settle:15}, ...rest,passive:{...passive,
    time_actions:[...passive.time_actions||[],delay('settle',single(self,op('apply_buff',{buff:id+'_anchor'}))),delay('lifetime',single(self,vanish))]}});
  buff(id+'_anchor',{unit_mutations:['disable_can_hyperspace']});
  return u;
}
// Unité créée sur place par une capacité ou un bâtiment. Le statut <id>_life lit
// la valeur « life » de son créateur et retire l'unité à son terme.
function local(races,id,model,labels,configure,life={}) {
  const u=ship(races,id,model,labels,(h,s)=>{
    h.abilities=[];h.can_join_fleet=false;
    for(const k of ['cloak_ability','items','item_builds','player_ai','hyperspace']) delete h[k];
    const {build_kind,build_group_id,build_radius}=h.build;
    h.build={build_kind,build_group_id,build_time:0,price:{},...(build_radius?{build_radius}:{})};
    for(const l of h.health.levels) l.experience_given_on_death=0;
    configure(h,s);
  },{group:'ability_created_units'});
  buff(id+'_life',{make_current_spawner_dead_on_buff_made_dead:true,active_duration:'life',unit_mutations:['disable_can_hyperspace'],...life});
  return u;
}
const localScan=(target_filter_id,operators)=>action('use_unit_operators_on_units_in_gravity_well_of_unit',{
  gravity_well_origin_unit:self,operators:[].concat(operators).map(operator=>when(pass(target_filter_id),operator))});
// Reprendre le prix de la coque et les prérequis, avec une commande de production
// planétaire. Le délai de sortie est la durée de construction de la coque.
function yard(race,id,building,pre,hull,types,labels){
  const u=unit(hull),{price,build_time,supply_cost}=u.build;
  const active={required_available_supply:'supply'};
  for(const key of Object.keys(price)) active[key+'_cost']=key;
  spell(id,building,labels,{item:true,values:{cd:build_time,delay:build_time,...price,supply:supply_cost},active,
    actions:single(self,spawn(hull,1,{arrival_delay_value:'delay',available_supply_value:'supply',constrain_available_supply_to_owner_player:true,check_research_prerequisites:true}))});
  ground(race,id,building,'economy',pre,{types,extra:{planet_type_groups:[{
    planet_types:types,build_prerequisites:[...u.build.prerequisites.map(row=>[...new Set([...row,pre])])]
  }]}});
  hint(pre,id);
}
// Rayon de détection par saut. Le renseignement dépend du joueur qui a
// lancé l’action, comme pour les éclaireurs du jeu de base.
const scan=(buff,max_jump_distance_value='fixed_one',gravity_well_origin_unit=self)=>action('use_unit_operators_on_gravity_wells',{gravity_well_origin_unit,max_jump_distance_value,operators:[{operator_type:'apply_buff',buff}]});
module.exports={vanish,temporary,local,localScan,yard,scan};
