// node scripts/tauri_rework/build.cjs [--write]
// Tau'ri plasma beams, weapon sounds, orbital gate, and research points of planet components.
// Run after ship_abilities/build.cjs and before research_effects/build.cjs.
'use strict';
const o=require('../research_effects/overlay.cjs');
const {assert,entity,revise,create,translate,pending,read,parse,path,base,fs}=o;
const json=key=>pending.get(key)??parse(read(path.join(base,key)));

// Planets ignore unit_modifiers: these points were announced and never given.
for(const id of ['tauri_planet_cheyenne_command','asurans_planet_quantum_cluster','ori_planet_grand_seminary']) revise(id,'unit_item',d=>{
  if(!d.unit_modifiers) return;
  assert(d.unit_modifiers.every(m=>/_research_points$/.test(m.modifier_type)),id);
  d.planet_modifiers=[...d.planet_modifiers||[],...d.unit_modifiers];
  delete d.unit_modifiers;
});

// Fewer, shorter beams. Capital mounts hit harder so the ships keep most of their firepower.
const BEAM={
  tauri_asgard_plasma_beam:{damage:525,cooldown_duration:10,duration:1.4},
  tauri_bc305_asgard_plasma_beam:{damage:1530,cooldown_duration:10,duration:1.4},
  tauri_sol_asgard_superbeam:{damage:2180,cooldown_duration:9,duration:1.6}
};
const retime=(w,{damage,cooldown_duration,duration})=>{ Object.assign(w,{damage,cooldown_duration}); w.firing.beam_duration=duration; };
for(const [id,x] of Object.entries(BEAM)) revise(id,'weapon',w=>retime(w,x));
const CAPITAL='tauri_capital_plasma_beam';
const heavy=structuredClone(entity('tauri_asgard_plasma_beam','weapon'));
retime(heavy,{damage:735,cooldown_duration:10,duration:1.4});
create(CAPITAL,'weapon',heavy);
// ship: beams left, weapon used
const MOUNTS={
  tauri_bc304_apollo:[1,CAPITAL], tauri_bc304_odyssey:[2,CAPITAL],
  tauri_capital_heracles:[2,CAPITAL], tauri_capital_scorpion:[1,CAPITAL], tauri_capital_excalibur:[0],
  tauri_titan_hephestus:[2,CAPITAL], tauri_bc305_titan:[2], tauri_titan_sol:[2],
  // Achille, Midway et AG-3 : voir scripts/retours_2212/build.cjs
};
for(const [id,[keep,weapon]] of Object.entries(MOUNTS)) revise(id,'unit',u=>{
  const all=u.weapons.weapons, lead=all[u.weapons.max_range_weapon_index];
  let n=0;
  u.weapons.weapons=all.filter(w=>!/plasma_beam|superbeam/.test(w.weapon)||++n<=keep);
  assert(n>=keep,id);
  for(const w of u.weapons.weapons) if(weapon&&/plasma_beam/.test(w.weapon)) w.weapon=weapon;
  const at=u.weapons.weapons.indexOf(lead);
  u.weapons.max_range_weapon_index=at<0?0:at;
});
// The component adds one more beam to every capital ship that buys it.
revise('tauri_item_asgard_plasma_retrofit','action_data_source',d=>{
  const v=k=>d.action_values.find(x=>x.action_value_id===k).action_value;
  v('cooldown_time_value').values=[24];
  v('beam_execution_count_value').values=[2];
  v('beam_damage_rate_value').values=[320];
  v('beam_damage_rate_value').ratio.ratio_values=[1.6];
});
const sol=entity(entity('tauri_titan_sol','unit').skin_groups[0].skins[0],'unit_skin').skin_stages[0].gui.description;
translate(sol,o.phrases[0][sol].replace('4 super-faisceaux','2 super-faisceaux'),o.phrases[1][sol].replace('4x overcharged','2x overcharged'));
// Warhead beaming now grows with the ship: this research keeps the shields and the Concordia upgrade.
const NAME='tauri_research_asgard_beaming_name';
translate(NAME,'Boucliers Asgard & Transferts d’Énergie','Asgard Shields & Energy Transfer');
translate(NAME+'_uppercase','BOUCLIERS ASGARD & TRANSFERTS D’ÉNERGIE','ASGARD SHIELDS & ENERGY TRANSFER');

