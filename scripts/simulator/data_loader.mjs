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

export const START_MODES = ['normal', 'quick', 'advanced', 'basic'];

// Tolerant JSON reader (matches Encyclopédie sources.cjs handling of trailing/missing commas in Sins II JSON)
export function parseTolerantJson(text) {
  const s = String(text || '').replace(/^\uFEFF/, '');
  try { return JSON.parse(s); } catch {}
  const t = s
    .replace(/("|\d|true|false|\]|\})(\s*\r?\n\s*)(?=["{[])/g, (m, a, b) => a + ',' + b)
    .replace(/,(\s*[}\]])/g, '$1');
  try { return JSON.parse(t); } catch { return null; }
}

function createLayerReader(layers = LAYERS, overrides = null) {
  const cache = new Map();
  const ovMap = overrides instanceof Map ? overrides
    : (overrides && typeof overrides === 'object' ? new Map(Object.entries(overrides)) : null);
  const ovLower = ovMap ? new Map([...ovMap.entries()].map(([k, v]) => [k.replace(/\\/g, '/').toLowerCase(), v])) : null;

  function readJson(rel) {
    const norm = rel.replace(/\\/g, '/');
    const low = norm.toLowerCase();
    if (ovLower && ovLower.has(low)) return ovLower.get(low);
    if (cache.has(low)) return cache.get(low);
    for (const l of layers) {
      const p = path.join(l, norm);
      if (fs.existsSync(p)) {
        try {
          const data = parseTolerantJson(fs.readFileSync(p, 'utf8'));
          cache.set(low, data);
          return data;
        } catch {
          cache.set(low, null);
          return null;
        }
      }
    }
    cache.set(low, null);
    return null;
  }

  function readLocalizedTexts(lang = 'fr') {
    const out = {};
    for (let i = layers.length - 1; i >= 0; i--) {
      const p = path.join(layers[i], `localized_text/${lang}.localized_text`);
      if (fs.existsSync(p)) {
        const parsed = parseTolerantJson(fs.readFileSync(p, 'utf8'));
        if (parsed && typeof parsed === 'object') Object.assign(out, parsed);
      }
    }
    if (ovLower && ovLower.has(`localized_text/${lang}.localized_text`)) {
      const ov = ovLower.get(`localized_text/${lang}.localized_text`);
      if (ov && typeof ov === 'object') Object.assign(out, ov);
    }
    return out;
  }

  return { readJson, readLocalizedTexts, layers };
}

const defaultReader = createLayerReader(LAYERS, null);

export function readLayerJson(rel) {
  return defaultReader.readJson(rel);
}

// === STRUCTURED ACTION / BUFF PARSING HELPERS ===

function buildActionValueMap(ads) {
  const map = new Map();
  for (const entry of (ads && ads.action_values) || []) {
    if (!entry || !entry.action_value_id || !entry.action_value) continue;
    const av = entry.action_value;
    const vals = Array.isArray(av.values) ? av.values : (typeof av.value === 'number' ? [av.value] : []);
    const spRatio = (av.ratio && av.ratio.ratio_type === 'per_spell_power' && Array.isArray(av.ratio.ratio_values))
      ? av.ratio.ratio_values : null;
    map.set(entry.action_value_id, {
      values: vals,
      transform: av.transform_type || null,
      spRatio
    });
  }
  return map;
}

function resolveValSpec(avMap, ref, fallback = 0) {
  if (typeof ref === 'number' && Number.isFinite(ref)) return { values: [ref], transform: null, spRatio: null };
  if (typeof ref === 'string') {
    if (ref === 'fixed_zero') return { values: [0], transform: null, spRatio: null };
    if (ref === 'fixed_one') return { values: [1], transform: null, spRatio: null };
    if (ref === 'fixed_minute') return { values: [60], transform: null, spRatio: null };
    const found = avMap.get(ref);
    if (found && found.values.length) return found;
  }
  return { values: [fallback], transform: null, spRatio: null };
}

function getValAt(spec, lvIdx = 0) {
  if (!spec || !spec.values || !spec.values.length) return 0;
  return spec.values[Math.min(Math.max(0, lvIdx), spec.values.length - 1)] || 0;
}

function normalizePrereqs(prereqs) {
  if (!Array.isArray(prereqs)) return [];
  return prereqs.map(g => Array.isArray(g) ? g : [g]).filter(g => g.length > 0);
}

const SHARE_OF_MAXIMUM = {
  per_max_hull_points: 'hull',
  per_max_armor_points: 'armor',
  per_max_shield_points: 'shield'
};

function walkNode(obj, cb, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 14) return;
  if (Array.isArray(obj)) {
    for (const x of obj) walkNode(x, cb, depth + 1);
    return;
  }
  cb(obj);
  for (const v of Object.values(obj)) walkNode(v, cb, depth + 1);
}

