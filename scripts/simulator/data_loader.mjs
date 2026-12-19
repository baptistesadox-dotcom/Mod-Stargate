import fs from 'fs';
import path from 'path';

const LOCAL_APP_DATA = (process.env.LOCALAPPDATA || 'C:/Users/bapti/AppData/Local').replace(/\\/g, '/');
const SINS2_GAME_DIR = (process.env.SINS2_DIR || 'C:/Program Files (x86)/Steam/steamapps/common/Sins2').replace(/\\/g, '/');
const INSTALLED_MOD_DIR = `${LOCAL_APP_DATA}/sins2/mods/SGR2_Lore_Overhaul`;
const REPO_MOD_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../mod/SGR2_Lore_Overhaul').replace(/\\/g, '/');

export const LAYERS = [
  fs.existsSync(INSTALLED_MOD_DIR) ? INSTALLED_MOD_DIR : REPO_MOD_DIR,
  `${LOCAL_APP_DATA}/sins2/mods/modio/5762/mods/4286987`,
  `${LOCAL_APP_DATA}/sins2/mods/modio/5762/mods/4527333`,
  SINS2_GAME_DIR
];

export const PLAYABLE_FACTIONS = [
  'sgr_ancients',
  'sgr_asgard',
  'sgr_goauld',
  'sgr_goauld_baal',
  'sgr_wraith',
  'sgr_tauri',
  'sgr_asurans',
  'sgr_ori'
];

export const FACTION_LABELS = {
  sgr_ancients: 'Anciens',
  sgr_asgard: 'Asgard',
  sgr_goauld: "Goa'uld",
  sgr_goauld_baal: "Ba'al",
  sgr_wraith: 'Wraith',
  sgr_tauri: "Tau'ri",
  sgr_asurans: 'Asurans',
  sgr_ori: 'Ori'
};

const jsonCache = new Map();

export function readLayerJson(rel) {
  if (jsonCache.has(rel)) return jsonCache.get(rel);
  for (const l of LAYERS) {
    const p = path.join(l, rel);
    if (fs.existsSync(p)) {
      try {
        const txt = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
        const data = JSON.parse(txt);
        jsonCache.set(rel, data);
        return data;
      } catch {
        jsonCache.set(rel, null);
        return null;
      }
    }
  }
  jsonCache.set(rel, null);
  return null;
}

function getActionValueNum(actionValues, id, levelIdx = 0) {
  if (!Array.isArray(actionValues) || !id) return 0;
  const entry = actionValues.find(v => v.action_value_id === id);
  if (!entry || !entry.action_value || !Array.isArray(entry.action_value.values)) return 0;
  const vals = entry.action_value.values;
  return vals[Math.min(levelIdx, vals.length - 1)] || 0;
}

