import fs from 'fs';
import path from 'path';

const MAIN = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const SGR2 = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987';
const MEM  = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4527333';
const BASE = 'C:/Program Files (x86)/Steam/steamapps/common/Sins2';
const LAYERS_ALL  = [MAIN, SGR2, MEM, BASE];
const LAYERS_ORIG = [SGR2, MEM, BASE];

function readJson(rel, layers = LAYERS_ALL) {
  for (const l of layers) {
    const p = path.join(l, rel);
    if (fs.existsSync(p)) return { data: JSON.parse(fs.readFileSync(p, 'utf8')), layer: path.basename(l), fullPath: p };
  }
  return null;
}

function saveMain(rel, obj) {
  const p = path.join(MAIN, rel);
  fs.writeFileSync(p, JSON.stringify(obj, null, 4) + '\n', 'utf8');
}

function roundTo(v, step = 1) { return Math.round(v / step) * step; }
function roundDec(v, d = 3) { const f = Math.pow(10, d); return Math.round(v * f) / f; }

function scaleHealth(u, fac) {
  if (!u.health || !Array.isArray(u.health.levels)) return;
  for (const lv of u.health.levels) {
    if (lv.max_hull_points) lv.max_hull_points = roundTo(lv.max_hull_points * fac, 10);
    if (lv.max_armor_points) lv.max_armor_points = roundTo(lv.max_armor_points * fac, 10);
    if (lv.max_shield_points) lv.max_shield_points = roundTo(lv.max_shield_points * fac, 10);
  }
}

function scalePrice(u, fac) {
  if (!u.build || !u.build.price) return;
  const p = u.build.price;
  if (p.credits) p.credits = roundTo(p.credits * fac, 10);
  if (p.metal) p.metal = roundTo(p.metal * fac, 5);
  if (p.crystal) p.crystal = roundTo(p.crystal * fac, 5);
}

const stats = {
  base4UnitsRestored: 0,
  base4WeaponsRestored: 0,
  asgardConsolidatedSynced: 0,
  base4ResearchRestored: 0,
  newInLoBase4Aligned: 0,
  addedFactionUnitsAligned: 0,
  addedFactionWeaponsAligned: 0,
  addedFactionResearchScaled: 0,
  playersSupplyUpdated: 0,
  locUpdated: 0
};

// =========================================================================
// STEP A1: RESTORE ALL OVERRIDDEN BASE-4 .unit BALANCE FIELDS FROM SGR2 (4286987)
// Preserves skins, prereqs, hero tags, abilities, items, Asgard <=2 weapon mounts, etc.
// =========================================================================
for (const fn of fs.readdirSync(path.join(MAIN, 'entities'))) {
  if (!/^(ancients|asgard|goauld|wraith)_.*\.unit$/.test(fn)) continue;
  const sp = path.join(SGR2, 'entities', fn);
  if (!fs.existsSync(sp)) continue; // new unit in LO, handled in Step B

  const m = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities', fn), 'utf8'));
  const s = JSON.parse(fs.readFileSync(sp, 'utf8'));

  // Restore health exactly from original SGR2
  if (s.health) m.health = JSON.parse(JSON.stringify(s.health));

  // Restore build cost, supply, build_time, exotic_price from original SGR2 (KEEPING prerequisites!)
  if (s.build && m.build) {
    if (s.build.price !== undefined) m.build.price = JSON.parse(JSON.stringify(s.build.price));
    if (s.build.exotic_price !== undefined) m.build.exotic_price = JSON.parse(JSON.stringify(s.build.exotic_price));
    else delete m.build.exotic_price;
    if (s.build.build_time !== undefined) m.build.build_time = s.build.build_time;
    if (s.build.supply_cost !== undefined) m.build.supply_cost = s.build.supply_cost;
  }

  // Restore move speed from original SGR2
  if (s.move && m.move && s.move.max_linear_speed !== undefined) {
    m.move.max_linear_speed = s.move.max_linear_speed;
  }

  // Restore carrier squadron capacity from original SGR2
  if (s.carrier && m.carrier && s.carrier.base_max_squadron_capacity !== undefined) {
    m.carrier.base_max_squadron_capacity = s.carrier.base_max_squadron_capacity;
  }

  // Restore strikecraft squadron_size & build_time from original SGR2
  if (s.strikecraft && m.strikecraft) {
    if (s.strikecraft.squadron_size !== undefined) m.strikecraft.squadron_size = s.strikecraft.squadron_size;
    if (s.strikecraft.build_time !== undefined) m.strikecraft.build_time = s.strikecraft.build_time;
  }

  saveMain(`entities/${fn}`, m);
  stats.base4UnitsRestored++;
}