// Parse a Sins II buff (and its nested buffs up to depth 2) using the owning action_data_source
function extractBuffSemantics(buffId, ads, avMap, readJson, visited = new Set(), depth = 0) {
  if (!buffId || visited.has(buffId) || depth > 2) return null;
  visited.add(buffId);
  const buff = readJson(`entities/${buffId}.buff`);
  if (!buff) return null;

  const adsUnitMods = new Map();
  for (const m of (ads && ads.buff_unit_modifiers) || []) {
    if (m.buff_unit_modifier_id && m.buff_unit_modifier) adsUnitMods.set(m.buff_unit_modifier_id, m.buff_unit_modifier);
  }
  const adsWpnMods = new Map();
  for (const m of (ads && ads.buff_weapon_modifiers) || []) {
    if (m.buff_weapon_modifier_id && m.buff_weapon_modifier) adsWpnMods.set(m.buff_weapon_modifier_id, m.buff_weapon_modifier);
  }
  const tfMap = new Map();
  for (const t of (ads && ads.target_filters) || []) {
    if (t.target_filter_id && t.target_filter) tfMap.set(t.target_filter_id, t.target_filter);
  }

  const out = {
    id: buffId,
    durationSpec: buff.active_duration ? resolveValSpec(avMap, buff.active_duration, 0) : null,
    maxStacksSpec: (buff.stacking_limit && typeof buff.stacking_limit.stacking_limit === 'string' && avMap.has(buff.stacking_limit.stacking_limit))
      ? resolveValSpec(avMap, buff.stacking_limit.stacking_limit, 1) : null,
    unitMods: [],
    weaponMods: [],
    mutations: Array.isArray(buff.unit_mutations) ? [...buff.unit_mutations] : [],
    damageTicks: [],    // { dmgSpec, penSpec, affectType, intervalSpec, execCountSpec, radiusSpec, targetOwn }
    repairTicks: [],    // { valSpec, affectType, intervalSpec, execCountSpec, radiusSpec, targetOwn, unitTypes }
    mitigations: [],    // { valSpec, shieldsOnly, weaponTags }
    augmentDmg: [],     // { valSpec, weaponTags, targetTypes, vsShieldsOnly }
    onDamagedStacks: null, // { unitMods, weaponMods, maxStacksSpec, durationSpec }
    onDeathRestore: null,  // { shieldPerSupSpec, amPerSupSpec, radiusSpec }
    auraChildren: [],      // { targetOwn: 'friendly'|'enemy', radiusSpec, unitTypes, child }
    torpedoes: [],         // { weaponId, countSpec }
    amDrain: [],           // { valSpec, targetOwn }
    amRestore: []          // { valSpec, targetOwn }
  };

  // Direct buff unit & weapon modifiers
  for (const modId of (buff.unit_modifiers || [])) {
    const m = typeof modId === 'string' ? adsUnitMods.get(modId) : modId;
    if (!m) continue;
    out.unitMods.push({
      type: m.modifier_type,
      behavior: m.value_behavior || 'scalar',
      valSpec: resolveValSpec(avMap, m.value_id ?? m.value, 0),
      tags: m.tags || []
    });
  }
  for (const modId of (buff.weapon_modifiers || [])) {
    const m = typeof modId === 'string' ? adsWpnMods.get(modId) : modId;
    if (!m) continue;
    out.weaponMods.push({
      type: m.modifier_type,
      behavior: m.value_behavior || 'scalar',
      valSpec: resolveValSpec(avMap, m.value_id ?? m.value, 0),
      tags: m.tags || [],
      weaponType: m.weapon_type || null
    });
  }

  const inferOwn = (actionNode) => {
    const tf = actionNode.target_filter_id ? tfMap.get(actionNode.target_filter_id) : null;
    if (tf && Array.isArray(tf.ownerships)) {
      if (tf.ownerships.includes('enemy') && !tf.ownerships.includes('friendly')) return 'enemy';
      if (tf.ownerships.includes('friendly') || tf.ownerships.includes('self')) return 'friendly';
    }
    const du = actionNode.destination_unit?.unit_type;
    if (du === 'target' || du === 'trigger_event_destination') return 'target';
    return 'self';
  };
  const inferTypes = (actionNode) => {
    const tf = actionNode.target_filter_id ? tfMap.get(actionNode.target_filter_id) : null;
    return (tf && Array.isArray(tf.unit_types)) ? tf.unit_types : [];
  };

  // Inspect time_actions (periodic damage, periodic heals, periodic auras)
  for (const ta of (buff.time_actions || [])) {
    const intervalSpec = ta.execution_interval_value ? resolveValSpec(avMap, ta.execution_interval_value, 1) : { values: [1], transform: null, spRatio: null };
    const execCountSpec = ta.execution_interval_count_value ? resolveValSpec(avMap, ta.execution_interval_count_value, 0) : null;
    walkNode(ta.action_group, node => {
      if (node.action_type === 'use_unit_operators_on_units_in_radius_of_unit' || node.action_type === 'use_unit_operators_on_single_unit') {
        const radiusSpec = node.radius_value ? resolveValSpec(avMap, node.radius_value, 0) : null;
        const targetOwn = inferOwn(node);
        const unitTypes = inferTypes(node);
        for (const op of (node.operators || [])) {
          if (op.operator_type === 'apply_damage') {
            out.damageTicks.push({
              dmgSpec: resolveValSpec(avMap, op.damage_value, 0),
              penSpec: resolveValSpec(avMap, op.penetration_value, 350),
              affectType: op.damage_affect_type || 'hull_and_armor_and_shields',
              intervalSpec,
              execCountSpec,
              radiusSpec,
              targetOwn
            });
          } else if (op.operator_type === 'repair_damage') {
            out.repairTicks.push({
              valSpec: resolveValSpec(avMap, op.repair_value, 0),
              affectType: op.affect_type || 'hull_and_armor_only',
              intervalSpec,
              execCountSpec,
              radiusSpec,
              targetOwn,
              unitTypes
            });
          } else if (op.operator_type === 'apply_buff' && op.buff && op.buff !== buffId) {
            const child = extractBuffSemantics(op.buff, ads, avMap, readJson, new Set(visited), depth + 1);
            if (child) {
              out.auraChildren.push({ targetOwn, radiusSpec, unitTypes, child });
            }
          } else if (op.operator_type === 'create_torpedo') {
            out.torpedoes.push({
              weaponId: op.torpedo_weapon || null,
              dmgSpec: resolveValSpec(avMap, op.damage_value, 0),
              penSpec: resolveValSpec(avMap, op.penetration_value, 400),
              countSpec: execCountSpec || { values: [1], transform: null, spRatio: null }
            });
          } else if (op.operator_type === 'remove_antimatter') {
            out.amDrain.push({ valSpec: resolveValSpec(avMap, op.antimatter_value, 0), targetOwn });
          } else if (op.operator_type === 'restore_antimatter') {
            out.amRestore.push({ valSpec: resolveValSpec(avMap, op.antimatter_value, 0), targetOwn });
          }
        }
      }
    });
  }

  // Inspect trigger_event_actions (shield mitigation, energy resistance, on-damaged stackers, on-death harvest, on-start bursts)
  for (const te of (buff.trigger_event_actions || [])) {
    const ev = te.trigger_event_type;
    if (ev === 'on_try_prevent_damage') {
      let shieldsOnly = false;
      let weaponTags = [];
      walkNode(te.action_group, n => {
        if (n.value_a === 'uniforms_current_spawner_current_shields' || n.constraint_type === 'has_shields') shieldsOnly = true;
        if (n.constraint_type === 'weapon_has_weapon_tag' && Array.isArray(n.any_weapon_tags)) weaponTags.push(...n.any_weapon_tags);
        if (n.constraint_type === 'damage_has_weapon_tag' && n.weapon_tag) weaponTags.push(n.weapon_tag);
        if (n.action_type === 'prevent_damage' && n.damage_prevented_value) {
          const valSpec = resolveValSpec(avMap, n.damage_prevented_value, 0);
          // Skip partial-overflow branch keyed on current_buff_memory_value (avoids double-counting Asgard shield mitigation)
          if (valSpec.transform === 'current_buff_memory_value') return;
          out.mitigations.push({
            valSpec,
            shieldsOnly,
            weaponTags: [...new Set(weaponTags)]
          });
        }
      });
    } else if (ev === 'on_current_spawner_augment_pending_damage_as_source' || ev === 'on_unit_damaged_by_current_spawner') {
      let weaponTags = [];
      let targetTypes = [];
      let vsShieldsOnly = false;
      walkNode(te.action_group, n => {
        if (n.constraint_type === 'weapon_has_weapon_tag' && Array.isArray(n.any_weapon_tags)) weaponTags.push(...n.any_weapon_tags);
        if (n.constraint_type === 'damage_has_weapon_tag' && n.weapon_tag) weaponTags.push(n.weapon_tag);
        if (n.constraint_type === 'unit_has_unit_type' && Array.isArray(n.unit_types)) targetTypes.push(...n.unit_types);
        if (n.constraint_type === 'unit_passes_target_filter' && n.target_filter_id && tfMap.has(n.target_filter_id)) {
          const tf = tfMap.get(n.target_filter_id);
          if (Array.isArray(tf.unit_types)) targetTypes.push(...tf.unit_types);
        }
        if (n.value_a === 'uniforms_trigger_event_destination_current_shields' || n.damage_affect_type === 'shields_only') vsShieldsOnly = true;
        if (n.action_type === 'augment_damage' && (n.bonus_damage_value || n.damage_value)) {
          out.augmentDmg.push({
            valSpec: resolveValSpec(avMap, n.bonus_damage_value || n.damage_value, 0),
            weaponTags: [...new Set(weaponTags)],
            targetTypes: [...new Set(targetTypes)],
            vsShieldsOnly
          });
        }
        if (n.operator_type === 'apply_damage' && n.damage_value) {
          const valSpec = resolveValSpec(avMap, n.damage_value, 0);
          if (valSpec.transform === 'per_damage_event_value' || (getValAt(valSpec, 0) > 0 && getValAt(valSpec, 0) <= 1.5)) {
            out.augmentDmg.push({ valSpec, weaponTags: [...new Set(weaponTags)], targetTypes: [...new Set(targetTypes)], vsShieldsOnly: vsShieldsOnly || n.damage_affect_type === 'shields_only' });
          }
        }
      });
    } else if (ev === 'on_current_spawner_damaged') {
      // e.g., Sacred Shield / Energy Absorptive Shield stacking buff when damaged
      walkNode(te.action_group, n => {
        if (n.operator_type === 'apply_buff' && n.buff && n.buff !== buffId) {
          const child = extractBuffSemantics(n.buff, ads, avMap, readJson, new Set(visited), depth + 1);
          if (child && (child.weaponMods.length || child.unitMods.length)) {
            out.onDamagedStacks = {
              unitMods: child.unitMods,
              weaponMods: child.weaponMods,
              maxStacksSpec: child.maxStacksSpec || resolveValSpec(avMap, 'energy_absorptive_shield_max_stack_count_value', 10),
              durationSpec: child.durationSpec || { values: [15], transform: null, spRatio: null }
            };
          }
        }
      });
    } else if (ev === 'on_buff_started') {
      walkNode(te.action_group, node => {
        if (node.action_type === 'use_unit_operators_on_units_in_radius_of_unit' || node.action_type === 'use_unit_operators_on_single_unit') {
          const radiusSpec = node.radius_value ? resolveValSpec(avMap, node.radius_value, 0) : null;
          const targetOwn = inferOwn(node);
          const unitTypes = inferTypes(node);
          for (const op of (node.operators || [])) {
            if (op.operator_type === 'apply_damage') {
              out.damageTicks.push({
                dmgSpec: resolveValSpec(avMap, op.damage_value, 0),
                penSpec: resolveValSpec(avMap, op.penetration_value, 400),
                affectType: op.damage_affect_type || 'hull_and_armor_and_shields',
                intervalSpec: null,
                execCountSpec: { values: [1], transform: null, spRatio: null },
                radiusSpec,
                targetOwn
              });
            } else if (op.operator_type === 'repair_damage') {
              out.repairTicks.push({
                valSpec: resolveValSpec(avMap, op.repair_value, 0),
                affectType: op.affect_type || 'hull_and_armor_only',
                intervalSpec: null,
                execCountSpec: { values: [1], transform: null, spRatio: null },
                radiusSpec,
                targetOwn,
                unitTypes
              });
            } else if (op.operator_type === 'apply_buff' && op.buff && op.buff !== buffId) {
              const child = extractBuffSemantics(op.buff, ads, avMap, readJson, new Set(visited), depth + 1);
              if (child) out.auraChildren.push({ targetOwn, radiusSpec, unitTypes, child });
            }
          }
        }
      });
    } else if (ev === 'on_unit_made_dead' || ev === 'on_buff_made_dead') {
      // e.g., Anubis Reaping: restores shields/AM per supply of dead enemy in aura
      const shSpec = avMap.get('shields_restored_from_death') || avMap.get('shield_restored_from_death');
      const amSpec = avMap.get('antimatter_restored_from_death');
      const radSpec = avMap.get('aura_radius');
      if (shSpec || amSpec) {
        out.onDeathRestore = {
          shieldPerSupSpec: shSpec || { values: [0], transform: null, spRatio: null },
          amPerSupSpec: amSpec || { values: [0], transform: null, spRatio: null },
          radiusSpec: radSpec || { values: [6500], transform: null, spRatio: null }
        };
      }
    }
  }

  // Also check Anubis reaping / death-trigger passive stored on buff's aura_buffs or action_values
  if (!out.onDeathRestore && (avMap.has('shields_restored_from_death') || avMap.has('antimatter_restored_from_death'))) {
    out.onDeathRestore = {
      shieldPerSupSpec: avMap.get('shields_restored_from_death') || { values: [0], transform: null, spRatio: null },
      amPerSupSpec: avMap.get('antimatter_restored_from_death') || { values: [0], transform: null, spRatio: null },
      radiusSpec: avMap.get('aura_radius') || { values: [6500], transform: null, spRatio: null }
    };
  }

  return out;
}

