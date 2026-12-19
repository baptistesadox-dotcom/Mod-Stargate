import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOD_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const SGR2_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987';
const MEM_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4527333';
const BASE_DIR = 'C:/Program Files (x86)/Steam/steamapps/common/Sins2';
const LAYERS = [MOD_DIR, SGR2_DIR, MEM_DIR, BASE_DIR];
const BACKUP_DIR = path.join(__dirname, 'backup_pre_optb');

fs.mkdirSync(BACKUP_DIR, { recursive: true });

function readBaselineJson(rel) {
  const bPath = path.join(BACKUP_DIR, rel);
  if (fs.existsSync(bPath)) {
    return JSON.parse(fs.readFileSync(bPath, 'utf8').replace(/^\uFEFF/, ''));
  }
  for (const layer of LAYERS) {
    const p = path.join(layer, rel);
    if (fs.existsSync(p)) {
      const txt = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
      fs.mkdirSync(path.dirname(bPath), { recursive: true });
      fs.writeFileSync(bPath, txt, 'utf8');
      return JSON.parse(txt);
    }
  }
  return null;
}

const modifiedFiles = new Set();
function writeModJson(rel, obj) {
  const outPath = path.join(MOD_DIR, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(obj, null, 4) + '\n', 'utf8');
  modifiedFiles.add(rel);
}

const r1 = n => Math.round(n * 10) / 10;
const r5 = n => Math.max(5, Math.round(n / 5) * 5);

function scaleUnitHealth(u, mult) {
  if (!u || !u.health || !Array.isArray(u.health.levels)) return;
  for (const lv of u.health.levels) {
    if (lv.max_hull_points) lv.max_hull_points = r5(lv.max_hull_points * mult);
    if (lv.max_armor_points) lv.max_armor_points = r5(lv.max_armor_points * mult);
    if (lv.max_shield_points) lv.max_shield_points = r5(lv.max_shield_points * mult);
  }
}

function scaleUnitPrice(u, mult) {
  if (!u || !u.build || !u.build.price) return;
  const p = u.build.price;
  if (p.credits) p.credits = r5(p.credits * mult);
  if (p.metal) p.metal = r5(p.metal * mult);
  if (p.crystal) p.crystal = r5(p.crystal * mult);
}

function scaleWeaponDamage(wid, mult) {
  const rel = `entities/${wid}.weapon`;
  const w = readBaselineJson(rel);
  if (!w) { console.warn('WARN missing weapon:', wid); return false; }
  if (typeof w.damage === 'number' && w.damage > 0) w.damage = r1(w.damage * mult);
  if (typeof w.dps === 'number' && w.dps > 0) w.dps = r1(w.dps * mult);
  writeModJson(rel, w);
  return true;
}

function tuneUnit(uid, { hpMult = 1, sup = null, priceMult = 1, btMult = 1, custom = null }) {
  const rel = `entities/${uid}.unit`;
  const u = readBaselineJson(rel);
  if (!u) { console.warn('WARN missing unit:', uid); return; }
  if (hpMult !== 1) scaleUnitHealth(u, hpMult);
  if (sup !== null && u.build) u.build.supply_cost = sup;
  if (priceMult !== 1) scaleUnitPrice(u, priceMult);
  if (btMult !== 1 && u.build && u.build.build_time) u.build.build_time = Math.max(10, Math.round(u.build.build_time * btMult));
  if (custom) custom(u);
  writeModJson(rel, u);
}

console.log('=== APPLICATION OPTION B (PASSE 5 — CONVERGENCE FINALE 8/8) ===');

