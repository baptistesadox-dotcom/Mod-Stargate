import fs from 'fs';
import path from 'path';

const LOCAL_APP_DATA = (process.env.LOCALAPPDATA || 'C:/Users/baptiste/AppData/Local').replace(/\\/g, '/');
const SINS2_GAME_DIR = (process.env.SINS2_DIR || 'C:/Program Files (x86)/Steam/steamapps/common/Sins2').replace(/\\/g, '/');
export const INSTALLED_MOD_DIR = `${LOCAL_APP_DATA}/sins2/mods/SGR2_Lore_Overhaul`;
export const REPO_MOD_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../mod/SGR2_Lore_Overhaul').replace(/\\/g, '/');

const PRIMARY_MOD_DIR = process.env.SGR2_MOD_DIR
  ? process.env.SGR2_MOD_DIR.replace(/\\/g, '/')
  : (fs.existsSync(REPO_MOD_DIR) ? REPO_MOD_DIR : INSTALLED_MOD_DIR);

export const LAYERS = [
  PRIMARY_MOD_DIR,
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

// Healing written as a share of the recipient's maximum, restored every second ("1.2 %/s for 12 s").
const SHARE_OF_MAXIMUM = { per_max_hull_points: 'hull', per_max_armor_points: 'armor', per_max_shield_points: 'shield' };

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
  const share = { hull: 0, armor: 0, shield: 0 };
  const abLow = abId.toLowerCase();
  if (/raze_planet|cull_planet|drain_planet|bomb_planet|orbital_bombard|planet_bomb/.test(abLow)) return null;

  for (const v of avs) {
    const id = (v.action_value_id || '').toLowerCase();
    const vals = (v.action_value && v.action_value.values) || [];
    const val = vals[Math.min(1, vals.length - 1)] || 0;
    if (typeof val !== 'number' || !Number.isFinite(val)) continue;

    const pool = SHARE_OF_MAXIMUM[v.action_value.transform_type];
    if (pool) {
      if (/rate|regen|linger|renewal/.test(id) && !/damage|dmg|bombing/.test(id)) share[pool] = Math.max(share[pool], val);
      continue;
    }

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

  const renewal = share.hull || share.armor || share.shield
    ? { ...share, seconds: Math.round(Math.max(execCount > 1 ? execCount : 0, durVal) || 10), initial: [] } : null;
  // Mixed repairs apply the initial burst and subsequent ticks to the same unit.
  if (renewal) for (const action of aa.actions?.actions || []) for (const op of action.operators || []) {
    if (op.operator_type !== 'repair_damage') continue;
    const points = getActionValueNum(avs, op.repair_value, 1);
    if (points > 0) renewal.initial.push({ type: op.affect_type, points });
  }
  const healedTypes = ((ads && ads.target_filters) || [])
    .filter(t => (t.target_filter.ownerships || []).some(o => o !== 'enemy')).flatMap(t => t.target_filter.unit_types || []);
  const renewalScope = {
    area: /units_in_radius/.test(rawStr),
    targeted: Boolean(aa.targeting_type),
    types: [...new Set(healedTypes)],
    range: typeof aa.range === 'number' ? aa.range : getActionValueNum(avs, aa.range, 1)
  };

  let kind = 'utility';
  let power = 0;
  if (dmgVal > 0) {
    const isAoe = radiusVal > 400 || shotCount >= 3 || /wave|horizon|barrage|swarm|decimat|obliterat|vortex|cataclysm|salvo|purge|burst|blast|nanites/.test(abLow);
    kind = isAoe ? 'aoe_damage' : 'single_damage';
    // For multi-shot barrages hitting multiple targets, keep per-target damage bounded realistically
    power = isAoe ? Math.min(2200, dmgVal * (shotCount >= 3 ? Math.min(2.2, shotCount * 0.35) : 1)) : Math.min(2500, dmgVal);
  } else if (renewal) {
    kind = 'renewal';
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

  const minimum = ((ab.min_required_unit_levels && ab.min_required_unit_levels[0]) || 0) + 1;
  const levelPrereqs = ((ab.level_prerequisites && ab.level_prerequisites[0]) || [])
    .map(g => Array.isArray(g) ? g : [g]);

  return {
    id: abId,
    kind,
    power,
    cooldown: Math.max(10, cd || 40),
    antimatter: Math.max(0, am || 45),
    radius: radiusVal || (kind === 'aoe_damage' ? 2000 : 0),
    duration: durVal || 15,
    renewal,
    renewalScope,
    minimum,
    levelPrereqs
  };
}

let cachedTargetFilters = null;
function getCommonTargetFilters() {
  if (cachedTargetFilters) return cachedTargetFilters;
  cachedTargetFilters = new Map();
  const tf = readLayerJson('uniforms/target_filter.uniforms');
  for (const entry of (tf && tf.common_target_filters || [])) {
    if (entry && entry.target_filter_id && entry.target_filter && Array.isArray(entry.target_filter.unit_types)) {
      cachedTargetFilters.set(entry.target_filter_id, entry.target_filter.unit_types);
    }
  }
  return cachedTargetFilters;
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
  const tfMap = getCommonTargetFilters();
  const validTargets = (w.uniforms_target_filter_id && tfMap.get(w.uniforms_target_filter_id))
    || (w.target_filter && Array.isArray(w.target_filter.unit_types) ? w.target_filter.unit_types : null);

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
    bypassShields,
    validTargets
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

  // Group stock weapons by weapon id for speed in combat sim (exclude conditional item/research mounts)
  const weaponMap = new Map();
  let maxCombatRange = 0;
  let totalBaseDps = 0, totalPdDps = 0, totalBombDps = 0;
  const rawWeaponMounts = (u.weapons && u.weapons.weapons) || [];
  for (const wRef of rawWeaponMounts) {
    if (wRef.required_unit_item) continue;
    const pw0 = parseWeapon(wRef.weapon);
    if (!pw0) continue;
    // Weapon locked behind a research: kept with its lock, fired only once unlocked.
    const gate = wRef.required_research_prerequisites || null;
    const pw = gate ? { ...pw0, id: pw0.id + '|' + JSON.stringify(gate), gate } : pw0;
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

  // Real Sins II engagement stand-off range (max_range_weapon_index)
  let rangeIndex = null;
  if (u.weapons && typeof u.weapons.max_range_weapon_index === 'number') {
    const idxRef = rawWeaponMounts[u.weapons.max_range_weapon_index];
    if (idxRef && idxRef.weapon) {
      const idxW = parseWeapon(idxRef.weapon);
      if (idxW && idxW.range > 0) rangeIndex = idxW.range;
    }
  }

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
  const baseSquadCap = (u.carrier && u.carrier.base_max_squadron_capacity) || 0;
  const squads = expLevels.length > 0
    ? expLevels.map(lv => u.carrier ? (baseSquadCap + ((lv.unit_modifiers && lv.unit_modifiers.additive_values && lv.unit_modifiers.additive_values.max_squadron_capacity) || 0)) : 0)
    : [baseSquadCap];
  const squadCap = squads[0] ?? baseSquadCap;
  const durability = (u.health && u.health.durability) || 0;
  const kind = u.target_filter_unit_type || null;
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
    targetType: u.target_filter_unit_type,
    tags,
    role,
    kind,
    durability,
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
    rangeIndex,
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
    squads,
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
  // Fleet doctrines are permanent buffs restricted to named hulls. Do not treat
  // other providers (temporary, conditional or level dependent) as permanent.
  const fleetMods = [];
  for (const b of rs.buff_providers || []) {
    if (!/^sgr89_.*_fleet_.*_effect$/.test(b.buff)) continue;
    const filter = b.all_owned_units_target_filter;
    const ships = filter.constraints.flatMap(c => c.constraints || [c]).map(c => c.unit_definition);
    const data = readLayerJson(`entities/${b.action_data_source}.action_data_source`);
    for (const { buff_unit_modifier: m } of data.buff_unit_modifiers) {
      fleetMods.push({ ...m, ships, value: getActionValueNum(data.action_values, m.value_id) });
    }
  }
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
    fleetMods,
    burstTypes: (rs.buff_providers || []).filter(b => b.buff === 'sgr_ability_unlock_shield_burst_restore')
      .flatMap(b => b.all_owned_units_target_filter.unit_types),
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
  const prereqs = (it.build_prerequisites || it.prerequisites || []).map(g => Array.isArray(g) ? g : [g]);
  const empireMods = [
    ...(Array.isArray(it.empire_modifiers) ? it.empire_modifiers : []),
    ...(Array.isArray(it.player_modifiers && it.player_modifiers.empire_modifiers) ? it.player_modifiers.empire_modifiers : [])
  ];
  return {
    id: itemId,
    itemType: it.item_type || 'ship_component',
    price: { credits: p.credits || 0, metal: p.metal || 0, crystal: p.crystal || 0 },
    exotics,
    buildTime: it.build_time || 30,
    prereqs,
    weaponMods: it.weapon_modifiers || [],
    unitMods: it.unit_modifiers || [],
    empireMods,
    planetMods: it.planet_modifiers || []
  };
}

export function loadAllGameData() {
  const factions = {};
  const normalStartMode = readLayerJson('entities/normal_start_mode.start_mode');
  const startCfgByFaction = new Map(
    ((normalStartMode && normalStartMode.faction_configurations) || []).map(c => [c.player_definition_id, c])
  );

  for (const fId of PLAYABLE_FACTIONS) {
    const pl = readLayerJson(`entities/${fId}.player`);
    if (!pl) throw new Error(`Missing player: ${fId}`);
    const startCfg = startCfgByFaction.get(fId) || null;

    // Research tree
    const research = {};
    for (const rId of (pl.research && pl.research.research_subjects || [])) {
      const pr = parseResearch(rId);
      if (pr) research[rId] = pr;
    }

    // Units (ships + structures + strikecraft + starting units from normal_start_mode / player)
    const unitIds = new Set([
      ...(pl.buildable_units || []),
      ...(pl.faction_buildable_units || []),
      ...(pl.structures || []),
      ...(pl.buildable_strikecraft || [])
    ]);
    if (pl.titan) unitIds.add(pl.titan);

    const startCapUnits = [];
    const startStructures = [];
    const arrivals = [];
    let extraSupply = 0;
    const rawStartUnits = [];

    const collectStartUnitGroups = (hpCfg) => {
      if (!hpCfg) return;
      if (hpCfg.starting_units_in_hyperspace && Array.isArray(hpCfg.starting_units_in_hyperspace.required_units)) {
        const delay = hpCfg.starting_units_in_hyperspace_duration || 0;
        for (const su of hpCfg.starting_units_in_hyperspace.required_units) {
          const uid = typeof su === 'string' ? su : su.unit;
          const count = typeof su.count === 'number' ? su.count : (Array.isArray(su.count) ? (su.count[0] || 1) : 1);
          if (uid) { unitIds.add(uid); rawStartUnits.push({ uid, count, delay }); }
        }
      }
      if (hpCfg.starting_units_in_gravity_well && Array.isArray(hpCfg.starting_units_in_gravity_well.required_units)) {
        for (const su of hpCfg.starting_units_in_gravity_well.required_units) {
          const uid = typeof su === 'string' ? su : su.unit;
          const count = typeof su.count === 'number' ? su.count : (Array.isArray(su.count) ? (su.count[0] || 1) : 1);
          if (uid) { unitIds.add(uid); rawStartUnits.push({ uid, count, delay: 0 }); }
        }
      }
      for (const form of (hpCfg.starting_units_in_formations || [])) {
        for (const su of (form.required_units || [])) {
          const uid = typeof su === 'string' ? su : su.unit;
          const count = typeof su.count === 'number' ? su.count : (Array.isArray(su.count) ? (su.count[0] || 1) : 1);
          if (uid) { unitIds.add(uid); rawStartUnits.push({ uid, count, delay: 0 }); }
        }
      }
    };

    if (startCfg && startCfg.home_planet) {
      collectStartUnitGroups(startCfg.home_planet);
    } else {
      collectStartUnitGroups(pl);
    }

    const units = {};
    for (const uid of unitIds) {
      const pu = parseUnit(uid);
      if (pu) units[uid] = pu;
    }

    for (const { uid, count, delay } of rawStartUnits) {
      const u = units[uid];
      if (!u) continue;
      if (u.isScout) {
        extraSupply += u.supply * count;
      } else if (u.tags.includes('structure')) {
        for (let c = 0; c < count; c++) startStructures.push({ uid, role: u.role });
      } else if (['corvette', 'frigate', 'cruiser', 'superheavy', 'capital', 'titan'].includes(u.role)) {
        for (let c = 0; c < count; c++) {
          if (delay > 0) arrivals.push({ uid, rem: delay });
          else startCapUnits.push(uid);
        }
      }
    }

    // Real Sins II mechanic: starting_free_unit_build_kinds (e.g. Goa'uld & Ba'al build 1 free capital_ship over its buildTime)
    const hasFreeCap = (startCfg && startCfg.free_starting_capital_ship === true)
      || (startCfg && startCfg.free_starting_capital_ship === undefined && Array.isArray(pl.starting_free_unit_build_kinds) && pl.starting_free_unit_build_kinds.includes('capital_ship'))
      || (!startCfg && Array.isArray(pl.starting_free_unit_build_kinds) && pl.starting_free_unit_build_kinds.includes('capital_ship'));
    if (startCapUnits.length === 0 && arrivals.length === 0 && hasFreeCap) {
      const freeCap = units.goauld_capital_carrier
        || Object.values(units).find(u => u.role === 'capital' && (!u.prereqs || u.prereqs.length === 0));
      if (freeCap) arrivals.push({ uid: freeCap.id, rem: freeCap.buildTime });
    }

    // Real starting homeworld state, starter techs & exotics from normal_start_mode.start_mode
    const hCfg = (startCfg && startCfg.home_planet) || {};
    const tb = hCfg.home_planet_track_levels || (pl.home_planet && pl.home_planet.starting_track_levels) || {};
    const initial = {
      pop: (Array.isArray(hCfg.home_planet_starting_population) && hCfg.home_planet_starting_population[0]) || 180,
      commLv: tb.commerce ?? 0,
      mineLv: tb.mining ?? 0,
      logLv: tb.logistics ?? 0,
      defLv: tb.defense ?? 0,
      type: fId === 'sgr_wraith' ? 'swamp' : 'terran'
    };
    const starterTech = (startCfg && startCfg.starting_research && startCfg.starting_research.starting_research_subjects) || [];
    const initExo = { defense: 1, offense: 1, utility: 1, economic: 1, ultimate: 0 };
    if (startCfg && Array.isArray(startCfg.starting_exotics)) {
      initExo.defense = 0; initExo.offense = 0; initExo.utility = 0; initExo.economic = 0; initExo.ultimate = 0;
      for (const ex of startCfg.starting_exotics) {
        initExo[ex.exotic_type] = (initExo[ex.exotic_type] || 0) + (ex.count || 0);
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

    // Dynamic Wraith colonize population -> max_supply factor + planet item supply bonuses
    let wraithPopSupplyFactor = 0.25;
    if (fId === 'sgr_wraith') {
      const wcol = readLayerJson('entities/wraith_colonize.action_data_source');
      const vEntry = wcol && Array.isArray(wcol.action_values)
        ? wcol.action_values.find(v => v.action_value_id === 'wraith_planet_supply_value')
        : null;
      if (vEntry && vEntry.action_value && Array.isArray(vEntry.action_value.values) && typeof vEntry.action_value.values[0] === 'number') {
        wraithPopSupplyFactor = vEntry.action_value.values[0];
      }
    }
    const planetItemSupplyMap = {};
    for (const pi of planetItems) {
      let add = 0;
      for (const m of (pi.empireMods || [])) {
        if (m.modifier_type === 'max_supply' && m.value_behavior !== 'scalar') add += (m.value || 0);
      }
      if (add !== 0) planetItemSupplyMap[pi.id] = add;
    }
    let startPlanetSupplyAdd = 0;
    for (const spc of startPlanetComps) {
      for (const m of (spc.empireMods || [])) {
        if (m.modifier_type === 'max_supply' && m.value_behavior !== 'scalar') startPlanetSupplyAdd += (m.value || 0);
      }
    }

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

    // Exotic build costs/times + ultimate exotic unlock tech & windfall
    const exoticsDef = {};
    let ultimateTech = null;
    for (const ex of (pl.buildable_exotics || [])) {
      const d = ex.exotic_definition || {};
      const pr = d.factory_build_price || {};
      exoticsDef[ex.exotic_name] = {
        time: d.factory_build_time || 120,
        price: { credits: pr.credits || 400, metal: pr.metal || 125, crystal: pr.crystal || 125 }
      };
      if (ex.exotic_name === 'ultimate' && Array.isArray(d.factory_build_prerequisites)) {
        ultimateTech = d.factory_build_prerequisites.flat()[0] || null;
      }
    }
    const ultRs = ultimateTech ? readLayerJson(`entities/${ultimateTech}.research_subject`) : null;
    const freeUltimate = (ultRs && ultRs.windfall && Array.isArray(ultRs.windfall.exotics_given))
      ? ((ultRs.windfall.exotics_given.find(t => t.exotic_type === 'ultimate') || {}).count || 0)
      : 0;
    const visitChain = (startId, outSet) => {
      if (!startId || outSet.has(startId) || !research[startId]) return;
      outSet.add(startId);
      const prereqs = research[startId].prereqs || [];
      if (prereqs.length > 0) {
        const branch = prereqs.reduce((best, g) => (!best || g.length < best.length ? g : best), null) || [];
        for (const pre of branch) visitChain(pre, outSet);
      }
    };
    const ultimateChain = new Set();
    if (ultimateTech) visitChain(ultimateTech, ultimateChain);

    // Shortest research chain to unlock the faction's Titan + Titan factory
    const titanChain = new Set();
    const titanUnits = Object.values(units).filter(u => u.role === 'titan');
    const titanFac = Object.values(units).find(u => u.role === 'titan_factory');
    const bestTitanBranch = list => {
      if (!list || !list.length) return [];
      let best = null, bestLen = Infinity;
      for (const grp of list) {
        const tmp = new Set();
        for (const r of grp) visitChain(r, tmp);
        if (tmp.size < bestLen) { best = grp; bestLen = tmp.size; }
      }
      return best || [];
    };
    if (titanFac && titanFac.prereqs.length) {
      for (const r of bestTitanBranch(titanFac.prereqs)) visitChain(r, titanChain);
    }
    if (titanUnits.length) {
      // Pick the Titan with shortest prerequisite chain
      let bestSet = null;
      for (const tu of titanUnits) {
        const tmp = new Set();
        for (const r of bestTitanBranch(tu.prereqs)) visitChain(r, tmp);
        if (!bestSet || tmp.size < bestSet.size) bestSet = tmp;
      }
      if (bestSet) for (const r of bestSet) titanChain.add(r);
    }

    // Real unlocked tech tier requirements from pl.research.research_domains
    const rDom = (pl.research && pl.research.research_domains) || {};
    const civTiers = (rDom.civilian && rDom.civilian.research_tiers || []).map(t => t.required_research_points || 1);
    const milTiers = (rDom.military && rDom.military.research_tiers || []).map(t => t.required_research_points || 1);
    const researchTiers = {
      civilian: civTiers.length ? civTiers : [1, 4, 8, 15, 25],
      military: milTiers.length ? milTiers : [1, 4, 8, 15, 25]
    };

    const sAssets = (startCfg && startCfg.starting_assets) || pl.default_starting_assets || {};

    factions[fId] = {
      id: fId,
      label: FACTION_LABELS[fId] || fId,
      isWraithSupply: fId === 'sgr_wraith',
      wraithPopSupplyFactor,
      planetItemSupplyMap,
      startPlanetSupplyAdd,
      startAssets: {
        credits: sAssets.credits || 4500,
        metal: sAssets.metal || 950,
        crystal: sAssets.crystal || 850
      },
      initial,
      initExo,
      starterTech,
      extraSupply,
      arrivals,
      homeIncome,
      startPlanetComps,
      asteroidRates: pl.asteroid_extraction_rates || { metal: 0.3, crystal: 0.3 },
      tradeRates: (pl.trade && pl.trade.trade_income_rates) || { credits: 1.2, metal: 0.6, crystal: 0.6 },
      planetTypes,
      supplyLevels,
      globalLimits,
      exoticsDef,
      ultimateTech,
      freeUltimate,
      ultimateChain: [...ultimateChain],
      titanChain: [...titanChain],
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
