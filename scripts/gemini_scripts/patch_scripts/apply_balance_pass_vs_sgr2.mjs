import fs from 'fs';
import path from 'path';

const MAIN_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const SGR2_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987';

function loadMainOrSgr2(rel) {
  const mp = path.join(MAIN_DIR, rel);
  if (fs.existsSync(mp)) return { data: JSON.parse(fs.readFileSync(mp, 'utf8')), outPath: mp };
  const sp = path.join(SGR2_DIR, rel);
  if (fs.existsSync(sp)) return { data: JSON.parse(fs.readFileSync(sp, 'utf8')), outPath: mp };
  throw new Error(`Not found: ${rel}`);
}

function saveJson(outPath, obj) {
  fs.writeFileSync(outPath, JSON.stringify(obj, null, 4) + '\n', 'utf8');
}

function roundTo(val, step = 1) {
  return Math.round(val / step) * step;
}

function roundDec(val, dec = 3) {
  const f = Math.pow(10, dec);
  return Math.round(val * f) / f;
}

const log = {
  researchScaled: 0,
  weaponsUpdated: [],
  unitsUpdated: [],
  playersUpdated: [],
  locUpdated: 0
};

// =========================================================================
// PILLAR 1: ALIGN RESEARCH COMBAT SCALING ON TAU'RI, ASURANS, ORI TO BASE-4
// =========================================================================
// Scale factors applied ONLY to non-planet_bombing ship weapon damage/cd
// and global (untagged) unit hull/armor/armor_strength/shield modifiers.
const RESEARCH_SCALARS = {
  sgr_tauri: {
    wpnDmg: { gauss: 0.38, autocannon: 0.36, missile: 0.43, beam: 0.61, point_defense: 0.65, mem_drone: 0.65 },
    wpnCd:  { gauss: 0.50, autocannon: 0.50, missile: 0.40, beam: 0.45, point_defense: 0.55 },
    unit:   { max_hull_points: 0.58, max_armor_points: 0.56, armor_strength: 0.50, max_shield_points: 0.48 }
  },
  sgr_asurans: {
    wpnDmg: { beam: 0.49, laser: 0.55, mem_drone: 0.54, pulse: 0.54, point_defense: 0.60, autocannon: 0.65 },
    wpnCd:  { beam: 0.50, mem_drone: 0.42, pulse: 0.70, point_defense: 0.70 },
    unit:   { max_hull_points: 0.68, max_armor_points: 0.68, armor_strength: 0.65, max_shield_points: 0.53 }
  },
  sgr_ori: {
    wpnDmg: { beam: 0.54, plasma: 0.53, pulse: 0.56, point_defense: 0.60 },
    wpnCd:  { beam: 0.44, plasma: 0.52, pulse: 0.52 },
    unit:   { max_hull_points: 0.51, max_armor_points: 0.67, armor_strength: 0.50, max_shield_points: 0.50 }
  }
};

for (const [faction, cfg] of Object.entries(RESEARCH_SCALARS)) {
  const pl = loadMainOrSgr2(`entities/${faction}.player`).data;
  for (const rId of (pl.research && pl.research.research_subjects || [])) {
    const rel = `entities/${rId}.research_subject`;
    const rObj = loadMainOrSgr2(rel);
    const rs = rObj.data;
    let changed = false;

    if (Array.isArray(rs.weapon_modifiers)) {
      for (const m of rs.weapon_modifiers) {
        if (m.weapon_type === 'planet_bombing') continue;
        const tags = (m.tags && m.tags.length) ? m.tags : ['ALL'];
        if (m.modifier_type === 'damage') {
          const factors = tags.map(t => cfg.wpnDmg[t]).filter(x => x !== undefined);
          if (factors.length) {
            const fac = Math.min(...factors);
            const nv = Math.max(0.03, roundDec(m.value * fac, 2));
            if (nv !== m.value) { m.value = nv; changed = true; }
          }
        } else if (m.modifier_type === 'cooldown_duration') {
          const factors = tags.map(t => cfg.wpnCd[t]).filter(x => x !== undefined);
          if (factors.length) {
            const fac = Math.min(...factors);
            const nv = Math.min(-0.03, roundDec(m.value * fac, 2));
            if (nv !== m.value) { m.value = nv; changed = true; }
          }
        }
      }
    }

    if (Array.isArray(rs.unit_modifiers)) {
      for (const m of rs.unit_modifiers) {
        if (m.tags && m.tags.length) continue;
        const fac = cfg.unit[m.modifier_type];
        if (fac !== undefined) {
          const nv = m.modifier_type === 'armor_strength'
            ? Math.max(5, Math.round(m.value * fac))
            : Math.max(0.04, roundDec(m.value * fac, 2));
          if (nv !== m.value) { m.value = nv; changed = true; }
        }
      }
    }

    if (changed) {
      saveJson(rObj.outPath, rs);
      log.researchScaled++;
    }
  }
}