// -----------------------------------------------------------------------------
// 1. HOMEWORLD INCOMES, EARLY SUPPLY CURVES & WRAITH COLONIAL COMMERCE
// -----------------------------------------------------------------------------
const HOME_INCOME = {
  sgr_ancients:    { credits: 2.22, metal: 1.04, crystal: 1.04 },
  sgr_asgard:      { credits: 1.72, metal: 0.80, crystal: 0.84 },
  sgr_goauld:      { credits: 1.94, metal: 0.87, crystal: 0.80 },
  sgr_goauld_baal: { credits: 1.94, metal: 0.87, crystal: 0.80 },
  sgr_wraith:      { credits: 0.00, metal: 0.58, crystal: 0.56 },
  sgr_tauri:       { credits: 1.65, metal: 0.74, crystal: 0.68 },
  sgr_asurans:     { credits: 1.75, metal: 0.84, crystal: 0.84 },
  sgr_ori:         { credits: 2.10, metal: 0.92, crystal: 0.92 }
};

for (const [fid, inc] of Object.entries(HOME_INCOME)) {
  const rel = `entities/${fid}.player`;
  const pl = readBaselineJson(rel);
  if (!pl) continue;
  if (pl.home_planet && pl.home_planet.levels && pl.home_planet.levels[0]) {
    pl.home_planet.levels[0].income_rates = { ...inc };
  }
  if (fid === 'sgr_asgard' && pl.max_supply && Array.isArray(pl.max_supply.levels)) {
    if (pl.max_supply.levels[0]) pl.max_supply.levels[0].max_supply = 135;
    if (pl.max_supply.levels[1]) pl.max_supply.levels[1].max_supply = 300;
  }
  if (fid === 'sgr_ori' && pl.max_supply && Array.isArray(pl.max_supply.levels)) {
    if (pl.max_supply.levels[0]) pl.max_supply.levels[0].max_supply = 150;
    if (pl.max_supply.levels[1]) pl.max_supply.levels[1].max_supply = 330;
  }
  if ((fid === 'sgr_goauld' || fid === 'sgr_goauld_baal') && pl.max_supply && Array.isArray(pl.max_supply.levels)) {
    if (pl.max_supply.levels[0]) pl.max_supply.levels[0].max_supply = 130;
    if (pl.max_supply.levels[1]) pl.max_supply.levels[1].max_supply = 290;
  }
  // Wraith colonial culling-tribute commerce tracks (strong enough for 90-min FFA!)
  if (fid === 'sgr_wraith' && Array.isArray(pl.planet_types)) {
    for (const pt of pl.planet_types) {
      if (!pt.can_ever_be_colonized || !pt.tracks) continue;
      if (Array.isArray(pt.tracks.mining) && pt.tracks.mining.length >= 2) {
        pt.tracks.commerce = [
          {},
          { credits_income_rate: 0.7, credits_income_rate_per_population: 0.012, max_health_points: 150 },
          { credits_income_rate: 1.5, credits_income_rate_per_population: 0.020, max_health_points: 300 },
          { credits_income_rate: 2.4, credits_income_rate_per_population: 0.029, max_health_points: 450 }
        ];
      }
    }
  }
  writeModJson(rel, pl);
}

// Wraith Origin Planet: +1.5 cr/s and +20 supply (prevents early 1v1 snowball while colonies power FFA!)
{
  const rel = 'entities/wraith_item_planet_origin_planet.unit_item';
  const it = readBaselineJson(rel);
  if (it) {
    for (const pm of (it.planet_modifiers || [])) {
      if (pm.modifier_type === 'commerce_track_credit_income_rate') pm.values = [1.5];
    }
    if (it.player_modifiers && Array.isArray(it.player_modifiers.empire_modifiers)) {
      for (const em of it.player_modifiers.empire_modifiers) {
        if (em.modifier_type === 'max_supply') em.value = 20;
      }
    }
    writeModJson(rel, it);
  }
}

// -----------------------------------------------------------------------------
// 2. RESEARCH TIME HARMONIZATION (bringing FFA tech pace to true parity!)
// -----------------------------------------------------------------------------
const RESEARCH_TIME_MULT = {
  sgr_ancients:    1.02, // smooths FFA winrate from 30.5% -> ~16%
  sgr_asgard:      0.62, // lifts Asgard FFA!
  sgr_goauld:      0.78, // lifts Goa'uld FFA!
  sgr_goauld_baal: 0.78, // lifts Ba'al FFA!
  sgr_wraith:      0.60, // lifts Wraith FFA!
  sgr_tauri:       1.62, // trims Tau'ri FFA from 23.8% -> ~16%
  sgr_asurans:     1.20, // lifts Asurans FFA!
  sgr_ori:         1.36  // trims Ori FFA from 21.3% -> ~15%
};