// Parse any ability (active OR passive) with full structured semantics and per-level scaling
function parseAbility(abId, readJson) {
  const ab = readJson(`entities/${abId}.ability`);
  if (!ab) return null;
  const abLow = abId.toLowerCase();
  if (/colonize|scout|explore|retrofit|scavenge|culture_provider|trade|survey|raze_planet|cull_planet|drain_planet|bomb_planet|orbital_bombard|planet_bomb|remote_scan|spacegate|wormhole_drive|unstoppable_phase_jump|phase_lane_detection|consume_planet/.test(abLow)) {
    return null;
  }

  const ads = ab.action_data_source ? readJson(`entities/${ab.action_data_source}.action_data_source`) : null;
  const avMap = buildActionValueMap(ads);
  const tfMap = new Map();
  for (const t of (ads && ads.target_filters) || []) {
    if (t.target_filter_id && t.target_filter) tfMap.set(t.target_filter_id, t.target_filter);
  }
  const minReqLevels = Array.isArray(ab.min_required_unit_levels) ? ab.min_required_unit_levels.map(x => x + 1) : [1];
  const levelPrereqs = Array.isArray(ab.level_prerequisites)
    ? ab.level_prerequisites.map(lp => normalizePrereqs(lp))
    : [];

  // === PASSIVE ABILITY ===
  if (ab.passive_actions && !ab.active_actions) {
    const pBuffId = ab.passive_actions.persistant_buff;
    if (!pBuffId) return null;
    const sem = extractBuffSemantics(pBuffId, ads, avMap, readJson);
    if (!sem) return null;
    const hasEffect = sem.unitMods.length || sem.weaponMods.length || sem.repairTicks.length || sem.damageTicks.length
      || sem.mitigations.length || sem.augmentDmg.length || sem.onDamagedStacks || sem.onDeathRestore
      || sem.auraChildren.some(c => c.child.unitMods.length || c.child.weaponMods.length || c.child.repairTicks.length || c.child.damageTicks.length || c.child.mitigations.length);
    if (!hasEffect) return null;

    return {
      id: abId,
      isPassive: true,
      minReqLevels,
      minimum: minReqLevels[0] || 1,
      levelPrereqs: levelPrereqs[0] || [],
      allLevelPrereqs: levelPrereqs,
      levelCount: (ads && ads.level_count) || minReqLevels.length || 1,
      passive: sem
    };
  }

  // === ACTIVE ABILITY ===
  if (!ab.active_actions) return null;
  const aa = ab.active_actions;
  const cdSpec = resolveValSpec(avMap, aa.cooldown_time, 45);
  const amSpec = resolveValSpec(avMap, aa.antimatter_cost, 0);
  const rangeSpec = aa.range !== undefined ? resolveValSpec(avMap, aa.range, 6000) : { values: [6500], transform: null, spRatio: null };

  // Walk active_actions directly for operators & applied buffs
  const directDamage = [];
  const directRepair = [];
  const appliedBuffs = [];
  const amDrain = [];
  const amRestore = [];
  let isTargetedEnemy = aa.targeting_type === 'unit_targeted';
  let isArea = false;
  let maxRadiusSpec = null;

  const targetFilter = aa.target_filter_id ? tfMap.get(aa.target_filter_id) : null;
  const targetOwnHint = (targetFilter && Array.isArray(targetFilter.ownerships))
    ? (targetFilter.ownerships.includes('enemy') && !targetFilter.ownerships.includes('friendly') ? 'enemy' : 'friendly')
    : null;
  const targetUnitTypes = (targetFilter && Array.isArray(targetFilter.unit_types)) ? targetFilter.unit_types : [];

  walkNode(aa.actions, node => {
    if (node.action_type === 'use_unit_operators_on_units_in_radius_of_unit' || node.action_type === 'use_unit_operators_on_single_unit') {
      const nodeArea = node.action_type === 'use_unit_operators_on_units_in_radius_of_unit';
      if (nodeArea) isArea = true;
      const radSpec = node.radius_value ? resolveValSpec(avMap, node.radius_value, 0) : null;
      if (radSpec && (!maxRadiusSpec || getValAt(radSpec, 0) > getValAt(maxRadiusSpec, 0))) maxRadiusSpec = radSpec;
      const tf = node.target_filter_id ? tfMap.get(node.target_filter_id) : targetFilter;
      const own = (tf && Array.isArray(tf.ownerships))
        ? (tf.ownerships.includes('enemy') && !tf.ownerships.includes('friendly') ? 'enemy' : 'friendly')
        : (node.destination_unit?.unit_type === 'target' ? (targetOwnHint || 'enemy') : 'self');
      const uTypes = (tf && Array.isArray(tf.unit_types)) ? tf.unit_types : targetUnitTypes;

      for (const op of (node.operators || [])) {
        if (op.operator_type === 'apply_damage') {
          directDamage.push({
            dmgSpec: resolveValSpec(avMap, op.damage_value, 0),
            penSpec: resolveValSpec(avMap, op.penetration_value, 450),
            affectType: op.damage_affect_type || 'hull_and_armor_and_shields',
            isArea: nodeArea,
            radiusSpec: radSpec
          });
        } else if (op.operator_type === 'repair_damage') {
          directRepair.push({
            valSpec: resolveValSpec(avMap, op.repair_value, 0),
            affectType: op.affect_type || 'hull_and_armor_only',
            isArea: nodeArea,
            targeted: Boolean(aa.targeting_type) && own !== 'self',
            radiusSpec: radSpec,
            unitTypes: uTypes
          });
        } else if (op.operator_type === 'apply_buff' && op.buff) {
          const sem = extractBuffSemantics(op.buff, ads, avMap, readJson);
          if (sem) {
            appliedBuffs.push({
              own: own === 'self' && targetOwnHint === 'enemy' && node.destination_unit?.unit_type === 'target' ? 'enemy' : own,
              isArea: nodeArea,
              targeted: Boolean(aa.targeting_type) && own !== 'self',
              radiusSpec: radSpec,
              unitTypes: uTypes,
              buff: sem
            });
          }
        } else if (op.operator_type === 'remove_antimatter') {
          amDrain.push({ valSpec: resolveValSpec(avMap, op.antimatter_value, 0), own });
        } else if (op.operator_type === 'restore_antimatter') {
          amRestore.push({ valSpec: resolveValSpec(avMap, op.antimatter_value, 0), own });
        }
      }
    }
  });

  // Check if any structured combat effect was discovered!
  let hasStructured = directDamage.length > 0 || directRepair.length > 0 || amDrain.length > 0;
  for (const abf of appliedBuffs) {
    const b = abf.buff;
    if (b.unitMods.length || b.weaponMods.length || b.damageTicks.length || b.repairTicks.length
        || b.mitigations.length || b.augmentDmg.length || b.torpedoes.length || b.amDrain.length
        || b.mutations.some(m => /stealth|cloak|disable|invulnerable|phase_out|cannot_be_targeted/i.test(m))
        || b.auraChildren.some(c => c.child.unitMods.length || c.child.weaponMods.length || c.child.damageTicks.length || c.child.repairTicks.length)) {
      hasStructured = true;
    }
  }

  // Determine high-level summary kind (for backward compatibility / UI display)
  let kind = 'structured';
  if (directDamage.length || appliedBuffs.some(b => b.buff.damageTicks.length || b.buff.torpedoes.length)) {
    kind = (isArea || appliedBuffs.some(b => b.isArea || b.buff.damageTicks.some(d => d.radiusSpec))) ? 'aoe_damage' : 'single_damage';
  } else if (directRepair.length || appliedBuffs.some(b => b.buff.repairTicks.length || b.buff.auraChildren.some(c => c.child.repairTicks.length))) {
    const hasShield = directRepair.some(r => r.affectType === 'shields_only')
      || appliedBuffs.some(b => b.buff.repairTicks.some(r => r.affectType === 'shields_only' || SHARE_OF_MAXIMUM[r.valSpec.transform] === 'shield'));
    kind = hasShield ? 'shield_restore' : 'hull_repair';
  } else if (appliedBuffs.some(b => b.own === 'enemy' || b.buff.auraChildren.some(c => c.targetOwn === 'enemy'))) {
    kind = 'debuff_jam';
  } else if (appliedBuffs.some(b => b.buff.unitMods.length || b.buff.weaponMods.length || b.buff.mitigations.length || b.buff.mutations.length)) {
    kind = 'buff_dps';
  } else if (amDrain.length) {
    kind = 'debuff_jam';
  }

  if (!hasStructured) return null;

  return {
    id: abId,
    isPassive: false,
    kind,
    minReqLevels,
    minimum: minReqLevels[0] || 1,
    levelPrereqs: levelPrereqs[0] || [],
    allLevelPrereqs: levelPrereqs,
    levelCount: (ads && ads.level_count) || minReqLevels.length || 1,
    cdSpec,
    amSpec,
    rangeSpec,
    maxRadiusSpec,
    cooldown: Math.max(8, getValAt(cdSpec, 0) || 40),
    antimatter: Math.max(0, getValAt(amSpec, 0) || 0),
    isTargetedEnemy,
    isArea,
    directDamage,
    directRepair,
    appliedBuffs,
    amDrain,
    amRestore
  };
}

