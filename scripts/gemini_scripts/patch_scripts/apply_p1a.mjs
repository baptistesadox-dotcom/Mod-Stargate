import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

function readEnt(type, id) {
  const mp = path.join(MAIN, 'entities', `${id}.${type}`);
  if (fs.existsSync(mp)) return rj(mp);
  const sp = path.join(SGR2, 'entities', `${id}.${type}`);
  if (fs.existsSync(sp)) return rj(sp);
  throw new Error(`Entity not found: ${id}.${type}`);
}

const wManPath = path.join(MAIN, 'entities', 'weapon.entity_manifest');
const wMan = rj(wManPath);
function registerWeapon(id, data) {
  wj(path.join(MAIN, 'entities', `${id}.weapon`), data);
  if (!wMan.ids.includes(id)) wMan.ids.push(id);
}

function scaleHealthLevels(u, { hull = 1, armor = 1, shield = 1, hullRegen = 1, shieldRegen = 1 }) {
  for (const lv of (u.health?.levels || [])) {
    if (lv.max_hull_points) lv.max_hull_points = Math.round(lv.max_hull_points * hull);
    if (lv.max_armor_points) lv.max_armor_points = Math.round(lv.max_armor_points * armor);
    if (lv.max_shield_points) lv.max_shield_points = Math.round(lv.max_shield_points * shield);
    if (lv.hull_point_restore_rate) lv.hull_point_restore_rate = +(lv.hull_point_restore_rate * hullRegen).toFixed(2);
    if (lv.shield_point_restore_rate) lv.shield_point_restore_rate = +(lv.shield_point_restore_rate * shieldRegen).toFixed(2);
  }
}

function replaceUnitWeapon(u, oldId, newId) {
  for (const w of (u.weapons?.weapons || [])) {
    if (w.weapon === oldId) w.weapon = newId;
  }
}

// 1. ANO-15 & ANO-16 & ANO-14: Titans rebalance & speed normalization
// 1a. tauri_titan_hephestus (Fortress / Aegis Tank): speed 1250 -> 575, EHP 0.78x (~56.5k EHP)
{
  const u = readEnt('unit', 'tauri_titan_hephestus');
  u.physics.max_linear_speed = 575;
  scaleHealthLevels(u, { hull: 0.78, armor: 0.78, shield: 0.78, shieldRegen: 0.85 });
  wj(path.join(MAIN, 'entities', 'tauri_titan_hephestus.unit'), u);
  console.log('[P1-A] Rebalanced tauri_titan_hephestus (speed=575, EHP=0.78x)');
}

// 1b. tauri_bc305_titan (Fast Assault / Artillery Titan): speed 1250 -> 725, EHP 1.18x (~39k), dedicated stronger beams & mark9
{
  const beam = readEnt('weapon', 'tauri_asgard_plasma_beam');
  beam.damage = 440;
  beam.cooldown_duration = 6.0;
  registerWeapon('tauri_bc305_asgard_plasma_beam', beam);

  const m9 = readEnt('weapon', 'tauri_missile_mark9');
  m9.damage = 240;
  m9.cooldown_duration = 6.5;
  registerWeapon('tauri_bc305_missile_mark9', m9);

  const u = readEnt('unit', 'tauri_bc305_titan');
  u.physics.max_linear_speed = 725;
  scaleHealthLevels(u, { hull: 1.18, armor: 1.18, shield: 1.18 });
  replaceUnitWeapon(u, 'tauri_asgard_plasma_beam', 'tauri_bc305_asgard_plasma_beam');
  replaceUnitWeapon(u, 'tauri_missile_mark9', 'tauri_bc305_missile_mark9');
  wj(path.join(MAIN, 'entities', 'tauri_bc305_titan.unit'), u);
  console.log('[P1-A] Rebalanced & differentiated tauri_bc305_titan (speed=725, EHP=1.18x, dedicated artillery weapons)');
}