// =========================================================================
// PILLAR 2 & 3: STRIKECRAFT WEAPONS, ARMOR PENETRATION & DEDICATED WEAPONS
// =========================================================================
const WEAPON_PATCHES = {
  // Bombers aligned on ~1.5x Base-4 strikecraft (~54-56 sqDPS)
  tauri_bomber_missile: { damage: 16 },
  ori_bomber_plasma: { damage: 48 },

  // Armor penetration normalized to Base-4 ceiling (max 950 vs Atlantis 920)
  tauri_asgard_plasma_beam: { penetration: 780 },
  tauri_bc305_asgard_plasma_beam: { penetration: 820 },
  ori_beam_main: { penetration: 880 },
  ori_starbase_beam_main: { penetration: 880 },
  ori_beam_adria: { penetration: 950 },
  asurans_gate_satellite_beam: { penetration: 820 },
  asurans_titan_epheus_beam: { damage: 660, penetration: 900 },

  // Base-4 NEW_IN_LO dedicated weapons
  ancients_destiny_main_cannon: { damage: 260, penetration: 820 },
  ancients_destiny_large_turret: { damage: 62 },
  wraith_cruiser_heavy_plasma_medium__wraith_frigate_scourge: { damage: 54 },
  wraith_cruiser_heavy_plasma_light__wraith_frigate_scourge: { damage: 11 }
};

for (const [wid, patch] of Object.entries(WEAPON_PATCHES)) {
  const wObj = loadMainOrSgr2(`entities/${wid}.weapon`);
  for (const [k, v] of Object.entries(patch)) wObj.data[k] = v;
  saveJson(wObj.outPath, wObj.data);
  log.weaponsUpdated.push(wid);
}

// =========================================================================
// PILLAR 4: UNIT STATS (HP, COST, SUPPLY, STRIKECRAFT, MOUNT COUNTS)
// =========================================================================
function scaleHealth(u, factor) {
  if (!u.health || !Array.isArray(u.health.levels)) return;
  for (const lv of u.health.levels) {
    if (lv.max_hull_points) lv.max_hull_points = roundTo(lv.max_hull_points * factor, 10);
    if (lv.max_armor_points) lv.max_armor_points = roundTo(lv.max_armor_points * factor, 10);
    if (lv.max_shield_points) lv.max_shield_points = roundTo(lv.max_shield_points * factor, 10);
  }
}

function scalePrice(u, factor) {
  if (!u.build || !u.build.price) return;
  const p = u.build.price;
  if (p.credits) p.credits = roundTo(p.credits * factor, 10);
  if (p.metal) p.metal = roundTo(p.metal * factor, 5);
  if (p.crystal) p.crystal = roundTo(p.crystal * factor, 5);
}

function removeWeaponMounts(u, weaponId, count) {
  let removed = 0;
  const arr = u.weapons.weapons;
  for (let i = arr.length - 1; i >= 0 && removed < count; i--) {
    if (arr[i].weapon === weaponId) {
      arr.splice(i, 1);
      removed++;
    }
  }
  if (removed !== count) throw new Error(`Expected to remove ${count} of ${weaponId}, removed ${removed}`);
}