function parseAbility(abId) {
  const ab = readLayerJson(`entities/${abId}.ability`);
  if (!ab || !ab.active_actions) return null;
  const aa = ab.active_actions;
  const ads = ab.action_data_source ? readLayerJson(`entities/${ab.action_data_source}.action_data_source`) : null;
  const avs = (ads && ads.action_values) || [];

  const cd = typeof aa.cooldown_time === 'number' ? aa.cooldown_time
    : (typeof aa.cooldown_time === 'string' ? getActionValueNum(avs, aa.cooldown_time, 1) : 45);
  const am = typeof aa.antimatter_cost === 'number' ? aa.antimatter_cost
    : (typeof aa.antimatter_cost === 'string' ? getActionValueNum(avs, aa.antimatter_cost, 1) : 50);

  // Classify combat effect from ability id + action values + action operators
  const rawStr = JSON.stringify({ abId, aa, avs }).toLowerCase();
  if (/colonize|scout|explore|retrofit|scavenge|phase_jump_inhib|culture|trade|survey/.test(abId.toLowerCase())) {
    return null; // Non-combat strategic ability
  }

  // Extract representative damage/heal/buff/debuff values from action_values (strictly excluding range/radius/speed/cost/cd/bombing!)
  let dmgVal = 0, shotCount = 1, execCount = 1, healVal = 0, shieldVal = 0, radiusVal = 0, durVal = 0;
  let buffVal = 0, debuffVal = 0;
  const abLow = abId.toLowerCase();
  if (/raze_planet|cull_planet|drain_planet|bomb_planet|orbital_bombard|planet_bomb/.test(abLow)) return null;

  for (const v of avs) {
    const id = (v.action_value_id || '').toLowerCase();
    const vals = (v.action_value && v.action_value.values) || [];
    const val = vals[Math.min(1, vals.length - 1)] || 0;
    if (typeof val !== 'number' || !Number.isFinite(val)) continue;

    if (/shot_count|missile_count|wave_count|salvo_count/.test(id) && val >= 2 && val <= 12) {
      shotCount = Math.max(shotCount, val);
      continue;
    }
    if (/execution_count/.test(id) && val >= 2 && val <= 90) {
      execCount = Math.max(execCount, val);
      continue;
    }
    if (/(^|_)(radius|aoe|blast_radius|damage_radius)(_|$)/.test(id) && val > 100 && val < 15000) {
      radiusVal = Math.max(radiusVal, val);
      continue;
    }
    if (/(^|_)(dur|duration)(_|$)/.test(id) && val > 1 && val < 120) {
      durVal = Math.max(durVal, val);
      continue;
    }

    // Skip non-effect parameters (ranges, speeds, costs, cooldowns, thresholds, bombing, penetration)
    if (/range|radius|speed|cost|cooldown|(^|_)cd($|_)|(^|_)am($|_)|antimatter|threshold|target_count|bombing|population|penetration|(^|_)pen($|_)|upkeep|alpha|cloak|memory/.test(id)) {
      continue;
    }

    // Direct damage values
    if (/(^|_)(dmg|damage)(_|$)/.test(id) && !/scalar|mult|taken|pct|debuff|buff|increase|decrease|reduction|per_level/.test(id)) {
      if (val > 25 && val < 6000 && val > dmgVal) dmgVal = val;
    }
    // Shield restore values (flat or rate)
    if (/(shield.*(restore|amount)|(^|_)v_sh($|_)|ferv_sh)/.test(id) && !/scalar|mult|taken|pct|debuff|dmg|damage/.test(id)) {
      const eff = /rate/.test(id) ? val * Math.min(30, execCount || durVal || 15) : val;
      if (eff > 50 && eff < 8000 && eff > shieldVal) shieldVal = eff;
    }
    // Hull / Armor repair values (flat or rate)
    if (/(hull.*restore|repair.*(amount|value|rate)|armor_restore_value)/.test(id) && !/scalar|mult|taken|pct|debuff/.test(id)) {
      const eff = /rate/.test(id) ? val * Math.min(30, execCount || durVal || 15) : val;
      if (eff > 40 && eff < 8000 && eff > healVal) healVal = eff;
    }
    // DPS / Weapon Buff values
    if (/(damage_buff|(^|_)v_dmg($|_)|ac_wdmg|flak_dmgb|damage_increase)/.test(id) && val > 0.05 && val <= 1.5) {
      buffVal = Math.max(buffVal, val);
    }
    if (/(weapon.*cooldown|(^|_)v_cd($|_)|ac_wcd|flak_rofb|ferv_wcd)/.test(id) && val < -0.05 && val >= -0.7) {
      buffVal = Math.max(buffVal, Math.abs(val));
    }
    // Debuff / Jam values
    if (/(damage_debuff|damage_decrease|damage_reduction)/.test(id) && Math.abs(val) > 0.05 && Math.abs(val) <= 0.8) {
      debuffVal = Math.max(debuffVal, Math.abs(val));
    }
    if (/(ecm_wcd|cor_wcd_pen|cooldown_debuff)/.test(id) && val > 0.05 && val <= 0.8) {
      debuffVal = Math.max(debuffVal, val);
    }
  }

  let kind = 'utility';
  let power = 0;
  if (dmgVal > 0) {
    const isAoe = radiusVal > 400 || shotCount >= 3 || /wave|horizon|barrage|swarm|decimat|obliterat|vortex|cataclysm|salvo|purge|burst|blast|nanites/.test(abLow);
    kind = isAoe ? 'aoe_damage' : 'single_damage';
    // For multi-shot barrages hitting multiple targets, keep per-target damage bounded realistically
    power = isAoe ? Math.min(2200, dmgVal * (shotCount >= 3 ? Math.min(2.2, shotCount * 0.35) : 1)) : Math.min(2500, dmgVal);
  } else if (shieldVal > 0 || /shield_restore|shield_burst|shield_support|prometheus_shields|aegis|bolster_shields|expand_shield|powersurge/.test(abLow)) {
    kind = 'shield_restore';
    power = shieldVal > 0 ? shieldVal : 650;
  } else if (healVal > 0 || /repair_cloud|repair_shuttles|repair_field|will_to_survive|triage|rejuvenat|nano_hardening/.test(abLow)) {
    kind = 'hull_repair';
    power = healVal > 0 ? healVal : 550;
  } else if (debuffVal > 0 || /jam|emp|ecm|ion_bolt|stun|dilat|time|disable|neutrali|suppress|magnet|cessat|mindshred|infiltrat|corrode|chrono_blast|detonate_antimatter/.test(abLow)) {
    kind = 'debuff_jam';
    power = Math.min(0.40, debuffVal > 0 ? debuffVal : 0.22);
    durVal = durVal || 14;
  } else if (buffVal > 0 || /overcharge|frenzy|surge|fervor|aura|rally|haste|celerity|predator|pack|supercharge|overdrive|overload|siege_protocol|savagery|prowess|polarization|drone_swarm|drone_barrage/.test(abLow)) {
    kind = 'buff_dps';
    power = Math.min(0.50, buffVal > 0 ? buffVal : 0.22);
    durVal = durVal || 18;
  } else {
    return null;
  }

  return {
    id: abId,
    kind,
    power,
    cooldown: Math.max(10, cd || 40),
    antimatter: Math.max(0, am || 45),
    radius: radiusVal || (kind === 'aoe_damage' ? 2000 : 0),
    duration: durVal || 15
  };
}