// =========================================================================
// STEP A2: RESTORE ALL OVERRIDDEN BASE-4 .weapon BALANCE FIELDS FROM SGR2 (4286987)
// Preserves effects, tags, targeting, fire_constraint
// =========================================================================
const WPN_BAL_KEYS = ['damage', 'dps', 'cooldown_duration', 'penetration', 'range', 'bypass_shields_chance', 'burst_pattern', 'beam_duration'];

for (const fn of fs.readdirSync(path.join(MAIN, 'entities'))) {
  if (!/^(ancients|asgard|goauld|wraith)_.*\.weapon$/.test(fn)) continue;
  const sp = path.join(SGR2, 'entities', fn);
  if (!fs.existsSync(sp)) continue;

  const m = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities', fn), 'utf8'));
  const s = JSON.parse(fs.readFileSync(sp, 'utf8'));

  for (const k of WPN_BAL_KEYS) {
    if (s[k] !== undefined) m[k] = JSON.parse(JSON.stringify(s[k]));
    else delete m[k];
  }

  saveMain(`entities/${fn}`, m);
  stats.base4WeaponsRestored++;
}

// =========================================================================
// STEP A3: SYNC ALL CONSOLIDATED ASGARD WEAPONS (<base>__<unit>.weapon) TO EXACT ORIGINAL SGR2 DPS
// While preserving <=2 mounts per weapon type on every Asgard ship!
// =========================================================================
for (const fn of fs.readdirSync(path.join(MAIN, 'entities'))) {
  if (!fn.startsWith('asgard_') || !fn.endsWith('.weapon') || !fn.includes('__')) continue;
  const stem = fn.slice(0, -7);
  const [baseW, uid] = stem.split('__');
  const origUnitPath = path.join(SGR2, 'entities', `${uid}.unit`);
  const origWpnObj = readJson(`entities/${baseW}.weapon`, LAYERS_ORIG);
  if (!fs.existsSync(origUnitPath) || !origWpnObj) continue; // handled in Step B for NEW_IN_LO units

  const origU = JSON.parse(fs.readFileSync(origUnitPath, 'utf8'));
  const curU  = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities', `${uid}.unit`), 'utf8'));
  const origCnt = (origU.weapons && origU.weapons.weapons || []).filter(w => w.weapon === baseW).length;
  const curCnt  = (curU.weapons && curU.weapons.weapons || []).filter(w => w.weapon === stem).length;
  if (!origCnt || !curCnt) continue;

  const ratio = origCnt / curCnt;
  const m = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities', fn), 'utf8'));
  const s = origWpnObj.data;

  for (const k of WPN_BAL_KEYS) {
    if (s[k] !== undefined) m[k] = JSON.parse(JSON.stringify(s[k]));
    else delete m[k];
  }
  if (m.damage !== undefined) m.damage = roundDec(m.damage * ratio, 3);
  if (m.dps !== undefined) m.dps = roundDec(m.dps * ratio, 3);

  saveMain(`entities/${fn}`, m);
  stats.asgardConsolidatedSynced++;
}

