import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../../mod/SGR2_Lore_Overhaul/',import.meta.url)));
const game='C:/Program Files (x86)/Steam/steamapps/common/Sins2/';
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');
const load=p=>JSON.parse(read(p));
const get=p=>load('entities/'+p);
const changed=new Set();
function write(p,s){
 if(fs.existsSync(p)&&read(p)===s)return;
 fs.writeFileSync(p,s);changed.add(p);
}
const save=(p,v)=>write(p,JSON.stringify(v,null,2)+'\n');
const stats=load('../../scripts/import_eaw/catalogue_meshes.json');
const strings={fr:{},en:{}}, manifests={};
function text(id,fr,en){strings.fr[id]=fr;strings.en[id]=en}
function put(id,ext,obj){
 const manifest=manifests[ext]??=get(ext+'.entity_manifest');
 if(!manifest.ids.includes(id))manifest.ids.push(id);
 save('entities/'+id+'.'+ext,obj);
}
const add=(a,x)=>{if(!a.includes(x))a.push(x)};
function spatial(u,id){
 const {radius,extents}=stats[id];
 Object.assign(u.spatial,{radius,box:{center:[0,0,0],extents}});
}
function skin(s,id,icons=id){
 const t=s.skin_stages[0];
 t.unit_mesh.mesh='sgr_eaw_'+id;
 Object.assign(t.gui,{name:id+'_name',description:id+'_description',hud_icon:icons+'_hud_icon',hud_monochrome_icon:icons+'_main_view_icon',hud_picture:icons+'_hud_picture',tooltip_picture:icons+'_tooltip_picture'});
 if(t.main_view_icon)for(const k of ['icon','selected_icon','sub_selected_icon'])t.main_view_icon[k]=icons+'_main_view_icon'+({icon:'',selected_icon:'_selected',sub_selected_icon:'_sub_selected'})[k];
 return t;
}
for(const [i,fr,en] of [[0,'Vestiges de la forteresse ancienne','Ancient fortress ruins'],[1,'Épave de croiseur aschen','Aschen cruiser wreck'],[2,'Épave d’Aurora asurane','Asuran Aurora wreck']]){
 const id='derelict_loot_'+i,base=game+'entities/'+id;
 const u=load(base+'.unit'),s=load(base+'.unit_skin');
 spatial(u,id);
 const t=skin(s,id,'sgr_eaw_'+id);
 t.gui.name='sgr_eaw_'+id+'_name';t.gui.description='';
 text(t.gui.name,fr,en);
 put(id,'unit',u);put(id,'unit_skin',s);
}
const ships=[
 ['npc_aschen_battleship','npc_aschen_battleship_eaw','Cuirassé aschen de ligne','Aschen line battleship','Cuirassé de renfort doté de batteries lourdes et de trois escadrilles.','Reinforcement battleship with heavy batteries and three squadrons.'],
 ['npc_aschen_cruiser','npc_aschen_cruiser_eaw','Croiseur aschen de patrouille','Aschen patrol cruiser','Croiseur de soutien des raids et des garnisons aschens.','Support cruiser for Aschen raids and garrisons.'],
 ['npc_aschen_corvette','npc_aschen_corvette_eaw','Corvette d’escorte aschen','Aschen escort corvette','Escorte légère de défense rapprochée.','Light close-defense escort.'],
 ['npc_aschen_fighter','npc_aschen_fighter_eaw','Intercepteur aschen','Aschen interceptor','Variante embarquée du chasseur aschen.','Carrier-based Aschen fighter variant.'],
 ['npc_aschen_battledrone','npc_aschen_battledrone_eaw','Drone d’assaut aschen','Aschen assault drone','Appareil autonome de bombardement.','Autonomous bombing craft.'],
 ['asurans_frigate_colony','asurans_heavy_transport','Transport lourd asuran','Asuran heavy transport','Transport de colonisation renforcé. Sa coque et ses réserves d’antimatière accrues compensent sa faible vitesse.','Armored colony transport with increased antimatter reserves and reduced speed.'],
 ['goauld_cruiser_hatak','goauld_hatak_artillery','Ha’tak d’artillerie','Artillery Ha’tak','Plateforme de siège à plasma de longue portée. Vulnérable en combat rapproché sans escorte.','Long-range plasma siege platform. Needs an escort at close range.']
];
for(const [old,id,fr,en,desc,descEn] of ships){
 const u=get(old+'.unit'),s=get(old+'.unit_skin'),t=skin(s,id);
 if(fs.existsSync('effects/sgr_eaw_'+id+'_shield.shield_effect'))t.effects.shield_effect='sgr_eaw_'+id+'_shield';
 text(id+'_name',fr,en);text(id+'_description',desc,descEn);
 if(id.startsWith('npc_aschen')){
  for(const a of t.effects.effect_alias_bindings.filter(a=>a.alias_name.endsWith('_muzzle')&&!a.alias_name.includes('bombing'))){
   const k=id.includes('fighter')?'small':id.includes('battledrone')?'light':a.alias_name.includes('pd')?'small':a.alias_name.includes('laser')?'light':id.includes('battleship')?'heavy':'medium';
   a.alias_binding.sounds=['sgr_eaw_sfx_weapon_aschen_'+k+'_laser'];
  }
 }
 if(u.strikecraft){
  // One interceptor and bomber kind per faction. Randomize hulls within each squadron.
  add(u.skin_groups[0].skins,id);put(old,'unit',u);
 }else{
  u.skin_groups=[{skins:[id]}];
  spatial(u,id);
  if(id.startsWith('asurans')){
   Object.assign(u.build,{build_time:48,price:{credits:820,metal:240,crystal:180},supply_cost:10});
   Object.assign(u.health.levels[0],{max_hull_points:1800,max_armor_points:490,max_shield_points:1200});
   u.antimatter.max_antimatter=350;u.physics.max_linear_speed*=0.85;
  }
  if(id.startsWith('goauld')){
   const gun=get('goauld_cruiser_hatak_plasma_medium.weapon'),bomb=get('goauld_cruiser_hatak_planet_bombing.weapon');
   const plasma=id+'_plasma',siege=id+'_bombardment';
   text(plasma+'_name','Canon à plasma d’artillerie','Artillery Plasma Cannon');
   Object.assign(gun,{name:plasma+'_name',range:9200,damage:86,penetration:620,cooldown_duration:9,attack_target_type_groups:['defense','capital_supercapital_heavy','heavy']});
   Object.assign(bomb,{range:5800,bombing_damage:39});
   put(plasma,'weapon',gun);put(siege,'weapon',bomb);
   for(const w of u.weapons.weapons)w.weapon=w.weapon.endsWith('planet_bombing')?siege:plasma;
   u.ai.attack_target_type_groups=gun.attack_target_type_groups;u.ai.attack_target_type_groups_matching_weapon=plasma;
   u.ai.pursuit.min_distance_to_target=6800;
   Object.assign(u.build,{price:{credits:2150,metal:485,crystal:390},build_time:82,supply_cost:48});
   u.physics.max_linear_speed*=0.8;
   delete u.carrier;delete t.gui.special_operation_names;
  }
  put(id,'unit',u);
 }
 put(id,'unit_skin',s);
}
for(const p of ['sgr_goauld','sgr_goauld_baal','sgr_asurans']){
 const player=get(p+'.player');
 add(player.buildable_units,p==='sgr_asurans'?'asurans_heavy_transport':'goauld_hatak_artillery');
 save('entities/'+p+'.player',player);
}
const npc=get('sgr_npc_aschen.player');
const formation=npc.starting_units_in_formations[0].required_units;
for(const [old,id] of ships.slice(0,3)){
 add(npc.buildable_units,id);
 if(!formation.some(x=>x.unit===id)){
  const current=formation.find(x=>x.unit===old);
  if(current.count[0]>1)current.count=current.count.map(v=>v-1);
  else current.count=[1,1];
  formation.push({unit:id,count:[1,1]});
 }
 for(const raid of npc.npc.raid_types)for(const b of raid.composition_brackets){
  const pool=b.units.random_units;
  const entry=pool.find(x=>x.unit===old);
  if(entry&&!pool.some(x=>x.unit===id)){
   const weight=Math.floor(entry.weight/2);
   entry.weight-=weight;pool.push({unit:id,weight});
  }
 }
}
const field='sgr_eaw_aschen_harvester_field';
text(field+'_name','Complexe de récolte aschen','Aschen harvesting complex');
text(field+'_description','Les moissonneuses automatisées renforcent la production de métal et de cristal de la planète mère.','Automated harvesters increase metal and crystal production on the homeworld.');
put(field,'unit_item',{version:0,item_type:'planet_component',build_group_id:'economy',hud_icon:field+'_hud_icon',tooltip_icon:field+'_hud_icon',tooltip_picture:field+'_tooltip_picture',name:field+'_name',description:field+'_description',price:{},max_count_on_unit:1,planet_type_groups:[{planet_types:['terran']}],planet_modifiers:['metal','crystal'].map(k=>({modifier_type:'mining_track_'+k+'_income_rate',value_behavior:'additive',values:[0.5]}))});
add(npc.home_planet.starting_planet_components,field);
npc.npc.simple_planet_tracks.logistics.max_planet_component_slots=Math.max(2,npc.npc.simple_planet_tracks.logistics.max_planet_component_slots);
save('entities/sgr_npc_aschen.player',npc);


