// Run from the project with Node 22+. Default is a read-only audit.
// The local overhaul and its two installed dependencies provide the effective data.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const base = path.join(root, 'mod/SGR2_Lore_Overhaul');
const mods = path.join(process.env.LOCALAPPDATA || '.', 'sins2/mods');
const installed = path.join(mods, 'SGR2_Lore_Overhaul');
const layers = [base, ...['4286987','4527333'].map(d => path.join(mods,'modio/5762/mods',d)),
  process.env.SINS2_DIR || 'C:/Program Files (x86)/Steam/steamapps/common/Sins2'];
const file = (id, ext) => 'entities/' + id + '.' + ext;
const read = f => fs.existsSync(f) ? fs.readFileSync(f,'utf8') : null;
const parse = str => JSON.parse(str.replace(/^\uFEFF/,''));
const pending = new Map(), manifests = new Map(), owners = new Map(), proposed = new Map();
const races = ['tauri','ancients','asgard','goauld','goauld_baal','wraith','asurans','ori'];
function entity(id,ext='unit') {
  const name = file(id,ext);
  if (pending.has(name)) return structuredClone(pending.get(name));
  for (const dir of layers) {
    const data = read(path.join(dir,name));
    if (data) return parse(data);
  }
  throw Error('Missing ' + name);
}
const locale = lang => 'localized_text/' + lang + '.localized_text';
const dictionaries = ['fr','en'].map(lang => parse(read(path.join(base,locale(lang)))));
function translate(key, fr, en) {
  assert(key && fr && en, 'Missing text for ' + key);
  dictionaries[0][key]=fr;
  dictionaries[1][key]=en;
}
function emit(id,ext,value) {
  const name = file(id,ext);
  assert(!pending.has(name), 'Duplicate output ' + name);
  pending.set(name,value);
  if (!manifests.has(ext)) manifests.set(ext,entity(ext,'entity_manifest'));
  const ids = manifests.get(ext).ids;
  if (!ids.includes(id)) ids.push(id);
}
function profile(id) {
  const unit = entity(id);
  const skin = entity(unit.skin_groups?.[0]?.skins?.[0] || id, 'unit_skin');
  const gui = skin.skin_stages[0].gui;
  const major = ['capital_ship','titan'].includes(unit.target_filter_unit_type);
  const abilities = unit.abilities?.[0]?.abilities || [];
  return {id,unit,gui,major,abilities};
}
const fleet = Object.fromEntries(races.map(r => [r,entity('sgr_'+r,'player').buildable_units]));
const vessels = [...new Set(Object.values(fleet).flat())];
const icon = {
  thrust:'rebel_titan_warpath', engine:'scout_corvette_unstoppable_phase_jump',
  armor:'battle_capital_ship_adaptive_force_field', shield:'loyalist_titan_shield_surge',
  repair:'robotics_cruiser_repair_droids', build:'constructor_ship_build_structure',
  fighter:'carrier_capital_ship_rapid_manufacturing', hangar:'carrier_capital_ship_mass_production',
  emp:'robotics_cruiser_emp_droids', drain:'support_capital_ship_emp_charge',
  slow:'support_capital_ship_magnetic_singularity', jam:'loyalist_titan_disruption_matrix',
  power:'support_capital_ship_overcharge', transfer:'robotics_cruiser_antimatter_droids',
  bomb:'siege_capital_ship_raze_planet', breach:'antiarmor_frigate_coil_shock',
  missile:'siege_capital_ship_missile_barrage', range:'siege_capital_ship_precision_targeting',
  burst:'battle_capital_ship_fusillade', beam:'battle_capital_ship_experimental_beam',
  scan:'research_lab_structure_phase_lane_detector', cloak:'scout_corvette_scout',
  flak:'autocannon_defense_flechette_blast', resist:'loyalist_titan_furious_defense',
  aura:'colony_capital_ship_inspiring_broadcast', shell:'rebel_titan_piercing_shot',
  drone:'torpedo_cruiser_heavy_torpedo', salvo:'long_range_cruiser_breaker_missile'
};
const heavy = ['capital_ship','super_capital_ship','titan'];
const line = ['cruiser',...heavy], ships = ['corvette','frigate',...line];
const orbital = ['structure','starbase'];
const groups = {
  ships, line, heavy, orbital, gun:['structure'], fleet:[...ships,...orbital],
  escort:['corvette','frigate','cruiser'], wings:['strikecraft'], world:['planet'],
  siege:[...line,'starbase'], small:['frigate','corvette','strikecraft']
};
const unit = unit_type => ({unit_type});
const caster = unit('current_spawner'), target = unit('target');
const test = (who,unit_constraint) => ({constraint_type:'unit_passes_unit_constraint',unit:who,unit_constraint});
const has = (constraint_type, more={}) => ({constraint_type,...more});
const hurt = (part='hull', amount=.25) => has('has_missing_'+part,{percentage_missing_threshold:amount});
const active = has('weapon_has_target'), hit = has('has_recently_been_damaged');
const losses = has('has_missing_strikecraft'), bombing = has('is_bombing_planet');
const needAM = has('has_missing_antimatter',{amount_missing_threshold:65});
const op = (operator_type,more={}) => ({operator_type,...more});
const apply = buff => op('apply_buff',{buff});
const single = (destination_unit,operators) => ({action_type:'use_unit_operators_on_single_unit',destination_unit,operators});
const fx = particle_effect => ({alias_name:'cast',alias_binding:{particle_effect}});
const visual = op('play_point_effect',{effect_definition:{binding:'action_data_source',mesh_point:'center',effect:'cast'}});
const lineValue = (value_id,label,value_suffix) => ({
  rendering_type:'single_value',label_text:'tooltip.ability.'+label,value_id,...(value_suffix?{value_suffix}:{})
});
const self = (duration,mods,extra={}) => ({duration,mods,...extra});
const enemy = (group,duration,mods,extra={}) => ({group,duration,mods,enemy:true,...extra});
const ally = (group,duration,mods,extra={}) => ({group,duration,mods,...extra});
const area = (radius,effect) => ({...effect,radius});
const spec = (key,names,text,icon,am,cd,...effects) => ({key,names,text,icon,am,cd,effects});
const ultimate = a => ({...a,ultimate:true});
const when = (condition,a) => ({...a,when:condition});
const withFX = (vfx,a) => ({...a,vfx});
const additive = new Set(['armor_strength','detection_quality','detection_range']);
const weapons = new Set(['range','cooldown_duration','damage','tracking_speed']);
const stack = {stacking_limit:{stacking_limit:'fixed_one',stacking_limit_met_behavior:'replace_existing_buff'},
  stacking_ownership_type:'for_all_players',restart_other_stacked_buffs_when_started:true};
// Ability power (spell_power) comes from research and components. As in the base game, it scales
// what an ability does: +0.5 % per point on amounts and +0.25 % on the length of its effects.
// Antimatter gifts stay flat so a transfer can never create more than it costs.
const perPower={amount:.005,time:.0025};
const powered=(values,rate)=>({ratio_type:'per_spell_power',ratio_values:values.map(v=>Number((v*rate).toFixed(6)))});
// Healing is always a share of the recipient's maximum, restored every second: a flat amount
// that saves a frigate is worthless on a capital ship.
const maximum={hull:'per_max_hull_points',armor:'per_max_armor_points',shield:'per_max_shield_points',planet:'per_planet_max_health_points'};
const amount=(values,of,power)=>({...(of?{transform_type:maximum[of],transform_unit:caster}:{}),values,
  ...(power?{ratio:powered(values,power)}:{})});
const renewal={
  repair:{label:'hull_and_armor_restore_rate',parts:{hull:'hull_only',armor:'armor_only'},total:'Coque et blindage sur la durée (% de chaque maximum) :|Total hull/armor, % of maximum:'},
  armor:{label:'armor_restore_rate',parts:{armor:'armor_only'},total:'Blindage sur la durée (% du maximum) :|Total armor, % of maximum:'},
  shield:{label:'shield_restore_rate',parts:{shield:'shields_only'},total:'Total boucliers, en % du maximum :|Total shields, % of maximum:'},
  planet:{label:'planet_health_restore_rate',parts:{planet:null},total:'Total santé planétaire, en % du maximum :|Total planet health, % of maximum:'}
};
const exchange={
  give:{id:'give',operator:'restore_antimatter',field:'antimatter_restore_value',label:'antimatter_restore',power:0},
  drain:{id:'drain',operator:'remove_antimatter',field:'antimatter_remove_value',label:'antimatter_removed',power:perPower.amount},
  clean:{id:'purge',operator:'remove_corruption',field:'corruption_remove_value',label:'corruption_purged',power:perPower.amount}
};
const wording=(key,both)=>{
  translate('sgr90_'+key,...both.split('|'));
  return 'sgr90_'+key;
};
const crowd={
  ships:['vaisseaux','vaisseau','ships','ship'],
  line:['croiseurs, capitaux et Titans','croiseur, capital ou Titan','cruisers, capital ships and titans','cruiser, capital ship or titan'],
  heavy:['capitaux et Titans','capital ou Titan','capital ships and titans','capital ship or titan'],
  siege:['croiseurs, capitaux, Titans et bases stellaires','croiseur, capital, Titan ou base stellaire','cruisers, capital ships, titans and starbases','cruiser, capital ship, titan or starbase'],
  escort:['corvettes, frégates et croiseurs','corvette, frégate ou croiseur','corvettes, frigates and cruisers','corvette, frigate or cruiser'],
  fleet:['vaisseaux, structures et bases stellaires','vaisseau, structure ou base stellaire','ships, structures and starbases','ship, structure or starbase'],
  orbital:['structures et bases stellaires','structure ou base stellaire','structures and starbases','structure or starbase'],
  gun:['structures','structure','structures','structure'],
  wings:['escadrilles','escadrille','strike craft','strike craft'],
  world:['planètes','planète','planets','planet']
};
// Every block of a tooltip says who is affected.
function audience(e) {
  if(!e.group) return wording('on_self','Sur le vaisseau :|On this ship:');
  const [many,one,manyEN,oneEN]=crowd[e.group], side=(e.enemy?'enemy_':'ally_')+e.group;
  return e.radius?wording('in_range_'+side,(e.enemy?'Ennemis':'Alliés')+' à portée : '+many+'|'+(e.enemy?'Enemies':'Allies')+' in range: '+manyEN):
    wording('target_'+side,'Cible '+(e.enemy?'ennemie':'alliée')+' : '+one+'|'+(e.enemy?'Enemy':'Allied')+' target: '+oneEN);
}
const perSecond={value_suffix:'per_second'};
const percent=(value_id,label_text,more={})=>({rendering_type:'single_value',label_text,value_id,
  value_float_format:'percentage_one_decimal_place',value_color:'positive',...more});