function cloneWeaponMounts(u, weaponId, count) {
  const arr = u.weapons.weapons;
  const sample = arr.find(w => w.weapon === weaponId);
  if (!sample) throw new Error(`Cannot clone ${weaponId}: not found on unit`);
  for (let i = 0; i < count; i++) {
    arr.push(JSON.parse(JSON.stringify(sample)));
  }
}

const UNIT_OPS = [
  // Strikecraft
  {
    uid: 'ori_bomber',
    fn: u => {
      u.strikecraft.squadron_size = 4;
      u.health.levels[0].max_hull_points = 90;
      u.health.levels[0].max_armor_points = 40;
      u.health.levels[0].max_shield_points = 60;
    }
  },
  {
    uid: 'asurans_replicator_spider',
    fn: u => { u.strikecraft.build_time = 22; }
  },

  // Base-4 NEW_IN_LO custom units
  {
    uid: 'ancients_destiny',
    fn: u => {
      u.build.price = { credits: 10500, metal: 1900, crystal: 1650 };
    }
  },
  {
    uid: 'wraith_capital_hiveship_kamikaze',
    fn: u => {
      removeWeaponMounts(u, 'wraith_capital_hiveship_plasma_heavy', 1);
      removeWeaponMounts(u, 'wraith_capital_hiveship_plasma_medium', 2);
    }
  },
  {
    uid: 'wraith_cruiser_e2pz_heavy',
    fn: u => {
      u.build.supply_cost = 50;
      scalePrice(u, 1.28);
    }
  },

  // Tau'ri Capitals & Titans (aligning cost/EHP efficiency on Base-4)
  {
    uid: 'tauri_bc304_apollo',
    fn: u => {
      scalePrice(u, 1.55);
      scaleHealth(u, 0.90);
    }
  },
  {
    uid: 'tauri_capital_concordia',
    fn: u => {
      scalePrice(u, 1.30);
      scaleHealth(u, 0.82);
    }
  },
  {
    uid: 'tauri_capital_poseidon',
    fn: u => {
      scalePrice(u, 1.45);
      scaleHealth(u, 0.80);
    }
  },
  {
    uid: 'tauri_capital_scorpion',
    fn: u => {
      scalePrice(u, 1.22);
      scaleHealth(u, 0.86);
    }
  },
  {
    uid: 'tauri_capital_excalibur',
    fn: u => {
      scalePrice(u, 1.22);
      scaleHealth(u, 0.86);
    }
  },
  {
    uid: 'tauri_capital_achilles',
    fn: u => {
      scalePrice(u, 1.18);
      scaleHealth(u, 0.86);
    }
  },
  {
    uid: 'tauri_capital_heracles',
    fn: u => {
      scaleHealth(u, 0.70);
    }
  },
  {
    uid: 'tauri_bc305_titan',
    fn: u => {
      scalePrice(u, 1.32);
      scaleHealth(u, 0.85);
    }
  },
  {
    uid: 'tauri_titan_hephestus',
    fn: u => {
      scalePrice(u, 1.20);
      scaleHealth(u, 0.70);
    }
  },

  // Ori Cruiser, Titan & Starbase
  {
    uid: 'ori_cruiser_crusader',
    fn: u => {
      u.build.supply_cost = 44;
      scalePrice(u, 1.25);
    }
  },
  {
    uid: 'ori_adria_titan',
    fn: u => {
      scalePrice(u, 1.20);
    }
  },
  {
    uid: 'ori_starbase',
    fn: u => {
      scalePrice(u, 1.48);
    }
  },

  // Asurans: buff weak block-ships, align over-tuned cruisers/starbase/station
  {
    uid: 'asurans_replicator_hatak',
    fn: u => {
      u.build.supply_cost = 60;
      scaleHealth(u, 0.78);
      cloneWeaponMounts(u, 'asurans_replicator_pulse', 2);
    }
  },
  {
    uid: 'asurans_replicator_beliskner',
    fn: u => {
      u.build.supply_cost = 75;
      scaleHealth(u, 0.80);
      cloneWeaponMounts(u, 'asurans_gate_satellite_beam', 1);
    }
  },
  {
    uid: 'asurans_replicator_battleship',
    fn: u => {
      u.build.supply_cost = 165;
      scaleHealth(u, 0.74);
      scalePrice(u, 1.28);
      cloneWeaponMounts(u, 'asurans_gate_satellite_beam', 2);
      cloneWeaponMounts(u, 'asurans_replicator_pulse', 2);
    }
  },
  {
    uid: 'asurans_aurora',
    fn: u => { u.build.supply_cost = 125; }
  },
  {
    uid: 'asurans_aurora_oberoth',
    fn: u => { u.build.supply_cost = 125; }
  },
  {
    uid: 'asurans_cruiser_atropos',
    fn: u => {
      u.build.supply_cost = 44;
      scalePrice(u, 1.28);
      removeWeaponMounts(u, 'asurans_replicator_pulse', 1);
    }
  },
  {
    uid: 'asurans_replicator_cruiser',
    fn: u => {
      u.build.supply_cost = 46;
      scalePrice(u, 1.28);
      removeWeaponMounts(u, 'asurans_replicator_pulse', 2);
    }
  },
  {
    uid: 'asurans_titan_epheus',
    fn: u => {
      scalePrice(u, 1.23);
    }
  },
  {
    uid: 'asurans_starbase_gaia',
    fn: u => {
      scalePrice(u, 1.40);
    }
  },
  {
    uid: 'asurans_replicator_station',
    fn: u => {
      scaleHealth(u, 0.50);
    }
  }
];