// 1c. asgard_titan_thor: speed 1250 -> 750, shields 1.20x, trim exclusive ion/beam slightly
{
  const u = readEnt('unit', 'asgard_titan_thor');
  u.physics.max_linear_speed = 750;
  scaleHealthLevels(u, { shield: 1.2 });
  wj(path.join(MAIN, 'entities', 'asgard_titan_thor.unit'), u);

  const ion = readEnt('weapon', 'asgard_titan_thor_ion');
  ion.damage = 360;
  wj(path.join(MAIN, 'entities', 'asgard_titan_thor_ion.weapon'), ion);

  const beam = readEnt('weapon', 'asgard_titan_thor_beam');
  beam.damage = 450;
  wj(path.join(MAIN, 'entities', 'asgard_titan_thor_beam.weapon'), beam);
  console.log('[P1-A] Rebalanced asgard_titan_thor (speed=750, shields=1.2x, ion/beam trimmed)');
}

// 1d. wraith_titan_superhive: EHP 1.55x (~29.6k hull+armor, hullRegen 1.33x), trim exclusive heavy/med plasma 0.82x
{
  const u = readEnt('unit', 'wraith_titan_superhive');
  scaleHealthLevels(u, { hull: 1.55, armor: 1.55, hullRegen: 1.33 });
  wj(path.join(MAIN, 'entities', 'wraith_titan_superhive.unit'), u);
  for (const wid of ['wraith_titan_superhive_plasma_heavy', 'wraith_titan_superhive_plasma_medium_front', 'wraith_titan_superhive_plasma_medium']) {
    const w = readEnt('weapon', wid);
    w.damage = +(w.damage * 0.82).toFixed(1);
    wj(path.join(MAIN, 'entities', `${wid}.weapon`), w);
  }
  console.log('[P1-A] Rebalanced wraith_titan_superhive (EHP=1.55x, plasma=0.82x)');
}

// 1e. ancients_titan_atlantis: shield 0.80x (~62.6k EHP), exclusive drone 107 -> 130
{
  const u = readEnt('unit', 'ancients_titan_atlantis');
  scaleHealthLevels(u, { shield: 0.8 });
  wj(path.join(MAIN, 'entities', 'ancients_titan_atlantis.unit'), u);
  const dr = readEnt('weapon', 'ancients_titan_atlantis_drone');
  dr.damage = 130;
  wj(path.join(MAIN, 'entities', 'ancients_titan_atlantis_drone.weapon'), dr);
  console.log('[P1-A] Rebalanced ancients_titan_atlantis (shield=0.8x, drone=130)');
}

// 1f. asurans_titan_epheus: dedicated beam dmg 540, cd 5.8 (DPS 324 -> ~480)
{
  const bm = readEnt('weapon', 'asurans_epheus_beam');
  bm.damage = 540;
  bm.cooldown_duration = 5.8;
  registerWeapon('asurans_titan_epheus_beam', bm);
  const u = readEnt('unit', 'asurans_titan_epheus');
  replaceUnitWeapon(u, 'asurans_epheus_beam', 'asurans_titan_epheus_beam');
  wj(path.join(MAIN, 'entities', 'asurans_titan_epheus.unit'), u);
  console.log('[P1-A] Rebalanced asurans_titan_epheus (dedicated beam=540/5.8s)');
}

// 1g. ori_adria_titan: exclusive beam dmg 540 -> 880 (DPS 343 -> ~448)
{
  const bm = readEnt('weapon', 'ori_beam_adria');
  bm.damage = 880;
  wj(path.join(MAIN, 'entities', 'ori_beam_adria.weapon'), bm);
  console.log('[P1-A] Rebalanced ori_adria_titan (ori_beam_adria=880)');
}

// 1h. goauld_titan_anubis & goauld_titan_baal: EHP 1.25x, exclusive heavy/med plasma 0.85x
for (const [uid, wids] of [
  ['goauld_titan_anubis', ['goauld_titan_anubis_plasma_heavy', 'goauld_titan_anubis_plasma_medium']],
  ['goauld_titan_baal', ['goauld_titan_baal_plasma_heavy', 'goauld_titan_baal_plasma_medium']],
]) {
  const u = readEnt('unit', uid);
  scaleHealthLevels(u, { hull: 1.25, armor: 1.25, shield: 1.25 });
  wj(path.join(MAIN, 'entities', `${uid}.unit`), u);
  for (const wid of wids) {
    const w = readEnt('weapon', wid);
    w.damage = +(w.damage * 0.85).toFixed(1);
    wj(path.join(MAIN, 'entities', `${wid}.weapon`), w);
  }
  console.log(`[P1-A] Rebalanced ${uid} (EHP=1.25x, heavy/med plasma=0.85x)`);
}