const overTime=duration=>({value_modifiers:[{operator_type:'multiply',operand_value:duration}]});
// Automatic healing waits for someone who needs it.
function wounded(e) {
  const kinds=Object.keys(e.regen||{}), parts=[];
  if(kinds.includes('repair')||kinds.includes('armor')) parts.push(hurt('armor',.12));
  if(kinds.includes('repair')) parts.push(hurt('hull',.08));
  if(kinds.includes('shield')) parts.push(hurt('shields',.25));
  return parts.length>1?has('composite_or',{constraints:parts}):parts[0];
}
function compile(ship,p) {
  const id = 'sgr90_'+p.key;
  assert(!owners.has(id),'Duplicate skill '+id);
  owners.set(id,ship.id);
  const ranks = p.ultimate ? [5,9] : ship.major ? [0,2,4,6,8] : null;
  const count = ranks?.length || 1;
  const gui = {hud_icon:p.icon==='ship'?ship.gui.hud_icon:'trader_'+icon[p.icon]+'_ability_hud_icon',
    name:id+'_name',description:id+'_description'};
  assert(gui.hud_icon && !gui.hud_icon.includes('undefined'),id);
  translate(gui.name,...p.names.split('|'));
  translate(gui.description,...p.text.split('|'));
  const data = {version:0,level_count:count,action_values:[]};
  const add = (k,v) => (data[k]??=[]).push(v);
  function value(key,x,{whole,of,power}={}) {
    assert(!data.action_values.some(v=>v.action_value_id===key),id+' duplicate '+key);
    const [a,b] = Array.isArray(x)?x:[x,x];
    const values = Array.from({length:count},(_,i)=>{
      const n=a+(b-a)*i/Math.max(count-1,1);
      return whole?Math.round(n):Number(n.toFixed(4));
    });
    assert(values.every(Number.isFinite),id+' invalid '+key);
    add('action_values',{action_value_id:key, action_value:amount(values,of,power)});
    return key;
  }
  const filters = (key,eff) => {
    const target_filter = {unit_types:groups[eff.group],ownerships:eff.enemy?['enemy']:['self','friendly']};
    if(eff.filter) target_filter.constraints=[eff.filter];
    assert(target_filter.unit_types,id+' invalid group '+eff.group);
    if (!eff.enemy && !eff.radius && eff.group!=='world') target_filter.constraints=[has('not_self')];
    add('target_filters',{target_filter_id:key,target_filter});
    return key;
  };
  const actions=[], blocks=[];
  let lines;
  const block=header=>{
    lines=[];
    blocks.push({...(header?{header_text:header}:{}),lines});
  };
  const auto = {enabled_by_default_behavior:p.manual?'never':'always'};
  const cast = {cooldown_time:value('cd',p.cd),actions:{actions},auto_cast:auto};
  if (p.am) cast.antimatter_cost=value('am',p.am);
  const aim = p.effects.filter(e=>e.group&&!e.radius);
  assert(aim.length<=1,id+' ambiguous target');
  if (aim.length) {
    const t=aim[0], filter=filters('target',t);
    Object.assign(cast,{targeting_type:'unit_targeted',target_filters:[filter],range:value('range',t.range||6500)});
    gui.targeting={targeting_type:'range',values:{range:'range'}};
    auto.target_definitions=[{target_filter:filter,...(t.check?{target_constraint:test(target,t.check)}:{})}];
  }
  if (p.when || !aim.length) auto.caster_constraint=test(caster,p.when||active);
  // Avoid a capital-sized flash on every frigate, and reserve the large dome for Scorpion.
  const particle = p.vfx || (!ship.major?'none':aim[0]?.enemy ? 'vfx_tauri_ecm_pulse' :
    ['repair','shield','armor','resist','build'].includes(p.icon)?'sgr85_aegis':'none');
  if (particle!=='none') {
    add('effect_alias_bindings',fx(particle));
    actions.push(single(aim.length?target:caster,[visual]));
  }
  function status(e,suffix) {
    const key = id+suffix, ticks=e.regen||e.pulse;
    // Repeated effects use the base game's finite timer: one tick a second, then the buff ends.
    const dur=value('dur'+suffix,e.duration,ticks?{whole:true}:{power:e.penalty?0:perPower.time});
    const details=[], ops=[];
    const show=line=>{
      lines.push(line);
      details.push(line);
    };
    const b={version:0,...(ticks?{make_dead_on_all_finite_time_actions_done:true}:{active_duration:dur}),...stack,
      gui:{hud_icon:gui.hud_icon,name:gui.name,visibility_scope:e.enemy||e.penalty?'negative':'positive'}};
    for(const [kind,x] of Object.entries(e.regen||{})) {
      const {label,parts,total}=renewal[kind];
      const ids=Object.entries(parts).map(([of,affect_type])=>{
        const v=value('regen_'+of+suffix,x,{of,power:perPower.amount});
        ops.push(affect_type?op('repair_damage',{affect_type,repair_value:v}):op('restore_planet_health',{restore_amount_value:v}));
        return v;
      });
      show(percent(ids[0],'tooltip.ability.'+label,perSecond));
      lines.push(percent(ids[0],wording('total_'+kind,total),overTime(dur)));
    }
    if(e.pulse) ops.push(strike(e.pulse,suffix,dur));
    for (const [label,x] of Object.entries(e.mods)) {
      const [modifier_type,tag] = label.split('/');
      const what=weapons.has(modifier_type)?'weapon':'unit';
      const field='buff_'+what+'_modifier', ident=field+'_id';
      const key='m'+(data.buff_unit_modifiers?.length||0)+(data.buff_weapon_modifiers?.length||0)+suffix;
      const item={modifier_type,value_behavior:additive.has(modifier_type)?'additive':'scalar',value_id:value('v_'+key,x)};
      if (tag==='bomb') item.weapon_type='planet_bombing';
      else if (tag) item.tags=[tag];
      add(field+'s',{[ident]:key,[field]:item});
      (b[what+'_modifiers']??=[]).push({[ident]:key});
      show({rendering_type:field,[what+'_modifier_id']:key});
    }
    lines.push(lineValue(dur,'duration','seconds'));
    if (e.lock) {
      b.unit_mutations=['disable_can_hyperspace'];
      show({rendering_type:'single_line',label_text:wording('jump_lock','Saut hyperspatial impossible|Hyperspace jump unavailable'),value_color:'negative'});
    }
    if (details.length) b.gui.tooltip_line_groups=[{lines:details}];
    if(ops.length) b.time_actions=[{execution_interval_value:'fixed_one',execution_interval_count_value:dur,
      action_group:{actions:[single(caster,ops)]}}];
    if (e.after) {
      const current=lines;
      block(wording('aftermath','Contrecoup :|Aftermath:'));
      const next=status({...e.after,penalty:true},suffix+'_reload');
      lines=current;
      b.trigger_event_actions=[{trigger_event_type:'on_buff_made_dead',action_group:{actions:[single(caster,[apply(next)])]}}];
    }
    emit(key,'buff',b);
    return key;
  }
  // A single hit, or one hit per second when a duration is given.
  function strike(e,suffix,dur) {
    const damage_value=value('damage'+suffix,e.damage,{power:perPower.amount}), penetration_value=value('pen'+suffix,e.pen||350);
    const label=!e.pierce?'tooltip.ability.damage'+(dur?'_rate':''):dur?'tooltip.ability.hull_and_armor_damage_rate':
      wording('direct_damage','Dégâts directs coque/armure :|Direct hull/armor damage:');
    lines.push({rendering_type:'single_value',label_text:label,value_id:damage_value,...(dur?perSecond:{})});
    if(dur) lines.push({...lineValue(damage_value,'total_damage'),...overTime(dur)});
    lines.push(lineValue(penetration_value,'armor_penetration'));
    return op('apply_damage',{damage_source:'ability',damage_affect_type:e.pierce?'hull_and_armor_only':'hull_and_armor_and_shields',
      damage_value,penetration_value});
  }
  function operators(e,suffix) {
    const ops=[];
    if(e.damage) ops.push(strike(e,suffix));
    for(const [k,x] of Object.entries(exchange)) if(e[k]) {
      const v=value(x.id+suffix,e[k],{power:x.power});
      ops.push(op(x.operator,{[x.field]:v}));
      lines.push(lineValue(v,x.label));
    }
    assert(!['shield','armor','repair','heal','planet'].some(k=>k in e),id+' flat healing: use regen');
    if(e.duration) ops.push(apply(status(e,suffix)));
    assert(ops.length || p.drones,id+' empty effect');
    return ops;
  }
  for(const [i,e] of p.effects.entries()) {
    const suffix='_'+i;
    block(e.group||p.effects.length>1?audience(e):null);
    const ops=operators(e,suffix);
    if(e.radius) {
      const radius_value=value('radius'+suffix,e.radius), target_filter_id=filters('area'+suffix,e);
      lines.push(lineValue(radius_value,'radius'));
      gui.targeting??={targeting_type:'radius',values:{radius:radius_value}};
      const constraint=has('unit_passes_target_filter',{unit:unit('operand_destination'),target_filter_id});
      // Check for a relevant group before spending antimatter. Repair casts look
      // for an injured ally, without filtering undamaged ships out of other bonuses.
      const care=wounded(e);
      if(e.enemy || e.group==='wings' || e.group==='orbital' || care) {
        const filter=care ? filters('injured'+suffix,{...e,filter:care}) : target_filter_id;
        const nearby=has('has_valid_targets_in_radius',{radius_origin_unit:caster,
          target_filter_id:filter,radius_value,target_count_value:value('need'+suffix,1)});
        // An ultimate also keeps its own trigger: healing scratches is not worth it.
        const keep=care?p.ultimate&&p.when:auto.caster_constraint;
        auto.caster_constraint=keep?has('composite_and',{constraints:[auto.caster_constraint,nearby]}):nearby;
      }
      actions.push({action_type:'use_unit_operators_on_units_in_radius_of_unit',radius_origin_unit:caster,
        radius_value,operators:ops.map(o=>({...o,constraint}))});
    } else if (ops.length) actions.push(single(e.group?target:caster,ops));
  }
  if (p.cloak) {
    // Keep Herald's event handling, memory and product gate. Limit the duration and
    // remove its unrelated damage reward. The independent defensive effect is universal.
    const ref='ancients_corvette_covert_puddlejumper_cloak';
    const original=entity(ref,'action_data_source');
    const b=entity(ref,'buff');
    const threat=filters('threat',{group:'ships',enemy:true});
    const approach=has('composite_and',{constraints:[test(caster,safe),
      has('has_enemy_units_in_gravity_well',{gravity_well_reference_unit:caster,target_filter_id:threat})]});
    auto.caster_constraint=approach;
    cast.ai_only_auto_cast={enabled_by_default_behavior:'always',caster_constraint:approach};
    for (const [k,v] of Object.entries(original)) if(k.includes('memory')) data[k]=v;
    for(const {action_value_id:k,action_value:v} of original.action_values) {
      if(k.includes('weapon_damage_boost')||k==='cooldown_time_value') continue;
      value(k,v.values[0]);
      Object.assign(data.action_values.at(-1).action_value,{...v,values:data.action_values.at(-1).action_value.values});
    }
    b.trigger_event_actions=b.trigger_event_actions.filter(a=>a.trigger_event_type!=='on_buff_made_dead');
    b.active_duration='dur_0';
    b.gui.name=gui.name;
    b.gui.hud_icon=gui.hud_icon;
    emit(id+'_cloak','buff',b);
    actions.push(single(caster,[apply(id+'_cloak')]));
  }
  if (p.drones) {
    // Reuse the game's steerable torpedoes and launch them from the Hammond's actual mounts.
    const ref=entity('ancients_capital_battleship_drone_swarm','ability');
    const template=entity(ref.action_data_source,'action_data_source');
    data.per_buff_memory_declaration=template.per_buff_memory_declaration;
    for(const entry of template.action_values) {
      const k=entry.action_value_id;
      const x=k.endsWith('execution_count_value')?[16,24]:k.endsWith('execution_interval_value')?[.24,.2]:
        k.endsWith('damage_value')?[115,135]:k.endsWith('bypass_shields_chance_value')?[.35,.45]:
        entry.action_value.values.slice(0,2);
      entry.action_value.values=x;
      if(k.endsWith('damage_value')) entry.action_value.ratio=powered(x,perPower.amount);
      add('action_values',entry);
    }
    const b=entity('ancients_drone_swarm_on_target','buff');
    Object.assign(b,stack);
    emit(id+'_flight','buff',b);
    actions.push(single(target,[apply(id+'_flight')]));
    lines.push({rendering_type:'single_value',label_text:wording('drones','Drones lancés :|Drones launched:'),value_id:'ancients_drone_swarm_execution_count_value'},
      lineValue('ancients_drone_swarm_damage_value','damage'),
      {...lineValue('ancients_drone_swarm_damage_value','total_damage'),...overTime('ancients_drone_swarm_execution_count_value')});
    p.positions=ship.unit.weapons.weapons.filter(w=>w.weapon==='ancients_drone')
      .flatMap(w=>w.non_turret_muzzle_positions.map(position=>({position,rotation:[1,0,0,0,1,0,0,0,1]})));
    assert(p.positions.length>0);
  }
  const sections=blocks.filter(g=>g.lines.length);
  if (sections.length) gui.tooltip_line_groups=sections;
  emit(id,'action_data_source',data);
  emit(id,'ability',{version:0,action_data_source:id,
    ...(ranks?{level_source:'internal_level',min_required_unit_levels:ranks}:{}),
    ...(p.ultimate?{is_ultimate_ability:true}:{}),...(p.positions?{ability_positions:p.positions}:{}),active_actions:cast,gui});
  return id;
}
function equip(id,...powers) {
  const ship=profile(id);
  assert(vessels.includes(id) && !proposed.has(id),id);
  assert((ship.unit.abilities||[]).length<=1,id+' has variants');
  const ids=powers.map(x=>typeof x==='string'?x:compile(ship,x));
  assert(ids.length && ids.length<=5 && new Set(ids).size===ids.length,id);
  ship.unit.abilities=[{...ship.unit.abilities?.[0],abilities:ids}];
  proposed.set(id,ids);
  emit(id,'unit',ship.unit);
}
function flag(id,isUltimate) {
  const a=entity(id,'ability');
  a.is_ultimate_ability=isUltimate;
  emit(id,'ability',a);
}
function describe(id,fr,en) {
  translate(profile(id).gui.description,fr,en);
}

// Tau'ri. The colony and Flak research paths and SOL's two signature powers remain intact.
function tau(hull,...skills) {
  equip('tauri_'+hull,...skills.map(s=>typeof s==='string'?'tauri_ability_'+s:s));
}
const safe = has('composite_not',{constraint:has('has_recently_fired_weapon')});
const veil = a => ({...when(safe,a),cloak:true,manual:true,vfx:'none'});
const air = (radius,dur,mods) => area(radius,ally('wings',dur,mods));
const pulse = (damage,more={}) => ({damage,...more});
const mend = (kinds,more={}) => ({regen:kinds,...more});
const siege = p=>when(bombing,p);
const beam = a=>withFX('tauri_plasma_beam_impact',a);
const blast = a=>withFX('vfx_tauri_nuke_detonation',a);

tau('bc304_daedalus','nuke_teleport',
  spec('extraction','Extraction Asgard|Asgard extraction',
    'Recharge chaque seconde les boucliers d’un allié blessé et accélère son repli. Conservez une réserve d’antimatière pour le secourir.|Restores a damaged ally’s shields every second and speeds up its retreat. Save antimatter for the rescue.',
    'engine',170,[78,58],ally('ships', [8,14],{max_linear_speed:[.24,.42],hyperspace_charge_time:[-.15,-.3]}, mend({shield:[.02,.025]},{check:hurt('hull',.3)}))),
  'asgard_shield_burst',
  ultimate(when(hit,spec('corridor','Corridor de repli|Withdrawal corridor',
    'Accélère le repli des alliés proches et ralentit les tirs des poursuivants.|Nearby allies disengage faster while pursuers take longer to reload.',
    'ship',125,[130,105],area(5200,ally('ships',[12,16],{hyperspace_charge_time:[-.28,-.38],max_linear_speed:[.15,.22]})),
    area(4600,enemy('ships',[12,16],{cooldown_duration:[.2,.3]}))))));

