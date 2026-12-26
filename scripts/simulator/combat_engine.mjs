// High-resolution 1-second 2D Tactical Gravity-Well Combat Simulator for Sins II / SGR2
// Models:
// - Exact Sins II durability/penetration (100/(100+max(0,durability-pen))) + armor mitigation (100/(100+armorStr))
// - Exact per-research modifier stacking (no multi-tag double-count or under-count)
// - Research special buffs (Asgard shield mitigation 14-38%, Anubis mitigation & plasma overcharge, Wraith ZPM energy resistance & pop bonus, Goa'uld demolition, Sarcophagus/Cloning XP)
// - Structured active & passive abilities (including sgr90/sgr94, per-level scaling, spell power, auras, on-damaged stackers, on-death harvest, cloak/EMP)
// - Equipped ship/starbase/titan components (real stats, item-gated weapons, item abilities, squadron capacity)
// - 2D positioning, heading, turn speed & weapon firing arcs (fixed forward / broadsides vs 360 turrets)
// - Honest non-double-counted Point Defense budget (real torpedo HP vs PD range -> strikecraft -> leftover ship fire)
// - Carrier strikecraft kinds enforcement, flight transit time, research HP scaling, and rebuild timers
// - Optional timeline & per-unit-class breakdown telemetry for UI inspection

function hasPrereqsLocal(prereqs, techSet) {
  if (!prereqs || !prereqs.length) return true;
  return prereqs.some(grp => grp.every(rId => techSet.has(rId)));
}

function evalSpec(spec, lvIdx, spellPower = 0) {
  if (!spec || !spec.values || !spec.values.length) return 0;
  const idx = Math.min(Math.max(0, lvIdx), spec.values.length - 1);
  let val = spec.values[idx] || 0;
  if (spec.spRatio && spec.spRatio.length && spellPower > 0) {
    const r = spec.spRatio[Math.min(idx, spec.spRatio.length - 1)] || 0;
    val += r * spellPower;
  }
  return val;
}

function abilityLevelForUnit(ab, unitLevel, unlockedSet) {
  const mins = ab.minReqLevels || [ab.minimum || 1];
  const lps = ab.allLevelPrereqs || [];
  let best = -1;
  const maxLv = Math.max(mins.length, ab.levelCount || 1);
  for (let i = 0; i < maxLv; i++) {
    const reqLv = mins[Math.min(i, mins.length - 1)] || 1;
    if (unitLevel < reqLv) break;
    if (lps[i] && lps[i].length > 0 && !hasPrereqsLocal(lps[i], unlockedSet)) break;
    best = i;
  }
  // If single-level ability has levelPrereqs[0], verify it
  if (best === 0 && ab.levelPrereqs && ab.levelPrereqs.length > 0 && !hasPrereqsLocal(ab.levelPrereqs, unlockedSet)) {
    return -1;
  }
  return best;
}

export function computeFactionModifiers(factionData, completedTechsSet) {
  const unitRules = {};    // modifier_type -> [{ tags, behavior, value }]
  const weaponRules = {};  // modifier_type -> [{ tags, behavior, value, weaponType }]
  const fleetByShip = {};  // shipId -> { modifier_type: value }
  const burstTypes = new Set();
  const mitigations = [];  // { unitTypes, ships, shieldsOnly, weaponTags, value }
  const augmentDmg = [];   // { unitTypes, ships, weaponTags, targetTypes, vsShieldsOnly, value }
  const specialUnitMods = [];   // { unitTypes, ships, type, behavior, value }
  const specialWeaponMods = []; // { unitTypes, ships, type, behavior, value, tags }

  // Backwards-compatible summary maps (used by any external helper inspecting wpnByTag / unitByTag)
  const wpnByTag = {};
  const unitByTag = {};

  const emp = {
    max_supply_add: 0,
    max_supply_scalar: 0,
    civilian_research_rate: 0,
    military_research_rate: 0,
    trade_credits_income_rate: 0,
    trade_metal_income_rate: 0,
    trade_crystal_income_rate: 0,
    // Properly separated planet economy buckets (no cross-multiplying extractors onto trade/homeworld!)
    commerce_credits_rate: 0,
    commerce_credits_per_pop_rate: 0,
    mining_metal_rate: 0,
    mining_metal_per_pop_rate: 0,
    mining_crystal_rate: 0,
    mining_crystal_per_pop_rate: 0,
    orbital_metal_rate: 0,
    orbital_crystal_rate: 0,
    // Legacy aliases kept at 0 so external scripts don't crash
    credits_income_rate: 0,
    metal_income_rate: 0,
    crystal_income_rate: 0,
    // Production, population, slots, garrison, bombing, XP
    factory_build_time: 0,
    factory_build_price: 0,
    structure_build_time: 0,
    exotic_build_time: 0,
    pop_growth_rate: 0,
    pop_max_scalar: 0,
    pop_max_add: 0,
    civ_slots_add: 0,
    mil_slots_add: 0,
    planet_item_slots_add: 0,
    garrison_supply_add: 0,
    bombing_taken_scalar: 0,
    planet_hp_restore_rate: 0,
    xp_gain_scalar: 0,
    bomb_dmg_scalar: 0,
    bomb_cd_scalar: 0
  };

  for (const rId of completedTechsSet) {
    const rs = factionData.research[rId];
    if (!rs) continue;
    for (const type of rs.burstTypes || []) burstTypes.add(type);

    for (const m of (rs.weaponMods || [])) {
      const val = m.value || 0;
      if (!val) continue;
      if (m.weapon_type === 'planet_bombing') {
        if (m.modifier_type === 'damage') emp.bomb_dmg_scalar += val;
        if (m.modifier_type === 'cooldown_duration') emp.bomb_cd_scalar += val;
        continue;
      }
      const list = (weaponRules[m.modifier_type] ??= []);
      list.push({
        tags: (m.tags && m.tags.length) ? m.tags : null,
        behavior: m.value_behavior || 'scalar',
        value: val,
        weaponType: m.weapon_type || null
      });
      const tags = (m.tags && m.tags.length) ? m.tags : ['ALL'];
      for (const t of tags) {
        (wpnByTag[t] ??= {})[m.modifier_type] = (wpnByTag[t][m.modifier_type] || 0) + val;
      }
    }

    for (const m of (rs.fleetMods || [])) {
      for (const ship of m.ships) {
        const row = (fleetByShip[ship] ??= {});
        row[m.modifier_type] = (row[m.modifier_type] || 0) + (m.value || 0);
      }
    }

    for (const m of (rs.unitMods || [])) {
      const val = m.value || 0;
      if (!val) continue;
      if (m.modifier_type === 'experience_gained_from_unit_death') emp.xp_gain_scalar += val;
      const list = (unitRules[m.modifier_type] ??= []);
      list.push({
        tags: (m.tags && m.tags.length) ? m.tags : null,
        behavior: m.value_behavior || 'scalar',
        value: val
      });
      const key = m.value_behavior === 'additive' && /_point_restore_rate$/.test(m.modifier_type)
        ? m.modifier_type + '_flat' : m.modifier_type;
      const tags = (m.tags && m.tags.length) ? m.tags : ['ALL'];
      for (const t of tags) {
        (unitByTag[t] ??= {})[key] = (unitByTag[t][key] || 0) + val;
      }
    }

    // Special research buff_providers (Asgard shield mitigation, Anubis, Wraith ZPM/pop, Goa'uld demolition, XP boosts)
    for (const sb of (rs.specialBuffs || [])) {
      let lvIdx = 0;
      for (const xl of (sb.extraLevels || [])) {
        if (hasPrereqsLocal(xl, completedTechsSet)) lvIdx++;
      }
      if (sb.kind === 'xp_boost') {
        emp.xp_gain_scalar += (sb.value || 0.2);
        continue;
      }
      for (const mit of (sb.mitigations || [])) {
        const v = evalSpec(mit.valSpec, lvIdx, 0);
        if (v > 0 && v < 0.95) {
          mitigations.push({
            unitTypes: sb.unitTypes || [],
            ships: sb.ships || [],
            shieldsOnly: !!mit.shieldsOnly,
            weaponTags: mit.weaponTags || [],
            value: v
          });
        }
      }
      for (const aug of (sb.augmentDmg || [])) {
        const v = evalSpec(aug.valSpec, lvIdx, 0);
        if (v > 0 && v <= 2.5) {
          augmentDmg.push({
            unitTypes: sb.unitTypes || [],
            ships: sb.ships || [],
            weaponTags: aug.weaponTags || [],
            targetTypes: aug.targetTypes || [],
            vsShieldsOnly: !!aug.vsShieldsOnly,
            value: v
          });
        }
      }
      for (const um of (sb.unitMods || [])) {
        const v = evalSpec(um.valSpec, lvIdx, 0);
        if (v) {
          if (um.type === 'experience_gained_from_unit_death') emp.xp_gain_scalar += v;
          else specialUnitMods.push({ unitTypes: sb.unitTypes || [], ships: sb.ships || [], type: um.type, behavior: um.behavior, value: v });
        }
      }
      for (const wm of (sb.weaponMods || [])) {
        const v = evalSpec(wm.valSpec, lvIdx, 0);
        if (v) specialWeaponMods.push({ unitTypes: sb.unitTypes || [], ships: sb.ships || [], type: wm.type, behavior: wm.behavior, value: v, tags: wm.tags || [] });
      }
    }

    for (const m of (rs.empireMods || [])) {
      const val = m.value || 0;
      if (m.modifier_type === 'max_supply') {
        if (m.value_behavior === 'scalar') emp.max_supply_scalar += val;
        else emp.max_supply_add += val;
      } else if (m.modifier_type in emp) {
        emp[m.modifier_type] += val;
      }
    }

    for (const m of (rs.planetMods || [])) {
      const val = m.value || 0;
      const mt = m.modifier_type;
      if (mt === 'commerce_track_credit_income_rate') emp.commerce_credits_rate += val;
      else if (mt === 'commerce_track_credit_income_rate_per_population') emp.commerce_credits_per_pop_rate += val;
      else if (mt === 'mining_track_metal_income_rate') emp.mining_metal_rate += val;
      else if (mt === 'mining_track_metal_income_rate_per_population') emp.mining_metal_per_pop_rate += val;
      else if (mt === 'mining_track_crystal_income_rate') emp.mining_crystal_rate += val;
      else if (mt === 'mining_track_crystal_income_rate_per_population') emp.mining_crystal_per_pop_rate += val;
      else if (mt === 'orbital_extraction_metal_income_rate') emp.orbital_metal_rate += val;
      else if (mt === 'orbital_extraction_crystal_income_rate') emp.orbital_crystal_rate += val;
      else if (mt === 'factory_unit_build_time') emp.factory_build_time += val;
      else if (mt === 'factory_unit_build_price') emp.factory_build_price += val;
      else if (mt === 'structure_build_time') emp.structure_build_time += val;
      else if (mt === 'population_growth_rate') emp.pop_growth_rate += val;
      else if (mt === 'max_population_points') {
        if (m.value_behavior === 'scalar') emp.pop_max_scalar += val;
        else emp.pop_max_add += val;
      } else if (mt === 'max_civilian_structure_slots') emp.civ_slots_add += val;
      else if (mt === 'max_military_structure_slots') emp.mil_slots_add += val;
      else if (mt === 'max_planet_component_slots') emp.planet_item_slots_add += val;
      else if (mt === 'max_garrison_supply') emp.garrison_supply_add += val;
      else if (mt === 'bombing_population_damage_taken') emp.bombing_taken_scalar += val;
      else if (mt === 'health_points_restore_rate') emp.planet_hp_restore_rate += val;
    }

    for (const m of (rs.unitFactoryMods || [])) {
      if (m.modifier_type === 'build_time') emp.factory_build_time += (m.value || 0);
    }
    for (const m of (rs.exoticFactoryMods || [])) {
      if (m.modifier_type === 'build_time') emp.exotic_build_time += (m.value || 0);
    }
  }

  return {
    unitRules,
    weaponRules,
    wpnByTag,
    unitByTag,
    fleetByShip,
    burstTypes,
    mitigations,
    augmentDmg,
    specialUnitMods,
    specialWeaponMods,
    emp,
    unlocked: new Set(completedTechsSet)
  };
}