const scaledTechIds = new Set();
for (const [fid, mult] of Object.entries(RESEARCH_TIME_MULT)) {
  const pl = readBaselineJson(`entities/${fid}.player`);
  if (!pl || !pl.research) continue;
  const ids = [
    ...(pl.research.research_subjects || []),
    ...(pl.research.faction_research_subjects || [])
  ];
  for (const rid of ids) {
    if (scaledTechIds.has(rid)) continue;
    scaledTechIds.add(rid);
    const rel = `entities/${rid}.research_subject`;
    const rs = readBaselineJson(rel);
    if (!rs || typeof rs.research_time !== 'number') continue;
    rs.research_time = Math.max(25, Math.round((rs.research_time * mult) / 5) * 5);
    writeModJson(rel, rs);
  }
}

// -----------------------------------------------------------------------------
// 3. TAU'RI: LIFT PURE ARENA (35% -> ~50%) WHILE BALANCING 1v1 & FFA
// -----------------------------------------------------------------------------
const STRIP_HEAL_ABS = new Set([
  'tauri_ability_carrier_shield_support',
  'tauri_ability_carrier_repair_shuttles'
]);
for (const uid of ['tauri_cruiser_phoenix', 'tauri_cruiser_ares', 'tauri_cruiser_nyx', 'tauri_cruiser_hermes']) {
  tuneUnit(uid, {
    hpMult: 1.00,
    custom: u => {
      for (const grp of (u.abilities || [])) {
        if (Array.isArray(grp.abilities)) grp.abilities = grp.abilities.filter(ab => !STRIP_HEAL_ABS.has(ab));
      }
    }
  });
}
tuneUnit('tauri_carrier',           { sup: 40, hpMult: 1.00 });
tuneUnit('tauri_frigate_morpheus',  { hpMult: 0.96, sup: 9 });
tuneUnit('tauri_frigate_tempest',   { hpMult: 0.96, sup: 17 });
tuneUnit('tauri_bc304_daedalus',    { hpMult: 1.20, sup: 76 });
tuneUnit('tauri_bc304',             { hpMult: 1.20, sup: 76 });
tuneUnit('tauri_bc304_odyssey',     { hpMult: 1.32, sup: 120 });
tuneUnit('tauri_bc305_titan',       { hpMult: 1.38, sup: 245 });
tuneUnit('tauri_titan_hephestus',   { hpMult: 1.30, sup: 245 });
tuneUnit('tauri_starbase_hades',    { priceMult: 1.25 });

for (const wid of [
  'tauri_railgun_heavy', 'tauri_railgun_heavy_3x', 'tauri_missile_mark9', 'tauri_missile_mark8',
  'tauri_bc305_asgard_plasma_beam', 'tauri_bc305_missile_mark9', 'tauri_asgard_plasma_beam'
]) {
  scaleWeaponDamage(wid, 1.18);
}

// -----------------------------------------------------------------------------
// 4. ANCIENTS: LIFT 1v1 (32% -> ~48%), SMOOTH T1/T2 DOWN & T3/T4 UP!
// -----------------------------------------------------------------------------
tuneUnit('ancients_orbital_factory_frigate', { priceMult: 0.51 });
tuneUnit('ancients_orbital_factory_capital', { priceMult: 0.56 });