tau('bc304',spec('designation','Désignation de cible|Target designation',
  'Désigne un bâtiment à la flotte. Une seule marque par cible augmente les dégâts reçus.|Marks one ship for the fleet. Only one mark increases incoming damage at a time.',
  'range',40,[50,38],enemy('line',[9,13],{damage_taken:[.06,.1]},{range:7800})),
  'nuke_teleport',
  spec('boarding','Équipe SG à bord|SG boarding team',
    'Téléporte une équipe SG chez l’ennemi. Le sabotage ralentit le tir de ses armes et ses manœuvres.|Beams an SG team aboard an enemy ship. Sabotage slows its weapons and its turns.',
    'emp',60,[56,44],enemy('line',[10,16],{cooldown_duration:[.12,.24],max_angular_speed:[-.16,-.32]},{range:6500})),
  'mark9_salvo');

tau('bc304_apollo',
  spec('trajectory','Calcul de trajectoire|Trajectory prediction',
    'Allonge la portée des missiles pour ouvrir le feu à distance.|Extends missile range for a long-distance opening salvo.',
    'range',30,46,self([14,22],{'range/missile':[.14,.28]})),
  spec('decoys','Leurres balistiques|Ballistic decoys',
    'Sature les défenses rapprochées de la cible. Ses batteries antimissiles suivent et rechargent moins vite.|Overloads the target’s point defenses, slowing tracking and reload.',
    'jam',42,45,enemy('fleet',[9,15],{'tracking_speed/point_defense':[-.18,-.34],'cooldown_duration/point_defense':[.18,.34]},{range:8400})),
  spec('launcher','Plateforme de lancement|Launch platform',
    'Stabilise les lanceurs au prix d’une forte perte de vitesse. Seuls les missiles gagnent en puissance.|Stabilizes the launchers at a steep speed cost. Only missiles gain damage.',
    'missile',55,58,self([12,18],{max_linear_speed:-.65,'damage/missile':[.22,.42]})),
  'apollo_horizon_barrage');

tau('bc304_odyssey',
  veil(spec('odyssey_veil','Occultation|Cloaking field',
    'Réduit les dégâts subis pendant l’approche. Avec Herald, l’occultation suspend les tirs automatiques et expose la coque. Attaquer dégrade le camouflage.|Reduces incoming damage on approach. With Herald, cloaking suspends automatic fire and exposes the hull. Attacking degrades the cloak.',
    'cloak',55,75,self([9,17],{damage_taken:[-.14,-.24],max_linear_speed:.15}))),
  withFX('sgr85_solar',spec('zpm','Surcharge E2PZ|ZPM overload',
    'Injecte une forte réserve d’antimatière dans les armes et les boucliers pour une courte surpuissance.|Diverts a large antimatter reserve to weapons and shields for a short surge.',
    'power',105,76,self([10,16],{damage:[.1,.2],shield_point_restore_rate:[.35,.65]}))),
  spec('subspace_scan','Analyse subspatiale|Subspace scan',
    'Étend la détection et améliore le repérage des unités occultées.|Extends detection range and reveals more effectively cloaked units.',
    'scan',35,54,self([15,23],{detection_range:[3000,6000],detection_quality:[2,6]})),
  'odyssey_time_dilation');

tau('x303_prometheus','capital_colonize','prometheus_shields',
  when(hit,spec('workshop','Atelier de campagne|Field workshop',
    'Répare chaque seconde les corvettes, frégates et croiseurs proches. Les bâtiments lourds dépendent du Scorpion.|Repairs nearby corvettes, frigates and cruisers every second. Heavy ships need a Scorpion.',
    'repair',50,50,area([3200,4800],ally('escort',12,{},mend({repair:[.008,.016]}))))),
  'sgc_command_rally');
tau('capital_concordia','capital_colonize',
  spec('engineers','Équipes du génie|Engineering teams',
    'Répare chaque seconde la coque et le blindage d’une structure orbitale ou d’une base stellaire alliée.|Repairs hull and armor on a friendly structure or starbase every second.',
    'build',45,42,ally('orbital',12,{},mend({repair:[.015,.03]},{check:hurt('hull',.12)}))),
  'carrier_shield_support',
  ultimate(spec('perimeter','Périmètre défensif|Defensive perimeter',
    'Déploie les secours sur un monde allié. Restaure sa santé toutes les secondes pendant le bombardement.|Deploys emergency teams on a friendly world to restore health every second under bombardment.',
    'ship',125,[130,105],ally('world',[15,20],{},mend({planet:[.016,.024]},{range:10500,check:hurt('planet_health',.12)})))));
tau('capital_scorpion',
  spec('purge','Purge ciblée|Targeted purge',
    'Élimine de la corruption sur un allié et consolide temporairement son blindage.|Removes corruption from an ally and temporarily reinforces its armor.',
    'armor',45,48,ally('ships',[10,18],{armor_strength:[10,22]},{clean:[200,500],check:hit})),
  'sgc_repair_bay','bc304_ecm_jam','scorpion_aegis_dome');
tau('capital_poseidon',
  spec('control','Contrôle aérien|Air control',
    'Coordonne les tirs des chasseurs et bombardiers alliés proches.|Coordinates the weapons of nearby allied fighters and bombers.',
    'aura',42,50,air(5800,[14,22],{damage:[.1,.2],tracking_speed:[.15,.35]})),
  when(losses,spec('hangar','Pont de maintenance|Maintenance deck',
    'Accélère le remplacement des appareils perdus par le Poséidon.|Rebuilds the Poseidon’s lost strike craft faster.',
    'hangar',45,65,self([18,30],{strikecraft_build_time:[-.22,-.38]}))),
  spec('raid','Raid de B-302|B-302 raid',
    'Concentre une frappe sur une cible lourde et gêne sa défense rapprochée.|Strikes a heavy target and disrupts its point defenses.',
    'drone',65,55,enemy('siege',10,{'cooldown_duration/point_defense':[.13,.25]},{damage:[520,1000],range:8500})),
  'poseidon_scramble_wing');
tau('capital_achilles','achilles_plasma_overload',
  spec('lock','Verrouillage lourd|Heavy lock',
    'Entrave les manœuvres d’un capital ou d’un Titan.|Hampers the maneuvers of a capital ship or titan.',
    'slow',45,44,enemy('heavy',[8,14],{max_linear_speed:[-.2,-.4],max_angular_speed:[-.15,-.3]})),
  when(needAM,spec('coolant','Dissipateurs thermiques|Heat sinks',
    'Réduit brièvement la puissance de feu pour récupérer de l’antimatière et refroidir les systèmes.|Temporarily sacrifices firepower to replenish antimatter and cool down systems.',
    'transfer',0,80,self(10,{damage:-.2,ability_cooldown_duration:[-.1,-.22]},{give:[40,80]}))),
  ultimate(beam(spec('lance','Lance Asgard|Asgard lance',
    'Frappe un seul bâtiment lourd au fil de six impulsions. La focalisation ralentit Achille.|Hits one heavy vessel in six pulses. Focusing the lance slows Achilles.',
    'beam',135,[98,85],enemy('siege',6,{}, {pulse:pulse([380,560]),range:7200}),self(6,{max_linear_speed:-.7})))));
tau('capital_excalibur',
  spec('spotter','Observation orbitale|Orbital spotting',
    'Repère les fortifications et augmente la portée des lanceurs de siège.|Spots defenses and extends the reach of siege missiles.',
    'scan',35,52,self([12,20],{detection_range:[3000,5000],'range/missile':[.12,.24]})),
  spec('breach','Brèche de siège|Siege breach',
    'Fragilise le blindage d’une structure ou d’une base stellaire.|Weakens armor on one structure or starbase.',
    'breach',50,52,enemy('orbital',[12,20],{armor_strength:[-18,-38]},{range:9000})),
  siege(spec('battery','Batteries planétaires|Planetary batteries',
    'Accélère la recharge des seules armes de bombardement.|Accelerates reload for planetary bombardment weapons only.',
    'bomb',48,58,self([15,23],{'cooldown_duration/bomb':[-.15,-.27]}))),
  'excalibur_siege_protocol');
tau('capital_heracles',
  when(hurt('shields',.75),spec('reactive','Blindage réactif|Reactive armor',
    'Renforce le blindage quand les boucliers cèdent. Le lancement automatique attend 75 % de pertes de bouclier.|Reinforces armor as shields fail. Autocast waits for 75% shield loss.',
    'armor',40,55,self([12,20],{armor_strength:[25,45]}))),
  when(hit,spec('gauss','Riposte railgun|Railgun retaliation',
    'Accélère le tir des railguns lourds sous le feu ennemi.|Accelerates heavy railgun fire while under attack.',
    'burst',45,47,self([10,18],{'cooldown_duration/gauss':[-.18,-.3]}))),
  'asgard_shield_burst','heracles_juggernaut_overcharge');

tau('bc305_titan',
  spec('blitz','Approche éclair|Blitz approach',
    'Accélère l’approche et facilite l’orientation des armes vers la proie.|Closes the gap quickly and turns weapons towards the prey.',
    'thrust',60,52,self([10,18],{max_linear_speed:[.32,.56],max_angular_speed:[.2,.4]})),
  when(hit,spec('counter','Contre-mesures|Countermeasures',
    'Ralentit les poursuivants proches et perturbe le suivi de leurs tourelles.|Slows nearby pursuers and disrupts turret tracking.',
    'jam',85,68,area(4400,enemy('ships',[8,12],{max_linear_speed:[-.12,-.24],tracking_speed:[-.18,-.34]})))),
  spec('systems','Ciblage des systèmes|Subsystem targeting',
    'Perturbe la recharge des boucliers et vide une partie de l’antimatière de la cible.|Impairs shield recovery and drains some of the target’s antimatter.',
    'emp',75,64,enemy('siege',[15,23],{shield_point_restore_rate:[-.4,-.72]},{drain:[40,80],range:8200})),
  ultimate({ ...withFX('none',spec('drone_hunt','Essaim de drones anciens|Ancient drone swarm',
    'Lance 16 puis 24 drones guidés sur une seule cible lourde. Chaque drone a une chance de traverser les boucliers. Dégâts indiqués par drone.|Launches 16 then 24 guided drones at one heavy target. Each drone may bypass shields. Damage shown per drone.',
    'ship',180,[105,90],enemy('siege',0,{},{range:8500}))), drones:true }));
tau('titan_hephestus',
  when(hit,spec('anchor','Ancrage orbital|Orbital anchor',
    'S’ancre pour encaisser le feu. Impossible de sauter tant que l’ancrage est actif.|Anchors to withstand fire. Jumping is unavailable while anchored.',
    'resist',70,70,self([12,20],{max_linear_speed:-.8,damage_taken:[-.18,-.3]},{lock:true}))),
  spec('intercept','Interception lourde|Heavy interception',
    'Accélère les tourelles défensives du Titan contre les missiles et les chasseurs.|Accelerates the titan’s point defense against missiles and strike craft.',
    'flak',55,48,self([12,20],{'tracking_speed/point_defense':[.28,.6],'cooldown_duration/point_defense':[-.15,-.27]})),
  spec('forge','Fonderie de trinium|Trinium foundry',
    'Refabrique chaque seconde le blindage d’un croiseur, capital ou Titan allié.|Rebuilds the armor of an allied cruiser, capital ship or titan every second.',
    'repair',85,62,ally('line',[10,12],{},mend({armor:[.03,.04]},{check:hurt('armor',.3)}))),
  ultimate(when(hit,spec('bastion','Bastion Héphaïstos|Hephaestus bastion',
    'Verrouille le Titan sur place. Les alliés proches au déclenchement reçoivent des réparations chaque seconde, sans cumul.|Locks the titan in place. Nearby allies receive non-stacking repairs every second from activation.',
    'ship',185,[145,120],self([14,18],{max_linear_speed:-1},{lock:true}),
    area(5500,ally('ships',[14,18],{},mend({repair:[.01,.015]})))))));
tau('titan_sol','sol_scramble_armada',
  spec('mirv','Saturation MIRV|MIRV saturation',
    'Accélère le tir des missiles. La recharge des lanceurs ralentit ensuite pendant 16 secondes.|Accelerates missile fire. The launchers then reload more slowly for 16 seconds.',
    'missile',115,82,self([8,12],{'cooldown_duration/missile':[-.26,-.38]},
      {after:self(16,{'cooldown_duration/missile':.25})})),
  when(hurt('shields',.5),spec('containment','Confinement du réacteur|Reactor containment',
    'Réduit la puissance des armes pendant que le réacteur restaure les boucliers chaque seconde.|Reduces weapon power while the reactor restores shields each second.',
    'shield',130,90,self([12,16],{damage:-.32},mend({shield:[.008,.012]})))),
  'sol_apocalypse_nuke');


// Frigates and support ships use a single rank. Hulls without reactors spend no antimatter.
tau('cruiser_ares',spec('interference','Interférence ciblée|Targeted interference',
  'Perturbe le rechargement d’un capital ou Titan ennemi en train de tirer.|Delays the reload of a firing enemy capital ship or titan.',
  'jam',55,62,enemy('heavy',10,{cooldown_duration:.2},{check:active})));
tau('cruiser_nyx',veil(spec('silence','Silence radio|Radio silence',
  'Accélère le repli et réduit les dégâts reçus. Avec Herald, l’occultation suspend les tirs automatiques et expose la coque. Attaquer dégrade le camouflage.|Speeds withdrawal and reduces incoming damage. With Herald, cloaking suspends automatic fire and exposes the hull. Attacking degrades the cloak.',
  'cloak',65,80,self(12,{max_linear_speed:.28,damage_taken:-.16}))));
tau('cruiser_hermes',spec('medics','Équipe de secours|Rescue team',
  'Répare un allié et recharge ses boucliers chaque seconde pendant 15 secondes. Le lancement automatique privilégie les coques très endommagées.|Repairs one ally and replenishes its shields every second for 15 seconds. Autocast favors badly damaged hulls.',
  'repair',68,58,ally('ships',15,{},mend({repair:.012,shield:.01},{check:hurt('hull',.48),range:5600}))));