// === WEAPON PARSER ===

function buildTargetFilterMap(readJson) {
  const map = new Map();
  const tf = readJson('uniforms/target_filter.uniforms');
  for (const entry of (tf && tf.common_target_filters || [])) {
    if (entry && entry.target_filter_id && entry.target_filter && Array.isArray(entry.target_filter.unit_types)) {
      map.set(entry.target_filter_id, entry.target_filter.unit_types);
    }
  }
  return map;
}

function parseWeapon(wid, readJson, tfMap, weaponCache) {
  if (weaponCache.has(wid)) return weaponCache.get(wid);
  const w = readJson(`entities/${wid}.weapon`);
  if (!w) { weaponCache.set(wid, null); return null; }
  const cd = Math.max(0.25, w.cooldown_duration || 2);
  // Sins II rule: w.damage is TOTAL damage per cooldown cycle (burst_pattern splits shots visually without multiplying DPS)
  let dmgPerCycle = 0;
  if (typeof w.damage === 'number' && w.damage > 0) {
    dmgPerCycle = w.damage;
  } else if (typeof w.dps === 'number' && w.dps > 0) {
    const dur = (w.firing && w.firing.beam_duration) || w.beam_duration || 1;
    dmgPerCycle = w.dps * dur;
  }
  const tags = w.tags || [];
  const isBombing = w.weapon_type === 'planet_bombing' || tags.includes('planet_bombing');
  const isPD = tags.includes('point_defense');
  const isDrone = tags.includes('mem_drone') || tags.includes('phasemissile');
  const firingType = (w.firing && w.firing.firing_type) || 'projectile';
  const isMissile = firingType === 'spawn_torpedo' || tags.includes('missile') || tags.includes('torpedo') || isDrone;
  const baseDps = dmgPerCycle / cd;
  const bombDps = isBombing ? (w.bombing_damage || w.damage || 80) / cd : 0;
  const popBombDps = isBombing ? (w.population_damage || 0) / cd : 0;
  const torpDef = w.firing && w.firing.torpedo_firing_definition;
  const bypassShields = w.bypass_shields_chance || (torpDef && torpDef.bypass_shields_chance) || 0;
  const burstArr = w.burst_pattern || (w.effects && w.effects.burst_pattern) || null;
  const burstCount = Array.isArray(burstArr) && burstArr.length > 0 ? burstArr.length : 1;

  // Read real spawned torpedo/missile unit health & speed for realistic PD interception
  let torpHp = 0, torpSpeed = 0, torpDur = 0;
  if (torpDef && torpDef.spawned_unit) {
    const tu = readJson(`entities/${torpDef.spawned_unit}.unit`);
    if (tu) {
      const lv0 = (tu.health && tu.health.levels && tu.health.levels[0]) || {};
      torpHp = (lv0.max_hull_points || 0) + (lv0.max_armor_points || 0) + (lv0.max_shield_points || 0);
      torpSpeed = (tu.physics && tu.physics.max_linear_speed) || 1200;
    }
    torpDur = torpDef.duration || 20;
  }

  const validTargets = (w.uniforms_target_filter_id && tfMap.get(w.uniforms_target_filter_id))
    || (w.target_filter && Array.isArray(w.target_filter.unit_types) ? w.target_filter.unit_types : null);

  const res = {
    id: wid,
    nameKey: w.name || null,
    tags,
    firingType,
    isBombing,
    isPD,
    isDrone,
    isMissile,
    baseDps,
    bombDps,
    popBombDps,
    cooldown: cd,
    dmgPerCycle,
    burstCount,
    penetration: w.penetration || 0,
    range: w.range || 5000,
    bypassShields,
    damageAffectType: w.damage_affect_type || 'hull_and_armor_and_shields',
    hasTurret: Boolean(w.turret),
    yawSpeed: w.yaw_speed || 60,
    yawTolerance: w.yaw_firing_tolerance || (w.turret ? 180 : 30),
    travelSpeed: (w.firing && w.firing.travel_speed) || torpSpeed || 0,
    torpHp,
    torpSpeed,
    torpDur,
    attackGroups: w.attack_target_type_groups || [],
    validTargets
  };
  weaponCache.set(wid, res);
  return res;
}