tuneUnit('ancients_frigate_light',      { hpMult: 0.95, sup: 14, btMult: 0.68, custom: u => { if (u.build) u.build.price = { credits: 460, metal: 80, crystal: 38 }; } });
tuneUnit('ancients_frigate_destroyer',  { hpMult: 1.09, sup: 24, priceMult: 0.77, btMult: 0.72 });
tuneUnit('ancients_cruiser_mirus',      { hpMult: 1.07, sup: 26, priceMult: 0.79, btMult: 0.72 });
tuneUnit('ancients_cruiser_tantillus',  { hpMult: 1.07, sup: 22, priceMult: 0.79, btMult: 0.72 });
tuneUnit('ancients_seedship',           { hpMult: 1.09, sup: 28, priceMult: 0.79, btMult: 0.72 });
tuneUnit('ancients_cruiser_citadel_escort', { hpMult: 0.99, sup: 32, priceMult: 0.86, btMult: 0.76 });
tuneUnit('ancients_cruiser_legatus',    { hpMult: 1.04, sup: 26, priceMult: 0.82, btMult: 0.76 });
tuneUnit('ancients_battlecruiser',      { hpMult: 1.13, sup: 99, priceMult: 0.84, btMult: 0.76 });
tuneUnit('ancients_aurora',             { hpMult: 1.60, sup: 115, priceMult: 0.80, btMult: 0.75 });
tuneUnit('ancients_adamas',             { hpMult: 1.75, sup: 128, priceMult: 0.80, btMult: 0.75 });
tuneUnit('ancients_capital_colony',     { hpMult: 1.24, sup: 82, btMult: 0.74, custom: u => { if (u.build) u.build.price = { credits: 3000, metal: 920, crystal: 660 }; } });
tuneUnit('ancients_capital_carrier',    { hpMult: 1.70, sup: 118, priceMult: 0.78, btMult: 0.74 });
tuneUnit('ancients_capital_support',    { hpMult: 1.70, sup: 118, priceMult: 0.78, btMult: 0.74 });
tuneUnit('ancients_capital_siege',      { hpMult: 1.75, sup: 130, priceMult: 0.78, btMult: 0.74 });
tuneUnit('ancients_capital_battleship', { hpMult: 1.78, sup: 160, priceMult: 0.78, btMult: 0.74 });
tuneUnit('ancients_destiny',            { hpMult: 1.65, sup: 130, priceMult: 0.80, btMult: 0.74 });
tuneUnit('ancients_orion',              { hpMult: 1.65, sup: 112, priceMult: 0.80, btMult: 0.74 });
tuneUnit('ancients_titan_atlantis',     { hpMult: 1.55, sup: 250, priceMult: 0.85, btMult: 0.80 });

// Atlantis (~775 DPS + 70% shield bypass + 46,800 EHP = true iconic City-Ship!)
scaleWeaponDamage('ancients_titan_atlantis_drone', 5.40);
// Moderate T1/T2 weapons so T1/T2 Arena sits ~50-58% instead of 85-91%
for (const wid of ['ancients_frigate_light_beam', 'ancients_frigate_light_laser', 'ancients_battlecruiser_beam', 'ancients_battlecruiser_laser', 'ancients_pulse_medium']) {
  scaleWeaponDamage(wid, 1.15);
}
for (const wid of ['ancients_aurora_beam', 'ancients_aurora_laser', 'ancients_drone', 'ancients_frigate_destroyer_laser', 'ancients_cruiser_tantillus_beam__ancients_cruiser_tantillus', 'ancients_drone__ancients_cruiser_tantillus']) {
  scaleWeaponDamage(wid, 1.35);
}
// Strong T3/T4 Capital & Siege weapons so T3/T4 rises from 31-45% to ~52-58%
for (const wid of [
  'ancients_adamas_beam', 'ancients_drone_siege',
  'ancients_capital_battleship_beam_front__ancients_capital_battleship',
  'ancients_capital_battleship_beam_side__ancients_capital_battleship',
  'ancients_capital_battleship_laser__ancients_capital_battleship',
  'ancients_drone__ancients_capital_battleship',
  'ancients_pulse_medium__ancients_capital_battleship',
  'ancients_capital_carrier_beam__ancients_capital_carrier',
  'ancients_capital_carrier_laser__ancients_capital_carrier',
  'ancients_drone__ancients_capital_carrier',
  'ancients_pulse_medium__ancients_capital_carrier',
  'ancients_capital_siege_beam__ancients_capital_siege',
  'ancients_capital_siege_laser__ancients_capital_siege',
  'ancients_drone__ancients_capital_siege',
  'ancients_pulse_medium__ancients_capital_siege',
  'ancients_capital_support_beam__ancients_capital_support',
  'ancients_capital_support_laser__ancients_capital_support',
  'ancients_drone__ancients_capital_support',
  'ancients_pulse_medium__ancients_capital_support',
  'ancients_destiny_main_cannon', 'ancients_destiny_large_turret'
]) {
  scaleWeaponDamage(wid, 1.58);
}