tau('cruiser_hera','carrier_repair_shuttles',
  spec('plates','Renfort de blindage|Armor plates',
    'Renforce le blindage d’un allié sous le feu.|Reinforces the armor of an ally under fire.',
    'armor',55,55,ally('line',15,{armor_strength:22},{check:hit})));
tau('carrier',
  spec('patrol','Patrouille de F-302|F-302 patrol',
    'Aide les escadrilles proches à pivoter et à suivre leurs cibles.|Helps nearby strike craft turn and track targets.',
    'fighter',46,48,air(5000,18,{tracking_speed:.32,max_angular_speed:.22})),
  when(losses,spec('rotate','Rotation des pilotes|Pilot rotation',
    'Renouvelle les appareils du Cerberus après des pertes.|Replenishes Cerberus strike craft after losses.',
    'hangar',55,65,self(22,{strikecraft_build_time:-.25}))));
tau('frigate_morpheus',when(hurt('shields',.75),spec('escape','Poussée d’évasion|Evasive thrust',
  'Accélère pour décrocher lorsque les boucliers sont presque épuisés.|Accelerates to disengage when shields are nearly depleted.',
  'thrust',28,80,self(9,{max_linear_speed:.42,max_angular_speed:.2}))));
tau('frigate_tempest',withFX('none',spec('volley','Salve groupée|Grouped volley',
  'Rapproche les premiers tirs de missiles. Les tubes mettent ensuite plus longtemps à se recharger.|Fires missiles in a tight opening volley, followed by slower reloads.',
  'missile',0,50,self(8,{'cooldown_duration/missile':-.2},{after:self(12,{'cooldown_duration/missile':.2})}))));
tau('frigate_zephyr',siege(withFX('none',spec('orbital','Pilonnage orbital|Orbital bombardment',
  'Renforce automatiquement le bombardement planétaire, sans dépense d’antimatière.|Automatically strengthens planetary bombardment without spending antimatter.',
  'bomb',0,60,self(18,{'damage/bomb':.18})))));
tau('cruiser_phoenix',blast(spec('demolition','Charges de démolition|Demolition charges',
  'Frappe une installation orbitale. Les bases stellaires et les vaisseaux sont exclus.|Strikes one orbital structure. Starbases and ships are excluded.',
  'breach',65,64,enemy('gun',0,{},{damage:900,pen:650,range:8500}))));
tau('civilian_demeter','colonize',
  spec('reserves','Transfert de réserves|Reserve transfer',
    'Transfère 50 antimatières à un allié. Sur les 160 mobilisées, 90 sont immédiatement rendues au Déméter pour coloniser.|Transfers 50 antimatter to an ally. Of the 160 committed, 90 are immediately returned to Demeter for colonization.',
    'transfer',160,78,ally('line',0,{},{give:50,check:needAM,range:4200}),self(0,{},{give:90})));

function abilityText(id,fr,en,field='description') {
  translate(entity(id,'ability').gui[field],fr,en);
}
const dome='tauri_ability_scorpion_aegis_dome';
const aegis=entity(dome,'action_data_source');
aegis.target_filters.find(t=>t.target_filter_id==='ally_filter').target_filter.ownerships=['self','friendly'];
emit(dome,'action_data_source',aegis);
abilityText('tauri_ability_carrier_shield_support','Restaure les boucliers d’une unité alliée et réduit sa corruption.','Restores shields and reduces corruption on one friendly unit.');
abilityText('tauri_ability_capital_colonize','Déploiement Site Alpha','Alpha Site deployment','name');
abilityText('tauri_ability_capital_colonize','Établit une colonie fortifiée depuis le Prométhée ou le Concordia.','Establishes a fortified colony from Prometheus or Concordia.');
abilityText('tauri_ability_sgc_repair_bay','Entretient un champ de réparation des coques et blindages alliés, au prix d’une régénération d’antimatière réduite.','Maintains an allied hull and armor repair field at the expense of antimatter regeneration.');
abilityText('tauri_ability_carrier_repair_shuttles','Héra déploie des navettes qui réparent coques et blindages à proximité.','Hera launches shuttles to repair nearby hulls and armor.');
abilityText('tauri_ability_scorpion_aegis_dome','Le Dôme Égide du Scorpion protège les vaisseaux et escadrilles proches. Plusieurs dômes ne se cumulent pas.','Scorpion’s Aegis dome protects nearby ships and strike craft. Multiple domes do not stack.');
abilityText('tauri_ability_flak_barrage','Accélère le tir des batteries défensives du F-303 et augmente leurs dégâts contre les menaces légères.','Accelerates F-303 point defense and increases damage against light threats.');
describe('tauri_bc304_daedalus','Extraction · Le Dédale couvre les replis. Gardez assez d’antimatière pour secourir un allié ou téléporter une ogive.','Extraction · Daedalus covers retreats. Save antimatter to rescue an ally or beam a warhead.');
describe('tauri_cruiser_ares','Appui plasma · Arès perturbe les batteries des capitaux et Titans. Escortez-le face aux chasseurs.','Plasma support · Ares disrupts capital and titan batteries. Escort it against fighters.');
describe('tauri_bc305_titan','Assaut éclair · Le Hammond isole une cible lourde, perturbe ses boucliers et lance un essaim de drones guidés.','Rapid assault · Hammond isolates a heavy target, disrupts its shields and launches guided drones.');
describe('tauri_titan_hephestus','Rempart · Héphaïstos s’ancre pour encaisser le feu et réparer la ligne. Rassemblez la flotte avant d’activer Bastion.','Bulwark · Hephaestus anchors to absorb fire and repair the line. Gather the fleet before activating Bastion.');
describe('tauri_carrier','Porte-chasseurs · Le Cerberus coordonne ses patrouilles et remplace les appareils perdus. Protégez sa coque fragile.','Carrier · Cerberus coordinates patrols and replaces lost craft. Protect its fragile hull.');
describe('tauri_civilian_demeter','Colonisation armée · Le Déméter partage son antimatière avec une unité de ligne et garde de quoi établir une colonie.','Armed colonizer · Demeter shares antimatter with a line ship while retaining a colonization reserve.');
// Ancients. Preserve drone technologies, colonizers and the Destiny's solar recharge.
equip('ancients_destiny','ancients_ability_destiny_solar_recharge','ancients_capital_colony_remote_scan',
  'ancients_capital_colony_precision_shot',
  ultimate(withFX('sgr85_solar',spec('stellar','Décharge stellaire|Stellar discharge',
    'Décharge les réserves du Destin sur une cible lourde. La recharge de ses propres boucliers ralentit brièvement.|Discharges Destiny’s reserves into a heavy target. Its own shield recovery briefly slows.',
    'beam',185,[125,100],enemy('siege',0,{},{damage:[2400,3600],range:8800,pen:950}),self(14,{shield_point_restore_rate:-.6})))));
equip('ancients_orion','ancients_aurora_drone_swarm','ancients_ability_energy_absorptive_shield',
  spec('orion_array','Réseau de guidage|Guidance array',
    'Accélère les salves de drones de l’Orion et allonge leur portée.|Increases Orion’s drone range and rate of fire.',
    'range',68,58,self([12,20],{'cooldown_duration/mem_drone':[-.14,-.26],'range/mem_drone':[.1,.18]})),
  ultimate(spec('orion_break','Rupture de formation|Formation breaker',
    'Ralentit les vaisseaux proches et affaiblit leur défense antimissile le temps d’une salve.|Slows nearby ships and weakens their point defense for a drone volley.',
    'jam',155,[112,90],area(5000,enemy('ships',[12,17],{max_linear_speed:[-.22,-.34],'cooldown_duration/point_defense':[.3,.52]})))));
equip('ancients_cruiser_legatus','ancients_cruiser_tantillus_repair_cloud','ancients_cruiser_tantillus_nano_hardening',
  spec('legatus','Coordination tactique|Tactical coordination',
    'Améliore la portée et la poursuite des armes des escortes proches.|Improves weapon range and tracking for nearby escorts.',
    'aura',62,62,area(4200,ally('escort',16,{range:.08,tracking_speed:.16}))));
equip('ancients_cruiser_citadel_escort','ancients_cruiser_tantillus_repair_cloud',
  spec('citadel','Garde de la Citadelle|Citadel guard',
    'Couvre un capital ou un Titan allié exposé au feu ennemi.|Covers a friendly capital ship or titan under fire.',
    'resist',60,60,ally('heavy',12,{damage_taken:-.14},{check:hit})));

// Asgard. Correct Heimdall's second ultimate flag without changing its research or effects.
flag('asgard_capital_heimdall_magnetize',false);
equip('asgard_capital_oneill_mk2','asgard_capital_oneill_emergency_burst_shield_restore_greater',
  spec('focusing','Focalisation plasma|Plasma focusing',
    'Allonge la portée des faisceaux au prix de la vitesse de rotation du cuirassé.|Extends beam range at the expense of the battleship’s turn speed.',
    'range',48,55,self([14,22],{'range/beam':[.14,.26],max_angular_speed:-.28})),
  'asgard_capital_oneill_ion_burst',
  ultimate(beam(spec('asgard_cut','Découpe de précision|Precision cut',
    'Perfore une cible lourde et fragilise brièvement son blindage pour la flotte.|Pierces one heavy target and briefly weakens its armor for the fleet.',
    'beam',155,[110,90],enemy('siege',[12,16],{armor_strength:[-32,-52]},{damage:[1800,2700],pen:1100,range:8600})))));
equip('asgard_cruiser_vanir_raider','asgard_cruiser_vanir_nullifying_bolt','asgard_cruiser_vanir_phase_out_hull',
  spec('vanir','Raid subspatial|Subspace raid',
    'Accélère pour achever une cible isolée puis réduit le temps de préparation au saut.|Rushes an isolated target and shortens jump preparation.',
    'engine',55,70,self(15,{max_linear_speed:.33,hyperspace_charge_time:-.25})));
equip('asgard_cruiser_forseti','asgard_cruiser_eir_power_transfer',
  spec('forseti','Résonance de groupe|Group resonance',
    'Recharge chaque seconde les boucliers des escortes à proximité au lieu de concentrer la réparation.|Replenishes shields across nearby escorts every second.',
    'shield',80,72,area(3600,ally('escort',12,{},mend({shield:.013})))));
equip('asgard_cruiser_freyr',when(hit,spec('freyr','Verrou défensif|Defensive lock',
  'Protège le croiseur et ses batteries de proximité au prix de sa mobilité.|Protects the cruiser and accelerates point defense at the cost of mobility.',
  'resist',48,58,self(15,{max_linear_speed:-.5,damage_taken:-.16,'cooldown_duration/point_defense':-.18}))));
const free = (id,title,desc,icon,kind,mods,duration=10,cd=65)=>
  equip(id,when(kind,withFX('none',spec(id,title,desc,icon,0,cd,self(duration,mods)))));
free('asgard_frigate_light','Poussée ionique|Ion thrust','Accélère pour sortir de la ligne de feu.|Accelerates out of the firing line.','thrust',hit,{max_linear_speed:.22,damage_taken:-.06});
free('asgard_frigate_antifighter','Suivi prédictif|Predictive tracking','Accélère le suivi des menaces par la défense rapprochée.|Speeds point-defense tracking.','flak',active,{'tracking_speed/point_defense':.38},17);
free('asgard_frigate_long_range','Télémétrie avancée|Advanced telemetry','Gagne en portée en réduisant les manœuvres.|Trades mobility for firing range.','range',active,{range:.1,max_angular_speed:-.16},16);
free('asgard_cruiser_siege','Convergence orbitale|Orbital convergence','Concentre le tir sur les défenses planétaires.|Focuses fire on planetary defenses.','bomb',bombing,{'damage/bomb':.16,max_linear_speed:-.3},18);

// The two Goa’uld branches share the same line hulls. Keep both unique planetary attacks.
flag('goauld_titan_anubis_storm_of_vengeance',true);
flag('goauld_titan_baal_graviton_bomb',true);
equip('goauld_titan_baal','goauld_titan_baal_permeation','goauld_titan_baal_gravity_shield',
  'goauld_titan_baal_obliteration','goauld_titan_baal_graviton_bomb',
  spec('baal_double','Doublure de Ba’al|Ba’al’s double',
    'Un leurre protège un capital endommagé et accélère son départ. Le leurre disparaît rapidement.|A decoy protects a damaged capital ship and accelerates its departure. The decoy fades quickly.',
    'cloak',95,90,ally('heavy',[9,13],{damage_taken:[-.18,-.3],hyperspace_charge_time:[-.15,-.27]},{check:hurt('hull',.4)})));
free('goauld_cruiser_hatak_anubis','Matrices d’Anubis|Anubis matrices','Durcit la coque sous les tirs lourds et ralentit le bâtiment.|Hardens the hull under fire and slows the ship.','armor',hit,{armor_strength:20,max_linear_speed:-.18},16);
equip('goauld_cruiser_kull_assault',spec('kull','Percée Kull|Kull breakthrough',
  'Charge à travers le feu adverse en renforçant brièvement la coque et les armes.|Charges through incoming fire with briefly reinforced hull and weapons.',
  'thrust',48,62,self(13,{max_linear_speed:.28,damage_taken:-.12,damage:.08})));