function parseWeapon(wid) {
  const w = readLayerJson(`entities/${wid}.weapon`);
  if (!w) return null;
  const cd = Math.max(0.25, w.cooldown_duration || 2);
  // In Sins II engine, w.damage is TOTAL damage per cooldown cycle (split evenly across burst_pattern shots!)
  let dmgPerCycle = 0;
  if (typeof w.damage === 'number' && w.damage > 0) {
    dmgPerCycle = w.damage;
  } else if (typeof w.dps === 'number' && w.dps > 0) {
    const dur = w.beam_duration || 1;
    dmgPerCycle = w.dps * dur;
  }
  const tags = w.tags || [];
  const isBombing = w.weapon_type === 'planet_bombing' || tags.includes('planet_bombing');
  const isPD = tags.includes('point_defense');
  const isDrone = tags.includes('mem_drone') || tags.includes('phasemissile');
  const isMissile = tags.includes('missile') || tags.includes('torpedo') || isDrone;
  const baseDps = dmgPerCycle / cd;
  const bombDps = isBombing ? (w.bombing_damage || w.damage || 80) / cd : 0;
  const torpDef = w.firing && w.firing.torpedo_firing_definition;
  const bypassShields = w.bypass_shields_chance || (torpDef && torpDef.bypass_shields_chance) || 0;

  return {
    id: wid,
    tags,
    isBombing,
    isPD,
    isDrone,
    isMissile,
    baseDps,
    bombDps,
    cooldown: cd,
    dmgPerCycle,
    penetration: w.penetration || 0,
    range: w.range || 5000,
    bypassShields
  };
}