function matchesSpecialTarget(entry, unitDef) {
  if (entry.ships && entry.ships.length > 0 && !entry.ships.includes(unitDef.id)) return false;
  if (entry.unitTypes && entry.unitTypes.length > 0 && !entry.unitTypes.includes(unitDef.targetType) && !entry.unitTypes.includes(unitDef.kind)) return false;
  return true;
}

// Exact Sins II rule: each research modifier applies ONCE if tags match; additive and scalar sum separately!
export function getUnitModPair(mods, unitDef, key) {
  let add = 0, scalar = 0;
  const rules = mods.unitRules && mods.unitRules[key];
  if (rules) {
    const uTags = unitDef.tags || [];
    const uType = unitDef.targetType;
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (!r.tags || r.tags.some(t => uTags.includes(t) || t === uType)) {
        if (r.behavior === 'additive') add += r.value;
        else scalar += r.value;
      }
    }
  }
  const fleet = mods.fleetByShip && mods.fleetByShip[unitDef.id];
  if (fleet && fleet[key]) {
    if (key === 'armor_strength' || key === 'spell_power' || key === 'max_squadron_capacity') add += fleet[key];
    else scalar += fleet[key];
  }
  for (const sm of (mods.specialUnitMods || [])) {
    if (sm.type !== key || !matchesSpecialTarget(sm, unitDef)) continue;
    if (sm.behavior === 'additive') add += sm.value;
    else scalar += sm.value;
  }
  return { add, scalar };
}

export function getWeaponModPair(mods, unitDef, weapon, key) {
  let add = 0, scalar = 0;
  const rules = mods.weaponRules && mods.weaponRules[key];
  if (rules) {
    const wTags = weapon.tags || [];
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (!r.tags || r.tags.some(t => wTags.includes(t))) {
        if (r.behavior === 'additive') add += r.value;
        else scalar += r.value;
      }
    }
  }
  for (const sm of (mods.specialWeaponMods || [])) {
    if (sm.type !== key || !matchesSpecialTarget(sm, unitDef)) continue;
    if (sm.tags && sm.tags.length && !sm.tags.some(t => (weapon.tags || []).includes(t))) continue;
    if (sm.behavior === 'additive') add += sm.value;
    else scalar += sm.value;
  }
  return { add, scalar };
}

// Select highest-value unlocked ship/starbase/titan components compatible with unitDef
export function selectBestShipItems(factionData, unitDef, completedTechsSet, maxSlots) {
  if (!maxSlots || maxSlots <= 0) return [];
  const uTags = unitDef.tags || [];
  const reqWeapons = new Set((unitDef.weapons || []).filter(w => w.reqItem).map(w => w.reqItem));
  const candidates = [];
  for (const it of (factionData.shipItems || [])) {
    if (it.requiredUnitTags && it.requiredUnitTags.length > 0 && !it.requiredUnitTags.some(t => uTags.includes(t))) continue;
    if (!hasPrereqsLocal(it.prereqs, completedTechsSet)) continue;
    let score = 0;
    // Huge priority for Titan / Starbase weapon-unlocking components!
    if (reqWeapons.has(it.id)) score += 120;
    for (const m of (it.unitMods || [])) {
      const v = m.value || 0;
      if (m.modifier_type === 'max_hull_points' || m.modifier_type === 'max_shield_points' || m.modifier_type === 'max_armor_points') score += v * 120;
      else if (m.modifier_type === 'armor_strength') score += v * 0.8;
      else if (m.modifier_type === 'max_squadron_capacity') score += v * 35;
      else if (/_restore_rate$/.test(m.modifier_type)) score += v * 30;
      else if (m.modifier_type === 'spell_power') score += v * 0.6;
      else if (m.modifier_type === 'ability_cooldown_duration') score += Math.abs(v) * 40;
      else score += Math.abs(v) * 15;
    }
    for (const m of (it.weaponMods || [])) {
      const v = m.value || 0;
      if (m.modifier_type === 'damage') score += v * 160;
      else if (m.modifier_type === 'cooldown_duration') score += Math.abs(v) * 150;
      else if (m.modifier_type === 'range') score += v * 45;
      else score += Math.abs(v) * 20;
    }
    if (it.ability) score += 28;
    if (score <= 0) score = 5;
    candidates.push({ it, score });
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, maxSlots).map(c => c.it);
}

// Compute aggregated item modifiers + item IDs + item abilities from an array of unit_items or IDs
function aggregateEquippedItems(factionData, equippedItemsOrBonus) {
  const itemIds = new Set();
  const uAdd = {};
  const uScalar = {};
  const wAdd = {};
  const wScalar = {};
  const itemAbilities = [];

  if (!equippedItemsOrBonus) return { itemIds, uAdd, uScalar, wAdd, wScalar, itemAbilities };

  // Support legacy bonus object { hullMult, armorMult, shieldMult, armorStr, dmgMult }
  if (!Array.isArray(equippedItemsOrBonus)) {
    if (equippedItemsOrBonus.hullMult) uScalar.max_hull_points = equippedItemsOrBonus.hullMult;
    if (equippedItemsOrBonus.armorMult) uScalar.max_armor_points = equippedItemsOrBonus.armorMult;
    if (equippedItemsOrBonus.shieldMult) uScalar.max_shield_points = equippedItemsOrBonus.shieldMult;
    if (equippedItemsOrBonus.armorStr) uAdd.armor_strength = equippedItemsOrBonus.armorStr;
    if (equippedItemsOrBonus.dmgMult) wScalar.damage = equippedItemsOrBonus.dmgMult;
    return { itemIds, uAdd, uScalar, wAdd, wScalar, itemAbilities };
  }

  const byId = new Map((factionData.shipItems || []).map(x => [x.id, x]));
  for (const raw of equippedItemsOrBonus) {
    const it = typeof raw === 'string' ? byId.get(raw) : raw;
    if (!it) continue;
    itemIds.add(it.id);
    for (const m of (it.unitMods || [])) {
      const v = m.value || 0;
      if (m.value_behavior === 'additive') uAdd[m.modifier_type] = (uAdd[m.modifier_type] || 0) + v;
      else uScalar[m.modifier_type] = (uScalar[m.modifier_type] || 0) + v;
    }
    for (const m of (it.weaponMods || [])) {
      const v = m.value || 0;
      if (m.value_behavior === 'additive') wAdd[m.modifier_type] = (wAdd[m.modifier_type] || 0) + v;
      else wScalar[m.modifier_type] = (wScalar[m.modifier_type] || 0) + v;
    }
    if (it.ability) itemAbilities.push(it.ability);
  }
  return { itemIds, uAdd, uScalar, wAdd, wScalar, itemAbilities };
}