free('goauld_corvette_teltak','Traque des éclaireurs|Scout pursuit','Pivote plus vite pour traquer les cibles agiles.|Turns faster to pursue agile targets.','thrust',active,{max_angular_speed:.28,tracking_speed:.14});
free('goauld_corvette_alkesh','Passe de bombardement|Bombing run','Renforce la salve de bombes à plasma pendant une passe.|Boosts plasma bombs during one attack run.','salvo',active,{'damage/mem_plasma_bomb':.2});
free('goauld_cruiser_antifighter','Filet défensif|Defensive net','Étend la couverture des batteries antimissiles.|Extends point-defense coverage.','flak',active,{'range/point_defense':.16},16);
free('goauld_cruiser_hatak','Garde du temple|Temple guard','Le Ha’tak ralenti recharge ses boucliers plus vite.|The Ha’tak slows to recharge its shields faster.','shield',hurt('shields',.45),{shield_point_restore_rate:.45,max_linear_speed:-.15},20);

free('goauld_hatak_artillery','Assiette de tir|Firing stance','Presque immobile, le Ha’tak d’artillerie allonge la portée de ses canons à plasma.|Nearly stationary, the artillery Ha’tak extends the range of its plasma cannons.','range',active,{'range/plasma':.12,max_linear_speed:-.5},16);

// Wraith. Retain the racial instinct, Queen's colonization and the suicide Dart wave.
const instinct='wraith_ability_predatory_instinct';
equip('wraith_capital_hiveship_kamikaze','wraith_hiveship_kamikaze_swarm','wraith_capital_hiveship_dart_frenzy',
  when(losses,spec('brood','Incubation accélérée|Rapid incubation',
    'Sacrifie de la puissance de feu pour renouveler les escadrilles de Darts.|Trades hive firepower for faster Dart replacement.',
    'hangar',45,70,self([16,24],{strikecraft_build_time:[-.24,-.4],damage:-.15}))),
  ultimate(spec('dart_storm','Ciel noir|Black sky',
    'Accélère les escadrilles proches et accroît leurs dégâts pendant l’assaut.|Speeds nearby strike craft and boosts their damage during the assault.',
    'fighter',145,[115,95],air(7000,[16,22],{max_linear_speed:[.25,.4],damage:[.2,.32]}))),instinct);
equip('wraith_cruiser_todd_hive','wraith_capital_hiveship_cull_planet',
  spec('todd_prey','Proie désignée|Chosen prey',
    'Ralentit un grand vaisseau et retarde sa fuite en hyperespace.|Slows a large ship and delays its escape into hyperspace.',
    'slow',48,58,enemy('line',[12,20],{hyperspace_charge_time:[.25,.45],max_linear_speed:[-.12,-.24]})),
  when(hit,spec('todd_pack','Entraide de la ruche|Hive symbiosis',
    'La Ruche répare chaque seconde une fraction de la coque et du blindage maximum de chaque escorte proche.|Draws on hive reserves to repair nearby escorts every second.',
    'repair',68,65,area(4500,ally('escort',[12,15],{},mend({repair:[.01,.016]}))))),
  ultimate(withFX('sgr85_capture',spec('todd_pact','Pacte de Todd|Todd’s pact',
    'Draine l’antimatière d’une cible lourde et rend de l’énergie aux vaisseaux alliés proches de Todd.|Drains a heavy target and restores energy to ships near Todd.',
    'transfer',125,[132,108],enemy('heavy',0,{},{drain:[180,270]}),area(5200,ally('line',0,{},{give:[44,68]}))))),instinct);
equip('wraith_cruiser_e2pz_heavy',spec('hive_zpm','Surtension organique|Organic surge',
  'Accélère la repousse de la coque et renforce les armes du croiseur.|Accelerates hull regrowth and strengthens cruiser weapons.',
  'power',48,66,self(14,{damage:.14},mend({repair:.012}))));
equip('wraith_cruiser_warmonger',spec('blood','Soif de bataille|Bloodlust',
  'Accélère et tire plus vite en s’exposant à davantage de dégâts.|Moves and fires faster while taking more damage.',
  'burst',40,55,self(13,{max_linear_speed:.23,cooldown_duration:-.18,damage_taken:.12})));
equip('wraith_cruiser_harbinger','wraith_cruiser_support_psionic_stupor','wraith_cruiser_support_psionic_enervation',
  spec('horror','Terreur psychique|Psychic terror',
    'Perturbe les équipages proches, ralentissant les manœuvres et la recharge des capacités.|Disorients nearby crews, slowing maneuvers and ability recovery.',
    'jam',70,74,area(3900,enemy('line',14,{max_angular_speed:-.24,ability_cooldown_duration:.2}))));
free('wraith_corvette_anticorvette','Réflexes de chasse|Hunting reflexes','Accélère les tirs défensifs au contact.|Accelerates close defensive fire.','flak',active,{'cooldown_duration/point_defense':-.16});
free('wraith_frigate_light','Instinct de fuite|Flight instinct','Accélère dès que la coque est gravement blessée.|Accelerates when badly wounded.','thrust',hurt('hull',.45),{max_linear_speed:.32});
free('wraith_frigate_siege','Moisson orbitale|Orbital harvest','Resserre les salves de bombardement planétaire.|Shortens the interval between bombardment volleys.','bomb',bombing,{'cooldown_duration/bomb':-.14},16);
free('wraith_frigate_scourge','Épine plasma|Plasma spine','Concentre le plasma pour une courte poussée de dégâts.|Focuses plasma for a brief damage surge.','burst',active,{'damage/plasma':.17},13);

// Asurans. Capture remains the battlecruiser's specialty. Other ships use siege,
// replication or signal control. Keep the colony opener and the existing nanite purge.
const nano = a=>withFX('vfx_asurans_nanite_pulse',a);
const rebuild='asurans_ability_block_reconstruct', absorb='asurans_ability_energy_absorb';
const corrode='asurans_ability_nanite_corrode';
equip('asurans_capital_colony','ancients_capital_colonize','ancients_capital_colony_remote_scan',
  nano(spec('fabrication','Fabrication locale|Local fabrication',
    'Reconstitue chaque seconde une installation orbitale alliée endommagée.|Reassembles a damaged allied orbital installation every second.',
    'build',70,55,ally('orbital',10,{},mend({repair:[.02,.035]},{check:hurt('hull',.14)})))),
  ultimate(nano(spec('node','Nœud de réplication|Replication node',
    'S’immobilise pour réparer les installations et renforcer leur blindage.|Stops moving to repair nearby installations and reinforce armor.',
    'ship',160,[140,115],self(16,{max_linear_speed:-1},{lock:true}),
    area(6500,ally('orbital',16,{armor_strength:[20,36]},mend({repair:[.015,.025]})))))));
equip('asurans_capital_battleship','ancients_capital_battleship_drone_swarm',
  nano(spec('synchronization','Synchronisation des blocs|Block synchronization',
    'Coordonne la cadence des armes des croiseurs et des bâtiments lourds proches.|Synchronizes nearby cruiser and capital weapon reloads.',
    'aura',85,72,area(5100,ally('line',[12,20],{cooldown_duration:[-.08,-.16]})))),
  'ancients_capital_battleship_cataclysm',
  ultimate(nano(spec('consensus','Consensus de combat|Combat consensus',
    'Expose une cible lourde à toute la flotte et désorganise ses tirs de défense.|Exposes a heavy target to the fleet and disrupts its point defense.',
    'jam',170,[120,100],enemy('siege',[12,17],{damage_taken:[.14,.2],'tracking_speed/point_defense':[-.34,-.5]},{range:8300})))));
equip('asurans_capital_antaeus',corrode,
  nano(spec('antena','Relais de siège|Siege relay',
    'Accroît la portée des faisceaux au prix de la vitesse de déplacement.|Extends beam range at the cost of movement speed.',
    'range',68,58,self([13,21],{'range/beam':[.1,.2],max_linear_speed:-.45}))),
  rebuild,ultimate(nano(spec('dismantle','Démantèlement orbital|Orbital dismantling',
    'Désassemble la coque et le blindage d’une station ou d’une base pendant huit secondes.|Disassembles a structure or starbase over eight seconds.',
    'ship',180,[115,95],enemy('orbital',8,{}, {range:9800,pulse:pulse([420,620],{pierce:true,pen:920})})))));
equip('asurans_replicator_battlecruiser',rebuild,
  nano(spec('infiltrate','Infiltration des circuits|Circuit infiltration',
    'Ralentit la fuite de la cible et gêne la recharge de ses capacités avant assimilation.|Slows escape and ability recovery before assimilation.',
    'emp',65,60,enemy('line',[10,18],{max_linear_speed:[-.2,-.36],ability_cooldown_duration:[.14,.26]}))),
  corrode,'asurans_ability_seize_control_capital');
equip('asurans_replicator_battleship',rebuild,absorb,
  nano(when(hit,spec('shell','Carapace adaptative|Adaptive shell',
    'Réorganise les blocs pour résister aux impacts au prix de la rotation.|Rearranges blocks to resist impacts at the cost of turn speed.',
    'armor',75,64,self([14,22],{armor_strength:[26,50],max_angular_speed:-.25})))),
  ultimate(nano(when(hurt('hull',.35),spec('citadel_blocks','Forteresse de blocs|Block fortress',
    'Ralentit le cuirassé pour reconstituer sa coque et réduire les dégâts subis.|Slows the battleship to reconstruct its hull and absorb fire.',
    'resist',175,[142,112],self([12,16],{damage_taken:[-.22,-.32],max_linear_speed:-.72},mend({repair:[.018,.024]})))))));
equip('asurans_titan_epheus','asurans_ability_nanite_purge',absorb,
  nano(spec('mesh','Maillage de nanites|Nanite lattice',
    'Redistribue les blocs pour réparer chaque seconde une unité de ligne et accroître sa résistance.|Redistributes blocks to repair a line ship every second and fortify it.',
    'repair',85,62,ally('line',[12,20],{damage_taken:[-.08,-.16]},mend({repair:[.012,.015]},{check:hurt()})))),
  ultimate(nano(when(hit,spec('collective','Reconstruction collective|Collective reconstruction',
    'Mobilise le réseau pour réparer la flotte proche chaque seconde. Le Titan sacrifie temporairement une partie de sa puissance de feu.|Repairs the nearby fleet each second at the expense of the titan’s own firepower.',
    'aura',180,[150,125],self([12,16],{damage:-.28}),area(6000,ally('ships',[12,16],{},mend({repair:[.012,.017]}))))))));
equip('asurans_replicator_hatak',rebuild,corrode,nano(when(hit,spec('hatak_mesh','Treillis déflecteur|Deflection lattice',
  'Convertit une partie de la mobilité en résistance.|Converts mobility into damage resistance.',
  'resist',60,68,self(16,{damage_taken:-.16,max_linear_speed:-.24})))));
equip('asurans_replicator_beliskner',rebuild,absorb,nano(spec('beliskner_mesh','Inversion de phase|Phase inversion',
  'Accélère les manœuvres et le tir pour une passe rapide.|Accelerates turning and firing for a short attack run.',
  'thrust',58,64,self(14,{max_angular_speed:.3,cooldown_duration:-.14}))));
equip('asurans_replicator_swarm',rebuild,nano(spec('web','Toile réplicatrice|Replicator web',
  'Ralentit une escorte et réduit sa défense rapprochée.|Slows one escort and weakens its point defense.',
  'slow',45,52,enemy('escort',10,{max_linear_speed:-.2,'tracking_speed/point_defense':-.24},{range:3400}))));
equip('asurans_replicator_corvette',rebuild,nano(spec('split','Fragmentation|Fragmentation',
  'Accélère les tirs au prix d’une vulnérabilité passagère.|Increases fire rate at the cost of brief vulnerability.',
  'burst',45,58,self(12,{cooldown_duration:-.16,damage_taken:.08}))));
equip('asurans_aurora_oberoth','ancients_aurora_drone_swarm',nano(spec('oberoth','Directive d’Oberoth|Oberoth’s directive',
  'Désigne un bâtiment lourd et en réduit la résistance aux drones et aux tirs alliés.|Designates a heavy target and lowers resistance to drones and allied fire.',
  'range',65,60,enemy('heavy',12,{damage_taken:.08},{range:7400}))));
free('asurans_frigate_light','Drones de poursuite|Pursuit drones','Augmente la portée des drones sur une brève passe.|Extends drone range during one pass.','drone',active,{'range/mem_drone':.14},12);

// Ori. Keep the research gates on the sacred shield and powersurge wherever fitted.
const holy = a=>withFX('vfx_ori_holy_aura',a), wrath=a=>withFX('vfx_ori_psychic_wave',a);
const surge='ori_ability_powersurge', sacred='ori_ability_sacred_shield', origin='ori_ability_origin_aura';
equip('ori_prior_ship','ancients_capital_colonize',origin,'ori_ability_prior_sermon',
  ultimate(holy(when(hit,spec('pilgrimage','Pèlerinage|Pilgrimage',
    'Protège les escortes proches et accélère leur progression autour du Prêcheur.|Protects nearby escorts and speeds their advance around the Prior.',
    'aura',125,[122,100],area(4700,ally('escort',[14,20],{damage_taken:[-.16,-.24],max_linear_speed:[.16,.24]})))))));
equip('ori_capital_expurgation',surge,
  holy(spec('judgment','Jugement orbital|Orbital judgment',
    'Désigne une station à détruire et affaiblit son blindage à longue portée.|Marks an orbital installation for destruction and weakens its armor at range.',
    'breach',70,55,enemy('orbital',[12,20],{armor_strength:[-20,-40]},{range:9800}))),
  sacred,ultimate(holy(siege(spec('pyre','Bûcher des infidèles|Pyre of the faithless',
    'Concentre la puissance sur le bombardement planétaire et ralentit le vaisseau.|Focuses power on planetary bombardment and slows the ship.',
    'bomb',155,[125,100],self([20,28],{'damage/bomb':[.38,.55],'cooldown_duration/bomb':-.16,max_linear_speed:-.65}))))));