function parseUnit(uid) {
  const u = readLayerJson(`entities/${uid}.unit`);
  if (!u) return null;
  const tags = u.tags || [];
  const lv0 = (u.health && u.health.levels && u.health.levels[0]) || {};
  const levels = (u.health && u.health.levels || [lv0]).map(lv => ({
    hull: lv.max_hull_points || 0,
    armor: lv.max_armor_points || 0,
    shield: lv.max_shield_points || 0,
    armorStr: lv.armor_strength || 0,
    hullRegen: lv.hull_point_restore_rate || 0,
    armorRegen: lv.armor_point_restore_rate || 0,
    shieldRegen: lv.shield_point_restore_rate || 0,
    hullCombatScalar: lv.hull_point_restore_scalar_after_damage_taken || 0,
    armorCombatScalar: lv.armor_point_restore_scalar_after_damage_taken || 0,
    shieldCombatScalar: lv.shield_point_restore_scalar_after_damage_taken || 0,
    burstPct: (lv.shield_burst_restore && lv.shield_burst_restore.restore_percentage) || 0,
    burstCd: (lv.shield_burst_restore && lv.shield_burst_restore.cooldown_duration) || 0
  }));

  const baseAmMax = (u.antimatter && u.antimatter.max_antimatter) || 0;
  const baseAmRegen = (u.antimatter && u.antimatter.antimatter_restore_rate) || 0;
  const expLevels = (u.levels && Array.isArray(u.levels.levels)) ? u.levels.levels : [];
  const amLevels = expLevels.length > 0
    ? expLevels.map(lv => {
        const ua = (lv.unit_modifiers && lv.unit_modifiers.additive_values) || {};
        const ws = (lv.weapon_modifiers && lv.weapon_modifiers.scalar_values) || {};
        return {
          max: baseAmMax + (ua.max_antimatter || 0),
          regen: baseAmRegen + (ua.antimatter_restore_rate || 0),
          wpnDmgBonus: ws.damage || 0,
          wpnCdBonus: ws.cooldown_duration || 0,
          xpNext: lv.experience_to_next_level || 500
        };
      })
    : [{ max: baseAmMax, regen: baseAmRegen, wpnDmgBonus: 0, wpnCdBonus: 0, xpNext: 0 }];

  // Group weapons by weapon id for speed in combat sim
  const weaponMap = new Map();
  let maxCombatRange = 0;
  let totalBaseDps = 0, totalPdDps = 0, totalBombDps = 0;
  for (const wRef of (u.weapons && u.weapons.weapons || [])) {
    const pw = parseWeapon(wRef.weapon);
    if (!pw) continue;
    if (!weaponMap.has(pw.id)) weaponMap.set(pw.id, { ...pw, count: 0 });
    weaponMap.get(pw.id).count++;
    if (pw.isBombing) totalBombDps += pw.bombDps;
    else if (pw.isPD) {
      totalPdDps += pw.baseDps;
      // PD turrets in Sins II also fire at enemy ships when not intercepting missiles/strikecraft
      totalBaseDps += pw.baseDps * 0.6;
      if (pw.range > maxCombatRange) maxCombatRange = pw.range;
    } else {
      totalBaseDps += pw.baseDps;
      if (pw.range > maxCombatRange) maxCombatRange = pw.range;
    }
  }
  const weapons = [...weaponMap.values()];

  // Parse combat abilities
  const abilities = [];
  let canColonize = false;
  let isInhibitor = false;
  let isRepairStruct = false;
  for (const grp of (u.abilities || [])) {
    for (const abId of (grp.abilities || [])) {
      if (/colonize/i.test(abId)) canColonize = true;
      if (/jump_inhibitor|phase_jump_disruption|gravity_well/i.test(abId)) isInhibitor = true;
      if (/repair/i.test(abId) && tags.includes('structure')) isRepairStruct = true;
      const pa = parseAbility(abId);
      if (pa) abilities.push(pa);
    }
  }

  const price = (u.build && u.build.price) || {};
  const exotics = {};
  for (const e of (u.build && u.build.exotic_price || [])) {
    exotics[e.exotic_type] = (exotics[e.exotic_type] || 0) + (e.count || 0);
  }
  const prereqs = (u.build && u.build.prerequisites || []).map(g => Array.isArray(g) ? g : [g]);
  const supply = (u.build && u.build.supply_cost) || 0;
  const buildTime = (u.build && u.build.build_time) || 30;
  const squadCap = (u.carrier && u.carrier.base_max_squadron_capacity) || 0;
  const speed = (u.physics && u.physics.max_linear_speed) || (u.move && u.move.max_linear_speed) || 0;
  const hyperSpeed = (u.hyperspace && u.hyperspace.speed) || 155000;
  const hyperCharge = (u.hyperspace && u.hyperspace.charge_time) || 8;
  const itemSlots = (u.items && u.items.levels && u.items.levels[0] && u.items.levels[0].max_ship_component_count) || 0;

  let role = 'other';
  if (tags.includes('titan')) role = 'titan';
  else if (tags.includes('starbase')) role = 'starbase';
  else if (tags.includes('structure')) {
    if (u.research_provider) {
      const rp = u.research_provider.provided_research_points || {};
      role = (rp.military > 0 || /military/i.test(uid)) ? 'mil_lab' : 'civ_lab';
    }
    else if (u.exotic_factory) role = 'exotic_factory';
    else if (u.unit_factory) {
      const bk = u.unit_factory.build_kinds || [];
      if (bk.includes('titan')) role = 'titan_factory';
      else if (bk.includes('capital_ship')) role = 'capital_factory';
      else role = 'frigate_factory';
    } else if (u.trade_port) role = 'trade_port';
    else if (isInhibitor) role = 'inhibitor';
    else if (isRepairStruct) role = 'repair_bay';
    else if (totalBaseDps > 0 || squadCap > 0 || totalPdDps > 0) role = 'defense';
    else if (u.culture_provider) role = 'culture';
    else if (/extractor/i.test(uid)) role = /crystal/i.test(uid) ? 'crystal_extractor' : 'metal_extractor';
    else role = 'eco_structure';
  } else if (tags.includes('strikecraft') || u.strikecraft) role = 'strikecraft';
  else if (tags.includes('capital_ship') || tags.includes('mem_supercapital') || tags.includes('mem_limited_capital')) role = 'capital';
  else if (tags.includes('mem_superheavy_cruiser')) role = 'superheavy';
  else if (tags.includes('cruiser')) role = 'cruiser';
  else if (tags.includes('frigate')) role = 'frigate';
  else if (tags.includes('corvette')) role = 'corvette';

  const isScout = /scout|probe/i.test(uid) && totalBaseDps < 5;
  const isColonyShip = canColonize && (role === 'frigate' || role === 'cruiser');
  const isHero = tags.some(t => /^mem_hero|^super_capital_ship/.test(t));

  return {
    id: uid,
    tags,
    role,
    isScout,
    isColonyShip,
    canColonize,
    isHero,
    levels,
    amLevels,
    weapons,
    abilities,
    totalBaseDps,
    totalPdDps,
    totalBombDps,
    maxCombatRange: maxCombatRange || 5000,
    price: {
      credits: price.credits || 0,
      metal: price.metal || 0,
      crystal: price.crystal || 0
    },
    exotics,
    supply,
    buildTime,
    prereqs,
    squadCap,
    speed,
    hyperSpeed,
    hyperCharge,
    itemSlots,
    strikecraft: u.strikecraft ? {
      kind: u.strikecraft.kind || 'interceptor',
      squadronSize: u.strikecraft.squadron_size || 1,
      buildTime: u.strikecraft.build_time || 35
    } : null,
    slotsRequired: (u.build && u.build.slot_type) ? {
      type: u.build.slot_type,
      count: u.build.slots_required || 1
    } : null
  };
}