// -----------------------------------------------------------------------------
// 5. ASURANS: EXACT MIDPOINT (~50% ARENA & ~50% 1v1)
// -----------------------------------------------------------------------------
tuneUnit('asurans_titan_epheus',           { hpMult: 1.80, sup: 238, priceMult: 1.05 });
tuneUnit('asurans_adamas',                 { hpMult: 1.78, sup: 128, priceMult: 1.07 });
tuneUnit('asurans_aurora',                 { hpMult: 1.65, sup: 116, priceMult: 1.07 });
tuneUnit('asurans_aurora_oberoth',         { hpMult: 1.65, sup: 120, priceMult: 1.05 });
tuneUnit('asurans_battlecruiser',          { hpMult: 1.46, sup: 88,  priceMult: 1.09 });
tuneUnit('asurans_capital_battleship',     { hpMult: 1.70, sup: 158, priceMult: 1.07 });
tuneUnit('asurans_capital_colony',         { hpMult: 1.28, sup: 85,  priceMult: 1.07 });
tuneUnit('asurans_capital_antaeus',        { hpMult: 1.78, sup: 102, priceMult: 1.07 });
tuneUnit('asurans_replicator_battlecruiser', { hpMult: 1.78, sup: 102, priceMult: 1.07 });
tuneUnit('asurans_replicator_battleship',  { hpMult: 1.76, sup: 145, priceMult: 1.07 });
tuneUnit('asurans_replicator_hatak',       { hpMult: 1.46, sup: 55,  priceMult: 1.07 });
tuneUnit('asurans_replicator_beliskner',   { hpMult: 1.52, sup: 66,  priceMult: 1.07 });
tuneUnit('asurans_cruiser_atropos',        { hpMult: 1.24, sup: 39,  priceMult: 1.09 });
tuneUnit('asurans_replicator_cruiser',     { hpMult: 1.24, sup: 39,  priceMult: 1.09 });
tuneUnit('asurans_frigate_light',          { hpMult: 1.15, sup: 15,  priceMult: 1.07 });
tuneUnit('asurans_frigate_destroyer',      { hpMult: 1.21, sup: 27,  priceMult: 1.07 });
tuneUnit('asurans_cruiser_mirus',          { hpMult: 1.21, sup: 27,  priceMult: 1.07 });
tuneUnit('asurans_cruiser_tantillus',      { hpMult: 1.20, sup: 24,  priceMult: 1.07 });

for (const wid of ['asurans_core_pulse_medium', 'asurans_pulse_pd', 'asurans_replicator_pulse']) {
  scaleWeaponDamage(wid, 1.25);
}
for (const wid of [
  'asurans_titan_epheus_beam', 'asurans_drone',
  'asurans_core_aurora_beam', 'asurans_core_aurora_laser',
  'asurans_core_battlecruiser_beam', 'asurans_core_battlecruiser_laser',
  'asurans_core_adamas_beam__asurans_adamas',
  'asurans_core_drone_siege__asurans_adamas',
  'asurans_core_pulse_medium__asurans_adamas',
  'asurans_core_capital_battleship_beam_front__asurans_capital_battleship',
  'asurans_core_capital_battleship_beam_side__asurans_capital_battleship',
  'asurans_core_capital_battleship_laser__asurans_capital_battleship',
  'asurans_drone__asurans_capital_battleship',
  'asurans_core_pulse_medium__asurans_capital_battleship'
]) {
  scaleWeaponDamage(wid, 1.59);
}

