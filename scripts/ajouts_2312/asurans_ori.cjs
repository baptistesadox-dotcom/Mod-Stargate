'use strict';
const {full,unit,copy,get,create,revise,units,friends,enemy,filter,byId,op,apply,repair,action,single,self,target,first,who,planet,well,has,buffed,not,test,when,pass,and,area,nearby,spawn,expire,pulse,event,delay,keep,spell,source,buff,ground,shipItem,ship,tag,hint,edit,add,localized,translate,phrases,stackMod,vals,graphic,assert}=require('./core.cjs');
const {localScan,yard}=require('./service.cjs');

// 27. Visuel et emplacement des armes de la cité déjà pilotée par les PNJ.
// Titan depuis le 25/12/2026, à la demande de l'utilisateur : elle partage la limite d'un titan avec Epheus et attend sa propre recherche de palier 5.
// Avant, c'était un super-capital : jusqu'à six, dès le palier 4.
const city=full('asuras_city'),launch=full('asuras_launch'),cities='asurans_research_planet_assimilation_speed',epheus='asurans_titan_epheus',foundry='asurans_research_unlock_titan_epheus';
ship('asurans',city,'sgr_npc_asuran_titan_atlantis',
  ['Cité-vaisseau d’Asuras','Asuras city-ship','Titan de siège · Forteresse mobile. Tenez l’orbite en déployant les drones et couvrez les alliés par projection de bouclier. Un seul titan à la fois : la cité ou l’Epheus.','Siege titan · Mobile fortress. Hold orbit with drones and project a shield over nearby allies. One titan at a time: the city or the Epheus.'],
  u=>{
    const ref=unit(epheus);
    for(const k of ['target_filter_unit_type','ai_attack_target','item_builds','items','is_phase_lane_stabilizer'])u[k]=copy(ref[k]);
    u.tags=['titan']; delete u.player_ai;
    u.user_interface.pip_type=ref.user_interface.pip_type;
    u.build.build_kind=ref.build.build_kind;
    u.build.build_group_id=ref.build.build_group_id;
    u.build.prerequisites=[[launch]];
    u.carrier.strikecraft_kinds=['interceptor'];
    for(const k of ['cloak_ability','trade_port','passive_income'])delete u[k];
    u.abilities=[{abilities:['ancients_titan_atlantis_drone_swarm','ancients_titan_atlantis_shield_projection','sgr90_synchronization','sgr90_consensus']}];
  },{after:epheus});
create(launch,'research_subject',{version:0,domain:'military',tier:4,field:'military_engineering',field_coord:[9,6],research_time:360,
  price:{credits:3500,metal:1400,crystal:1400},exotic_price:[{exotic_type:'ultimate',count:2},{exotic_type:'defense',count:1}],prerequisites:[[foundry,cities]],
  ...localized(launch,['Envol de la cité d’Asuras','Asuras city launch',
    'Débloque\n• Cité-vaisseau d’Asuras (titan de siège)\n\nLe Collectif arrache sa cité à la planète et la lance dans la guerre. Un seul titan à la fois : la cité ou l’Epheus.',
    'Unlocks\n• Asuras city-ship (siege titan)\n\nThe Collective tears its city from the planet and sends it to war. One titan at a time: the city or the Epheus.']),
  name_uppercase:launch+'_name_uppercase',hud_icon:'ancients_titan_atlantis_hud_icon',tooltip_picture:'ancients_titan_atlantis_tooltip_picture'});
edit('asurans',p=>{
  // Un titan se range apres Epheus dans la liste de construction, et sa recherche passe en dernier pour l'IA.
  p.buildable_units=p.buildable_units.filter(x=>x!==city);add(p.buildable_units,city,epheus);
  add(p.research.research_subjects,launch,foundry);add(p.ai.research_priorities,launch,'sgr89_asurans_fleet_4');
});
{ // La recherche des cités n'ouvre plus la construction : on retire la ligne ajoutée le 23/12.
  const d=get(cities,'research_subject').description;translate(d,...phrases.map((p,i)=>p[d].split('\n').filter(l=>l!==(i?'Unlocks — Asuras city-ship':'Débloque — Cité-vaisseau d’Asuras')).join('\n')));
}