equip('ori_mothership',surge,sacred,
  holy(spec('focus','Alignement de l’anneau|Ring alignment',
    'Concentre les faisceaux de l’anneau et ralentit la rotation du bâtiment.|Focuses the ring’s beams and slows the ship’s turn rate.',
    'beam',75,60,self([14,20],{'damage/beam':[.18,.34],max_angular_speed:-.28}))),
  ultimate(wrath(spec('revelation','Révélation|Revelation',
    'Une impulsion à longue portée frappe un vaisseau lourd et entrave la régénération de ses boucliers.|A long-range pulse strikes a heavy ship and suppresses shield recovery.',
    'ship',165,[115,93],enemy('siege',[10,15],{shield_point_restore_rate:[-.48,-.72]},{damage:[2000,3000],pen:850,range:9800})))));
equip('ori_ark',origin,'ori_ability_prior_sermon',
  holy(spec('benediction','Bénédiction|Blessing',
    'Transmet de l’antimatière à un vaisseau allié et réduit le coût de ses prochaines capacités.|Transfers antimatter to an ally and reduces the cost of its next abilities.',
    'transfer',95,58,ally('line',[12,20],{ability_antimatter_cost:[-.12,-.24]},{give:[50,82],check:needAM}))),
  ultimate(holy(when(hit,spec('covenant','Alliance des Prêcheurs|Covenant of the Priors',
    'Recharge chaque seconde les boucliers de la flotte proche et réduit les dégâts qu’elle reçoit.|Restores shields to the nearby fleet every second and reduces the damage it takes.',
    'shield',180,[142,120],area(5700,ally('ships',[10,14],{damage_taken:[-.12,-.18]},mend({shield:[.016,.022]}))))))));
equip('ori_adria_titan','ori_ability_adria_psychic_wave',surge,
  wrath(spec('edict','Édit d’Adria|Adria’s edict',
    'Entrave les capacités d’un capital ou Titan ennemi et draine son antimatière.|Hinders abilities and drains antimatter on one enemy capital ship or titan.',
    'emp',82,60,enemy('heavy',[10,18],{ability_cooldown_duration:[.2,.36]},{drain:[55,115],range:8500}))),
  ultimate(wrath(spec('dominion','Domination psychique|Psychic dominion',
    'Interdit le saut des vaisseaux proches et ralentit les tirs ennemis.|Prevents nearby enemy ships from jumping and slows their fire.',
    'slow',190,[150,125],area(5300,enemy('ships',[8,12],{cooldown_duration:[.24,.36]},{lock:true}))))));
equip('ori_titan_sanctuary',origin,
  holy(spec('sanctuary_wing','Garde céleste|Celestial guard',
    'Renforce la résistance et la mobilité des escadrilles alliées.|Reinforces allied strike craft defenses and mobility.',
    'fighter',70,62,air(6800,[15,23],{damage_taken:[-.15,-.27],max_linear_speed:[.12,.2]}))),
  holy(when(losses,spec('procession','Procession|Procession',
    'Accélère la reconstitution des douze escadrilles du Sanctuaire.|Rebuilds Sanctuary’s twelve squadrons more quickly.',
    'hangar',70,75,self([18,30],{strikecraft_build_time:[-.22,-.38]})))),
  ultimate(holy(when(hit,spec('refuge','Refuge sacré|Sacred refuge',
    'Canalise la puissance du Sanctuaire vers les boucliers alliés proches en sacrifiant ses tirs.|Channels Sanctuary’s weapon power into nearby allied shields.',
    'shield',180,[150,120],self([14,18],{damage:-.35}),area(6200,ally('ships',[14,18],{},mend({shield:[.015,.02]}))))))));
equip('ori_capital_deliverance',sacred,
  holy(spec('advance','Marche sacrée|Sacred advance',
    'Accélère l’approche et fortifie temporairement le vaisseau.|Speeds the approach and briefly reinforces the ship.',
    'thrust',65,62,self([12,20],{max_linear_speed:[.22,.38],damage_taken:[-.08,-.16]}))),
  holy(spec('radiance','Rayonnement|Radiance',
    'Ralentit les rotations ennemies au contact et affaiblit leurs défenses rapprochées.|Slows enemy turns at close range and disrupts point defense.',
    'jam',70,65,area(3800,enemy('ships',[10,18],{max_angular_speed:[-.18,-.34],'tracking_speed/point_defense':-.24})))),
  ultimate(wrath(spec('deliverance','Feu de délivrance|Delivering fire',
    'Libère une onde dévastatrice autour du vaisseau. Une cible éloignée échappe à la frappe.|Releases a devastating wave around the ship. Distant targets escape the blast.',
    'ship',175,[130,105],area(3800,enemy('ships',0,{},{damage:[1300,2000],pen:720}))))));
equip('ori_cruiser_templar',holy(spec('templar','Salve du Templier|Templar volley',
  'Resserre les salves de plasma du Templier.|Shortens the interval between Templar plasma volleys.',
  'burst',45,55,self(14,{'cooldown_duration/plasma':-.18}))));
equip('ori_cruiser_crusader',holy(spec('crusader','Escorte sacrée|Sacred escort',
  'Renforce les armes des escadrilles au voisinage du Croisé.|Empowers strike craft weapons near the Crusader.',
  'fighter',55,62,air(4900,17,{damage:.14}))));
equip('ori_cruiser_champion','ori_ability_crusade_fervor',holy(spec('champion','Défi du Champion|Champion’s challenge',
  'Entrave les manœuvres d’un vaisseau de ligne pour l’exposer aux rayons du Champion.|Slows a line ship’s turns to expose it to Champion beams.',
  'slow',58,58,enemy('line',13,{max_angular_speed:-.32,max_linear_speed:-.14},{range:7200}))));
equip('ori_cruiser_purifier',wrath(spec('purifier','Brûlure sacrée|Sacred burn',
  'Inflige une brûlure qui traverse les boucliers et freine leur régénération.|Burns through shields and slows their recovery.',
  'beam',65,64,enemy('line',12,{shield_point_restore_rate:-.4},{damage:520,pierce:true,range:7500}))));
free('ori_frigate_knight','Vœu du Chevalier|Knight’s vow','Résiste aux dégâts lorsque les boucliers cèdent.|Resists damage when shields falter.','armor',hurt('shields',.7),{damage_taken:-.14},12);
free('ori_corvette_interceptor','Poursuite sacrée|Sacred pursuit','Accélère pour conserver une cible dans sa ligne de mire.|Accelerates to keep targets in its sights.','thrust',active,{max_linear_speed:.18,max_angular_speed:.2},13);
describe('asurans_capital_antaeus','Siège nanite · L’Antaeus allonge la portée de ses faisceaux et désassemble les fortifications. Gardez une escorte à proximité.','Nanite siege · Antaeus extends beam range and dismantles fortifications. Keep escorts nearby.');
describe('asurans_replicator_battlecruiser','Assimilation · Ce croiseur ralentit ses proies et tente de prendre le contrôle d’un bâtiment ennemi, y compris un capital.','Assimilation · This battlecruiser slows its prey and can attempt to seize enemy ships, including capitals.');
describe('ori_titan_sanctuary','Porte-chasseurs sacré · Le Sanctuaire protège ses douze escadrilles et canalise sa puissance vers les boucliers de la flotte.','Sacred carrier · Sanctuary protects its twelve squadrons and channels its power into fleet shields.');
describe('ori_adria_titan','Domination · Adria perturbe les capacités ennemies et piège les flottes proches en interdisant le saut.','Dominion · Adria disrupts enemy abilities and traps nearby fleets by preventing jumps.');

// Older abilities still fitted to the fleet. A dependency file is copied into the overhaul before
// any change, and running the script twice gives the same result.
const revised=new Set();
function revise(id,ext,change) {
  const name=file(id,ext), v=entity(id,ext);
  change(v);
  if(pending.has(name)) pending.set(name,v);
  else emit(id,ext,v);
  if(ext==='ability') revised.add(id);
}
function assign(data,key,values,{of,power=perPower.amount}={}) {
  const entry={action_value_id:key,action_value:amount(values,of,power)};
  const at=data.action_values.findIndex(v=>v.action_value_id===key);
  if(at<0) data.action_values.push(entry);
  else data.action_values[at]=entry;
}
const retune=(id,changes)=>revise(id,'action_data_source',d=>{
  for(const [key,x] of Object.entries(changes)) {
    assert(d.action_values.some(v=>v.action_value_id===key),id+' unknown '+key);
    assign(d,key,...(Array.isArray(x[0])?x:[x]));
  }
});
const finite=(b,count,ops)=>{
  delete b.active_duration;
  b.make_dead_on_all_finite_time_actions_done=true;
  b.time_actions=[{execution_interval_value:'fixed_one',execution_interval_count_value:count,action_group:{actions:[single(caster,ops)]}}];
};
// Put lines after the first one, once.
function detail(gui,...added) {
  const lines=gui.tooltip_line_groups[0].lines, mark=JSON.stringify;
  const rest=lines.filter(l=>!added.some(x=>mark(x)===mark(l)));
  gui.tooltip_line_groups[0].lines=[rest[0],...added,...rest.slice(1)];
}
// A flat burst set for light hulls is followed by a share of the maximum every second.
function linger(ids,buff,kind,rates) {
  const {label,parts,total}=renewal[kind], keys=Object.keys(parts).map(of=>'linger_'+of), seconds='linger_duration';
  const first=entity(ids[0],'ability'), rate=percent(keys[0],'tooltip.ability.'+label,perSecond);
  revise(first.action_data_source,'action_data_source',d=>{
    Object.keys(parts).forEach((of,i)=>assign(d,keys[i],rates,{of}));
    assign(d,seconds,rates.map(()=>10),{power:0});
  });
  const b={version:0,...stack,gui:{hud_icon:first.gui.hud_icon,name:first.gui.name,visibility_scope:'positive',
    tooltip_line_groups:[{lines:[rate]}]}};
  finite(b,seconds,Object.values(parts).map((affect_type,i)=>op('repair_damage',{affect_type,repair_value:keys[i]})));
  emit(buff,'buff',b);
  for(const id of ids) revise(id,'ability',a=>{
    const steps=a.active_actions.actions.actions.filter(x=>x.operators.some(o=>o.operator_type==='repair_damage'));
    assert(steps.length===1,id+' burst');
    const {constraint}=steps[0].operators.find(o=>o.operator_type==='repair_damage');
    if(!steps[0].operators.some(o=>o.buff===buff)) steps[0].operators.push({...(constraint?{constraint}:{}),...apply(buff)});
    if(kind==='repair') a.gui.tooltip_line_groups[0].lines[0].label_text=wording('repaired','Réparation immédiate de la coque et du blindage :|Hull/armor restored:');
    detail(a.gui,rate,percent(keys[0],wording('total_'+kind,total),overTime(seconds)),lineValue(seconds,'duration','seconds'));
  });
}
// A single rank behind a research left the BC-304 with nothing to spend its first levels on.
revise('tauri_ability_nuke_teleport','ability',a=>{
  delete a.level_prerequisites;
  a.level_source='internal_level';
  a.min_required_unit_levels=[0,2,4,6,8];
});
revise('tauri_ability_nuke_teleport','action_data_source',d=>{
  d.level_count=5;
  for(const {action_value_id:k,action_value:v} of d.action_values) v.values=Array(5).fill(v.values[0]);
  assign(d,'nuke_tp_dmg',[640,780,920,1060,1200]);
  d.action_values.find(v=>v.action_value_id==='nuke_tp_cd').action_value.values=[48,45,42,39,36];
});
abilityText('tauri_ability_nuke_teleport','Téléporte une ogive au Naquadah à bord d’un vaisseau ennemi. Les dégâts ignorent les boucliers et frappent directement le blindage et la coque.','Beams a Naquadah warhead aboard an enemy ship. The damage ignores shields and strikes armor and hull directly.');
linger(['asgard_cruiser_eir_shield_restore','tauri_ability_carrier_shield_support'],'sgr91_shield_linger','shield',[.01,.015]);
linger(['asurans_ability_block_reconstruct'],'sgr91_block_linger','repair',[.01]);
linger(['tauri_ability_emergency_repair'],'sgr91_damage_control','repair',[.01]);
linger(['ori_ability_orici_blessing'],'sgr91_orici_linger','shield',[.008]);
abilityText('asgard_cruiser_eir_shield_restore','Restaure aussitôt une partie des boucliers de la cible et réduit sa corruption, puis entretient la recharge pendant 10 secondes.','Instantly restores part of the target’s shields and reduces its corruption, then keeps them recharging for 10 seconds.');
abilityText('tauri_ability_carrier_shield_support','Restaure aussitôt les boucliers d’une unité alliée et réduit sa corruption, puis entretient la recharge pendant 10 secondes.','Instantly restores one friendly unit’s shields and reduces its corruption, then keeps them recharging for 10 seconds.');
abilityText('asurans_ability_block_reconstruct','Les blocs Réplicateurs réparent immédiatement 1 450 points de coque et de blindage, puis restaurent 1 % de chaque maximum par seconde pendant 10 secondes.','Replicator blocks weld the breaches shut: 1,450 hull and armor at once, then 1% of the maximum every second for 10 seconds.');
abilityText('tauri_ability_emergency_repair','Les équipes réparent immédiatement 1 350 points de coque et de blindage, puis restaurent 1 % de chaque maximum par seconde pendant 10 secondes.','Seals breaches and braces trinium bulkheads: 1,350 hull and armor at once, then 1% of the maximum every second for 10 seconds.');
abilityText('ori_ability_orici_blessing','Canalise la ferveur d’Origine sur la flotte alliée dans un rayon de 5 800 : 1 100 points de boucliers immédiatement, puis 0,8 % du maximum par seconde pendant 10 secondes.','Channels the fervor of Origin into allied ships within 5,800: 1,100 shields at once, then 0.8% of the maximum every second for 10 seconds.');