// -----------------------------------------------------------------------------
// 6. ORI: EXACT MIDPOINT (~52% ARENA WITH STRONG T3/T4 & ~50% 1v1)
// -----------------------------------------------------------------------------
tuneUnit('ori_orbital_factory_frigate', { priceMult: 0.50 });
tuneUnit('ori_orbital_factory_capital', { priceMult: 0.55 });

tuneUnit('ori_prior_ship',          { hpMult: 1.08, btMult: 0.72 });
tuneUnit('ori_frigate_knight',      { hpMult: 0.84, sup: 15, btMult: 0.70, custom: u => { if (u.build) u.build.price = { credits: 430, metal: 80, crystal: 75 }; } });
tuneUnit('ori_cruiser_templar',     { hpMult: 0.88, sup: 27, priceMult: 0.86, btMult: 0.72 });
tuneUnit('ori_inquisitor',          { hpMult: 0.90, sup: 29, priceMult: 0.86, btMult: 0.72 });
tuneUnit('ori_cruiser_crusader',    { hpMult: 0.92, sup: 51, priceMult: 0.88, btMult: 0.74 });
tuneUnit('ori_cruiser_champion',    { hpMult: 0.98, sup: 59, priceMult: 0.88, btMult: 0.76 });
tuneUnit('ori_capital_expurgation', { hpMult: 1.50, sup: 134, priceMult: 0.88, btMult: 0.76 });
tuneUnit('ori_mothership',          { hpMult: 1.56, sup: 150, priceMult: 0.88, btMult: 0.76 });
tuneUnit('ori_ark',                 { hpMult: 1.58, sup: 164, priceMult: 0.88, btMult: 0.76 });
tuneUnit('ori_capital_deliverance', { hpMult: 1.34, sup: 160, priceMult: 0.90, btMult: 0.76 });
tuneUnit('ori_adria_titan',         { hpMult: 1.46, sup: 252, priceMult: 0.90, btMult: 0.78 });

scaleWeaponDamage('ori_pulse_heavy', 0.87);
scaleWeaponDamage('ori_beam_medium', 1.43);
scaleWeaponDamage('ori_beam_main',   1.58);
scaleWeaponDamage('ori_beam_adria',  1.64);

// -----------------------------------------------------------------------------
// 7. GOA'ULD & BA'AL: CLEAN WEAPONS + STRONGER STARBASE FOR FFA
// -----------------------------------------------------------------------------
tuneUnit('goauld_corvette_teltak',     { hpMult: 1.35, sup: 4 });
tuneUnit('goauld_corvette_alkesh',     { hpMult: 1.30, sup: 8 });
tuneUnit('goauld_frigate_utility1',    { hpMult: 0.98, sup: 8 });
tuneUnit('goauld_cruiser_hatak',       { hpMult: 0.94, sup: 40 });
tuneUnit('goauld_cruiser_hatak_anubis', { hpMult: 0.80, sup: 54 });
tuneUnit('goauld_cruiser_horkesh',     { hpMult: 1.08, sup: 15 });
tuneUnit('goauld_capital_sokar',       { hpMult: 0.96, sup: 56 });
tuneUnit('goauld_capital_apophis',     { hpMult: 0.92, sup: 115 });
tuneUnit('goauld_titan_anubis',        { hpMult: 1.18, sup: 242 });
tuneUnit('goauld_titan_baal',          { hpMult: 1.08, sup: 250 });
tuneUnit('goauld_starbase',            { hpMult: 1.18 });

scaleWeaponDamage('goauld_hatak_anubis_plasma_heavy', 0.56);
scaleWeaponDamage('goauld_corvette_teltak_plasma_light', 1.28);
for (const wid of [
  'goauld_titan_anubis_plasma_heavy', 'goauld_titan_anubis_plasma_medium', 'goauld_titan_anubis_plasma_light',
  'goauld_capital_apophis_plasma_bomb', 'goauld_capital_apophis_plasma_heavy', 'goauld_capital_apophis_plasma_medium', 'goauld_capital_apophis_plasma_light',
  'goauld_capital_sokar_plasma_bomb', 'goauld_capital_sokar_plasma_heavy', 'goauld_capital_sokar_plasma_light',
  'goauld_cruiser_hatak_plasma_medium'
]) {
  scaleWeaponDamage(wid, 0.82);
}
for (const wid of [
  'goauld_titan_baal_gravity_wave', 'goauld_titan_baal_plasma_heavy', 'goauld_titan_baal_plasma_medium', 'goauld_titan_baal_plasma_light'
]) {
  scaleWeaponDamage(wid, 0.74); // calms Ba'al T4 92.9% -> ~55%
}