// =========================================================================
// STEP A4: RESTORE BASE-4 RESEARCH & MAX SUPPLY TO ORIGINAL SGR2
// =========================================================================
for (const fn of ['asgard_research_upgrade_weapon_beam_damage_0.research_subject', 'asgard_research_upgrade_weapon_beam_damage_1.research_subject']) {
  const m = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities', fn), 'utf8'));
  const s = JSON.parse(fs.readFileSync(path.join(SGR2, 'entities', fn), 'utf8'));
  m.weapon_modifiers = JSON.parse(JSON.stringify(s.weapon_modifiers));
  saveMain(`entities/${fn}`, m);
  stats.base4ResearchRestored++;
}

// Trim the 3 strongest Lore Overhaul extra combat techs on Base-4 to keep late-game scaling true to SGR2
const BASE4_EXTRA_TECH_PATCHES = {
  goauld_research_anubis_weapons: rs => {
    for (const m of (rs.weapon_modifiers || [])) {
      if (m.weapon_type === 'planet_bombing') continue;
      if (m.modifier_type === 'damage') m.value = 0.08;
      if (m.modifier_type === 'cooldown_duration') m.value = -0.05;
    }
  },
  goauld_research_anubis_shields: rs => {
    for (const m of (rs.unit_modifiers || [])) {
      if (m.modifier_type === 'max_shield_points') m.value = 0.10;
    }
  },
  wraith_research_zpm_bio_evolution: rs => {
    for (const m of (rs.unit_modifiers || [])) {
      if (m.modifier_type === 'max_hull_points') m.value = 0.10;
      if (m.modifier_type === 'armor_strength') m.value = 15;
    }
  }
};
for (const [rId, fn] of Object.entries(BASE4_EXTRA_TECH_PATCHES)) {
  const rObj = readJson(`entities/${rId}.research_subject`, LAYERS_ALL);
  if (!rObj) continue;
  fn(rObj.data);
  saveMain(`entities/${rId}.research_subject`, rObj.data);
  stats.base4ResearchRestored++;
}

// Restore Original SGR2 supply curves on Base-4 & align Added Factions to Original SGR2 (1950-2200)
const SUPPLY_CURVES = {
  sgr_ancients:    [150, 300, 600, 1100, 1600, 2200], // Exact original SGR2
  sgr_asgard:      [150, 400, 800, 1200, 1600, 2000], // Exact original SGR2
  sgr_goauld:      [100, 250, 500, 1000, 1500, 2000], // Exact original SGR2 (+150 tech = 2150)
  sgr_goauld_baal: [100, 250, 500, 1000, 1500, 2000], // Matches Goa'uld (+150 tech = 2150)
  sgr_tauri:       [130, 290, 560,  950, 1400, 1800], // +250 tech = 2050
  sgr_asurans:     [140, 300, 600, 1020, 1450, 1850], // +300 tech = 2150
  sgr_ori:         [110, 240, 480,  840, 1280, 1750]  // +200 tech = 1950
};
for (const [f, curve] of Object.entries(SUPPLY_CURVES)) {
  const pObj = readJson(`entities/${f}.player`, LAYERS_ALL);
  if (!pObj) continue;
  for (let i = 0; i < curve.length; i++) pObj.data.max_supply.levels[i].max_supply = curve[i];
  saveMain(`entities/${f}.player`, pObj.data);
  stats.playersSupplyUpdated++;
}