// === UNIT PARSER ===

function parseUnit(uid, readJson, tfMap, weaponCache, abilityCache) {
  const u = readJson(`entities/${uid}.unit`);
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
        const us = (lv.unit_modifiers && lv.unit_modifiers.scalar_values) || {};
        const ws = (lv.weapon_modifiers && lv.weapon_modifiers.scalar_values) || {};
        return {
          max: baseAmMax + (ua.max_antimatter || 0),
          regen: baseAmRegen + (ua.antimatter_restore_rate || 0),
          spellPower: ua.spell_power || 0,
          wpnDmgBonus: ws.damage || 0,
          wpnCdBonus: ws.cooldown_duration || 0,
          wpnRngBonus: ws.range || 0,
          unitScalars: us,
          xpNext: lv.experience_to_next_level || 500
        };
      })
    : [{ max: baseAmMax, regen: baseAmRegen, spellPower: 0, wpnDmgBonus: 0, wpnCdBonus: 0, wpnRngBonus: 0, unitScalars: {}, xpNext: 0 }];

  // Group weapons by (weaponId, gate, reqItem, arcBucket) to preserve exact firing arcs & item-gated weapons
  const weaponMap = new Map();
  let maxCombatRange = 0;
  let totalBaseDps = 0, totalPdDps = 0, totalBombDps = 0;
  const rawWeaponMounts = (u.weapons && u.weapons.weapons) || [];
  for (const wRef of rawWeaponMounts) {
    const pw0 = parseWeapon(wRef.weapon, readJson, tfMap, weaponCache);
    if (!pw0) continue;
    const reqItem = wRef.required_unit_item || null;
    const gate = wRef.required_research_prerequisites ? normalizePrereqs(wRef.required_research_prerequisites) : null;

    // Exact firing arc in horizontal plane
    const fwd = Array.isArray(wRef.forward) ? wRef.forward : [0, 0, 1];
    let mountAzimuth = Math.atan2(fwd[0] || 0, fwd[2] ?? 1); // 0 = forward (+Z), +pi/2 = starboard, -pi/2 = port, pi = aft
    let yawSpan = pw0.hasTurret ? 360 : Math.min(360, pw0.yawTolerance * 2);
    if (wRef.yaw_arc && typeof wRef.yaw_arc.min_angle === 'number' && typeof wRef.yaw_arc.max_angle === 'number') {
      yawSpan = Math.min(360, Math.abs(wRef.yaw_arc.max_angle - wRef.yaw_arc.min_angle));
      const midDeg = (wRef.yaw_arc.min_angle + wRef.yaw_arc.max_angle) * 0.5;
      mountAzimuth += (midDeg * Math.PI) / 180;
    }
    // Bucket azimuth to nearest 30 deg & span to nearest 15 deg so identical mounts group cleanly
    const azBucket = yawSpan >= 300 ? 0 : Math.round((mountAzimuth * 180 / Math.PI) / 30) * 30;
    const spanBucket = yawSpan >= 300 ? 360 : Math.max(20, Math.round(yawSpan / 15) * 15);
    const key = `${pw0.id}|${reqItem || ''}|${gate ? JSON.stringify(gate) : ''}|${azBucket}|${spanBucket}`;

    if (!weaponMap.has(key)) {
      weaponMap.set(key, {
        ...pw0,
        key,
        reqItem,
        gate,
        yawSpan: spanBucket,
        azimuthRad: (azBucket * Math.PI) / 180,
        count: 0
      });
    }
    weaponMap.get(key).count++;

    // Base stock DPS metrics (exclude item-gated weapons from unequipped stock DPS)
    if (!reqItem) {
      if (pw0.isBombing) totalBombDps += pw0.bombDps;
      else if (pw0.isPD) {
        totalPdDps += pw0.baseDps;
        totalBaseDps += pw0.baseDps * 0.6;
        if (pw0.range > maxCombatRange) maxCombatRange = pw0.range;
      } else {
        totalBaseDps += pw0.baseDps;
        if (pw0.range > maxCombatRange) maxCombatRange = pw0.range;
      }
    }
  }
  const weapons = [...weaponMap.values()];

  let rangeIndex = null;
  if (u.weapons && typeof u.weapons.max_range_weapon_index === 'number') {
    const idxRef = rawWeaponMounts[u.weapons.max_range_weapon_index];
    if (idxRef && idxRef.weapon) {
      const idxW = parseWeapon(idxRef.weapon, readJson, tfMap, weaponCache);
      if (idxW && idxW.range > 0) rangeIndex = idxW.range;
    }
  }

  // Parse ALL active & passive combat abilities
  const abilities = [];
  const passiveAbilities = [];
  let canColonize = false;
  let isInhibitor = false;
  let isRepairStruct = false;
  const seenAbIds = new Set();
  for (const grp of (u.abilities || [])) {
    for (const abId of (grp.abilities || [])) {
      if (seenAbIds.has(abId)) continue;
      seenAbIds.add(abId);
      if (/colonize/i.test(abId)) canColonize = true;
      if (/jump_inhibitor|phase_jump_disruption|gravity_well|hyperspace_jamming/i.test(abId)) isInhibitor = true;
      if (/repair/i.test(abId) && tags.includes('structure')) isRepairStruct = true;
      if (!abilityCache.has(abId)) abilityCache.set(abId, parseAbility(abId, readJson));
      const pa = abilityCache.get(abId);
      if (!pa) continue;
      if (pa.isPassive) passiveAbilities.push(pa);
      else abilities.push(pa);
    }
  }

  // GUI name key from primary skin
  let nameKey = null;
  const skinId = u.skin_groups?.[0]?.skins?.[0];
  if (skinId) {
    const sk = readJson(`entities/${skinId}.unit_skin`);
    nameKey = sk?.skin_stages?.[0]?.gui?.name || null;
  }

  const price = (u.build && u.build.price) || {};
  const exotics = {};
  for (const e of (u.build && u.build.exotic_price || [])) {
    exotics[e.exotic_type] = (exotics[e.exotic_type] || 0) + (e.count || 0);
  }
  const prereqs = normalizePrereqs(u.build && u.build.prerequisites);
  const supply = (u.build && u.build.supply_cost) || 0;
  const buildTime = (u.build && u.build.build_time) || 30;
  const baseSquadCap = (u.carrier && u.carrier.base_max_squadron_capacity) || 0;
  const carrierKinds = (u.carrier && Array.isArray(u.carrier.strikecraft_kinds)) ? [...u.carrier.strikecraft_kinds] : [];
  const squads = expLevels.length > 0
    ? expLevels.map(lv => u.carrier ? (baseSquadCap + ((lv.unit_modifiers && lv.unit_modifiers.additive_values && lv.unit_modifiers.additive_values.max_squadron_capacity) || 0)) : 0)
    : [baseSquadCap];
  const squadCap = squads[0] ?? baseSquadCap;
  const durability = (u.health && u.health.durability) || 0;
  const kind = u.target_filter_unit_type || null;
  const speed = (u.physics && u.physics.max_linear_speed) || (u.move && u.move.max_linear_speed) || 0;
  const turnSpeedDeg = (u.physics && u.physics.max_angular_speed) || 28;
  const turnSpeed = (turnSpeedDeg * Math.PI) / 180; // Sins II max_angular_speed is in deg/s -> rad/s
  const radius = (u.spatial && u.spatial.radius) || 60;
  const hyperSpeed = (u.hyperspace && u.hyperspace.speed) || 155000;
  const hyperCharge = (u.hyperspace && u.hyperspace.charge_time) || 8;
  const itemSlotsByLevel = (u.items && Array.isArray(u.items.levels))
    ? u.items.levels.map(l => l.max_ship_component_count || 0) : [0];
  const itemSlots = itemSlotsByLevel[0] || 0;
  const xpGiven = (u.levels && u.levels.experience_given_on_death) || Math.max(15, supply * 14);
  const researchPoints = (u.research_provider && u.research_provider.provided_research_points) || null;
  const slotsRequired = (u.structure && u.structure.slot_type)
    ? { type: u.structure.slot_type, count: u.structure.slots_required || 1 }
    : ((u.build && u.build.slot_type) ? { type: u.build.slot_type, count: u.build.slots_required || 1 } : null);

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
    nameKey,
    targetType: u.target_filter_unit_type,
    tags,
    role,
    kind,
    durability,
    radius,
    isScout,
    isColonyShip,
    canColonize,
    isHero,
    levels,
    amLevels,
    weapons,
    abilities,
    passiveAbilities,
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
    carrierKinds,
    speed,
    turnSpeed,
    hyperSpeed,
    hyperCharge,
    itemSlots,
    itemSlotsByLevel,
    xpGiven,
    researchPoints,
    strikecraft: u.strikecraft ? {
      kind: u.strikecraft.kind || 'interceptor',
      squadronSize: u.strikecraft.squadron_size || 1,
      buildTime: u.strikecraft.build_time || 35
    } : null,
    slotsRequired
  };
}