retune('asurans_ability_energy_absorb',{eabs_sh:[950]});
revise('asurans_ability_energy_absorb','action_data_source',d=>assign(d,'eabs_renewal',[.01],{of:'shield'}));
const siphon=percent('eabs_renewal','tooltip.ability.shield_restore_rate',perSecond);
revise('asurans_buff_energy_absorb','buff',b=>{
  finite(b,'eabs_dur',[op('repair_damage',{affect_type:'shields_only',repair_value:'eabs_renewal'})]);
  detail(b.gui,siphon);
});
revise('asurans_ability_energy_absorb','ability',a=>detail(a.gui,siphon));
abilityText('asurans_ability_energy_absorb','Siphonne l’énergie des tirs ennemis dans le treillis Réplicateur : 950 boucliers immédiatement, puis 1 % du maximum par seconde, +40 % de régénération des boucliers et −18 % de recharge des armes pendant 10 secondes.','Siphons enemy fire into the Replicator lattice: 950 shields at once, then 1% of the maximum every second, +40% shield regeneration and -18% weapon cooldown for 10 seconds.');

// Shields of 5,000 and more made the former 5 to 10 points a second invisible.
const surgeRate='power_surge_shield_restore_rate_bonus_value', surgeTime='power_surge_execution_count_value';
retune('ancients_aurora_powersurge',{[surgeRate]:[[.006,.008,.01],{of:'shield'}]});
const surging=percent(surgeRate,'tooltip.ability.shield_restore_rate',perSecond);
for(const id of ['ancients_aurora_powersurge','ori_ability_powersurge']) revise(id,'ability',a=>{
  const group=a.gui.tooltip_line_groups[0];
  group.lines=group.lines.filter(l=>l.value_id!==surgeRate);
  detail(a.gui,surging,percent(surgeRate,wording('total_shield',renewal.shield.total),overTime(surgeTime)));
});
revise('ancients_aurora_powersurge','buff',b=>detail(b.gui,surging));

retune('wraith_cruiser_support_marshal_psychic_healing',{repair_rate_value:[40]});
retune('ancients_cruiser_tantillus_repair_cloud',{repair_cloud_repair_rate_value:[35]});
retune('asgard_capital_odin_repair_field',{repair_field_rate:[10,14,18,22,26]});
revise('wraith_cruiser_support_marshal_rejuventation','action_data_source',d=>assign(d,'rejuventation_antimatter_rate_value',[.5,.8],{power:.01}));

// Twenty researches and five components grant ability power. Every amount dealt or restored by an
// ability of the eight factions must react to it. Upkeep, gifts and derived values stay flat.
const amountFields=new Set(['damage_value','repair_value','antimatter_remove_value','corruption_remove_value','restore_amount_value','bombing_damage_value']);
const costs=/upkeep|maintenance|cost|loss_rate|drain_value|consumed|transfer|siphon/;
function amountsOf(id) {
  const used=new Set(), seen=new Set();
  (function walk(o) {
    if(!o||typeof o!=='object') return;
    if(typeof o.buff==='string'&&!seen.has(o.buff)&&known(o.buff,'buff')) {
      seen.add(o.buff);
      walk(entity(o.buff,'buff'));
    }
    for(const [k,v] of Object.entries(o)) if(amountFields.has(k)&&typeof v==='string') used.add(v); else walk(v);
  })(entity(id,'ability'));
  return used;
}
const known=(id,ext)=>pending.has(file(id,ext))||layers.some(dir=>fs.existsSync(path.join(dir,file(id,ext))));
const fitted=new Map(races.map(r=>{
  const p=entity('sgr_'+r,'player'), ids=new Set();
  for(const id of [...p.buildable_units,...(p.structures||[])]) for(const g of entity(id).abilities||[]) for(const k of g.abilities||[]) ids.add(k);
  for(const id of p.ship_components||[]) {
    const item=entity(id,'unit_item');
    if(item.ability) ids.add(item.ability);
  }
  return [r,[...ids].filter(k=>known(k,'ability'))];
}));
const lackingPower=id=>{
  const source=entity(id,'ability').action_data_source;
  // Leave the generic abilities of the base game alone.
  if(!source||!layers.slice(0,3).some(dir=>fs.existsSync(path.join(dir,file(source,'action_data_source'))))) return [];
  const used=amountsOf(id);
  return (entity(source,'action_data_source').action_values||[]).filter(({action_value_id:k,action_value:v})=>used.has(k)&&!v.ratio&&!costs.test(k)&&
    (!v.transform_type||v.transform_type.includes('_max_'))&&v.values.some(Boolean)).map(v=>v.action_value_id);
};
for(const id of new Set([...fitted.values()].flat())) {
  const keys=lackingPower(id);
  if(keys.length) revise(entity(id,'ability').action_data_source,'action_data_source',d=>{
    for(const {action_value_id:k,action_value:v} of d.action_values) if(keys.includes(k)) v.ratio=powered(v.values,perPower.amount);
  });
}
translate('unit_modifier.spell_power','Puissance des capacités :','Ability Power:');
translate('tooltip.unit.spell_power_label','Puissance des capacités :','Ability Power:');
translate('tooltip.ability.bonus_spell_power_label','Bonus de puissance des capacités :','Bonus Ability Power:');
translate('tooltip.action.ratio_per_spell_power_suffix',' par point de puissance',' per Ability Power');

// The five cloaking devices of the dependencies had a name and nothing else.
for(const id of ['ancients_frigate_light_cloak','ancients_corvette_covert_puddlejumper_cloak','ancients_capital_siege_cloak','ancients_titan_atlantis_cloak','goauld_corvette_scout_cloak'])
  revise(id,'ability',a=>{ a.gui.description=wording('cloak_description','Masque le vaisseau aux détecteurs ennemis. Attaquer, subir des dégâts ou sauter en hyperespace affaiblit le camouflage.|Hides the ship from enemy detectors. Attacking, taking damage or jumping weakens the cloak.'); });

// Validate the effective player lists, not the unused legacy variants on disk.
for (const [ext,manifest] of manifests) {
  assert.equal(new Set(manifest.ids).size,manifest.ids.length,ext+' has duplicate ids');
  pending.set(file(ext,'entity_manifest'),manifest);
}
dictionaries.forEach((dict,i)=>pending.set(locale(['fr','en'][i]),dict));
const ability=k=>entity(k,'ability');
const majorShips=vessels.map(profile).filter(s=>s.major);
const warnings=[];
const validateStart=node=>{
  if(!node || typeof node!=='object') return;
  if(node.unit && node.options?.forced_leveled_up_ability) {
    const forced=node.options.forced_leveled_up_ability;
    assert(profile(node.unit).abilities.includes(forced),node.unit+' forced skill '+forced);
  }
  Object.values(node).forEach(validateStart);
};
for(const name of fs.readdirSync(path.join(base,'entities')).filter(k=>k.endsWith('.start_mode'))) {
  validateStart(parse(read(path.join(base,'entities',name))));
}
const tauOwners=key=>fleet.tauri.filter(h=>profile(h).abilities.includes('tauri_ability_'+key)).sort();
assert.deepEqual(tauOwners('nuke_teleport'),['tauri_bc304','tauri_bc304_daedalus']);
assert.deepEqual(tauOwners('asgard_shield_burst'),['tauri_bc304_daedalus','tauri_capital_heracles']);
assert.deepEqual(tauOwners('bc304_ecm_jam'),['tauri_capital_scorpion']);
assert.deepEqual(tauOwners('scorpion_aegis_dome'),['tauri_capital_scorpion']);
assert.deepEqual(tauOwners('apollo_horizon_barrage'),['tauri_bc304_apollo']);
assert.deepEqual(tauOwners('flak_barrage'),['tauri_corvette_railgun']);
const val=(k,key)=>entity(ability(k).action_data_source,'action_data_source').action_values.find(x=>x.action_value_id===key).action_value.values;
const colonization=val('tauri_ability_colonize','colonize_antimatter_cost_value')[0];
assert(val('sgr90_reserves','give_1')[0]>=colonization,'Colonization reserve');
assert(val('sgr90_reserves','give_0')[0]+val('sgr90_reserves','give_1')[0]<=val('sgr90_reserves','am')[0],'Antimatter loop');
assert.deepEqual(val('sgr90_drone_hunt','ancients_drone_swarm_execution_count_value'),[16,24]);
assert.equal(entity('sgr90_drone_hunt_flight','buff').time_actions[0].action_group.actions.at(-1)
  .position_operators[0].torpedo_to_create,'ancients_drone');
for(const k of ['silence','odyssey_veil']) {
  assert.equal(entity('sgr90_'+k+'_cloak','buff').required_product,'dlc_Herald');
  assert(!entity('sgr90_'+k+'_0','buff').required_product);
}
for(const ship of vessels.map(profile)) {
  const {id,unit,major,abilities:ids}=ship;
  const skills=ids.map(ability);
  const icons=skills.map(s=>s.gui?.hud_icon);
  if(new Set(icons).size!==icons.length) warnings.push(id+' repeated icon '+icons.join(' '));
  if(major) assert.equal(skills.filter(s=>s.is_ultimate_ability).length,1,id+' ultimate count');
  if (proposed.has(id)) assert(ids.length>0);
  for(const key of ids.filter(key=>owners.has(key))) {
    assert.equal(owners.get(key),id);
    const a=ability(key),d=entity(a.action_data_source,'action_data_source');
    const maxAM=(unit.antimatter?.max_antimatter||0)+(unit.levels?.levels?.[0]?.unit_modifiers?.additive_values?.max_antimatter||0);
    const values=Object.fromEntries(d.action_values.map(x=>[x.action_value_id,x.action_value.values]));
    const count=a.min_required_unit_levels?.length||1;
    assert.equal(d.level_count,count,key);
    assert(d.action_values.every(x=>x.action_value.values.every(Number.isFinite)),key+' invalid value');
    const trigger=JSON.stringify(a.active_actions.auto_cast);
    if(trigger.includes('has_missing_strikecraft')) assert(unit.carrier,key+' requires hangar');
    if(trigger.includes('has_missing_shields')) assert(unit.health.levels[0].max_shield_points,key+' requires shields');
    if(trigger.includes('is_bombing_planet')) assert(unit.weapons.weapons.some(w=>entity(w.weapon,'weapon').weapon_type==='planet_bombing'),key+' requires bombs');
    assert(dictionaries.every(dict=>dict[a.gui.name]&&dict[a.gui.description]),key);
    assert(!values.am||Math.max(...values.am)<=maxAM,key+' antimatter');
    assert(Object.values(values).every(v=>v.length===count),key+' rank length');
    const guns=(unit.weapons?.weapons||[]).map(w=>entity(w.weapon,'weapon'));
    for (const {buff_weapon_modifier:v} of d.buff_weapon_modifiers||[]) {
      if(v.tags) assert(guns.some(w=>w.tags?.includes(v.tags[0]))||a.active_actions.targeting_type||
        d.target_filters?.length,key+' has no '+v.tags);
      if(v.weapon_type) assert(guns.some(w=>w.weapon_type===v.weapon_type),key+' has no '+v.weapon_type);
    }
    for(const {alias_binding:v} of d.effect_alias_bindings||[])
      assert(layers.some(layer=>fs.existsSync(path.join(layer,'effects',v.particle_effect+'.particle_effect'))),key+' FX');
    for (const row of a.gui.tooltip_line_groups?.flatMap(g=>g.lines)||[]) {
      if(row.value_id) assert(values[row.value_id],key+' bad tooltip');
      for(const m of row.value_modifiers||[]) assert(values[m.operand_value],key+' bad total');
      if(row.rendering_type.startsWith('buff_')) {
        const name=row.rendering_type,ref=name.slice(5)+'_id';
        assert(d[name+'s'].some(v=>v[name+'_id']===row[ref]),key+' bad modifier link');
      }
    }
    function checkRefs(obj,seen=new Set()) {
      if(!obj||typeof obj!=='object') return;
      if(obj.operator_type==='apply_buff'&&!seen.has(obj.buff)) {
        seen.add(obj.buff);
        checkRefs(entity(obj.buff,'buff'),seen);
      }
      for(const [k,v] of Object.entries(obj)) {
        if(typeof v==='string' && (k.endsWith('_value')||['cooldown_time','antimatter_cost','range','active_duration','value_id'].includes(k)))
          assert(values[v]||v==='fixed_one',key+' invalid value '+v);
        if(k==='target_filter_id'||k==='target_filter') assert(d.target_filters.some(t=>t.target_filter_id===v),key+' filter '+v);
        if(k==='buff_weapon_modifier_id'||k==='buff_unit_modifier_id') assert(d[k.slice(0,-3)+'s'].some(t=>t[k]===v),key+' buff '+v);
        checkRefs(v,seen);
      }
    }
    checkRefs(a.active_actions);
    assert(!d.target_filters?.some(f=>f.target_filter.ownerships.includes('player')),key+' unknown relationship');
    checkRefs(d.buff_unit_modifiers);
    checkRefs(d.buff_weapon_modifiers);
  }
}
// Regeneration has to matter: at least 9 % of the maximum by the end of the effect, on every hull.
for(const id of owners.keys()) {
  const d=entity(id,'action_data_source'), values=Object.fromEntries(d.action_values.map(x=>[x.action_value_id,x.action_value.values]));
  for(const key of Object.keys(values).filter(k=>k.startsWith('regen_'))) {
    const duration=values['dur_'+key.split('_').at(-1)];
    assert(duration.every(Number.isInteger),id+' uneven timer');
    assert(values[key].every((v,i)=>v*duration[i]>=.09-1e-9),id+' derisory '+key);
  }
}
const phrases=['fr','en'].map((lang,i)=>Object.assign({},...layers.slice(1).reverse().map(dir=>{
  const text=read(path.join(dir,locale(lang)));
  return text?parse(text):{};
}),dictionaries[i]));
for(const id of [...owners.keys(),...revised]) {
  const a=ability(id), d=entity(a.action_data_source,'action_data_source');
  const has=k=>k.startsWith('fixed_')||d.action_values.some(v=>v.action_value_id===k);
  const seen=new Set();
  (function walk(o) {
    if(!o||typeof o!=='object') return;
    if(typeof o.buff==='string'&&!seen.has(o.buff)&&known(o.buff,'buff')) {
      seen.add(o.buff);
      walk(entity(o.buff,'buff'));
    }
    if(typeof o.value_id==='string') assert(has(o.value_id),id+' missing value '+o.value_id);
    for(const k of ['repair_value','damage_value','execution_interval_count_value','operand_value'])
      if(typeof o[k]==='string') assert(has(o[k]),id+' missing value '+o[k]);
    for(const k of ['label_text','header_text']) if(o[k]) phrases.forEach(dict=>assert(dict[o[k]],id+' missing text '+o[k]));
    Object.values(o).forEach(walk);
  })(a);
  phrases.forEach(dict=>assert(dict[a.gui.name]&&(!a.gui.description||dict[a.gui.description]),id+' missing name'));
}
for(const [r,ids] of fitted) for(const id of ids) assert(!lackingPower(id).length,r+' '+id+' ignores ability power');
const used=new Set();
for (const [i,s] of majorShips.entries()) {
  const ult=s.abilities.find(k=>ability(k).is_ultimate_ability);
  assert(!used.has(ult),'Shared ultimate '+ult);
  used.add(ult);
  for(const t of majorShips.slice(i+1)) {
    const overlap=t.abilities.filter(k=>s.abilities.includes(k));
    assert(overlap.length<=2,s.id+' / '+t.id+' shared '+overlap);
  }
}
for(const [r,hulls] of Object.entries(fleet)) {
  const signatures=new Map();
  for(const hull of hulls) {
    const list=profile(hull).abilities.sort().join('|');
    assert(list,r+' no abilities '+hull);
    // Colonizers differ by hull and reserves, not by what they do on arrival.
    if(/^[a-z_0-9]+_colonize$/.test(list)) continue;
    assert(!signatures.has(list),r+' repeated loadout '+hull+' / '+signatures.get(list));
    signatures.set(list,hull);
  }
}
assert.deepEqual(profile('tauri_titan_sol').abilities.filter(k=>!owners.has(k)),
  ['tauri_ability_sol_scramble_armada','tauri_ability_sol_apocalypse_nuke']);