// =========================================================================
// STEP B: ALIGN ALL NEW_IN_LO CUSTOM UNITS ON BASE-4 + BA'AL TO ORIGINAL SGR2
// =========================================================================
const NEW_BASE4_UNITS = [
  // Ancients NEW_IN_LO (Orig SGR2: Aurora 11.4k/182, Support 14.2k/217, Siege 17k/288, Invictus 19.8k/306, Mirus 8.3k/32)
  { uid: 'ancients_orion', fn: u => { scaleHealth(u, 0.62); u.build.price = { credits: 14000, metal: 2600, crystal: 2400 }; } },
  { uid: 'ancients_destiny', fn: u => { scaleHealth(u, 0.60); u.build.price = { credits: 12000, metal: 2200, crystal: 2000 }; } },
  { uid: 'ancients_cruiser_citadel_escort', fn: u => { scaleHealth(u, 0.78); scalePrice(u, 0.85); } },
  { uid: 'ancients_cruiser_legatus', fn: u => { scaleHealth(u, 0.78); scalePrice(u, 0.85); } },
  { uid: 'ancients_orbital_lagrangian', fn: u => { scaleHealth(u, 0.75); } },

  // Asgard NEW_IN_LO (Orig SGR2: O'Neill 12.6k/312/22.5k, Heavy Cruiser 6.0k/36/2.15k)
  { uid: 'asgard_capital_oneill_mk2', fn: u => { scaleHealth(u, 0.62); scalePrice(u, 0.92); } },
  { uid: 'asgard_cruiser_vanir_raider', fn: u => { scaleHealth(u, 0.72); scalePrice(u, 0.85); } },
  { uid: 'asgard_cruiser_forseti', fn: u => { scaleHealth(u, 0.72); scalePrice(u, 0.85); } },
  { uid: 'asgard_cruiser_freyr', fn: u => { scaleHealth(u, 0.72); scalePrice(u, 0.85); } },

  // Goa'uld & Ba'al NEW_IN_LO (Orig SGR2: Ha'tak 6.2k/131/3.27k, Anubis Titan 19k/784/150sup/31.5k)
  { uid: 'goauld_cruiser_hatak_anubis', fn: u => { scaleHealth(u, 0.75); scalePrice(u, 0.82); } },
  { uid: 'goauld_cruiser_kull_assault', fn: u => { scaleHealth(u, 0.75); scalePrice(u, 0.80); } },
  { uid: 'goauld_titan_baal', fn: u => {
      scaleHealth(u, 0.69); // ~20,900 EHP (right beside Orig SGR2 Anubis 19,000!)
      u.build.supply_cost = 150; // matches Orig SGR2 Anubis 150 sup!
      u.build.price = { credits: 14500, metal: 3400, crystal: 3000 }; // ~33.5k (Orig Anubis 31.5k)
    }
  },

  // Wraith NEW_IN_LO (Orig SGR2: Hiveship 10.8k/384/100sup/13.5k, Heavy Cruiser 5.25k/156, Destroyer 8.25k/240)
  { uid: 'wraith_capital_hiveship_kamikaze', fn: u => { scaleHealth(u, 0.82); u.build.supply_cost = 110; } },
  { uid: 'wraith_cruiser_todd_hive', fn: u => { scaleHealth(u, 0.82); u.build.supply_cost = 100; scalePrice(u, 1.15); } },
  { uid: 'wraith_cruiser_e2pz_heavy', fn: u => { scaleHealth(u, 0.78); scalePrice(u, 0.85); } },
  { uid: 'wraith_cruiser_warmonger', fn: u => { scaleHealth(u, 0.78); scalePrice(u, 0.85); } },
  { uid: 'wraith_cruiser_harbinger', fn: u => { scaleHealth(u, 0.78); scalePrice(u, 0.85); } },
  { uid: 'wraith_frigate_scourge', fn: u => { scaleHealth(u, 0.78); scalePrice(u, 0.85); } }
];

for (const op of NEW_BASE4_UNITS) {
  const uObj = readJson(`entities/${op.uid}.unit`, LAYERS_ALL);
  if (!uObj) continue;
  op.fn(uObj.data);
  saveMain(`entities/${op.uid}.unit`, uObj.data);
  stats.newInLoBase4Aligned++;
}