// 28 et 29. Le masque tactique coupe le tir. L’occultation visuelle est
// conditionnée par le jeu comme sur le Jumper existant. Les restrictions
// de ciblage restent disponibles avec le jeu de base.
function cover(id,art,labels,duration,mode){
  const lab=mode==='lab', cloak=id+'_cloak', quiet=id+'_quiet';
  const actions=[single(lab?target:self,apply(quiet),apply(cloak))];
  spell(id,art,labels,{item:lab,values:{duration,cd:lab?120:75,range:10500,quality:4,alpha:0.3,fade:2,alert:lab?22000:10500},
    // Automatique : le croiseur se cache s'il est à moitié détruit, le transport dès qu'un ennemi est là.
    cast:lab?nearby('foe','alert'):and(nearby('foe','alert'),test(self,has('has_missing_hull',{percentage_missing_threshold:0.5}))),
    actions,aim:lab?'transport':undefined,filters:{foe:filter(units),...lab&&{transport:byId(['asurans_heavy_transport'],['self'])}},
    active:lab?{}:{stop_use_type:'on_spawned_buff_removed'}});
  const end=lab?[event('on_current_spawner_planet_colonized',expire)]:[];
  buff(quiet,{active_duration:'duration',unit_mutations:['disable_can_auto_acquire_weapon_targets','disable_can_use_weapons','disable_can_be_targeted_by_enemies'],
    trigger_event_actions:[...end,event('on_ability_executed',expire,test(self,has('is_using_ability',{ability:'ancients_aurora_drone_swarm'})))]},id);
  buff(cloak,{active_duration:'duration',provides_cloak:true,required_product:'dlc_Herald',
    cloak_alpha_value:'alpha',cloak_fade_duration_value:'fade',unit_modifiers:[stackMod('cloak_quality','quality','additive')],
    time_actions:[pulse('fixed_one',expire,not(test(self,buffed(quiet))))]});
}
const weir=full('weir'),veil=weir+'_veil',route='asurans_research_aurora_vanish';
cover(veil,route+'.research_subject',['Route clandestine','Covert route','Masque le croiseur et suspend ses tirs pour traverser les lignes ennemies.','Conceals the cruiser and suspends weapon fire while crossing enemy lines.'],35,'weir');
ship('asurans',weir,'asurans_aurora',['Aurore de Weir','Weir’s Aurora','Croiseur de reconnaissance des dissidents. Sous occultation, les armes restent silencieuses. Retrouvez votre signature pour ouvrir le feu.','Dissident reconnaissance cruiser. Weapons remain silent during concealment. Drop the cloak before firing.'],u=>{
  u.build.prerequisites=[['asurans_research_unlock_aurora',route]];
  u.abilities=[{abilities:['ancients_aurora_drone_swarm',veil]}];
});
hint(route,weir);
const niam=full('niam'),treaty='asurans_research_niam_treaty';
cover(niam,treaty+'.research_subject',['Laboratoire des doubles de Niam','Niam’s replica laboratory','Affectez des doubles organiques à un transport lourd en orbite pour observer une colonie ennemie sous couverture.','Assign organic doubles to an orbiting heavy transport and observe an enemy colony undercover.'],90,'lab');
ground('asurans',niam,treaty+'.research_subject','utility',treaty);hint(treaty,niam);

// 30. La même impulsion renouvelle l’arrêt des chantiers et la recharge.
// Une prise de contrôle, le retrait du composant ou la fin de la dérivation
// rétablit les capacités sans laisser de modificateur permanent.
const energy=full('conduits'),power='asurans_research_subducts';
const factories=get('sgr_asurans','player').structures.filter(x=>x.includes('_factory_'));
const defenses=get('sgr_asurans','player').structures.filter(x=>/defense|hangar|regenerator|starbase|replicator_station/.test(x));
spell(energy,power+'.research_subject',['Centre de dérivation d’Asuras','Asuras distribution center','Coupez temporairement les chantiers pour recharger les boucliers et les armes des défenses orbitales. La production reprend à la fin de la dérivation.','Pause shipyards to recharge orbital defenses and cycle their weapons. Production resumes when the diversion ends.'],
  {item:true,values:{cd:100,duration:40,tick:2,linger:3,recharge:200,cycle:-0.2,alert:22000},cast:nearby('foe','alert'),
    filters:{foe:filter(units),yard:byId(factories,['self']),defense:byId(defenses,['self'])},
    actions:single(self,apply(energy)),active:{stop_use_type:'on_spawned_buff_removed'}});
buff(energy,{active_duration:'duration',make_dead_on_source_ability_released:true,make_dead_on_current_spawner_ownership_changed_from_buff_ownership:true,
  time_actions:[pulse('tick',[localScan('yard',apply(energy+'_pause')),localScan('defense',[repair('recharge','shields_only'),apply(energy+'_defense')])])] },energy);