function parseResearch(rId) {
  const rs = readLayerJson(`entities/${rId}.research_subject`);
  if (!rs) return null;
  const p = rs.price || {};
  const exotics = {};
  for (const e of (rs.exotic_price || [])) {
    exotics[e.exotic_type] = (exotics[e.exotic_type] || 0) + (e.count || 0);
  }
  const prereqs = (rs.prerequisites || []).map(g => Array.isArray(g) ? g : [g]);
  return {
    id: rId,
    domain: rs.domain || 'military',
    tier: rs.tier || 0,
    time: rs.research_time || 60,
    price: { credits: p.credits || 0, metal: p.metal || 0, crystal: p.crystal || 0 },
    exotics,
    prereqs,
    weaponMods: rs.weapon_modifiers || [],
    unitMods: rs.unit_modifiers || [],
    empireMods: rs.empire_modifiers || [],
    planetMods: rs.planet_modifiers || []
  };
}

function parseUnitItem(itemId) {
  const it = readLayerJson(`entities/${itemId}.unit_item`);
  if (!it) return null;
  const p = it.price || {};
  const exotics = {};
  for (const e of (it.exotic_price || [])) exotics[e.exotic_type] = (exotics[e.exotic_type] || 0) + (e.count || 0);
  const prereqs = (it.prerequisites || []).map(g => Array.isArray(g) ? g : [g]);
  return {
    id: itemId,
    itemType: it.item_type || 'ship_component',
    price: { credits: p.credits || 0, metal: p.metal || 0, crystal: p.crystal || 0 },
    exotics,
    buildTime: it.build_time || 30,
    prereqs,
    weaponMods: it.weapon_modifiers || [],
    unitMods: it.unit_modifiers || [],
    empireMods: it.empire_modifiers || [],
    planetMods: it.planet_modifiers || []
  };
}