// Scale dedicated weapons of NEW_IN_LO Base-4 units (only weapons NOT in SGR2)
const NEW_BASE4_WEAPON_SCALE = {
  ancients_destiny_main_cannon: { dmg: 0.70, pen: 0.80 },
  ancients_destiny_large_turret: { dmg: 0.70, pen: 0.85 },
  asgard_capital_oneill_ion__asgard_capital_oneill_mk2: { dmg: 0.85, pen: 0.80 },
  asgard_capital_oneill_laser__asgard_capital_oneill_mk2: { dmg: 0.85, pen: 0.80 },
  asgard_capital_tyr_beam__asgard_capital_oneill_mk2: { dmg: 0.85, pen: 0.80 },
  asgard_cruiser_vanir_ion__asgard_cruiser_vanir_raider: { dmg: 0.75, pen: 0.85 },
  asgard_cruiser_siege_laser__asgard_cruiser_vanir_raider: { dmg: 0.75, pen: 0.85 },
  asgard_cruiser_heavy_ion__asgard_cruiser_forseti: { dmg: 0.75, pen: 0.85 },
  asgard_cruiser_heavy_ion__asgard_cruiser_freyr: { dmg: 0.75, pen: 0.85 },
  goauld_titan_baal_graviton_beam: { dmg: 0.82, pen: 0.80 },
  goauld_titan_baal_plasma_heavy: { dmg: 0.82, pen: 0.80 },
  goauld_titan_baal_plasma_medium: { dmg: 0.82, pen: 0.80 },
  wraith_cruiser_heavy_plasma_medium__wraith_frigate_scourge: { dmg: 0.78 },
  wraith_cruiser_heavy_plasma_light__wraith_frigate_scourge: { dmg: 0.78 }
};
for (const [wid, sc] of Object.entries(NEW_BASE4_WEAPON_SCALE)) {
  const wObj = readJson(`entities/${wid}.weapon`, LAYERS_ALL);
  if (!wObj) continue;
  if (sc.dmg && wObj.data.damage) wObj.data.damage = roundDec(wObj.data.damage * sc.dmg, 2);
  if (sc.dmg && wObj.data.dps) wObj.data.dps = roundDec(wObj.data.dps * sc.dmg, 2);
  if (sc.pen && wObj.data.penetration) wObj.data.penetration = roundTo(wObj.data.penetration * sc.pen, 5);
  saveMain(`entities/${wid}.weapon`, wObj.data);
  stats.addedFactionWeaponsAligned++;
}

// =========================================================================
// STEP C1: ALIGN TAU'RI, ASURANS, ORI RESEARCH TO ORIGINAL SGR2 CEILING
// (DMG +26..36%, CD 0..-12%, Hull +22..28%, Armor +20..25% (+20..25), Shield +35..42%)
// =========================================================================
for (const f of ['sgr_tauri', 'sgr_asurans', 'sgr_ori']) {
  const pl = readJson(`entities/${f}.player`, LAYERS_ALL).data;
  for (const rId of (pl.research && pl.research.research_subjects || [])) {
    const rObj = readJson(`entities/${rId}.research_subject`, LAYERS_ALL);
    if (!rObj) continue;
    const rs = rObj.data;
    let changed = false;

    for (const m of (rs.weapon_modifiers || [])) {
      if (m.weapon_type === 'planet_bombing') continue;
      if (m.modifier_type === 'damage') {
        const nv = Math.max(0.02, roundDec(m.value * 0.70, 2));
        if (nv !== m.value) { m.value = nv; changed = true; }
      } else if (m.modifier_type === 'cooldown_duration') {
        const nv = Math.min(-0.02, roundDec(m.value * 0.70, 2));
        if (nv !== m.value) { m.value = nv; changed = true; }
      }
    }
    for (const m of (rs.unit_modifiers || [])) {
      if (m.tags && m.tags.length) continue;
      if (/^(max_hull_points|max_armor_points|max_shield_points)$/.test(m.modifier_type)) {
        const nv = Math.max(0.03, roundDec(m.value * 0.72, 2));
        if (nv !== m.value) { m.value = nv; changed = true; }
      } else if (m.modifier_type === 'armor_strength') {
        const nv = Math.max(4, Math.round(m.value * 0.72));
        if (nv !== m.value) { m.value = nv; changed = true; }
      }
    }

    if (changed) {
      saveMain(`entities/${rId}.research_subject`, rs);
      stats.addedFactionResearchScaled++;
    }
  }
}