// === RESEARCH PARSER ===

function parseResearch(rId, readJson) {
  const rs = readJson(`entities/${rId}.research_subject`);
  if (!rs) return null;
  const p = rs.price || {};
  const exotics = {};
  for (const e of (rs.exotic_price || [])) {
    exotics[e.exotic_type] = (exotics[e.exotic_type] || 0) + (e.count || 0);
  }
  const prereqs = normalizePrereqs(rs.prerequisites);

  // Parse ALL buff_providers generically (fleet doctrines, shield burst unlock, shield mitigation,
  // energy resistance, plasma overcharge, demolition bonus, Wraith pop combat bonus, XP boost, etc.)
  const fleetMods = [];
  const burstTypes = [];
  const specialBuffs = [];

  for (const b of (rs.buff_providers || [])) {
    if (!b || !b.buff) continue;
    const filter = b.all_owned_units_target_filter || {};
    const unitTypes = Array.isArray(filter.unit_types) ? filter.unit_types : [];
    const constraints = Array.isArray(filter.constraints) ? filter.constraints : [];
    const ships = [];
    for (const c of constraints) {
      if (c.unit_definition) ships.push(c.unit_definition);
      for (const sc of (c.constraints || [])) if (sc.unit_definition) ships.push(sc.unit_definition);
    }

    if (b.buff === 'sgr_ability_unlock_shield_burst_restore') {
      burstTypes.push(...unitTypes);
      continue;
    }

    if (/^sgr89_.*_fleet_.*_effect$/.test(b.buff) && b.action_data_source) {
      const ads = readJson(`entities/${b.action_data_source}.action_data_source`);
      const avMap = buildActionValueMap(ads);
      for (const entry of (ads && ads.buff_unit_modifiers) || []) {
        const m = entry.buff_unit_modifier;
        if (!m) continue;
        fleetMods.push({
          ...m,
          ships,
          value: getValAt(resolveValSpec(avMap, m.value_id, 0), 0)
        });
      }
      continue;
    }

    // Parse general research-provided combat/progression buffs!
    const ads = b.action_data_source ? readJson(`entities/${b.action_data_source}.action_data_source`) : null;
    const avMap = buildActionValueMap(ads);
    const sem = extractBuffSemantics(b.buff, ads, avMap, readJson);
    const extraLevels = Array.isArray(b.extra_level_prerequisites)
      ? b.extra_level_prerequisites.map(lp => normalizePrereqs(lp)) : [];

    if (sem && (sem.unitMods.length || sem.weaponMods.length || sem.mitigations.length || sem.augmentDmg.length)) {
      specialBuffs.push({
        buffId: b.buff,
        unitTypes,
        ships,
        extraLevels,
        unitMods: sem.unitMods,
        weaponMods: sem.weaponMods,
        mitigations: sem.mitigations,
        augmentDmg: sem.augmentDmg
      });
    } else if (/sarcophagus_xp_boost/i.test(b.buff)) {
      specialBuffs.push({ buffId: b.buff, kind: 'xp_boost', value: 0.25, unitTypes, ships, extraLevels });
    } else if (/cloning_crew_persistence/i.test(b.buff)) {
      specialBuffs.push({ buffId: b.buff, kind: 'xp_boost', value: 0.20, unitTypes, ships, extraLevels });
    } else if (/combat_bonus_from_max_population/i.test(b.buff) && ads) {
      // Wraith on-board population combat bonus: read damage_bonus_modifier directly from ADS
      const dMod = (ads.buff_weapon_modifiers || []).find(x => x.buff_weapon_modifier_id === 'damage_bonus_modifier')?.buff_weapon_modifier;
      if (dMod) {
        specialBuffs.push({
          buffId: b.buff,
          unitTypes,
          ships,
          extraLevels,
          unitMods: [],
          weaponMods: [{
            type: dMod.modifier_type || 'damage',
            behavior: dMod.value_behavior || 'scalar',
            valSpec: resolveValSpec(avMap, dMod.value_id, 0.15),
            tags: dMod.tags || [],
            weaponType: null
          }],
          mitigations: [],
          augmentDmg: []
        });
      }
    }
  }

  return {
    id: rId,
    nameKey: rs.name || null,
    domain: rs.domain || 'military',
    tier: rs.tier || 0,
    time: rs.research_time || 60,
    price: { credits: p.credits || 0, metal: p.metal || 0, crystal: p.crystal || 0 },
    exotics,
    prereqs,
    weaponMods: rs.weapon_modifiers || [],
    unitMods: rs.unit_modifiers || [],
    fleetMods,
    burstTypes,
    specialBuffs,
    empireMods: rs.empire_modifiers || [],
    planetMods: rs.planet_modifiers || [],
    unitFactoryMods: rs.unit_factory_modifiers || [],
    exoticFactoryMods: rs.exotic_factory_modifiers || []
  };
}

// === UNIT ITEM PARSER (ship components, starbase upgrades, planet components) ===