export function loadAllGameData() {
  const factions = {};

  for (const fId of PLAYABLE_FACTIONS) {
    const pl = readLayerJson(`entities/${fId}.player`);
    if (!pl) throw new Error(`Missing player: ${fId}`);

    // Research tree
    const research = {};
    for (const rId of (pl.research && pl.research.research_subjects || [])) {
      const pr = parseResearch(rId);
      if (pr) research[rId] = pr;
    }

    // Units (ships + structures + strikecraft + starting units)
    const unitIds = new Set([
      ...(pl.buildable_units || []),
      ...(pl.faction_buildable_units || []),
      ...(pl.structures || []),
      ...(pl.buildable_strikecraft || [])
    ]);
    if (pl.titan) unitIds.add(pl.titan);
    const startCapUnits = [];
    const startStructures = [];
    const rawStartUnits = [];
    if (pl.starting_units_in_hyperspace && Array.isArray(pl.starting_units_in_hyperspace.required_units)) {
      for (const su of pl.starting_units_in_hyperspace.required_units) {
        const uid = typeof su === 'string' ? su : su.unit;
        if (uid) { unitIds.add(uid); rawStartUnits.push({ uid, count: 1 }); }
      }
    }
    for (const form of (pl.starting_units_in_formations || [])) {
      for (const su of (form.required_units || [])) {
        const uid = typeof su === 'string' ? su : su.unit;
        const count = Array.isArray(su.count) ? (su.count[0] || 1) : (su.count || 1);
        if (uid) { unitIds.add(uid); rawStartUnits.push({ uid, count }); }
      }
    }

    const units = {};
    for (const uid of unitIds) {
      const pu = parseUnit(uid);
      if (pu) units[uid] = pu;
    }

    for (const { uid, count } of rawStartUnits) {
      const u = units[uid];
      if (!u) continue;
      if (['frigate_factory', 'capital_factory', 'repair_bay', 'civ_lab', 'mil_lab'].includes(u.role)) {
        for (let c = 0; c < count; c++) startStructures.push({ uid, role: u.role });
      } else if (['corvette', 'frigate', 'cruiser', 'superheavy', 'capital', 'titan'].includes(u.role) && !u.isScout && !u.isColonyShip) {
        for (let c = 0; c < count; c++) startCapUnits.push(uid);
      }
    }

    // Strikecraft list
    const strikecraft = (pl.buildable_strikecraft || []).map(id => units[id]).filter(Boolean);

    // Ship & Planet items
    const shipItems = (pl.ship_components || []).map(parseUnitItem).filter(Boolean);
    const planetItems = (pl.planet_components || []).map(parseUnitItem).filter(Boolean);

    // Starting planet components (e.g. wraith_item_planet_origin_planet, goauld_item_planet_temple_ascension)
    const startPlanetComps = (pl.home_planet && pl.home_planet.starting_planet_components || [])
      .map(parseUnitItem).filter(Boolean);

    // Economy: home planet + average planet track incomes from real planet_types
    const homeIncome = (pl.home_planet && pl.home_planet.levels && pl.home_planet.levels[0] && pl.home_planet.levels[0].income_rates)
      || { credits: 1.5, metal: 0.6, crystal: 0.6 };

    const planetTypes = {};
    for (const pt of Object.values(pl.planet_types || {})) {
      if (!pt || !pt.planet_type) continue;
      planetTypes[pt.planet_type] = {
        type: pt.planet_type,
        commerce: (pt.tracks && pt.tracks.commerce) || [],
        mining: (pt.tracks && pt.tracks.mining) || [],
        defense: (pt.tracks && pt.tracks.defense) || [],
        logistics: (pt.tracks && pt.tracks.logistics) || []
      };
    }

    // Max supply levels
    const supplyLevels = (pl.max_supply && pl.max_supply.levels || []).map(lv => ({
      maxSupply: lv.max_supply || 0,
      prereqs: (lv.prerequisites || []).map(g => Array.isArray(g) ? g : [g])
    }));

    // Unit limits
    const globalLimits = {};
    for (const lim of (pl.unit_limits && pl.unit_limits.global || [])) {
      if (lim.tag) globalLimits[lim.tag] = lim.unit_limit;
    }

    // Exotic build costs/times
    const exoticsDef = {};
    for (const ex of (pl.buildable_exotics || [])) {
      const d = ex.exotic_definition || {};
      const pr = d.factory_build_price || {};
      exoticsDef[ex.exotic_name] = {
        time: d.factory_build_time || 120,
        price: { credits: pr.credits || 400, metal: pr.metal || 125, crystal: pr.crystal || 125 }
      };
    }

    // Real unlocked tech tier requirements from pl.research.research_domains
    const rDom = (pl.research && pl.research.research_domains) || {};
    const civTiers = (rDom.civilian && rDom.civilian.research_tiers || []).map(t => t.required_research_points || 1);
    const milTiers = (rDom.military && rDom.military.research_tiers || []).map(t => t.required_research_points || 1);
    const researchTiers = {
      civilian: civTiers.length ? civTiers : [1, 4, 8, 15, 25],
      military: milTiers.length ? milTiers : [1, 4, 8, 15, 25]
    };

    factions[fId] = {
      id: fId,
      label: FACTION_LABELS[fId] || fId,
      isWraithSupply: fId === 'sgr_wraith',
      startAssets: {
        credits: (pl.default_starting_assets && pl.default_starting_assets.credits) || 4500,
        metal: (pl.default_starting_assets && pl.default_starting_assets.metal) || 950,
        crystal: (pl.default_starting_assets && pl.default_starting_assets.crystal) || 850
      },
      homeIncome,
      startPlanetComps,
      asteroidRates: pl.asteroid_extraction_rates || { metal: 0.3, crystal: 0.3 },
      tradeRates: (pl.trade && pl.trade.trade_income_rates) || { credits: 1.2, metal: 0.6, crystal: 0.6 },
      planetTypes,
      supplyLevels,
      globalLimits,
      exoticsDef,
      researchTiers,
      startCapUnits,
      startStructures,
      research,
      units,
      strikecraft,
      shipItems,
      planetItems,
      aiResearchPriorities: (pl.ai && pl.ai.research_priorities) || []
    };
  }

  return { factions };
}

// Self-test when run directly
if (process.argv[1] && process.argv[1].endsWith('data_loader.mjs')) {
  const t0 = Date.now();
  const data = loadAllGameData();
  console.log(`Loaded ${Object.keys(data.factions).length} factions in ${Date.now() - t0} ms`);
  for (const [id, f] of Object.entries(data.factions)) {
    const combatUnits = Object.values(f.units).filter(u => ['corvette','frigate','cruiser','superheavy','capital','titan'].includes(u.role) && u.totalBaseDps + u.squadCap > 0);
    const totalAbs = combatUnits.reduce((a, u) => a + u.abilities.length, 0);
    console.log(`  ${id.padEnd(16)} | techs=${Object.keys(f.research).length} | combatUnits=${combatUnits.length} | combatAbilities=${totalAbs} | sc=${f.strikecraft.length} | items=${f.shipItems.length}/${f.planetItems.length}`);
  }
}