export function buildCombatUnitInstance(unitDef, factionData, mods, level = 1, equippedItemsOrBonus = null, side = 0, startX = 0, startY = 0, opts = {}) {
  const lvIdx = Math.max(0, Math.min(level - 1, unitDef.levels.length - 1));
  const lv = unitDef.levels[lvIdx];
  const amLv = unitDef.amLevels[Math.min(lvIdx, unitDef.amLevels.length - 1)]
    || { max: 0, regen: 0, spellPower: 0, wpnDmgBonus: 0, wpnCdBonus: 0, wpnRngBonus: 0, unitScalars: {} };
  const unlockedSet = mods.unlocked || new Set();
  const eq = aggregateEquippedItems(factionData, equippedItemsOrBonus);

  // Evaluate passive abilities for this unit (self-buffs, auras, on-damaged stackers, on-death harvest)
  const passiveSelfUnitAdd = {};
  const passiveSelfUnitScalar = {};
  const passiveSelfWpnAdd = {};
  const passiveSelfWpnScalar = {};
  const activePassiveAuras = [];
  const passiveMitigations = [];
  const passiveAugments = [];
  let onDamagedStacker = null;
  let onDeathRestore = null;

  const allPassives = [
    ...(unitDef.passiveAbilities || []),
    ...eq.itemAbilities.filter(a => a.isPassive)
  ];

  // Preliminary spell power before passive evaluation
  const spMod0 = getUnitModPair(mods, unitDef, 'spell_power');
  const baseSpellPower = (amLv.spellPower || 0) + spMod0.add + (eq.uAdd.spell_power || 0);

  if (opts.useAbilities !== false) {
    for (const pa of allPassives) {
      const abLv = abilityLevelForUnit(pa, level, unlockedSet);
      if (abLv < 0 || !pa.passive) continue;
      const sem = pa.passive;
      for (const um of (sem.unitMods || [])) {
        const v = evalSpec(um.valSpec, abLv, baseSpellPower);
        if (!v) continue;
        if (um.behavior === 'additive') passiveSelfUnitAdd[um.type] = (passiveSelfUnitAdd[um.type] || 0) + v;
        else passiveSelfUnitScalar[um.type] = (passiveSelfUnitScalar[um.type] || 0) + v;
      }
      for (const wm of (sem.weaponMods || [])) {
        const v = evalSpec(wm.valSpec, abLv, baseSpellPower);
        if (!v) continue;
        if (wm.behavior === 'additive') passiveSelfWpnAdd[wm.type] = (passiveSelfWpnAdd[wm.type] || 0) + v;
        else passiveSelfWpnScalar[wm.type] = (passiveSelfWpnScalar[wm.type] || 0) + v;
      }
      for (const mit of (sem.mitigations || [])) {
        const v = evalSpec(mit.valSpec, abLv, baseSpellPower);
        if (v > 0 && v < 0.9) passiveMitigations.push({ shieldsOnly: !!mit.shieldsOnly, weaponTags: mit.weaponTags || [], value: v });
      }
      for (const aug of (sem.augmentDmg || [])) {
        const v = evalSpec(aug.valSpec, abLv, baseSpellPower);
        if (v > 0 && v <= 2.5) passiveAugments.push({ weaponTags: aug.weaponTags || [], targetTypes: aug.targetTypes || [], vsShieldsOnly: !!aug.vsShieldsOnly, value: v });
      }
      if (sem.onDamagedStacks) {
        const st = sem.onDamagedStacks;
        let dmgPerStack = 0, dmgTakenPerStack = 0;
        for (const wm of (st.weaponMods || [])) if (wm.type === 'damage') dmgPerStack += evalSpec(wm.valSpec, abLv, baseSpellPower);
        for (const um of (st.unitMods || [])) if (um.type === 'damage_taken') dmgTakenPerStack += evalSpec(um.valSpec, abLv, baseSpellPower);
        const maxStacks = Math.max(1, Math.round(evalSpec(st.maxStacksSpec, abLv, baseSpellPower) || 10));
        const dur = Math.max(4, evalSpec(st.durationSpec, abLv, baseSpellPower) || 15);
        if (dmgPerStack || dmgTakenPerStack) {
          onDamagedStacker = { dmgPerStack, dmgTakenPerStack, maxStacks, duration: dur, stacks: 0, timer: 0 };
        }
      }
      if (sem.onDeathRestore) {
        onDeathRestore = {
          shieldPerSup: evalSpec(sem.onDeathRestore.shieldPerSupSpec, abLv, baseSpellPower),
          amPerSup: evalSpec(sem.onDeathRestore.amPerSupSpec, abLv, baseSpellPower),
          radius: evalSpec(sem.onDeathRestore.radiusSpec, abLv, baseSpellPower) || 6500
        };
      }
      // Periodic passive self/aura heals & aura child buffs (Odin Repair Field, Ori Origin Aura, Orbital Shield Regenerators)
      for (const rt of (sem.repairTicks || [])) {
        const rate = evalSpec(rt.valSpec, abLv, baseSpellPower);
        const interval = Math.max(1, evalSpec(rt.intervalSpec, abLv, baseSpellPower) || 1);
        const rad = evalSpec(rt.radiusSpec, abLv, baseSpellPower) || 5000;
        if (rate > 0) {
          activePassiveAuras.push({
            id: pa.id + '_rep',
            kind: 'aura_repair',
            own: rt.targetOwn === 'self' ? 'self' : 'friendly',
            radius: rad,
            perSec: rate / interval,
            transform: rt.valSpec.transform || null,
            affectType: rt.affectType,
            unitTypes: rt.unitTypes || []
          });
        }
      }
      for (const ac of (sem.auraChildren || [])) {
        const rad = evalSpec(ac.radiusSpec, abLv, baseSpellPower) || 5500;
        const c = ac.child;
        const modsObj = { dmg: 0, cd: 0, dmgTaken: 0, shieldRegenAdd: 0, shieldRegenScalar: 0, hullRegenAdd: 0, armorStrAdd: 0, speed: 0 };
        let any = false;
        for (const um of (c.unitMods || [])) {
          const v = evalSpec(um.valSpec, abLv, baseSpellPower);
          if (!v) continue;
          any = true;
          if (um.type === 'damage_taken') modsObj.dmgTaken += v;
          else if (um.type === 'shield_point_restore_rate') { if (um.behavior === 'additive') modsObj.shieldRegenAdd += v; else modsObj.shieldRegenScalar += v; }
          else if (um.type === 'hull_point_restore_rate') modsObj.hullRegenAdd += v;
          else if (um.type === 'armor_strength') modsObj.armorStrAdd += v;
          else if (um.type === 'max_linear_speed') modsObj.speed += v;
        }
        for (const wm of (c.weaponMods || [])) {
          const v = evalSpec(wm.valSpec, abLv, baseSpellPower);
          if (!v) continue;
          any = true;
          if (wm.type === 'damage') modsObj.dmg += v;
          else if (wm.type === 'cooldown_duration') modsObj.cd += v;
        }
        for (const rt of (c.repairTicks || [])) {
          const rate = evalSpec(rt.valSpec, abLv, baseSpellPower);
          const interval = Math.max(1, evalSpec(rt.intervalSpec, abLv, baseSpellPower) || 1);
          if (rate > 0) {
            activePassiveAuras.push({
              id: pa.id + '_crep',
              kind: 'aura_repair',
              own: ac.targetOwn === 'enemy' ? 'enemy' : 'friendly',
              radius: rad,
              perSec: rate / interval,
              transform: rt.valSpec.transform || null,
              affectType: rt.affectType,
              unitTypes: ac.unitTypes || []
            });
          }
        }
        if (any) {
          activePassiveAuras.push({
            id: pa.id + '_' + ac.targetOwn,
            kind: 'aura_mod',
            own: ac.targetOwn === 'enemy' ? 'enemy' : 'friendly',
            radius: rad,
            mods: modsObj,
            unitTypes: ac.unitTypes || []
          });
        }
      }
    }
  }

  const uStat = (key, base) => {
    const rm = getUnitModPair(mods, unitDef, key);
    const add = rm.add + (eq.uAdd[key] || 0) + (passiveSelfUnitAdd[key] || 0);
    const sc = rm.scalar + (eq.uScalar[key] || 0) + (amLv.unitScalars?.[key] || 0) + (passiveSelfUnitScalar[key] || 0);
    return (base + add) * Math.max(0.15, 1 + sc);
  };
  const uScalarSum = (key) => {
    const rm = getUnitModPair(mods, unitDef, key);
    return rm.scalar + (eq.uScalar[key] || 0) + (amLv.unitScalars?.[key] || 0) + (passiveSelfUnitScalar[key] || 0);
  };
  const uAddSum = (key) => {
    const rm = getUnitModPair(mods, unitDef, key);
    return rm.add + (eq.uAdd[key] || 0) + (passiveSelfUnitAdd[key] || 0);
  };

  const maxHull = Math.max(1, uStat('max_hull_points', lv.hull));
  const maxArmor = Math.max(0, uStat('max_armor_points', lv.armor));
  const maxShield = Math.max(0, uStat('max_shield_points', lv.shield));
  const armorStr = Math.max(0, lv.armorStr + uAddSum('armor_strength'));

  const regenOf = (pool, baseRate, combatScalar, floor) => {
    const rate = uStat(pool + '_point_restore_rate', baseRate);
    const cs = Math.max(floor, combatScalar + uAddSum(pool + '_point_restore_scalar_after_damage_taken') + uScalarSum(pool + '_point_restore_scalar_after_damage_taken'));
    return Math.max(0, rate * cs);
  };

  const speed = Math.max(0, uStat('max_linear_speed', unitDef.speed));
  const turnSpeed = Math.max(0.08, uStat('max_angular_speed', unitDef.turnSpeed || 0.45));
  const abCdMult = Math.max(0.35, 1 + uScalarSum('ability_cooldown_duration'));
  const abAmMult = Math.max(0.4, 1 + uScalarSum('ability_antimatter_cost'));
  const scBtMult = Math.max(0.4, 1 + uScalarSum('strikecraft_build_time'));
  const spellPower = Math.max(0, (amLv.spellPower || 0) + uAddSum('spell_power'));
  const maxAm = Math.max(0, uStat('max_antimatter', amLv.max));
  const amRegen = Math.max(0, uStat('antimatter_restore_rate', amLv.regen));

  // Research + passive damage mitigations & damage augmentations for this specific unit
  const unitMitigations = [...passiveMitigations];
  for (const mit of (mods.mitigations || [])) {
    if (matchesSpecialTarget(mit, unitDef)) unitMitigations.push(mit);
  }
  const unitAugments = [...passiveAugments];
  for (const aug of (mods.augmentDmg || [])) {
    if (matchesSpecialTarget(aug, unitDef)) unitAugments.push(aug);
  }

  // Build effective weapons (respecting research gates AND equipped-item gates!)
  const weapons = [];
  let maxRange = 0;
  let pdDps = 0;
  let pdRange = 0;
  let bombDps = 0;
  let totalEstDps = 0;

  for (const w of unitDef.weapons) {
    if (w.reqItem && !eq.itemIds.has(w.reqItem)) continue;
    if (w.gate && !hasPrereqsLocal(w.gate, unlockedSet)) continue;
    if (w.isBombing) {
      const bMult = Math.max(0.2, 1 + (mods.emp?.bomb_dmg_scalar || 0)) / Math.max(0.45, 1 + (mods.emp?.bomb_cd_scalar || 0));
      bombDps += w.bombDps * w.count * bMult;
      continue;
    }

    const dm = getWeaponModPair(mods, unitDef, w, 'damage');
    const cm = getWeaponModPair(mods, unitDef, w, 'cooldown_duration');
    const rm = getWeaponModPair(mods, unitDef, w, 'range');
    const bm = getWeaponModPair(mods, unitDef, w, 'bypass_shields_chance');
    const tm = getWeaponModPair(mods, unitDef, w, 'tracking_speed');

    const dmgMult = Math.max(0.2, 1 + dm.scalar + (amLv.wpnDmgBonus || 0) + (eq.wScalar.damage || 0) + (passiveSelfWpnScalar.damage || 0));
    const cdMult = Math.max(0.4, 1 + cm.scalar + (amLv.wpnCdBonus || 0) + (eq.wScalar.cooldown_duration || 0) + (passiveSelfWpnScalar.cooldown_duration || 0));
    const rngMult = Math.max(0.5, 1 + rm.scalar + (amLv.wpnRngBonus || 0) + (eq.wScalar.range || 0) + (passiveSelfWpnScalar.range || 0));
    const effCd = Math.max(0.2, w.cooldown * cdMult);
    const effDps = (w.dmgPerCycle * w.count * dmgMult) / effCd;
    const effRange = w.range * rngMult;
    const effBypass = Math.min(1, Math.max(0, w.bypassShields + bm.add + bm.scalar + (eq.wAdd.bypass_shields_chance || 0) + (eq.wScalar.bypass_shields_chance || 0)));

    if (w.isPD) {
      pdDps += effDps;
      if (effRange > pdRange) pdRange = effRange;
    }

    weapons.push({
      id: w.id,
      tags: w.tags || [],
      dps: effDps,
      pen: w.penetration,
      range: effRange,
      bypass: effBypass,
      damageAffectType: w.damageAffectType || 'hull_and_armor_and_shields',
      isMissile: w.isMissile,
      isDrone: !!w.isDrone,
      isPD: !!w.isPD,
      yawSpan: w.yawSpan || 360,
      azimuthRad: w.azimuthRad || 0,
      yawSpeed: (w.yawSpeed || 60) * (1 + tm.scalar + (eq.wScalar.tracking_speed || 0)),
      torpHpPerSec: w.isMissile ? (Math.max(18, w.torpHp || (w.isDrone ? 55 : 28)) * w.burstCount * w.count) / effCd : 0,
      torpSpeed: w.torpSpeed || 1200,
      validTargets: w.validTargets || null
    });

    totalEstDps += w.isPD ? effDps * 0.5 : effDps;
    if (effRange > maxRange) maxRange = effRange;
  }

  // Carrier squadrons: exact per-level + research + item max_squadron_capacity, respecting carrierKinds & strikecraft unit modifiers!
  const squadrons = [];
  const baseLevelCap = (unitDef.squads && unitDef.squads.length > 0)
    ? (unitDef.squads[Math.min(lvIdx, unitDef.squads.length - 1)] ?? unitDef.squadCap)
    : unitDef.squadCap;
  const bonusSquadCap = Math.round(uAddSum('max_squadron_capacity'));
  const effSquadCap = (unitDef.squadCap > 0 || (unitDef.carrierKinds && unitDef.carrierKinds.length > 0) || bonusSquadCap > 0)
    ? Math.max(0, baseLevelCap + bonusSquadCap) : 0;

  if (opts.useStrikecraft !== false && effSquadCap > 0 && factionData.strikecraft.length > 0) {
    const allowedKinds = (unitDef.carrierKinds && unitDef.carrierKinds.length > 0) ? new Set(unitDef.carrierKinds) : null;
    const availSc = factionData.strikecraft.filter(s =>
      (!allowedKinds || allowedKinds.has(s.strikecraft?.kind)) && hasPrereqsLocal(s.prereqs, unlockedSet)
    );
    const poolSc = availSc.length ? availSc : factionData.strikecraft;
    const bombers = poolSc.filter(s => s.strikecraft && (s.strikecraft.kind === 'bomber' || /strike|bomber/i.test(s.id)));
    const fighters = poolSc.filter(s => !bombers.includes(s));

    for (let i = 0; i < effSquadCap; i++) {
      let scDef;
      if (bombers.length && fighters.length) {
        scDef = (i % 5 < 3) ? bombers[i % bombers.length] : fighters[i % fighters.length];
      } else {
        scDef = poolSc[i % poolSc.length];
      }
      const sz = scDef.strikecraft ? scDef.strikecraft.squadronSize : 1;
      const scLv = scDef.levels[0];
      const scHullM = getUnitModPair(mods, scDef, 'max_hull_points');
      const scArmM = getUnitModPair(mods, scDef, 'max_armor_points');
      const scShM = getUnitModPair(mods, scDef, 'max_shield_points');
      const scArmStr = scLv.armorStr + getUnitModPair(mods, scDef, 'armor_strength').add;
      const scHull = (scLv.hull + scHullM.add) * (1 + scHullM.scalar);
      const scArm = (scLv.armor + scArmM.add) * (1 + scArmM.scalar);
      const scSh = (scLv.shield + scShM.add) * (1 + scShM.scalar);
      const scEhp = (scHull + scArm * (1 + scArmStr / 100) + scSh) * sz;
      const scSpeed = Math.max(600, (scDef.speed || 1200) * (1 + getUnitModPair(mods, scDef, 'max_linear_speed').scalar));

      let scDps = 0, scPen = 0, scBypass = 0;
      const scTags = new Set();
      for (const sw of scDef.weapons) {
        if (sw.isBombing) continue;
        const dm = getWeaponModPair(mods, scDef, sw, 'damage');
        const cm = getWeaponModPair(mods, scDef, sw, 'cooldown_duration');
        const d = (sw.baseDps * sw.count * sz * Math.max(0.2, 1 + dm.scalar)) / Math.max(0.45, 1 + cm.scalar);
        scDps += d;
        scPen += d * sw.penetration;
        scBypass += d * sw.bypassShields;
        for (const t of (sw.tags || [])) scTags.add(t);
      }
      if (scDps > 0) { scPen /= scDps; scBypass /= scDps; }
      const isBomber = bombers.includes(scDef) && !(fighters.includes(scDef));
      squadrons.push({
        uid: scDef.id,
        kind: isBomber ? 'bomber' : 'interceptor',
        hp: scEhp,
        maxHp: scEhp,
        durability: scDef.durability || 0,
        speed: scSpeed,
        flightTimer: 0, // set at battle start from startDistance / speed
        rebuildTime: (scDef.strikecraft ? scDef.strikecraft.buildTime : 35) * scBtMult,
        rebuildTimer: 0,
        dps: scDps,
        pen: scPen,
        bypass: scBypass,
        tags: [...scTags]
      });
      totalEstDps += scDps * 0.8;
    }
  }

  // Active abilities (ship + equipped items), scaled to actual unit level & spell power!
  const abilities = [];
  if (opts.useAbilities !== false) {
    const allActive = [
      ...(unitDef.abilities || []),
      ...eq.itemAbilities.filter(a => !a.isPassive)
    ];
    for (const ab of allActive) {
      const abLv = abilityLevelForUnit(ab, level, unlockedSet);
      if (abLv < 0) continue;
      const cd = Math.max(6, (evalSpec(ab.cdSpec, abLv, 0) || ab.cooldown || 40) * abCdMult);
      const am = Math.max(0, (evalSpec(ab.amSpec, abLv, 0) || 0) * abAmMult);
      const range = Math.max(3000, evalSpec(ab.rangeSpec, abLv, 0) || 6500);
      abilities.push({
        ab,
        abLv,
        spellPower,
        effCd: cd,
        amCost: am,
        range,
        cdLeft: Math.min(6, cd * 0.15)
      });
    }
  }

  // Dominant broadside preference (if >50% of DPS is port/starboard fixed arcs, ship angles broadside!)
  let forwardDps = 0, broadsideDps = 0;
  for (const w of weapons) {
    if (w.yawSpan >= 240) continue;
    const absAz = Math.abs(Math.sin(w.azimuthRad));
    if (absAz > 0.65) broadsideDps += w.dps;
    else forwardDps += w.dps;
  }
  const preferBroadside = broadsideDps > forwardDps * 1.35 && broadsideDps > totalEstDps * 0.3;

  return {
    uid: unitDef.id,
    targetType: unitDef.targetType,
    role: unitDef.role,
    kind: unitDef.kind || null,
    durability: unitDef.durability || 0,
    isStructure: unitDef.role === 'starbase' || unitDef.role === 'defense' || unitDef.role === 'inhibitor' || unitDef.role === 'repair_bay',
    isInhibitor: unitDef.role === 'inhibitor',
    isRepairBay: unitDef.role === 'repair_bay',
    supply: unitDef.supply,
    level,
    side,
    x: startX,
    y: startY,
    angle: side === 0 ? 0 : Math.PI,
    speed,
    turnSpeed,
    preferBroadside,
    hyperCharge: Math.max(1, (unitDef.hyperCharge || 8) * Math.max(0.2, 1 + uScalarSum('hyperspace_charge_time'))),
    hull: maxHull, maxHull,
    armor: maxArmor, maxArmor, armorStr,
    shield: maxShield, maxShield,
    hullRegen: regenOf('hull', lv.hullRegen, lv.hullCombatScalar, 0.08),
    armorRegen: regenOf('armor', lv.armorRegen, lv.armorCombatScalar, 0.08),
    shieldRegen: regenOf('shield', lv.shieldRegen, lv.shieldCombatScalar, 0.12),
    burstPct: mods.burstTypes?.has(unitDef.targetType)
      ? Math.min(1, lv.burstPct * (1 + uScalarSum('shield_burst_restore_points'))) : 0,
    burstCd: Math.max(5, (lv.burstCd || 30) * Math.max(0.3, 1 + uScalarSum('shield_burst_restore_cooldown_duration'))),
    burstCdLeft: 0,
    weapons,
    maxRange: maxRange || 5000,
    rangeIndex: unitDef.rangeIndex || null,
    pdDps,
    pdRange: pdRange || 3800,
    pdRemaining: pdDps,
    bombDps,
    totalEstDps,
    squadrons,
    am: maxAm, maxAm, amRegen,
    abilities,
    passiveAuras: activePassiveAuras,
    mitigations: unitMitigations,
    augments: unitAugments,
    onDamagedStacker,
    onDeathRestore,
    tempBuffs: new Map(), // buffKey -> { left, dmg, cd, range, dmgTaken, armorStrAdd, speed, evasion, disableWeapons, dot, hot, mitigations }
    // Cached effective temp modifiers recomputed once per second
    effDmgMult: 1,
    effCdMult: 1,
    effRngMult: 1,
    effDmgTakenMult: 1,
    effArmorStrAdd: 0,
    effSpeedMult: 1,
    effEvasion: 0,
    weaponsDisabled: false,
    retreating: false,
    retreatTimer: 0,
    alive: true,
    escaped: false,
    dmgDealt: 0,
    scDmgDealt: 0,
    abDmgDealt: 0,
    abHealDone: 0,
    dmgTaken: 0,
    kills: 0
  };
}

function normAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function applyDamageToUnit(target, rawDmg, pen, bypass, optsOrPdMit = 0, legacyIsMissile = false) {
  if (!target.alive || rawDmg <= 0) return 0;

  let dmg = rawDmg;
  let weaponTags = null;
  let affectType = 'hull_and_armor_and_shields';
  let attacker = null;

  if (typeof optsOrPdMit === 'number') {
    // Legacy signature: applyDamageToUnit(target, rawDmg, pen, bypass, pdMit, isMissile)
    if (legacyIsMissile && optsOrPdMit > 0) dmg *= (1 - optsOrPdMit);
  } else if (optsOrPdMit && typeof optsOrPdMit === 'object') {
    weaponTags = optsOrPdMit.weaponTags || null;
    affectType = optsOrPdMit.affectType || 'hull_and_armor_and_shields';
    attacker = optsOrPdMit.attacker || null;
  }

  // Evasion / cloak damage reduction
  if (target.effEvasion > 0) dmg *= (1 - Math.min(0.65, target.effEvasion));

  // Attacker research/passive augmentations (Anubis plasma overcharge vs shields, Goa'uld plasma bomb vs starbase/titan)
  if (attacker && attacker.augments && attacker.augments.length > 0) {
    let augBonus = 0;
    for (const aug of attacker.augments) {
      if (aug.weaponTags && aug.weaponTags.length > 0 && (!weaponTags || !aug.weaponTags.some(t => weaponTags.includes(t)))) continue;
      if (aug.targetTypes && aug.targetTypes.length > 0 && !aug.targetTypes.includes(target.targetType) && !aug.targetTypes.includes(target.role)) continue;
      if (aug.vsShieldsOnly && target.shield <= 0) continue;
      augBonus += aug.value;
    }
    if (augBonus > 0) dmg *= (1 + augBonus);
  }

  // Temp damage_taken debuffs/buffs (e.g. sgr90_asgard_frigate_light -6% damage taken)
  if (target.effDmgTakenMult !== 1) dmg *= Math.max(0.25, target.effDmgTakenMult);

  // Exact Sins II durability vs penetration multiplier (affects shields, armor, and hull equally)
  dmg *= 100 / (100 + Math.max(0, (target.durability || 0) - pen));
  if (dmg <= 0) return 0;

  // Target research/passive/temp mitigations (Asgard shield mitigation 14-38%, Anubis vs ion/beam, Wraith ZPM energy resistance, active shield projection)
  let shieldMit = 0;
  let allMit = 0;
  const checkMit = (mit) => {
    if (mit.weaponTags && mit.weaponTags.length > 0 && (!weaponTags || !mit.weaponTags.some(t => weaponTags.includes(t)))) return;
    if (mit.shieldsOnly) {
      if (target.shield > 0) shieldMit = 1 - (1 - shieldMit) * (1 - mit.value);
    } else {
      allMit = 1 - (1 - allMit) * (1 - mit.value);
    }
  };
  if (target.mitigations && target.mitigations.length > 0) {
    for (const mit of target.mitigations) checkMit(mit);
  }
  if (target.tempBuffs && target.tempBuffs.size > 0) {
    for (const b of target.tempBuffs.values()) {
      if (b.mitigations && b.mitigations.length > 0) {
        for (const mit of b.mitigations) checkMit(mit);
      }
    }
  }
  if (allMit > 0) dmg *= (1 - Math.min(0.75, allMit));

  let dealt = 0;
  const hullOnly = affectType === 'hull_only';
  const bypassDmg = hullOnly ? dmg : dmg * bypass;
  let normalDmg = hullOnly ? 0 : dmg - bypassDmg;

  // 1. Shield absorption (with shield-specific mitigation like Asgard / Anubis shields)
  if (normalDmg > 0 && target.shield > 0) {
    const effShieldDmg = shieldMit > 0 ? normalDmg * (1 - Math.min(0.75, shieldMit)) : normalDmg;
    if (effShieldDmg <= target.shield) {
      target.shield -= effShieldDmg;
      dealt += effShieldDmg;
      normalDmg = 0;
    } else {
      const usedFrac = target.shield / Math.max(1e-6, effShieldDmg);
      dealt += target.shield;
      target.shield = 0;
      normalDmg *= (1 - usedFrac);
      // Trigger shield burst restore when shields break
      if (target.burstPct > 0 && target.burstCdLeft <= 0) {
        target.shield = target.maxShield * target.burstPct;
        target.burstCdLeft = target.burstCd;
      }
    }
  }

  // 2. Armor (exact Sins II armor strength reduction)
  let toArmorHull = normalDmg + bypassDmg;
  if (!hullOnly && toArmorHull > 0 && target.armor > 0) {
    const effArmStr = Math.max(0, target.armorStr + (target.effArmorStrAdd || 0));
    const armMult = 100 / (100 + effArmStr);
    const effDmg = toArmorHull * armMult;
    if (effDmg <= target.armor) {
      target.armor -= effDmg;
      dealt += effDmg;
      toArmorHull = 0;
    } else {
      const usedFraction = target.armor / effDmg;
      dealt += target.armor;
      target.armor = 0;
      toArmorHull *= (1 - usedFraction);
    }
  }

  // 3. Hull
  if (toArmorHull > 0) {
    const h = Math.min(target.hull, toArmorHull);
    target.hull -= h;
    dealt += h;
    if (target.hull <= 0.01) {
      target.hull = 0;
      target.alive = false;
    }
  }

  target.dmgTaken += dealt;

  // On-damaged stacker (e.g., Ori Sacred Shield, Ancient Energy Absorptive Shield)
  if (dealt > 0 && target.alive && target.onDamagedStacker) {
    const st = target.onDamagedStacker;
    if (st.stacks < st.maxStacks) st.stacks++;
    st.timer = st.duration;
  }

  return dealt;
}