// 2. ANO-17: Starbases rebalance (dedicated starbase weapons to avoid affecting ships!)
// 2a. tauri_starbase_hades (104 -> ~580 DPS)
{
  const m9 = readEnt('weapon', 'tauri_missile_mark9');
  m9.damage = 680;
  m9.cooldown_duration = 5.0;
  registerWeapon('tauri_starbase_hades_missile_mark9', m9);

  const rg = readEnt('weapon', 'tauri_railgun_heavy');
  rg.damage = 55;
  rg.cooldown_duration = 1.0;
  registerWeapon('tauri_starbase_hades_railgun_heavy', rg);

  const pd = readEnt('weapon', 'tauri_railgun_pd');
  pd.damage = 22;
  pd.cooldown_duration = 1.0;
  registerWeapon('tauri_starbase_hades_railgun_pd', pd);

  const u = readEnt('unit', 'tauri_starbase_hades');
  replaceUnitWeapon(u, 'tauri_missile_mark9', 'tauri_starbase_hades_missile_mark9');
  replaceUnitWeapon(u, 'tauri_railgun_heavy', 'tauri_starbase_hades_railgun_heavy');
  replaceUnitWeapon(u, 'tauri_railgun_pd', 'tauri_starbase_hades_railgun_pd');
  wj(path.join(MAIN, 'entities', 'tauri_starbase_hades.unit'), u);
  console.log('[P1-A] Rebalanced tauri_starbase_hades (104 -> ~580 DPS via dedicated weapons)');
}

// 2b. asurans_starbase_gaia (184 -> ~650 DPS)
{
  const bm = readEnt('weapon', 'asurans_epheus_beam');
  bm.damage = 880;
  bm.cooldown_duration = 5.0;
  registerWeapon('asurans_starbase_gaia_beam', bm);

  const dr = readEnt('weapon', 'asurans_drone');
  dr.damage = 140;
  dr.cooldown_duration = 6.0;
  registerWeapon('asurans_starbase_gaia_drone', dr);

  const pl = readEnt('weapon', 'asurans_replicator_pulse');
  pl.damage = 190;
  pl.cooldown_duration = 2.0;
  registerWeapon('asurans_starbase_gaia_pulse', pl);

  const u = readEnt('unit', 'asurans_starbase_gaia');
  replaceUnitWeapon(u, 'asurans_epheus_beam', 'asurans_starbase_gaia_beam');
  replaceUnitWeapon(u, 'asurans_drone', 'asurans_starbase_gaia_drone');
  replaceUnitWeapon(u, 'asurans_replicator_pulse', 'asurans_starbase_gaia_pulse');
  wj(path.join(MAIN, 'entities', 'asurans_starbase_gaia.unit'), u);
  console.log('[P1-A] Rebalanced asurans_starbase_gaia (184 -> ~650 DPS via dedicated weapons)');
}

// 2c. ori_starbase (316 -> ~690 DPS)
{
  const bm = readEnt('weapon', 'ori_beam_main');
  bm.damage = 1150;
  bm.cooldown_duration = 5.0;
  registerWeapon('ori_starbase_beam_main', bm);

  const pl = readEnt('weapon', 'ori_pulse_heavy');
  pl.damage = 110;
  pl.cooldown_duration = 3.2;
  registerWeapon('ori_starbase_pulse_heavy', pl);

  const u = readEnt('unit', 'ori_starbase');
  replaceUnitWeapon(u, 'ori_beam_main', 'ori_starbase_beam_main');
  replaceUnitWeapon(u, 'ori_pulse_heavy', 'ori_starbase_pulse_heavy');
  wj(path.join(MAIN, 'entities', 'ori_starbase.unit'), u);
  console.log('[P1-A] Rebalanced ori_starbase (316 -> ~690 DPS via dedicated weapons)');
}