function parseUnitItem(itemId, readJson, abilityCache) {
  const it = readJson(`entities/${itemId}.unit_item`);
  if (!it) return null;
  const p = it.price || (Array.isArray(it.item_level_prices) && it.item_level_prices[0]?.price) || {};
  const exotics = {};
  for (const e of (it.exotic_price || [])) exotics[e.exotic_type] = (exotics[e.exotic_type] || 0) + (e.count || 0);
  const prereqs = normalizePrereqs(it.build_prerequisites || it.prerequisites);
  const empireMods = [
    ...(Array.isArray(it.empire_modifiers) ? it.empire_modifiers : []),
    ...(Array.isArray(it.player_modifiers && it.player_modifiers.empire_modifiers) ? it.player_modifiers.empire_modifiers : [])
  ];
  const normMod = m => ({
    modifier_type: m.modifier_type,
    value_behavior: m.value_behavior || 'scalar',
    value: Array.isArray(m.values) ? (m.values[0] || 0) : (m.value || 0),
    values: Array.isArray(m.values) ? m.values : [m.value || 0],
    tags: m.tags || [],
    weapon_type: m.weapon_type || null
  });

  let itemAbility = null;
  if (it.ability) {
    if (!abilityCache.has(it.ability)) abilityCache.set(it.ability, parseAbility(it.ability, readJson));
    itemAbility = abilityCache.get(it.ability) || null;
  }

  const planetTypes = (it.planet_type_groups || []).flatMap(g => g.planet_types || []);

  return {
    id: itemId,
    nameKey: it.name || null,
    itemType: it.item_type || 'ship_component',
    buildGroup: it.build_group_id || null,
    requiredUnitTags: Array.isArray(it.required_unit_tags) ? it.required_unit_tags : [],
    maxCount: it.max_count_on_unit || 1,
    planetTypes: [...new Set(planetTypes)],
    price: { credits: p.credits || 0, metal: p.metal || 0, crystal: p.crystal || 0 },
    exotics,
    buildTime: it.build_time || 30,
    prereqs,
    weaponMods: (it.weapon_modifiers || []).map(normMod),
    unitMods: (it.unit_modifiers || []).map(normMod),
    empireMods: empireMods.map(normMod),
    planetMods: (it.planet_modifiers || []).map(normMod),
    unitFactoryMods: (it.unit_factory_modifiers || []).map(normMod),
    tradeCapacity: it.trade_capacity || null,
    ability: itemAbility
  };
}

// Extract starting config for one faction from a start_mode object
function extractStartModeForFaction(fId, pl, units, startCfg, readJson) {
  const startCapUnits = [];
  const startStructures = [];
  const arrivals = [];
  let extraSupply = 0;
  const rawStartUnits = [];

  const collect = (hpCfg) => {
    if (!hpCfg) return;
    if (hpCfg.starting_units_in_hyperspace && Array.isArray(hpCfg.starting_units_in_hyperspace.required_units)) {
      const delay = hpCfg.starting_units_in_hyperspace_duration || 0;
      for (const su of hpCfg.starting_units_in_hyperspace.required_units) {
        const uid = typeof su === 'string' ? su : su.unit;
        const count = typeof su.count === 'number' ? su.count : (Array.isArray(su.count) ? (su.count[0] || 1) : 1);
        if (uid) rawStartUnits.push({ uid, count, delay });
      }
    }
    if (hpCfg.starting_units_in_gravity_well && Array.isArray(hpCfg.starting_units_in_gravity_well.required_units)) {
      for (const su of hpCfg.starting_units_in_gravity_well.required_units) {
        const uid = typeof su === 'string' ? su : su.unit;
        const count = typeof su.count === 'number' ? su.count : (Array.isArray(su.count) ? (su.count[0] || 1) : 1);
        if (uid) rawStartUnits.push({ uid, count, delay: 0 });
      }
    }
    for (const form of (hpCfg.starting_units_in_formations || [])) {
      for (const su of (form.required_units || [])) {
        const uid = typeof su === 'string' ? su : su.unit;
        const count = typeof su.count === 'number' ? su.count : (Array.isArray(su.count) ? (su.count[0] || 1) : 1);
        if (uid) rawStartUnits.push({ uid, count, delay: 0 });
      }
    }
  };

  if (startCfg && startCfg.home_planet) collect(startCfg.home_planet);
  else collect(pl);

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

  const hasFreeCap = (startCfg && startCfg.free_starting_capital_ship === true)
    || (startCfg && startCfg.free_starting_capital_ship === undefined && Array.isArray(pl.starting_free_unit_build_kinds) && pl.starting_free_unit_build_kinds.includes('capital_ship'))
    || (!startCfg && Array.isArray(pl.starting_free_unit_build_kinds) && pl.starting_free_unit_build_kinds.includes('capital_ship'));
  if (startCapUnits.length === 0 && arrivals.length === 0 && hasFreeCap) {
    const freeCap = units.goauld_capital_carrier
      || Object.values(units).find(u => u.role === 'capital' && (!u.prereqs || u.prereqs.length === 0));
    if (freeCap) arrivals.push({ uid: freeCap.id, rem: freeCap.buildTime });
  }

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
  const sAssets = (startCfg && startCfg.starting_assets) || pl.default_starting_assets || {};
  return {
    startAssets: {
      credits: sAssets.credits || 4500,
      metal: sAssets.metal || 950,
      crystal: sAssets.crystal || 850
    },
    initial,
    initExo,
    starterTech,
    extraSupply,
    startCapUnits,
    startStructures,
    arrivals
  };
}

/**
 * Loads all 4 layers of Sins II / SGR2 data into an immutable structure suitable for worker_threads.
 * Options:
 *   - primaryDir: override L1 directory (e.g., INSTALLED_MOD_DIR for Encyclopédie)
 *   - overrides: Map<relPath, parsedJson> (e.g., Encyclopédie pending drafts!)
 *   - includeNames: boolean (attach FR/EN display names for UI)
 */