buff(energy+'_pause',{active_duration:'linger',unit_mutations:['disable_can_update_unit_production']},energy,true);
buff(energy+'_defense',{active_duration:'linger',weapon_modifiers:[stackMod('cooldown_duration','cycle')]},energy);
ground('asurans',energy,power+'.research_subject','utility',power);hint(power,energy);

// 31. Le bouclier d'un monde est une réserve distincte des boucliers de vaisseau.
// Le générateur la remplit en quelques secondes, puis elle ne se recharge plus :
// à saturation le dôme se dissipe.
const dome=full('kallana'),field='ori_research_kallana_seal',shield='alutar_remote_planetary_shield';
const donor=copy(get(shield,'action_data_source')),domeBuff=copy(get(shield,'buff')),charging=dome+'_charge';
const domeValue=key=>donor.action_values.find(v=>v.action_value_id===shield+'_'+key).action_value;
domeValue('duration').values=[55];
domeValue('max_shield_points').values=[4500];
domeValue('shield_restore').values=[900];
spell(dome,field+'.research_subject',['Générateur de Kallana','Kallana field generator','Déployez un dôme pour absorber le bombardement. Le bouclier se dissipe à saturation ou à la fin du cycle.','Raise a dome against bombardment. The shield dissipates at saturation or when the cycle ends.'],
  {item:true,ads:{...donor,action_values:[...donor.action_values,...vals({cd:155,settle:6,watch:22000,
      left:{transform_type:'per_planet_current_shield_points',transform_unit:self,values:[1]}})],
      target_filters:[...donor.target_filters||[],{target_filter_id:'raid',target_filter:filter(units,enemy,{constraints:[has('is_bombing_planet')]})}]},
    cast:nearby('raid','watch'),actions:single(self,apply(dome))});
Object.assign(domeBuff.gui,{name:dome+'_name',hud_icon:graphic(field+'.research_subject').hud_icon});
const [top,refill]=domeBuff.planet_modifiers;
assert.equal(refill.buff_planet_modifier_id,'remote_planetary_shield_shield_restore');
domeBuff.planet_modifiers=[top];
domeBuff.trigger_event_actions.push(event('on_buff_started',single(self,apply(charging))));
domeBuff.time_actions=[{first_action_delay_time_value:'settle',...pulse('fixed_one',expire,has('value_comparison',{value_a:'left',comparison_type:'less_than',value_b:'fixed_one'}))}];
create(dome,'buff',domeBuff);
buff(charging,{active_duration:'settle',make_dead_on_parent_buff_made_dead:true,planet_modifiers:[refill]});
ground('ori',dome,field+'.research_subject','defense',field);hint(field,dome);

// 32. Même circuit qu’Erebus, réservé aux déserts. Indépendant de la Superporte.
const valley=full('ver_isca'),cranes='ori_research_isca_cranes';
yard('ori',valley,cranes+'.research_subject',cranes,'ori_mothership',['desert'],
  ['Chantiers de Ver Isca','Ver Isca shipyards','Sur un monde désertique, assemblez un vaisseau-mère dans la vallée. Il rejoint l’orbite de la colonie à la fin du chantier.','Build a mothership in the valley of a desert world. It enters orbit when construction is complete.']);

// 34. Le déclencheur d'urgence appartient uniquement au bâtiment équipé.
const amulet=full('pendant'),mandate='sgr89_ori_fleet_4';
spell(amulet,mandate+'.research_subject',['Pendentif de l’Orici','Pendant of the Orici','À la chute du bouclier, le pendentif déploie automatiquement une barrière d’urgence autour du seul vaisseau d’Adria.','When shields fail, the pendant automatically raises an emergency barrier around Adria’s ship alone.'],
  {item:true,values:{duration:8,rearm:120},passive:{trigger_event_actions:[
    event('on_current_spawner_damaged',single(self,apply(amulet),apply(amulet+'_cooling')),
      and(test(self,has('has_missing_shields',{percentage_missing_threshold:0.999})),not(test(self,buffed(amulet+'_cooling')))))]}});
buff(amulet,{active_duration:'duration',unit_mutations:['invulnerable']},amulet);
buff(amulet+'_cooling',{...keep,active_duration:'rearm'});
shipItem('ori',amulet,mandate+'.research_subject','defense',[tag('orici',['ori_adria_titan'],'ori_adria_titan_name')],mandate,amulet);
hint(mandate,amulet);