// 2d. asgard_starbase (1435 -> ~1150 DPS, still #1 starbase)
{
  const ion = readEnt('weapon', 'asgard_starbase_ion');
  ion.damage = 48;
  wj(path.join(MAIN, 'entities', 'asgard_starbase_ion.weapon'), ion);
  const scb = readEnt('weapon', 'asgard_starbase_strikecraft_beam');
  scb.damage = 120;
  wj(path.join(MAIN, 'entities', 'asgard_starbase_strikecraft_beam.weapon'), scb);
  console.log('[P1-A] Trimmed asgard_starbase (1435 -> ~1150 DPS)');
}

// 3. ANO-18: Strikecraft rebalance (F-302 nerf + Ancient Puddle Jumper / Shuttle buff)
{
  const fgun = readEnt('weapon', 'tauri_f302_gun');
  fgun.damage = 7.2; // sqDPS 77.1 -> 41.1
  wj(path.join(MAIN, 'entities', 'tauri_f302_gun.weapon'), fgun);

  const bmis = readEnt('weapon', 'tauri_bomber_missile');
  bmis.damage = 36; // bomber sqDPS 169.1 -> ~96.4
  wj(path.join(MAIN, 'entities', 'tauri_bomber_missile.weapon'), bmis);

  // Override SGR2 ancients_puddlejumper & ancients_shuttle in MAIN: squad 1->2, build_time 75->40
  for (const scId of ['ancients_puddlejumper', 'ancients_shuttle']) {
    const u = readEnt('unit', scId);
    if (u.strikecraft) {
      u.strikecraft.squadron_size = 2;
      u.strikecraft.build_time = 40;
    }
    wj(path.join(MAIN, 'entities', `${scId}.unit`), u);
  }
  console.log('[P1-A] Rebalanced strikecraft (F-302 gun=7.2, bomber=36; Ancient PJ/Shuttle sqSize=2, bt=40s)');
}

// 4. ANO-19: Goa'uld & Ba'al factional victory countdown 5s -> 1200s
for (const pid of ['sgr_goauld', 'sgr_goauld_baal']) {
  const pp = path.join(MAIN, 'entities', `${pid}.player`);
  const pl = rj(pp);
  if (pl.factional_victory) {
    pl.factional_victory.victory_countdown_in_seconds = 1200;
    wj(pp, pl);
    console.log(`[ANO-19] Updated ${pid} victory_countdown_in_seconds: 5 -> 1200`);
  }
}

// 5. Combat Outliers tuning (Scourge, Destroyer, Tantillus, Covert Puddle Jumper)
{
  for (const wid of ['wraith_cruiser_heavy_plasma_medium__wraith_frigate_scourge', 'wraith_cruiser_heavy_plasma_light__wraith_frigate_scourge']) {
    const w = readEnt('weapon', wid);
    w.damage = +(w.damage * 0.72).toFixed(2);
    wj(path.join(MAIN, 'entities', `${wid}.weapon`), w);
  }
  for (const wid of [
    'wraith_cruiser_destroyer_plasma_very_heavy__wraith_cruiser_destroyer',
    'wraith_cruiser_destroyer_plasma_heavy_front__wraith_cruiser_destroyer',
    'wraith_cruiser_destroyer_plasma_heavy__wraith_cruiser_destroyer',
    'wraith_cruiser_destroyer_plasma_light__wraith_cruiser_destroyer',
  ]) {
    const w = readEnt('weapon', wid);
    w.damage = +(w.damage * 0.75).toFixed(2);
    wj(path.join(MAIN, 'entities', `${wid}.weapon`), w);
  }
  const tant = readEnt('unit', 'asurans_cruiser_tantillus');
  scaleHealthLevels(tant, { hull: 0.72, armor: 0.72, shield: 0.72 });
  wj(path.join(MAIN, 'entities', 'asurans_cruiser_tantillus.unit'), tant);

  const cpj = readEnt('unit', 'ancients_corvette_covert_puddlejumper');
  scaleHealthLevels(cpj, { hull: 1.65, armor: 1.65, shield: 1.65 });
  wj(path.join(MAIN, 'entities', 'ancients_corvette_covert_puddlejumper.unit'), cpj);
  console.log('[P1-A] Tuned combat outliers (Scourge 0.72x, Destroyer 0.75x, Tantillus EHP 0.72x, Covert PJ EHP 1.65x)');
}

// Save updated weapon.entity_manifest
wj(wManPath, wMan);
console.log('[P1-A] Saved weapon.entity_manifest (total main weapons:', wMan.ids.length, ')');