export function loadAllGameData(opts = {}) {
  const layers = opts.primaryDir
    ? [opts.primaryDir.replace(/\\/g, '/'), ...LAYERS.slice(1)]
    : LAYERS;
  const reader = (opts.primaryDir || opts.overrides)
    ? createLayerReader(layers, opts.overrides || null)
    : defaultReader;
  const { readJson } = reader;

  const tfMap = buildTargetFilterMap(readJson);
  const weaponCache = new Map();
  const abilityCache = new Map();

  // Load all 4 start modes
  const startModeMap = {};
  for (const sm of START_MODES) {
    const raw = readJson(`entities/${sm}_start_mode.start_mode`);
    startModeMap[sm] = new Map(
      ((raw && raw.faction_configurations) || []).map(c => [c.player_definition_id, c])
    );
  }

  const frText = opts.includeNames ? reader.readLocalizedTexts('fr') : null;
  const enText = opts.includeNames ? reader.readLocalizedTexts('en') : null;
  const cleanName = (k, fallback) => {
    if (!opts.includeNames || !k) return fallback;
    const raw = (frText && frText[k]) || (enText && enText[k]) || fallback;
    return String(raw).replace(/<[^>]+>/g, '').trim();
  };

  const factions = {};

  for (const fId of PLAYABLE_FACTIONS) {
    const pl = readJson(`entities/${fId}.player`);
    if (!pl) throw new Error(`Missing player: ${fId}`);

    // Research tree
    const research = {};
    for (const rId of (pl.research && pl.research.research_subjects || [])) {
      const pr = parseResearch(rId, readJson);
      if (pr) {
        if (opts.includeNames) pr.name = cleanName(pr.nameKey, rId);
        research[rId] = pr;
      }
    }

    // Collect every unit ID across buildable lists, structures, strikecraft & all 4 start modes
    const unitIds = new Set([
      ...(pl.buildable_units || []),
      ...(pl.faction_buildable_units || []),
      ...(pl.structures || []),
      ...(pl.buildable_strikecraft || [])
    ]);
    if (pl.titan) unitIds.add(pl.titan);
    const gatherUnits = cfg => {
      if (!cfg) return;
      for (const grp of [cfg.starting_units_in_hyperspace, cfg.starting_units_in_gravity_well, ...(cfg.starting_units_in_formations || [])]) {
        for (const su of (grp && grp.required_units || [])) {
          const uid = typeof su === 'string' ? su : su.unit;
          if (uid) unitIds.add(uid);
        }
      }
    };
    gatherUnits(pl);
    for (const sm of START_MODES) {
      const cfg = startModeMap[sm].get(fId);
      if (cfg && cfg.home_planet) gatherUnits(cfg.home_planet);
    }

    const units = {};
    for (const uid of unitIds) {
      const pu = parseUnit(uid, readJson, tfMap, weaponCache, abilityCache);
      if (pu) {
        if (opts.includeNames) pu.name = cleanName(pu.nameKey, uid);
        units[uid] = pu;
      }
    }

    // Start mode profiles for this faction (normal default + quick/advanced/basic)
    const startModes = {};
    for (const sm of START_MODES) {
      startModes[sm] = extractStartModeForFaction(fId, pl, units, startModeMap[sm].get(fId) || null, readJson);
    }
    const normalStart = startModes.normal;

    const strikecraft = (pl.buildable_strikecraft || []).map(id => units[id]).filter(Boolean);

    const shipItems = (pl.ship_components || []).map(id => {
      const it = parseUnitItem(id, readJson, abilityCache);
      if (it && opts.includeNames) it.name = cleanName(it.nameKey, id);
      return it;
    }).filter(Boolean);
    const planetItems = (pl.planet_components || []).map(id => {
      const it = parseUnitItem(id, readJson, abilityCache);
      if (it && opts.includeNames) it.name = cleanName(it.nameKey, id);
      return it;
    }).filter(Boolean);

    const startPlanetComps = (pl.home_planet && pl.home_planet.starting_planet_components || [])
      .map(id => parseUnitItem(id, readJson, abilityCache)).filter(Boolean);

    // Wraith colonize population -> max_supply factor + planet item supply bonuses
    let wraithPopSupplyFactor = 0.25;
    if (fId === 'sgr_wraith') {
      const wcol = readJson('entities/wraith_colonize.action_data_source');
      const vEntry = wcol && Array.isArray(wcol.action_values)
        ? wcol.action_values.find(v => v.action_value_id === 'wraith_planet_supply_value') : null;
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

    const homeIncome = (pl.home_planet && pl.home_planet.levels && pl.home_planet.levels[0] && pl.home_planet.levels[0].income_rates)
      || { credits: 1.5, metal: 0.6, crystal: 0.6 };

    const planetTypes = {};
    for (const pt of Object.values(pl.planet_types || {})) {
      if (!pt || !pt.planet_type) continue;
      planetTypes[pt.planet_type] = {
        type: pt.planet_type,
        canColonize: pt.can_ever_be_colonized !== false,
        colonizePrereqs: normalizePrereqs(pt.colonization_research_prerequisites),
        commerce: (pt.tracks && pt.tracks.commerce) || [],
        mining: (pt.tracks && pt.tracks.mining) || [],
        defense: (pt.tracks && pt.tracks.defense) || [],
        logistics: (pt.tracks && pt.tracks.logistics) || []
      };
    }

    const supplyLevels = (pl.max_supply && pl.max_supply.levels || []).map(lv => ({
      maxSupply: lv.max_supply || 0,
      prereqs: normalizePrereqs(lv.prerequisites)
    }));

    const globalLimits = {};
    const starLimits = {};
    const planetLimits = {};
    for (const lim of (pl.unit_limits && pl.unit_limits.global || [])) {
      if (lim.tag) globalLimits[lim.tag] = lim.unit_limit;
    }
    for (const lim of (pl.unit_limits && pl.unit_limits.star || [])) {
      if (lim.tag) starLimits[lim.tag] = lim.unit_limit;
    }
    for (const lim of (pl.unit_limits && pl.unit_limits.planet || [])) {
      if (lim.tag) planetLimits[lim.tag] = lim.unit_limit;
    }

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
    const ultRs = ultimateTech ? readJson(`entities/${ultimateTech}.research_subject`) : null;
    const freeUltimate = (ultRs && ultRs.windfall && Array.isArray(ultRs.windfall.exotics_given))
      ? ((ultRs.windfall.exotics_given.find(t => t.exotic_type === 'ultimate') || {}).count || 0) : 0;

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
      let bestSet = null;
      for (const tu of titanUnits) {
        const tmp = new Set();
        for (const r of bestTitanBranch(tu.prereqs)) visitChain(r, tmp);
        if (!bestSet || tmp.size < bestSet.size) bestSet = tmp;
      }
      if (bestSet) for (const r of bestSet) titanChain.add(r);
    }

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
      wraithPopSupplyFactor,
      planetItemSupplyMap,
      startPlanetSupplyAdd,
      // Keep top-level normal start fields for backwards compatibility + full startModes map
      startAssets: normalStart.startAssets,
      initial: normalStart.initial,
      initExo: normalStart.initExo,
      starterTech: normalStart.starterTech,
      extraSupply: normalStart.extraSupply,
      arrivals: normalStart.arrivals,
      startCapUnits: normalStart.startCapUnits,
      startStructures: normalStart.startStructures,
      startModes,
      homeIncome,
      startPlanetComps,
      asteroidRates: pl.asteroid_extraction_rates || { metal: 0.3, crystal: 0.3 },
      tradeRates: (pl.trade && pl.trade.trade_income_rates) || { credits: 1.2, metal: 0.6, crystal: 0.6 },
      planetTypes,
      supplyLevels,
      globalLimits,
      starLimits,
      planetLimits,
      exoticsDef,
      ultimateTech,
      freeUltimate,
      ultimateChain: [...ultimateChain],
      titanChain: [...titanChain],
      researchTiers,
      research,
      units,
      strikecraft,
      shipItems,
      planetItems,
      aiResearchPriorities: (pl.ai && pl.ai.research_priorities) || []
    };
  }

  return { factions, startModes: START_MODES };
}

// Self-test when run directly
if (process.argv[1] && process.argv[1].endsWith('data_loader.mjs')) {
  const t0 = Date.now();
  const data = loadAllGameData({ includeNames: true });
  console.log(`Loaded ${Object.keys(data.factions).length} factions in ${Date.now() - t0} ms`);
  for (const [id, f] of Object.entries(data.factions)) {
    const combatUnits = Object.values(f.units).filter(u => ['corvette','frigate','cruiser','superheavy','capital','titan'].includes(u.role) && u.totalBaseDps + u.squadCap > 0);
    const totalAct = combatUnits.reduce((a, u) => a + u.abilities.length, 0);
    const totalPas = combatUnits.reduce((a, u) => a + u.passiveAbilities.length, 0);
    const specialTechs = Object.values(f.research).reduce((a, r) => a + (r.specialBuffs?.length || 0), 0);
    const reqItemWpns = Object.values(f.units).reduce((a, u) => a + u.weapons.filter(w => w.reqItem).reduce((s, w) => s + w.count, 0), 0);
    console.log(`  ${id.padEnd(16)} | techs=${Object.keys(f.research).length}(spBuff=${specialTechs}) | ships=${combatUnits.length} | actAb=${totalAct} pasAb=${totalPas} | reqItemWpn=${reqItemWpns} | sc=${f.strikecraft.length} | items=${f.shipItems.length}/${f.planetItems.length}`);
  }
}