const details = [...manifests.keys()].map(ext=>[ext,[...pending.keys()].filter(k=>k.endsWith('.'+ext)).length]);
console.log(Object.fromEntries(details),vessels.length+' hulls',majorShips.length+' capital ships/titans',owners.size+' new powers');
for(const w of warnings) console.warn(w);
const updates=new Map();
for(const [key,obj] of pending) {
  const before=read(path.join(base,key));
  const spaces=before?.match(/\n( +)"/)?.[1]?.length||2;
  const newline=before?.includes('\r\n')?'\r\n':'\n';
  const after=(before?.startsWith('\uFEFF')?'\uFEFF':'')+JSON.stringify(obj,null,spaces).replace(/\n/g,newline)+(before&&!before.endsWith('\n')?'':newline);
  if(before!==null&&require('node:util').isDeepStrictEqual(parse(before),parse(after))) continue;
  updates.set(key,after);
}
console.log('Planned changes',updates.size);
const args=process.argv.slice(2);
const peek=args.find(s=>s.startsWith('--show='))?.slice(7);
const same=(a,b)=>a===b||!!(a&&b&&require('node:util').isDeepStrictEqual(parse(a),parse(b)));
const originals=new Map();
for(const opt of args.filter(s=>s.startsWith('--baseline='))) {
  const snapshot=opt.slice('--baseline='.length);
  const index=parse(read(path.join(snapshot,'index.json')));
  assert.equal(index.dest,base,'Use a snapshot of the checkout');
  for(const k of index.existing) if(!originals.has(k)) originals.set(k,fs.readFileSync(path.join(snapshot,k),'utf8'));
  for(const k of index.new) if(!originals.has(k)) originals.set(k,null);
}
const write=args.includes('--write'),install=args.includes('--install');
const proposedInstall=new Map();
for(const [key] of pending) {
  const checkout=read(path.join(base,key)),local=read(path.join(installed,key));
  const after=updates.get(key)??checkout;
  if(same(after,local)) continue;
  if(install&&!same(checkout,local)) {
    const matches=originals.has(key) && same(originals.get(key),local);
    assert(matches,'Local divergence in '+key+' — compare with the original checkout backup before installing');
  }
  proposedInstall.set(key,after);
}
console.log('Local files pending',proposedInstall.size);
function transfer(changes,dest,label) {
  if(!changes.size) return;
  const backup=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'SGR90-'+label+'-'));
  const index={dest,existing:[],new:[]};
  for(const [key] of changes) {
    const file=path.join(dest,key),save=path.join(backup,key);
    if(fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(save),{recursive:true});
      fs.copyFileSync(file,save);
      index.existing.push(key);
    } else index.new.push(key);
  }
  fs.writeFileSync(path.join(backup,'index.json'),JSON.stringify(index,null,2));
  console.log('Backup',backup);
  for(const [key,after] of changes) {
    const out=path.join(dest,key);
    fs.mkdirSync(path.dirname(out),{recursive:true});
    fs.writeFileSync(out,after);
    assert.equal(read(out),after,key);
  }
}
if(write) transfer(updates,base,'checkout');
if(install) {
  assert(fs.existsSync(path.join(installed,'entities','sgr_tauri.player')));
  for(const [key,str] of proposedInstall) if(key.endsWith('.unit')) {
    const before=parse(read(path.join(installed,key))), after=parse(str);
    delete before.abilities;
    delete after.abilities;
    assert.deepEqual(after,before,key+' unrelated local changes');
  }
  assert(!updates.size||write,'Generate the checkout first');
  transfer(proposedInstall,installed,'local');
}

// Read a tooltip the way the player does: one sentence per block, first rank to last rank.
function facts(id) {
  const a=ability(id), d=entity(a.action_data_source,'action_data_source'), dict=phrases[0];
  const values=Object.fromEntries(d.action_values.map(v=>[v.action_value_id,v.action_value.values]));
  const name=key=>dict[key].replace(/\{[^}]*\}/g,'').replace(/\s*:\s*$/,'').trim();
  const span=(list,show)=>{
    const [a,b]=[show(list[0]),show(list.at(-1))];
    return a===b?a:a+' → '+b;
  };
  const number=(x,sign)=>(sign&&x>0?'+':x<0?'−':'')+String(Number(Math.abs(x).toFixed(1))).replace('.',',');
  const line=l=>{
    if(l.rendering_type==='single_line') return name(l.label_text);
    if(l.rendering_type==='single_value') {
      let list=values[l.value_id];
      for(const m of l.value_modifiers||[]) list=list.map((v,i)=>v*values[m.operand_value][i]);
      const share=l.value_float_format?.startsWith('percentage');
      const text=span(list,v=>number(share?v*100:v))+(share?' %':'')+({per_second:'/s',seconds:' s'}[l.value_suffix]||'');
      return name(l.label_text)+' '+text;
    }
    const kind=l.rendering_type.slice(5,-9), ref=l[kind+'_modifier_id'];
    const item=d['buff_'+kind+'_modifiers'].find(v=>v['buff_'+kind+'_modifier_id']===ref)['buff_'+kind+'_modifier'];
    const list=values[item.value_id], scalar=item.value_behavior==='scalar';
    const scope=item.weapon_type?' (bombardement)':item.tags?' ('+name('weapon_tag_name.'+item.tags[0]).toLowerCase()+')':'';
    return name(kind+'_modifier.'+item.modifier_type)+scope+' '+span(list,v=>number(scalar?v*100:v,true))+(scalar?' %':'');
  };
  return (a.gui.tooltip_line_groups||[]).map(g=>(g.header_text?'*'+name(g.header_text)+'* · ':'')+g.lines.map(line).join(', ')).join('<br>');
}
if(peek) for(const id of [...owners.keys(),...revised]) if(new RegExp(peek).test(id))
  console.log('\n'+phrases[0][ability(id).gui.name]+' ['+id+']\n  '+phrases[0][ability(id).gui.description]+'\n  '+facts(id).replaceAll('<br>','\n  '));
// Write the player reference from the effective French descriptions. Keep the two
// Goa'uld branches separate while listing each shared hull only once.
if(args.includes('--guide')) {
  assert(!updates.size||write,'Generate the checkout first');
  const strings=phrases[0];
  const clean=s=>s.replace(/\s+/g,' ').replaceAll('|','/').trim();
  const names=['Tau’ri','Anciens','Asgard','Goa’uld d’Anubis','Goa’uld de Ba’al','Wraith','Asurans','Ori'];
  const doc=[
    '# Capacités des vaisseaux de Stargate',
    '',
    'Le guide recense '+vessels.length+' coques jouables. Les '+majorShips.length+' capitaux et Titans ont chacun une ultime exclusive, repérée en gras. Les deux branches Goa’uld gardent leurs coques communes.',
    '',
    '## Premiers essais conseillés',
    '',
    '- **Dédale**. Garder 170 points d’antimatière pour une extraction ou dépenser 85 points pour téléporter une ogive. Au départ, une réserve de 250 ne suffit pas pour enchaîner les deux sans régénération.',
    '- **Apollo et George Hammond**. Utiliser Horizon contre une formation serrée. Son impact reste immédiat. Le Hammond concentre 16 puis 24 drones sur un seul bâtiment lourd.',
    '- **Scorpion et Héphaïstos**. Avancer sous le Dôme Égide du Scorpion. Rassembler les vaisseaux endommagés près de l’Héphaïstos avant son ancrage. Le Bastion soigne le groupe présent à l’activation.',
    '- **Odyssée et Nyx**. Le camouflage complet dépend de Herald. Sans cette extension, vitesse et réduction des dégâts restent disponibles. Le lancement automatique est désactivé par défaut pour le joueur.',
    '- **Déméter**. Le transfert requiert 160 points d’antimatière. Il en rend immédiatement 90 au Déméter pour conserver sa capacité à coloniser.',
    '- **SOL**. La saturation accélère les lanceurs de missiles, puis impose une recharge plus lente pendant 16 secondes. Le confinement réduit la puissance de feu pendant la restauration des boucliers. Le déploiement total et Apocalypse sont conservés.',
    '',
    '## Lecture du guide',
    '',
    'Les soins en pourcentage utilisent les réserves maximales de la cible. Une réparation de 1 % par seconde pendant 12 secondes peut rendre 12 % de la coque et 12 % du blindage. Chaque réserve reste plafonnée à son propre maximum.',
    '',
    'La première table de chaque faction donne les combinaisons par vaisseau. La suivante détaille les nouvelles capacités. Les colonnes de coût et de recharge indiquent les valeurs de base. Une flèche relie le premier rang au dernier. Les recherches, les équipements et les autres effets peuvent modifier ces valeurs.',
    '',
    'Les essais hors jeu vérifient les définitions et les combinaisons. La durée réelle des impulsions, les effets visuels, les choix de l’IA et l’équilibre en combat restent à confirmer dans Sins II.',
    ''
  ];
  const display=v=>!v?'0':v[0]===v.at(-1)?String(v[0]):v[0]+' → '+v.at(-1);
  for(const [i,r] of races.entries()) {
    doc.push('## '+names[i],'');
    if(r==='goauld_baal') doc.push('Les autres coques de cette branche sont communes à celle d’Anubis et figurent dans la section précédente.','');
    if(r==='goauld') doc.push('Le Titan d’Anubis, le Ha’tak lourd et le croiseur Kull sont propres à cette branche.','');
    doc.push('| Vaisseau | Capacités en jeu |','|---|---|');
    const ships=fleet[r].filter(k=>r!=='goauld_baal'||!fleet.goauld.includes(k)).map(profile);
    ships.sort((a,b)=>Number(b.major)-Number(a.major));
    for(const s of ships) {
      const row=s.abilities.map(k=>{
        const a=ability(k),name=clean(strings[a.gui.name]);
        return a.is_ultimate_ability?'**'+name+'**':name;
      });
      doc.push('| '+clean(strings[s.gui.name])+' | '+row.join(' · ')+' |');
    }
    doc.push('','### Nouvelles capacités','',
      '| Vaisseau | Capacité | Antimatière | Recharge (s) | Effet | Valeurs |','|---|---|---:|---:|---|---|');
    for(const s of ships) for(const k of s.abilities.filter(x=>owners.has(x))) {
      const a=ability(k);
      const vals=Object.fromEntries(entity(k,'action_data_source').action_values.map(v=>[v.action_value_id,v.action_value.values]));
      doc.push('| '+clean(strings[s.gui.name])+' | '+clean(strings[a.gui.name])+' | '+display(vals.am)+' | '+display(vals.cd)+' | '+clean(strings[a.gui.description])+' | '+facts(k)+' |');
    }
    doc.push('');
  }
  const out=path.join(root,'docs/conception/Capacites_vaisseaux.md');
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out,doc.join('\n'));
  console.log(out);
}