// -----------------------------------------------------------------------------
// 8. ASGARD & WRAITH: LIFT ASGARD T3/T4 & FFA + SMOOTH WRAITH 1v1/FFA/T2
// -----------------------------------------------------------------------------
tuneUnit('asgard_frigate_light', {
  sup: 9,
  custom: u => { if (u.build) u.build.price = { credits: 460, metal: 85, crystal: 35 }; }
});
tuneUnit('asgard_frigate_long_range', { priceMult: 1.10 });
tuneUnit('asgard_cruiser_heavy',      { hpMult: 1.18 });
tuneUnit('asgard_cruiser_vanir',      { hpMult: 1.18 });
tuneUnit('asgard_cruiser_eir',        { hpMult: 1.15 });
tuneUnit('asgard_capital_oneill',     { hpMult: 1.22 });
tuneUnit('asgard_capital_tyr',        { hpMult: 1.22 });
tuneUnit('asgard_titan_thor',         { hpMult: 1.28 });
tuneUnit('asgard_starbase', {
  custom: u => {
    if (u.build) {
      u.build.price = { credits: 2800, metal: 800, crystal: 700 };
      u.build.exotic_price = [{ exotic_type: 'defense', count: 2 }];
    }
  }
});
for (const wid of [
  'asgard_titan_thor_ion', 'asgard_titan_thor_beam', 'asgard_titan_thor_laser',
  'asgard_capital_oneill_ion__asgard_capital_oneill', 'asgard_capital_oneill_laser__asgard_capital_oneill',
  'asgard_capital_tyr_beam__asgard_capital_tyr', 'asgard_capital_tyr_ion__asgard_capital_tyr'
]) {
  scaleWeaponDamage(wid, 1.18);
}

tuneUnit('wraith_corvette_anticorvette', { sup: 6, hpMult: 0.88, priceMult: 1.48 });
tuneUnit('wraith_frigate_light', {
  sup: 8, hpMult: 0.85,
  custom: u => { if (u.build) u.build.price = { credits: 520, metal: 105, crystal: 45 }; }
});
tuneUnit('wraith_cruiser_battlecruiser', { hpMult: 1.38, sup: 36 });
tuneUnit('wraith_cruiser_heavy',         { hpMult: 1.25, sup: 30 });
tuneUnit('wraith_capital_hiveship',      { hpMult: 0.96, sup: 108 });
tuneUnit('wraith_titan_superhive',       { hpMult: 1.25, sup: 280 });

// Exact verified Wraith cloned weapon filenames!
scaleWeaponDamage('wraith_cruiser_battlecruiser_plasma_medium__wraith_cruiser_battlecruiser', 1.45);
scaleWeaponDamage('wraith_cruiser_battlecruiser_plasma_pd__wraith_cruiser_battlecruiser', 1.30);
scaleWeaponDamage('wraith_cruiser_heavy_plasma_medium', 1.22);
scaleWeaponDamage('wraith_cruiser_destroyer_plasma_very_heavy__wraith_cruiser_destroyer', 0.80);
scaleWeaponDamage('wraith_cruiser_destroyer_plasma_heavy__wraith_cruiser_destroyer', 0.80);
scaleWeaponDamage('wraith_titan_superhive_plasma_heavy', 0.76);
scaleWeaponDamage('wraith_titan_superhive_plasma_medium', 0.82);
scaleWeaponDamage('wraith_capital_hiveship_plasma_heavy', 0.86);

console.log(`Terminé (Passe 5) : ${modifiedFiles.size} fichiers mis à jour dans SGR2_Lore_Overhaul.`);