for (const op of UNIT_OPS) {
  const uObj = loadMainOrSgr2(`entities/${op.uid}.unit`);
  op.fn(uObj.data);
  // Ensure max_range_weapon_index stays valid if weapons shrunk
  if (uObj.data.weapons && Array.isArray(uObj.data.weapons.weapons) && typeof uObj.data.weapons.max_range_weapon_index === 'number') {
    if (uObj.data.weapons.max_range_weapon_index >= uObj.data.weapons.weapons.length) {
      uObj.data.weapons.max_range_weapon_index = 0;
    }
  }
  saveJson(uObj.outPath, uObj.data);
  log.unitsUpdated.push(op.uid);
}

// =========================================================================
// PILLAR 5: RESTORE BASE-4 MAX SUPPLY PARITY (Ancients 2000, Asgard 1950, Asurans 2250)
// =========================================================================
const SUPPLY_CURVES = {
  sgr_ancients: [130, 300, 600, 1050, 1525, 2000],
  sgr_asgard:   [140, 320, 650, 1080, 1500, 1950],
  sgr_asurans:  [140, 310, 620, 1060, 1500, 1950] // +300 tech = 2250
};

for (const [f, curve] of Object.entries(SUPPLY_CURVES)) {
  const pObj = loadMainOrSgr2(`entities/${f}.player`);
  const levels = pObj.data.max_supply.levels;
  if (levels.length !== curve.length) throw new Error(`Supply levels mismatch on ${f}`);
  for (let i = 0; i < curve.length; i++) levels[i].max_supply = curve[i];
  saveJson(pObj.outPath, pObj.data);
  log.playersUpdated.push(f);
}

// =========================================================================
// PILLAR 6: KEEP ori_bomber_description ACCURATE (6 -> 4) IN FR & EN
// =========================================================================
for (const [lang, rep] of [
  ['fr', ['Déployé par 6', 'Déployé par 4']],
  ['en', ['Deployed in flights of 6', 'Deployed in flights of 4']]
]) {
  const lp = path.join(MAIN_DIR, `localized_text/${lang}.localized_text`);
  const lj = JSON.parse(fs.readFileSync(lp, 'utf8'));
  if (lj.ori_bomber_description && lj.ori_bomber_description.includes(rep[0])) {
    lj.ori_bomber_description = lj.ori_bomber_description.replace(rep[0], rep[1]);
    saveJson(lp, lj);
    log.locUpdated++;
  }
}

console.log(JSON.stringify(log, null, 2));