// Preserve stock weapons and the previously tuned exhaust. Only the projectile skin changes.
for(const [model,base,ship] of [
 ['bombermissile_00','tauri_bomber_missile','tauri_f302_bomber'],
 ['bombermissile_01','tauri_bomber_missile','tauri_f302_bomber'],
 ['fightermissile_00','tauri_missile_mark8','tauri_corvette_railgun'],
 ['fightermissile_01','tauri_missile_mark8','tauri_frigate_tempest'],
 ['heavybombermissile_00','tauri_sol_mirv_mark9','tauri_titan_sol'],
 ['horizon','tauri_siege_nuke','tauri_bc304_apollo'],
 ['stinger','tauri_missile_mark8','tauri_orbital_turret_missile'],
 ['x303_missile','tauri_missile_mark8','tauri_x303_prometheus']
]){
 const key='tauri_'+model,id='sgr_eaw_'+key;
 const w=get(base+'.weapon'),torpedo=w.firing.torpedo_firing_definition,original=torpedo.spawned_unit;
 const u=get(original+'.unit'),s=get(original+'.unit_skin');
 s.skin_stages[0].unit_mesh.mesh=id;
 u.skin_groups=[{skins:[id]}];
 torpedo.spawned_unit=id;
 put(id,'unit',u);put(id,'unit_skin',s);put(id,'weapon',w);
 const owner=get(ship+'.unit');
 if(!owner.weapons.weapons.some(x=>x.weapon===id)){
  for(const slot of owner.weapons.weapons)if(slot.weapon===base){
   slot.weapon=id;
   if(ship==='tauri_f302_bomber')break;
  }
  if(owner.ai.attack_target_type_groups_matching_weapon===base)owner.ai.attack_target_type_groups_matching_weapon=id;
  put(ship,'unit',owner);
 }
}
for(const [variant,color,length,width] of [
 ['303','ffffb04a',0.84,0.88],['304','ffffe88e',1.18,0.94],
 ['satellite','ff62bfff',1.32,1.08],['station_blue','ff4b98ff',1.55,1.12],['station_yellow','ffffd335',0.95,0.75]
]){
 const effect=load('effects/tauri_railgun_tracer.particle_effect');
 for(const {particle:p} of effect.emitters){
  const b=p.billboard;
  b.height=b.height.map(v=>+(v*length).toFixed(2));b.width=b.width.map(v=>+(v*width).toFixed(2));
  if(p.light){p.light.color=p.color=color}
  else p.color='ffffffff';
 }
 save('effects/sgr_eaw_rail_'+variant+'.particle_effect',effect);
}
for(const file of fs.readdirSync('entities').filter(f=>f.endsWith('.unit_skin'))){
 const id=file.split('.')[0];
 if(id.startsWith('npc_aschen_')&&!id.endsWith('_eaw')){
  const s=get(file);
  for(const t of s.skin_stages){
   for(const a of (t.effects?.effect_alias_bindings||[]).filter(a=>a.alias_name.endsWith('_muzzle')&&!a.alias_name.includes('bombing'))){
    const k=id.includes('fighter')?'small':id.includes('battledrone')?'light':a.alias_name.includes('pd')?'small':a.alias_name.includes('laser')?'light':(id.includes('battleship')||id.includes('station'))?'heavy':'medium';
    a.alias_binding.sounds=['sgr_eaw_sfx_weapon_aschen_'+k+'_laser'];
   }
  }
  put(id,'unit_skin',s);
 }
 if(id.startsWith('ancients_orbital_')){
  const s=get(file);
  for(const t of s.skin_stages){
   const dialogue=(t.sounds??={}).dialogue??={};
   (dialogue.spawned??={}).neutral=['sgr_eaw_sfx_effects_ancient_deploy'];
  }
  put(id,'unit_skin',s);
 }
 const flavor=id==='tauri_x303_prometheus'?'303':id.startsWith('tauri_bc304')?'304':(id==='tauri_orbital_defense_railgun'||id==='tauri_orbital_turret_heavy')?'satellite':(id==='tauri_starbase_hades'||id==='tauri_midway_station'||id==='tauri_orbital_heavy_defense')?'station_blue':null;
 if(!flavor)continue;
 const s=get(file);
 for(const t of s.skin_stages)for(const a of t.effects?.effect_alias_bindings||[]){
  if(a.alias_name==='tauri_railgun_travel')a.alias_binding.particle_effect='sgr_eaw_rail_'+flavor;
  if(flavor==='station_blue'&&a.alias_name==='tauri_railgun_pd_travel')a.alias_binding.particle_effect='sgr_eaw_rail_station_yellow';
 }
 put(id,'unit_skin',s);
}
for(const [ext,manifest] of Object.entries(manifests))save('entities/'+ext+'.entity_manifest',manifest);
for(const lang of ['fr','en']){
 const file='localized_text/'+lang+'.localized_text',obj=load(file);
 Object.assign(obj,strings[lang]);save(file,obj);
}
console.log(changed.size,'files changed');