function dist2D(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function pickTarget(attacker, enemies, rng) {
  let best = null;
  let bestScore = -1e9;
  const n = enemies.length;
  const step = n > 14 ? Math.max(1, Math.floor(n / 12)) : 1;
  const offset = n > 14 ? Math.floor(rng() * step) : 0;

  for (let i = offset; i < n; i += step) {
    const e = enemies[i];
    if (!e.alive || e.escaped) continue;
    const dist = dist2D(attacker, e);
    let score = -dist * 0.00055;

    // Focus-fire preference on damaged units (Lanchester realism)
    const hpFrac = (e.hull + e.armor + e.shield) / Math.max(1, e.maxHull + e.maxArmor + e.maxShield);
    score += (1 - hpFrac) * 2.4;

    const heavyAttacker = attacker.role === 'titan' || attacker.role === 'capital' || attacker.role === 'superheavy' || attacker.role === 'starbase';
    const heavyTarget = e.role === 'titan' || e.role === 'capital' || e.role === 'superheavy' || e.role === 'starbase';
    if (heavyAttacker && heavyTarget) score += 1.2;
    if (!heavyAttacker && !heavyTarget) score += 0.8;
    if (e.isInhibitor) score += 0.6;
    if (dist <= attacker.maxRange * attacker.effRngMult) score += 3.0;
    if (e.effEvasion > 0.3) score -= 1.2; // cloaked ships are harder to focus

    if (score > bestScore) { bestScore = score; best = e; }
  }
  return best;
}

function applyRepair(target, points, affectType, transform, caster, stats, side) {
  if (!target.alive || target.escaped || points <= 0) return 0;
  let done = 0;
  const addPool = (pool, max, amt) => {
    const a = Math.min(max - target[pool], Math.max(0, amt));
    if (a > 0) { target[pool] += a; done += a; }
  };
  if (transform === 'per_max_shield_points') {
    addPool('shield', target.maxShield, points * target.maxShield);
  } else if (transform === 'per_max_hull_points') {
    addPool('hull', target.maxHull, points * target.maxHull);
  } else if (transform === 'per_max_armor_points') {
    addPool('armor', target.maxArmor, points * target.maxArmor);
  } else if (affectType === 'shields_only') {
    addPool('shield', target.maxShield, points);
  } else if (affectType === 'armor_only') {
    addPool('armor', target.maxArmor, points);
  } else if (affectType === 'hull_only') {
    addPool('hull', target.maxHull, points);
  } else if (affectType === 'hull_and_armor_only') {
    const hNeed = target.maxHull - target.hull;
    const aNeed = target.maxArmor - target.armor;
    const tot = hNeed + aNeed;
    if (tot > 0) {
      addPool('hull', target.maxHull, points * (hNeed / tot));
      addPool('armor', target.maxArmor, points * (aNeed / tot));
    }
  } else {
    // hull_and_armor_and_shields
    const sNeed = target.maxShield - target.shield;
    const hNeed = target.maxHull - target.hull;
    const aNeed = target.maxArmor - target.armor;
    const tot = sNeed + hNeed + aNeed;
    if (tot > 0) {
      addPool('shield', target.maxShield, points * (sNeed / tot));
      addPool('hull', target.maxHull, points * (hNeed / tot));
      addPool('armor', target.maxArmor, points * (aNeed / tot));
    }
  }
  if (done > 0) {
    caster.abHealDone += done;
    stats.abHeal[side] += done;
  }
  return done;
}

function needScore(f, affectType, transform) {
  if (!f.alive || f.escaped) return 0;
  if (transform === 'per_max_shield_points' || affectType === 'shields_only') {
    return f.maxShield > 0 ? 1 - f.shield / f.maxShield : 0;
  }
  if (transform === 'per_max_armor_points' || affectType === 'armor_only') {
    return f.maxArmor > 0 ? 1 - f.armor / f.maxArmor : 0;
  }
  if (transform === 'per_max_hull_points' || affectType === 'hull_only') {
    return 1 - f.hull / f.maxHull;
  }
  return (1 - f.hull / f.maxHull) + (f.maxArmor > 0 ? 0.8 * (1 - f.armor / f.maxArmor) : 0);
}

function handleUnitDeath(victim, killer, side, friendsOfKiller, stats) {
  if (!victim || victim.alive) return;
  stats.kills[side]++;
  stats.supplyLost[1 - side] += victim.supply;
  if (killer) killer.kills++;
  // Passive on-death harvest (e.g., Anubis Reaping)
  for (const f of friendsOfKiller) {
    if (!f.alive || f.escaped || !f.onDeathRestore) continue;
    if (dist2D(f, victim) <= f.onDeathRestore.radius) {
      const sh = f.onDeathRestore.shieldPerSup * Math.max(1, victim.supply);
      const am = f.onDeathRestore.amPerSup * Math.max(1, victim.supply);
      if (sh > 0 && f.maxShield > 0) {
        const add = Math.min(f.maxShield - f.shield, sh);
        f.shield += add;
        f.abHealDone += add;
        stats.abHeal[side] += add;
      }
      if (am > 0 && f.maxAm > 0) f.am = Math.min(f.maxAm, f.am + am);
    }
  }
}

function applyStructuredBuffToTargets(buffSem, targets, abId, abLv, sp, caster, side, friends, stats) {
  let applied = 0;
  const dur = Math.max(3, evalSpec(buffSem.durationSpec, abLv, sp) || 12);

  // Summarize stat mods from buff_unit_modifiers + buff_weapon_modifiers
  let dmg = 0, cd = 0, range = 0, dmgTaken = 0, armorStrAdd = 0, speed = 0, evasion = 0, disableWeapons = false;
  for (const wm of (buffSem.weaponMods || [])) {
    const v = evalSpec(wm.valSpec, abLv, sp);
    if (wm.type === 'damage') dmg += v;
    else if (wm.type === 'cooldown_duration') cd += v;
    else if (wm.type === 'range') range += v;
  }
  for (const um of (buffSem.unitMods || [])) {
    const v = evalSpec(um.valSpec, abLv, sp);
    if (um.type === 'damage_taken') dmgTaken += v;
    else if (um.type === 'armor_strength') armorStrAdd += v;
    else if (um.type === 'max_linear_speed') speed += v;
  }
  for (const mut of (buffSem.mutations || [])) {
    if (/stealth|cloak|phase_out/i.test(mut)) evasion = Math.max(evasion, 0.55);
    if (/invulnerable/i.test(mut)) dmgTaken = Math.min(dmgTaken, -0.85);
    if (/disable_weapons/i.test(mut)) disableWeapons = true;
  }

  // Periodic damage & repair ticks inside buff
  let dotPerSec = 0, dotPen = 400, dotAffect = 'hull_and_armor_and_shields';
  let instantDmg = 0;
  for (const dt of (buffSem.damageTicks || [])) {
    const v = evalSpec(dt.dmgSpec, abLv, sp);
    const p = evalSpec(dt.penSpec, abLv, 0) || 400;
    if (!v || v <= 0) continue;
    if (!dt.intervalSpec) {
      instantDmg += v;
      dotPen = p;
      dotAffect = dt.affectType;
    } else {
      const iv = Math.max(1, evalSpec(dt.intervalSpec, abLv, 0) || 1);
      dotPerSec += v / iv;
      dotPen = p;
      dotAffect = dt.affectType;
    }
  }
  for (const torp of (buffSem.torpedoes || [])) {
    const v = evalSpec(torp.dmgSpec, abLv, sp);
    const cnt = Math.max(1, Math.min(8, Math.round(evalSpec(torp.countSpec, abLv, 0) || 1)));
    if (v > 0) instantDmg += Math.min(2400, v * Math.min(2.5, cnt * 0.45));
  }

  const hotSpecs = [];
  let instantRep = [];
  for (const rt of (buffSem.repairTicks || [])) {
    const v = evalSpec(rt.valSpec, abLv, sp);
    if (!v || v <= 0) continue;
    if (!rt.intervalSpec) {
      instantRep.push({ val: v, affectType: rt.affectType, transform: rt.valSpec.transform });
    } else {
      const iv = Math.max(1, evalSpec(rt.intervalSpec, abLv, 0) || 1);
      const cnt = rt.execCountSpec ? Math.round(evalSpec(rt.execCountSpec, abLv, sp)) : 0;
      hotSpecs.push({
        perSec: v / iv,
        affectType: rt.affectType,
        transform: rt.valSpec.transform,
        dur: cnt > 1 ? Math.max(dur, cnt * iv) : dur
      });
    }
  }

  const mitList = [];
  for (const mit of (buffSem.mitigations || [])) {
    const v = evalSpec(mit.valSpec, abLv, sp);
    if (v > 0 && v < 0.9) mitList.push({ shieldsOnly: !!mit.shieldsOnly, weaponTags: mit.weaponTags || [], value: v });
  }

  for (const tgt of targets) {
    if (!tgt.alive || tgt.escaped) continue;
    applied++;

    if (instantDmg > 0) {
      const wasAlive = tgt.alive;
      const d = applyDamageToUnit(tgt, Math.min(3500, instantDmg), dotPen, 0.12, { affectType: dotAffect, attacker: caster });
      caster.abDmgDealt += d;
      stats.abDmg[side] += d;
      if (wasAlive && !tgt.alive) handleUnitDeath(tgt, caster, side, friends, stats);
    }

    for (const ir of instantRep) {
      applyRepair(tgt, ir.val, ir.affectType, ir.transform, caster, stats, side);
    }

    for (const ad of (buffSem.amDrain || [])) {
      const v = evalSpec(ad.valSpec, abLv, sp);
      if (v > 0) tgt.am = Math.max(0, tgt.am - v);
    }
    for (const ar of (buffSem.amRestore || [])) {
      const v = evalSpec(ar.valSpec, abLv, sp);
      if (v > 0) tgt.am = Math.min(tgt.maxAm, tgt.am + v);
    }

    const hasOngoing = dmg || cd || range || dmgTaken || armorStrAdd || speed || evasion || disableWeapons || dotPerSec || hotSpecs.length || mitList.length;
    if (hasOngoing && tgt.alive) {
      const maxDur = Math.max(dur, ...hotSpecs.map(h => h.dur));
      tgt.tempBuffs.set(abId + ':' + buffSem.id, {
        left: Math.min(45, Math.max(2, Math.round(maxDur))),
        dmg, cd, range, dmgTaken, armorStrAdd, speed, evasion, disableWeapons,
        dotPerSec, dotPen, dotAffect,
        hotSpecs,
        mitigations: mitList,
        caster,
        side
      });
    }
  }
  return applied > 0;
}

function executeActiveAbility(entry, caster, target, friends, enemies, stats, side) {
  const { ab, abLv, spellPower: sp } = entry;
  let used = false;

  // 1. Direct damage operators
  for (const dd of (ab.directDamage || [])) {
    const val = evalSpec(dd.dmgSpec, abLv, sp);
    if (val <= 0) continue;
    const pen = evalSpec(dd.penSpec, abLv, 0) || 450;
    if (dd.isArea) {
      const rad = Math.max(1500, evalSpec(dd.radiusSpec, abLv, sp) || 2500);
      let hits = 0;
      for (const e of enemies) {
        if (!e.alive || e.escaped) continue;
        if (dist2D(e, target) <= rad) {
          const wasAlive = e.alive;
          const d = applyDamageToUnit(e, Math.min(3500, val), pen, 0.12, { affectType: dd.affectType, attacker: caster });
          caster.abDmgDealt += d;
          stats.abDmg[side] += d;
          if (wasAlive && !e.alive) handleUnitDeath(e, caster, side, friends, stats);
          if (++hits >= 6) break;
        }
      }
      if (hits > 0) used = true;
    } else if (target && target.alive) {
      const wasAlive = target.alive;
      const d = applyDamageToUnit(target, Math.min(3500, val), pen, 0.1, { affectType: dd.affectType, attacker: caster });
      caster.abDmgDealt += d;
      stats.abDmg[side] += d;
      if (wasAlive && !target.alive) handleUnitDeath(target, caster, side, friends, stats);
      used = true;
    }
  }

  // 2. Direct repair operators
  for (const dr of (ab.directRepair || [])) {
    const val = evalSpec(dr.valSpec, abLv, sp);
    if (val <= 0) continue;
    const rad = evalSpec(dr.radiusSpec, abLv, sp) || entry.range || 5500;
    let cands = dr.isArea
      ? friends.filter(f => f.alive && !f.escaped && dist2D(f, caster) <= rad && (!dr.unitTypes.length || dr.unitTypes.includes(f.targetType)))
      : dr.targeted
        ? friends.filter(f => f.alive && !f.escaped && f !== caster && dist2D(f, caster) <= entry.range && (!dr.unitTypes.length || dr.unitTypes.includes(f.targetType)))
        : [caster];
    cands = cands.filter(f => needScore(f, dr.affectType, dr.valSpec.transform) > 0.1);
    if (!cands.length) continue;
    if (dr.targeted && !dr.isArea) {
      cands.sort((a, b) => needScore(b, dr.affectType, dr.valSpec.transform) - needScore(a, dr.affectType, dr.valSpec.transform));
      cands = [cands[0]];
    } else if (cands.length > 5) {
      cands = cands.slice(0, 5);
    }
    for (const f of cands) {
      if (applyRepair(f, val, dr.affectType, dr.valSpec.transform, caster, stats, side) > 0) used = true;
    }
  }

  // 3. Direct AM drain / restore
  for (const ad of (ab.amDrain || [])) {
    const v = evalSpec(ad.valSpec, abLv, sp);
    if (v > 0 && target && target.maxAm > 0) { target.am = Math.max(0, target.am - v); used = true; }
  }
  for (const ar of (ab.amRestore || [])) {
    const v = evalSpec(ar.valSpec, abLv, sp);
    if (v > 0 && caster.am < caster.maxAm * 0.85) { caster.am = Math.min(caster.maxAm, caster.am + v); used = true; }
  }

  // 4. Applied buffs (covers all sgr90/sgr94 abilities, renewals, weapon/unit buffs, AoE debuffs, shield projection, etc.)
  for (const abf of (ab.appliedBuffs || [])) {
    const b = abf.buff;
    const isHealOnly = b.repairTicks.length > 0 && !b.damageTicks.length && !b.weaponMods.length && !b.unitMods.length && !b.mitigations.length;
    const rad = evalSpec(abf.radiusSpec, abLv, sp) || (abf.isArea ? 3500 : entry.range);

    let targets = [];
    if (abf.own === 'enemy') {
      if (abf.isArea) {
        targets = enemies.filter(e => e.alive && !e.escaped && dist2D(e, target) <= Math.max(1800, rad)).slice(0, 5);
      } else if (target && target.alive) {
        targets = [target];
      }
    } else if (abf.own === 'friendly') {
      let pool = friends.filter(f => f.alive && !f.escaped && dist2D(f, caster) <= Math.max(2500, rad) && (!abf.unitTypes.length || abf.unitTypes.includes(f.targetType)));
      if (isHealOnly) {
        const refRt = b.repairTicks[0];
        pool = pool.filter(f => needScore(f, refRt.affectType, refRt.valSpec.transform) > 0.12);
        if (!abf.isArea && pool.length > 1) {
          pool.sort((a, b2) => needScore(b2, refRt.affectType, refRt.valSpec.transform) - needScore(a, refRt.affectType, refRt.valSpec.transform));
          pool = [pool[0]];
        }
      } else if (!abf.isArea && pool.length > 1) {
        pool = [pool[0]];
      }
      targets = pool.slice(0, 6);
    } else {
      // Self buff (check if repair-only self-buff is actually needed)
      if (isHealOnly) {
        const refRt = b.repairTicks[0];
        if (needScore(caster, refRt.affectType, refRt.valSpec.transform) > 0.12) targets = [caster];
      } else {
        targets = [caster];
      }
    }

    if (targets.length && applyStructuredBuffToTargets(b, targets, ab.id, abLv, sp, caster, side, friends, stats)) {
      used = true;
    }

    // Aura children inside active buff (e.g. fleet-wide rally / AoE buff deployed on self)
    for (const ac of (b.auraChildren || [])) {
      const aRad = evalSpec(ac.radiusSpec, abLv, sp) || 4500;
      const aTargets = ac.targetOwn === 'enemy'
        ? enemies.filter(e => e.alive && !e.escaped && dist2D(e, caster) <= aRad).slice(0, 5)
        : friends.filter(f => f.alive && !f.escaped && dist2D(f, caster) <= aRad && (!ac.unitTypes.length || ac.unitTypes.includes(f.targetType))).slice(0, 6);
      if (aTargets.length && applyStructuredBuffToTargets(ac.child, aTargets, ab.id + '_a', abLv, sp, caster, side, friends, stats)) {
        used = true;
      }
    }
  }

  return used;
}

function recomputeUnitTempMods(u, friends, stats, side) {
  let dmg = 0, cd = 0, range = 0, dmgTaken = 0, armorStrAdd = 0, speed = 0, evasion = 0, disableWeapons = false;

  // On-damaged passive stacker decay
  if (u.onDamagedStacker && u.onDamagedStacker.stacks > 0) {
    const st = u.onDamagedStacker;
    dmg += st.dmgPerStack * st.stacks;
    dmgTaken += st.dmgTakenPerStack * st.stacks;
    if (--st.timer <= 0) st.stacks = 0;
  }

  for (const [k, b] of u.tempBuffs) {
    dmg += b.dmg || 0;
    cd += b.cd || 0;
    range += b.range || 0;
    dmgTaken += b.dmgTaken || 0;
    armorStrAdd += b.armorStrAdd || 0;
    speed += b.speed || 0;
    if (b.evasion > evasion) evasion = b.evasion;
    if (b.disableWeapons) disableWeapons = true;

    if (b.dotPerSec > 0 && u.alive) {
      const wasAlive = u.alive;
      const d = applyDamageToUnit(u, b.dotPerSec, b.dotPen || 400, 0.1, { affectType: b.dotAffect, attacker: b.caster });
      if (b.caster) b.caster.abDmgDealt += d;
      stats.abDmg[b.side] += d;
      if (wasAlive && !u.alive) handleUnitDeath(u, b.caster, b.side, friends, stats);
    }
    if (b.hotSpecs && b.hotSpecs.length && u.alive) {
      for (const h of b.hotSpecs) {
        applyRepair(u, h.perSec, h.affectType, h.transform, b.caster || u, stats, b.side);
      }
    }
    if (--b.left <= 0) u.tempBuffs.delete(k);
  }

  u.effDmgMult = Math.max(0.25, 1 + dmg);
  u.effCdMult = Math.max(0.4, 1 + cd);
  u.effRngMult = Math.max(0.5, 1 + range);
  u.effDmgTakenMult = Math.max(0.2, 1 + dmgTaken);
  u.effArmorStrAdd = armorStrAdd;
  u.effSpeedMult = Math.max(0.3, 1 + speed);
  u.effEvasion = Math.min(0.65, evasion);
  u.weaponsDisabled = disableWeapons;
}

function summarizeByUnit(units) {
  const map = new Map();
  for (const u of units) {
    let row = map.get(u.uid);
    if (!row) {
      row = { uid: u.uid, role: u.role, supply: u.supply, count: 0, survived: 0, escaped: 0, lost: 0, kills: 0, dmgGun: 0, dmgSc: 0, dmgAb: 0, healAb: 0, dmgTaken: 0 };
      map.set(u.uid, row);
    }
    row.count++;
    if (u.alive && !u.escaped) row.survived++;
    else if (u.alive && u.escaped) row.escaped++;
    else row.lost++;
    row.kills += u.kills || 0;
    row.dmgGun += Math.round(u.dmgDealt || 0);
    row.dmgSc += Math.round(u.scDmgDealt || 0);
    row.dmgAb += Math.round(u.abDmgDealt || 0);
    row.healAb += Math.round(u.abHealDone || 0);
    row.dmgTaken += Math.round(u.dmgTaken || 0);
  }
  return [...map.values()].sort((a, b) => (b.dmgGun + b.dmgSc + b.dmgAb) - (a.dmgGun + a.dmgSc + a.dmgAb));
}

/**
 * Resolves a 2D tactical gravity-well battle between sideA (attackers) and sideB (defenders).
 */
export function resolveTacticalBattle(unitsA, unitsB, opts = {}) {
  const maxSeconds = opts.maxSeconds || 240;
  const startDistance = opts.startDistance || 10000;
  const allowRetreatA = opts.allowRetreatA !== false;
  const allowRetreatB = opts.allowRetreatB !== false;
  const useFiringArcs = opts.useFiringArcs !== false;
  const recordTimeline = !!opts.recordTimeline;
  const rng = opts.rng || Math.random;

  // Realistic 2D formation spawn (frontline slightly forward, structures behind defenders)
  const placeSide = (list, side) => {
    const n = list.length;
    const spreadY = Math.min(2800, Math.max(400, n * 95));
    for (let i = 0; i < n; i++) {
      const u = list[i];
      const fracY = n > 1 ? (i / (n - 1)) - 0.5 : 0;
      const roleOff = u.isStructure ? 900 : (u.role === 'titan' || u.role === 'capital' || u.role === 'superheavy' ? -250 : (u.role === 'corvette' || u.role === 'frigate' ? -400 : 150));
      u.x = side === 0
        ? (400 - roleOff + (rng() - 0.5) * 350)
        : (startDistance + 400 + roleOff + (rng() - 0.5) * 350);
      u.y = fracY * spreadY + (rng() - 0.5) * 200;
      u.angle = side === 0 ? 0 : Math.PI;
      // Set initial strikecraft approach flight timer based on start distance / squadron speed
      for (const sq of (u.squadrons || [])) {
        sq.flightTimer = Math.max(2, Math.min(18, Math.round((startDistance * 0.7) / Math.max(600, sq.speed || 1200))));
      }
    }
  };
  placeSide(unitsA, 0);
  placeSide(unitsB, 1);

  const stats = {
    duration: 0,
    gunDmg: [0, 0],
    scDmg: [0, 0],
    abDmg: [0, 0],
    abHeal: [0, 0],
    missileIntercepted: [0, 0],
    supplyLost: [0, 0],
    kills: [0, 0],
    retreated: [0, 0]
  };
  const timeline = recordTimeline ? [] : null;

  const snapSide = (list) => {
    let hull = 0, armor = 0, shield = 0, alive = 0;
    for (const u of list) {
      if (u.alive && !u.escaped) { alive++; hull += u.hull; armor += u.armor; shield += u.shield; }
    }
    return { alive, hull: Math.round(hull), armor: Math.round(armor), shield: Math.round(shield) };
  };
  if (recordTimeline) {
    timeline.push({ t: 0, a: snapSide(unitsA), b: snapSide(unitsB), gun: [0, 0], sc: [0, 0], ab: [0, 0], heal: [0, 0] });
  }

  for (let sec = 1; sec <= maxSeconds; sec++) {
    stats.duration = sec;
    const alive0 = unitsA.filter(u => u.alive && !u.escaped);
    const alive1 = unitsB.filter(u => u.alive && !u.escaped);
    if (alive0.length === 0 || alive1.length === 0) break;

    const aliveSides = [alive0, alive1];

    // Refresh each ship's honest PD DPS budget for this second
    for (let s = 0; s < 2; s++) {
      for (const u of aliveSides[s]) {
        u.pdRemaining = u.weaponsDisabled ? 0 : u.pdDps * u.effDmgMult / u.effCdMult;
      }
    }

    const hasInhibitor = [alive0.some(u => u.isInhibitor), alive1.some(u => u.isInhibitor)];
    const hasRepairBay = [alive0.some(u => u.isRepairBay), alive1.some(u => u.isRepairBay)];

    // Tactical retreat check after 20s
    if (sec >= 20 && sec % 5 === 0) {
      const pwr = [
        alive0.reduce((s, u) => s + (u.hull + u.armor + u.shield) * (u.totalEstDps + 10), 0),
        alive1.reduce((s, u) => s + (u.hull + u.armor + u.shield) * (u.totalEstDps + 10), 0)
      ];
      if (allowRetreatA && !hasInhibitor[1] && pwr[0] < pwr[1] * 0.25) {
        for (const u of alive0) if (!u.isStructure && !u.retreating) { u.retreating = true; u.retreatTimer = u.hyperCharge; }
      }
      if (allowRetreatB && !hasInhibitor[0] && pwr[1] < pwr[0] * 0.22) {
        for (const u of alive1) if (!u.isStructure && !u.retreating) { u.retreating = true; u.retreatTimer = u.hyperCharge; }
      }
    }

    // Apply passive auras every 2s (Odin Repair Field, Ori Origin Aura, Orbital Shield Regenerators)
    if (sec % 2 === 1) {
      for (let s = 0; s < 2; s++) {
        const friends = aliveSides[s];
        const enemies = aliveSides[1 - s];
        for (const u of friends) {
          if (!u.passiveAuras || !u.passiveAuras.length) continue;
          for (const aura of u.passiveAuras) {
            if (aura.kind === 'aura_repair') {
              const pool = aura.own === 'self' ? [u] : friends;
              let healed = 0;
              for (const f of pool) {
                if (!f.alive || f.escaped) continue;
                if (aura.unitTypes.length && !aura.unitTypes.includes(f.targetType)) continue;
                if (f !== u && dist2D(u, f) > aura.radius) continue;
                if (applyRepair(f, aura.perSec * 2, aura.affectType, aura.transform, u, stats, s) > 0 && ++healed >= 8) break;
              }
            } else if (aura.kind === 'aura_mod') {
              const pool = aura.own === 'enemy' ? enemies : friends;
              const m = aura.mods;
              for (const f of pool) {
                if (!f.alive || f.escaped) continue;
                if (aura.unitTypes.length && !aura.unitTypes.includes(f.targetType)) continue;
                if (dist2D(u, f) > aura.radius) continue;
                f.tempBuffs.set('aura:' + aura.id, {
                  left: 2,
                  dmg: m.dmg, cd: m.cd, range: 0, dmgTaken: m.dmgTaken,
                  armorStrAdd: m.armorStrAdd, speed: m.speed, evasion: 0, disableWeapons: false,
                  dotPerSec: 0, hotSpecs: m.shieldRegenAdd > 0 ? [{ perSec: m.shieldRegenAdd, affectType: 'shields_only', transform: null }] : [],
                  mitigations: [], caster: u, side: s
                });
              }
            }
          }
        }
      }
    }

    // Collect active squadrons per side (respecting launch/transit flightTimer & rebuildTimer)
    const activeSq = [[], []];
    for (let s = 0; s < 2; s++) {
      for (const u of aliveSides[s]) {
        for (const sq of u.squadrons) {
          if (sq.hp > 0) {
            if (sq.flightTimer > 0) sq.flightTimer--;
            else activeSq[s].push({ sq, owner: u });
          } else if (sq.rebuildTimer > 0) {
            sq.rebuildTimer -= 1;
            if (sq.rebuildTimer <= 0) {
              sq.hp = sq.maxHp;
              sq.flightTimer = 3;
            }
          }
        }
      }
    }

    // Alternate first-acting side each second to eliminate tick-order bias
    const sideOrder = (sec & 1) ? [0, 1] : [1, 0];
    for (const s of sideOrder) {
      const friends = aliveSides[s];
      const enemies = aliveSides[1 - s];
      if (!enemies.length) break;

      // Repair bay baseline aura
      if (hasRepairBay[s]) {
        const damaged = friends.filter(f => !f.isStructure && f.hull < f.maxHull);
        if (damaged.length) {
          const healEach = 60 / Math.min(3, damaged.length);
          for (let k = 0; k < Math.min(3, damaged.length); k++) {
            damaged[k].hull = Math.min(damaged[k].maxHull, damaged[k].hull + healEach);
          }
        }
      }

      for (const u of friends) {
        if (!u.alive || u.escaped) continue;

        if (u.burstCdLeft > 0) u.burstCdLeft -= 1;
        if (u.am < u.maxAm) u.am = Math.min(u.maxAm, u.am + u.amRegen);
        if (u.shield < u.maxShield) u.shield = Math.min(u.maxShield, u.shield + u.shieldRegen);
        if (u.armor < u.maxArmor) u.armor = Math.min(u.maxArmor, u.armor + u.armorRegen);
        if (u.hull < u.maxHull) u.hull = Math.min(u.maxHull, u.hull + u.hullRegen);

        recomputeUnitTempMods(u, enemies, stats, s);
        if (!u.alive) continue;

        if (u.retreating) {
          if (hasInhibitor[1 - s]) u.retreating = false;
          else {
            u.retreatTimer -= 1;
            if (u.retreatTimer <= 0) { u.escaped = true; stats.retreated[s]++; continue; }
          }
        }

        const target = pickTarget(u, enemies, rng);
        if (!target) continue;

        const dx = target.x - u.x;
        const dy = target.y - u.y;
        const dist = Math.hypot(dx, dy);
        const bearing = Math.atan2(dy, dx);
        const effMaxRange = u.maxRange * u.effRngMult;
        const desiredRange = (u.rangeIndex || effMaxRange) * 0.85;
        const effSpeed = u.speed * u.effSpeedMult;

        // 2D Movement & Heading Rotation
        if (!u.isStructure && !u.retreating && effSpeed > 0) {
          if (dist > desiredRange) {
            const step = Math.min(effSpeed, dist - desiredRange);
            const inv = 1 / Math.max(1, dist);
            u.x += dx * inv * step;
            u.y += dy * inv * step;
          } else if (u.role === 'corvette' || u.role === 'frigate') {
            // Nimble ships orbit laterally inside weapon range (realistic flanking vs slow capitals)
            const dir = (u.y >= target.y ? 1 : -1);
            const inv = 1 / Math.max(1, dist);
            const orbStep = effSpeed * 0.28;
            u.x += (-dy * inv) * dir * orbStep;
            u.y += (dx * inv) * dir * orbStep;
          }
          const desiredAngle = u.preferBroadside
            ? bearing + (normAngle(u.angle - (bearing + Math.PI / 2)) < normAngle(u.angle - (bearing - Math.PI / 2)) ? Math.PI / 2 : -Math.PI / 2)
            : bearing;
          const diff = normAngle(desiredAngle - u.angle);
          const maxTurn = Math.max(0.08, u.turnSpeed);
          u.angle = normAngle(u.angle + Math.max(-maxTurn, Math.min(maxTurn, diff)));
        }

        const newDist = dist2D(u, target);
        const newBearing = Math.atan2(target.y - u.y, target.x - u.x);

        // 1. Ship non-PD weapons fire (PD fires at ships ONLY in phase 4 using leftover budget!)
        if (!u.weaponsDisabled) {
          const weaponDpsMult = u.effDmgMult / u.effCdMult;
          for (const w of u.weapons) {
            if (w.isPD) continue;
            const wRange = w.range * u.effRngMult;
            let victim = target;
            if (w.validTargets && w.validTargets.length > 0 && !w.validTargets.includes(target.kind || target.role)) {
              victim = null;
              let bestD = Infinity;
              for (const h of enemies) {
                if (!h.alive || h.escaped) continue;
                if (!w.validTargets.includes(h.kind || h.role)) continue;
                const hd = dist2D(u, h);
                if (hd <= wRange && hd < bestD) { victim = h; bestD = hd; }
              }
              if (!victim) continue;
            }
            const wDist = victim === target ? newDist : dist2D(u, victim);
            if (wDist > wRange) continue;

            // Firing arc uptime check (fixed forward / broadside vs 360 turrets) + per-weapon arc retargeting
            let arcMult = 1;
            if (useFiringArcs && !u.isStructure && w.yawSpan < 300) {
              const mountFacing = normAngle(u.angle + w.azimuthRad);
              const halfSpan = w.yawSpan * 0.5;
              const turnDeg = (u.turnSpeed || 0.45) * (180 / Math.PI);
              const angleTo = (tObj) => Math.abs(normAngle(Math.atan2(tObj.y - u.y, tObj.x - u.x) - mountFacing)) * (180 / Math.PI);
              let offAngleDeg = angleTo(victim);
              if (offAngleDeg > halfSpan + turnDeg * 0.35) {
                // Real Sins II per-weapon targeting: look for another valid enemy inside this mount's arc!
                let alt = null, altD = Infinity;
                for (const h of enemies) {
                  if (!h.alive || h.escaped || h === victim) continue;
                  if (w.validTargets && w.validTargets.length > 0 && !w.validTargets.includes(h.kind || h.role)) continue;
                  const hd = dist2D(u, h);
                  if (hd > wRange) continue;
                  const ang = angleTo(h);
                  if (ang <= halfSpan + turnDeg * 0.35 && hd < altD) { alt = h; altD = hd; offAngleDeg = ang; }
                }
                if (alt) victim = alt;
              }
              if (offAngleDeg > halfSpan + turnDeg * 0.35) {
                const overshoot = offAngleDeg - (halfSpan + turnDeg * 0.35);
                arcMult = overshoot < 40 ? Math.max(0.15, (1 - overshoot / 40) * Math.min(0.75, turnDeg / 35)) : 0;
              } else if (w.yawSpan <= 60 && (victim.role === 'corvette' || victim.role === 'frigate') && victim.speed > 550) {
                // Fast nimble escorts partially evade very narrow fixed forward beams
                const angularVelDeg = (victim.speed * 0.28 / Math.max(800, wDist)) * (180 / Math.PI);
                if (angularVelDeg > turnDeg * 0.45) {
                  arcMult = Math.max(0.55, 1 - (angularVelDeg - turnDeg * 0.45) / Math.max(20, turnDeg + 20));
                }
              }
            }
            if (arcMult <= 0) continue;

            // Honest PD interception of missiles / torpedoes / drones using REAL torpedo HP & nearby enemy PD budgets!
            let rawShotDmg = w.dps * weaponDpsMult * arcMult;
            if (w.isMissile && w.torpHpPerSec > 0) {
              // Drones are smaller/faster & harder to shoot down (45% PD effectiveness vs standard missiles)
              const pdEff = w.isDrone ? 0.45 : 1.0;
              let volleyHp = w.torpHpPerSec * arcMult;
              let interceptedHp = 0;
              // Nearby enemy ships with PD budget cover the victim
              for (const def of enemies) {
                if (!def.alive || def.escaped || def.pdRemaining <= 0) continue;
                if (dist2D(def, victim) > def.pdRange) continue;
                const needPd = (volleyHp - interceptedHp) / pdEff;
                if (needPd <= 0) break;
                const spent = Math.min(def.pdRemaining, needPd);
                def.pdRemaining -= spent;
                interceptedHp += spent * pdEff;
                if (interceptedHp >= volleyHp * 0.85) break;
              }
              const mitFrac = Math.min(0.85, interceptedHp / Math.max(1, volleyHp));
              if (mitFrac > 0) {
                stats.missileIntercepted[1 - s] += rawShotDmg * mitFrac;
                rawShotDmg *= (1 - mitFrac);
              }
            }

            if (rawShotDmg <= 0) continue;
            const wasAlive = victim.alive;
            const d = applyDamageToUnit(victim, rawShotDmg, w.pen, w.bypass, {
              weaponTags: w.tags,
              affectType: w.damageAffectType,
              attacker: u
            });
            u.dmgDealt += d;
            stats.gunDmg[s] += d;
            if (wasAlive && !victim.alive) handleUnitDeath(victim, u, s, friends, stats);
          }
        }

        // 2. Active Combat Abilities
        for (const entry of u.abilities) {
          if (entry.cdLeft > 0) { entry.cdLeft -= 1; continue; }
          if (u.am < entry.amCost || newDist > Math.max(entry.range, effMaxRange)) continue;
          if (executeActiveAbility(entry, u, target, friends, enemies, stats, s)) {
            u.am -= entry.amCost;
            entry.cdLeft = entry.effCd;
          }
        }
      }

      // 3. Strikecraft engagement + Honest enemy PD fire (only ships in PD range, spending remaining pdRemaining!)
      const mySqs = activeSq[s];
      const enSqs = activeSq[1 - s];
      if (mySqs.length > 0) {
        // Enemy ships spend remaining PD budget on incoming strikecraft near them
        for (const def of enemies) {
          if (!def.alive || def.escaped || def.pdRemaining <= 0) continue;
          const pick = mySqs[Math.floor(rng() * mySqs.length)].sq;
          if (pick.hp <= 0) continue;
          const durMult = 100 / (100 + Math.max(0, pick.durability - 100));
          const pdDmg = def.pdRemaining * durMult;
          const usedFrac = Math.min(1, pick.hp / Math.max(1, pdDmg));
          pick.hp -= pdDmg * usedFrac;
          def.pdRemaining *= (1 - usedFrac);
          if (pick.hp <= 0) { pick.hp = 0; pick.rebuildTimer = pick.rebuildTime; }
        }

        for (const { sq, owner } of mySqs) {
          if (sq.hp <= 0) continue;
          if (sq.kind !== 'bomber' && enSqs.length > 0) {
            const victim = enSqs[Math.floor(rng() * enSqs.length)].sq;
            if (victim.hp > 0) {
              victim.hp -= sq.dps;
              stats.scDmg[s] += sq.dps;
              if (victim.hp <= 0) { victim.hp = 0; victim.rebuildTimer = victim.rebuildTime; }
              continue;
            }
          }
          const shipTarget = pickTarget(owner, enemies, rng);
          if (shipTarget) {
            const wasAlive = shipTarget.alive;
            const d = applyDamageToUnit(shipTarget, sq.dps, sq.pen, sq.bypass, { weaponTags: sq.tags, attacker: owner });
            owner.scDmgDealt += d;
            stats.scDmg[s] += d;
            if (wasAlive && !shipTarget.alive) handleUnitDeath(shipTarget, owner, s, friends, stats);
          }
        }
      }

      // 4. Leftover unused PD budget fires at enemy ships in PD range (ZERO double-counting!)
      for (const u of friends) {
        if (!u.alive || u.escaped || u.weaponsDisabled || u.pdDps <= 0 || u.pdRemaining <= 0.1) continue;
        const leftoverFrac = Math.min(1, u.pdRemaining / Math.max(1, u.pdDps * u.effDmgMult / u.effCdMult));
        const target = pickTarget(u, enemies, rng);
        if (!target) continue;
        for (const w of u.weapons) {
          if (!w.isPD) continue;
          const wRange = w.range * u.effRngMult;
          let victim = target;
          if (dist2D(u, victim) > wRange) {
            victim = enemies.find(h => h.alive && !h.escaped && dist2D(u, h) <= wRange) || null;
            if (!victim) continue;
          }
          const wasAlive = victim.alive;
          const d = applyDamageToUnit(victim, w.dps * (u.effDmgMult / u.effCdMult) * leftoverFrac, w.pen, w.bypass, {
            weaponTags: w.tags,
            affectType: w.damageAffectType,
            attacker: u
          });
          u.dmgDealt += d;
          stats.gunDmg[s] += d;
          if (wasAlive && !victim.alive) handleUnitDeath(victim, u, s, friends, stats);
        }
      }
    }

    if (recordTimeline) {
      timeline.push({
        t: sec,
        a: snapSide(unitsA),
        b: snapSide(unitsB),
        gun: [Math.round(stats.gunDmg[0]), Math.round(stats.gunDmg[1])],
        sc: [Math.round(stats.scDmg[0]), Math.round(stats.scDmg[1])],
        ab: [Math.round(stats.abDmg[0]), Math.round(stats.abDmg[1])],
        heal: [Math.round(stats.abHeal[0]), Math.round(stats.abHeal[1])]
      });
    }
  }

  const rem0 = unitsA.filter(u => u.alive && !u.escaped);
  const rem1 = unitsB.filter(u => u.alive && !u.escaped);
  let winner = -1;
  if (rem0.length > 0 && rem1.length === 0) winner = 0;
  else if (rem1.length > 0 && rem0.length === 0) winner = 1;
  else {
    const hp0 = rem0.reduce((s, u) => s + u.hull + u.armor + u.shield, 0);
    const hp1 = rem1.reduce((s, u) => s + u.hull + u.armor + u.shield, 0);
    if (hp0 > hp1 * 1.15) winner = 0;
    else if (hp1 > hp0 * 1.15) winner = 1;
  }

  return {
    winner,
    stats,
    survivorsA: unitsA.filter(u => u.alive),
    survivorsB: unitsB.filter(u => u.alive),
    holdingA: rem0,
    holdingB: rem1,
    byUnitA: summarizeByUnit(unitsA),
    byUnitB: summarizeByUnit(unitsB),
    timeline
  };
}