// One recording family per weapon, with the audible distances of the base game. Mixing six railguns and
// carrying them ten times farther turned every battle into a rumble.
const S='sgr_eaw_sfx_weapon_', HIT='sgr_eaw_sfx_effects_missile_death_';
const RAIL=[S+'railgun_v2_1',S+'railgun_v2_2'], PD=[1,2,3].map(n=>S+'railgun_v3_'+n);
const VOICE={
  tauri_railgun_muzzle:RAIL, trader_battle_capital_ship_heavy_gauss_weapon_muzzle:RAIL,
  tauri_railgun_pd_muzzle:PD, trader_antifighter_frigate_point_defense_autocannon_weapon_muzzle:PD,
  tauri_nuke_muzzle:[S+'tauri_missile_medium'], tauri_nuke_heavy_muzzle:[S+'tauri_missile_heavy'],
  tauri_missile_light_muzzle:[S+'tauri_missile_small'], trader_bomber_strikecraft_heavy_missile_weapon_muzzle:[S+'tauri_missile_small'],
  tauri_plasma_beam_muzzle:[S+'asgard_plasma_beam'],
  tauri_nuke_hit_hull:[HIT+3], tauri_nuke_hit_shield:[HIT+3]
};
for(const f of fs.readdirSync(path.join(base,'entities')).filter(f=>/^tauri_.*\.unit_skin$/.test(f))) revise(f.slice(0,-10),'unit_skin',s=>{
  for(const stage of s.skin_stages) for(const b of stage.effects?.effect_alias_bindings||[])
    if(VOICE[b.alias_name]&&b.alias_binding.sounds) b.alias_binding.sounds=VOICE[b.alias_name];
});
const REACH={
  [S+'railgun_v2_1']:700,[S+'railgun_v2_2']:700,[S+'railgun_v3_1']:180,[S+'railgun_v3_2']:180,[S+'railgun_v3_3']:180,
  [S+'tauri_missile_small']:200,[S+'tauri_missile_medium']:600,[S+'tauri_missile_heavy']:900,[S+'asgard_plasma_beam']:1200,
  [HIT+1]:600,[HIT+2]:1000,[HIT+3]:350
};
for(const [id,min_attenuation_distance] of Object.entries(REACH)) {
  const key='sounds/'+id+'.sound';
  pending.set(key,{...json(key),min_attenuation_distance});
}
// The 11 second blast stays with Horizon, Mark IX salvos and Apocalypse.
for(const [kind,n] of [['mark8',3],['mark9',1],['nuke',2]]) {
  const key='death_sequences/tauri_missile_hit_'+kind+'_0.death_sequence', d=structuredClone(json(key));
  assert.equal(d.events.length,1);
  d.events[0].sounds=[HIT+n];
  pending.set(key,d);
}

// The Tau'ri gate borrows the Ancient model, with its own name and voices.
const gate=entity('ancients_orbital_spacegate','unit');
revise('tauri_orbital_stargate','unit',u=>{ u.spatial=structuredClone(gate.spatial); });
revise('tauri_orbital_stargate','unit_skin',s=>{
  const mine=s.skin_stages[0], stage=structuredClone(entity('ancients_orbital_spacegate','unit_skin').skin_stages[0]);
  const {name,description}=mine.gui;
  Object.assign(stage.gui,{name,description});
  stage.sounds=mine.sounds;
  s.skin_stages=[stage];
});

// Daedalus and Apollo join Odyssey and Heracles. Three supercapitals at most, never the same one twice.
const SUPER='mem_supercapital', FLAGSHIPS={tauri_bc304_daedalus:'mem_hero3',tauri_bc304_apollo:'mem_hero4',tauri_bc304_odyssey:'mem_hero5',tauri_capital_heracles:'mem_limited1'};
for(const [id,own] of Object.entries(FLAGSHIPS)) revise(id,'unit',u=>{
  u.tags=['capital_ship',SUPER,own];
  u.build.build_group_id=SUPER;
});
revise('sgr_tauri','player',p=>{
  const limits=p.unit_limits.global;
  for(const [tag,unit_limit] of [[SUPER,3],...Object.values(FLAGSHIPS).map(tag=>[tag,1])]) {
    const row=limits.find(l=>l.tag===tag);
    if(row) row.unit_limit=unit_limit; else limits.push({tag,unit_limit});
  }
  for(const id of p.buildable_units) for(const tag of Object.values(FLAGSHIPS))
    assert(FLAGSHIPS[id]===tag||!entity(id,'unit').tags?.includes(tag),id+' shares '+tag);
});

const files=o.changes();
console.log(files.size+' files pending');
if(process.argv.includes('--write')&&files.size) console.log('Backup',o.write(files,'tauri'));