// =========================================================================
// STEP C2: ALIGN TAU'RI, ASURANS, ORI EXCLUSIVE WEAPONS TO ORIGINAL SGR2
// First collect all weapons used by Base-4 original SGR2 units so we NEVER touch shared SGR2 weapons!
// =========================================================================
const base4OrigWeapons = new Set();
for (const fn of fs.readdirSync(path.join(SGR2, 'entities'))) {
  if (fn.endsWith('.weapon')) base4OrigWeapons.add(fn.slice(0, -7));
}

const ADDED_FACTION_WPN_SCALE = [
  { prefix: 'tauri_',   dmg: 0.80, pen: 0.75 },
  { prefix: 'asurans_', dmg: 0.78, pen: 0.72 },
  { prefix: 'ori_',     dmg: 0.76, pen: 0.70 }
];

for (const fn of fs.readdirSync(path.join(MAIN, 'entities'))) {
  if (!fn.endsWith('.weapon')) continue;
  const wid = fn.slice(0, -7);
  if (base4OrigWeapons.has(wid)) continue; // NEVER touch an SGR2 weapon!

  const rule = ADDED_FACTION_WPN_SCALE.find(r => wid.startsWith(r.prefix));
  if (!rule) continue;

  const wObj = readJson(`entities/${fn}`, LAYERS_ALL);
  if (!wObj) continue;
  const w = wObj.data;
  if (w.weapon_type === 'planet_bombing') continue;

  // Special exact values for strikecraft weapons to sit cleanly at Orig SGR2 (35-44 sqDPS)
  if (wid === 'tauri_f302_gun') {
    w.damage = 6.2; // 35.4 sqDPS (Death Glider 35.0)
  } else if (wid === 'tauri_bomber_missile') {
    w.damage = 11.5; // 42.0 sqDPS bomber
  } else if (wid === 'ori_bomber_plasma') {
    w.damage = 37; // 43.5 sqDPS bomber
  } else if (wid === 'ori_fighter_pulse') {
    // keep Ori fighter right at ~35 sqDPS
    if (w.damage) w.damage = roundDec(w.damage * 0.95, 2);
  } else {
    if (w.damage) w.damage = roundDec(w.damage * rule.dmg, 2);
    if (w.dps) w.dps = roundDec(w.dps * rule.dmg, 2);
    if (w.penetration) w.penetration = Math.max(60, roundTo(w.penetration * rule.pen, 5));
  }

  saveMain(`entities/${fn}`, w);
  stats.addedFactionWeaponsAligned++;
}

// =========================================================================
// STEP C3: ALIGN TAU'RI, ASURANS, ORI UNITS / TITANS / STARBASES / DEFENSES
// TO ORIGINAL SGR2 CLASS MEDIANS
// =========================================================================
const ADDED_UNIT_RULES = {
  sgr_tauri: {
    corvette:           { hp: 0.90, price: 0.95 },
    frigate:            { hp: 0.92, price: 0.95 },
    cruiser:            { hp: 0.78, price: 0.85 },
    superheavy_cruiser: { hp: 0.72, price: 0.85 },
    capital_ship:       { hp: 0.74, price: 0.95 },
    titan:              { hp: 0.62, price: 0.80 },
    starbase:           { hp: 0.85, price: 0.72 },
    defense_structure:  { hp: 0.80, price: 0.90 }
  },
  sgr_asurans: {
    corvette:           { hp: 0.75, price: 0.85 },
    frigate:            { hp: 0.75, price: 0.85 },
    cruiser:            { hp: 0.68, price: 0.80 },
    superheavy_cruiser: { hp: 0.60, price: 0.80 },
    capital_ship:       { hp: 0.68, price: 0.85 },
    titan:              { hp: 0.65, price: 0.82 },
    starbase:           { hp: 0.82, price: 0.75 },
    defense_structure:  { hp: 0.75, price: 0.85 }
  },
  sgr_ori: {
    corvette:           { hp: 0.85, price: 0.90 },
    frigate:            { hp: 0.90, price: 0.90 },
    cruiser:            { hp: 0.74, price: 0.82 },
    superheavy_cruiser: { hp: 0.70, price: 0.82 },
    capital_ship:       { hp: 0.68, price: 0.82 },
    titan:              { hp: 0.62, price: 0.80 },
    starbase:           { hp: 0.82, price: 0.75 },
    defense_structure:  { hp: 0.80, price: 0.85 }
  }
};

for (const [f, rules] of Object.entries(ADDED_UNIT_RULES)) {
  const pl = readJson(`entities/${f}.player`, LAYERS_ALL).data;
  const uids = new Set([...(pl.buildable_units || []), ...(pl.faction_buildable_units || []), ...(pl.structures || [])]);
  if (pl.titan) uids.add(pl.titan);

  for (const uid of uids) {
    // Only modify units belonging to this faction (prefix match)
    const pref = f.replace('sgr_', '') + '_';
    if (!uid.startsWith(pref)) continue;
    const uObj = readJson(`entities/${uid}.unit`, LAYERS_ALL);
    if (!uObj) continue;
    const u = uObj.data;
    const tags = u.tags || [];
    const hasWpn = (u.weapons && u.weapons.weapons && u.weapons.weapons.length > 0) || (u.carrier && u.carrier.base_max_squadron_capacity > 0);
    let cat = null;
    if (tags.includes('titan')) cat = 'titan';
    else if (tags.includes('starbase')) cat = 'starbase';
    else if (tags.includes('structure')) cat = hasWpn ? 'defense_structure' : null;
    else if (tags.includes('capital_ship') || tags.includes('mem_supercapital') || tags.includes('mem_limited_capital')) cat = 'capital_ship';
    else if (tags.includes('mem_superheavy_cruiser')) cat = 'superheavy_cruiser';
    else if (tags.includes('cruiser')) cat = 'cruiser';
    else if (tags.includes('frigate')) cat = 'frigate';
    else if (tags.includes('corvette')) cat = 'corvette';

    if (!cat || !rules[cat]) continue;
    scaleHealth(u, rules[cat].hp);
    scalePrice(u, rules[cat].price);
    saveMain(`entities/${uid}.unit`, u);
    stats.addedFactionUnitsAligned++;
  }
}

// Trim ori_bomber HP slightly to match Orig SGR2 strikecraft scale (640 sqEHP)
{
  const uObj = readJson('entities/ori_bomber.unit', LAYERS_ALL);
  uObj.data.health.levels[0].max_hull_points = 75;
  uObj.data.health.levels[0].max_armor_points = 35;
  uObj.data.health.levels[0].max_shield_points = 50;
  saveMain('entities/ori_bomber.unit', uObj.data);
  stats.addedFactionUnitsAligned++;
}

// Update ancients_puddlejumper & ancients_shuttle descriptions to match restored squadron_size=1
for (const [lang, reps] of [
  ['fr', [
    ['ancients_puddlejumper_description', 'Déployé par paire, le Puddle Jumper', 'Déployé en unité autonome, le Puddle Jumper'],
    ['ancients_shuttle_description', 'Déployée par paire, la navette des Anciens', 'Déployée en unité autonome, la navette des Anciens']
  ]],
  ['en', [
    ['ancients_puddlejumper_description', 'Deployed in pairs, the Puddle Jumper', 'Deployed individually, the Puddle Jumper'],
    ['ancients_shuttle_description', 'Deployed in pairs, the Ancient shuttle', 'Deployed individually, the Ancient shuttle']
  ]]
]) {
  const lp = path.join(MAIN, `localized_text/${lang}.localized_text`);
  const lj = JSON.parse(fs.readFileSync(lp, 'utf8'));
  let ch = false;
  for (const [k, a, b] of reps) {
    if (lj[k] && lj[k].includes(a)) { lj[k] = lj[k].replace(a, b); ch = true; }
  }
  if (ch) { saveMain(`localized_text/${lang}.localized_text`, lj); stats.locUpdated++; }
}

console.log(JSON.stringify(stats, null, 2));
