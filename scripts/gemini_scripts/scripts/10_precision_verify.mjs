import fs from 'node:fs';
import path from 'node:path';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};
const LAYER_ORDER = ['main', 'sgr2', 'mem', 'base'];
const OUT_DIR = 'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch';

function walk(dir, baseDir = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, baseDir, out);
    else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      out.push({ rel, relLower: rel.toLowerCase(), full, size: fs.statSync(full).size });
    }
  }
  return out;
}
function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

const layerFiles = {};
const vfs = new Map();
for (const layer of LAYER_ORDER) {
  const list = walk(ROOTS[layer]);
  layerFiles[layer] = new Map(list.map(f => [f.relLower, f]));
}
for (const layer of [...LAYER_ORDER].reverse()) {
  for (const [k, f] of layerFiles[layer]) vfs.set(k, { ...f, layer });
}
function getEnt(type, id) {
  const f = vfs.get(`entities/${id.toLowerCase()}.${type}`);
  if (!f) return null;
  try { return { layer: f.layer, rel: f.rel, data: readJson(f.full) }; } catch { return null; }
}

// Inspect structure of abilities in a capital unit and buildable lists in a player
const ancCol = getEnt('unit', 'ancients_capital_colony');
console.log('ancients_capital_colony.unit abilities:', JSON.stringify(ancCol.data.abilities));
const asuCol = getEnt('unit', 'asurans_capital_colony');
console.log('asurans_capital_colony.unit abilities:', JSON.stringify(asuCol.data.abilities));
const oriPri = getEnt('unit', 'ori_prior_ship');
console.log('ori_prior_ship.unit abilities:', JSON.stringify(oriPri.data.abilities));

const ancPl = getEnt('player', 'sgr_ancients');
console.log('sgr_ancients.player keys:', Object.keys(ancPl.data));
console.log('sgr_ancients.player structure_builder:', JSON.stringify(ancPl.data.structure_builder || null)?.slice(0, 300));
console.log('sgr_ancients.player unit_build_groups sample:', JSON.stringify(ancPl.data.unit_build_groups || null)?.slice(0, 300));

const playerUniforms = readJson(vfs.get('uniforms/player.uniforms').full);
const PLAYABLE = playerUniforms.pickable_players || [];

// Helper to get ALL units accessible to a player (buildable_units + structure_builder + unit_factories + carriers + starting units)
function getPlayerAllUnits(plData) {
  const set = new Set(plData.buildable_units || []);
  // Also walk structure_builder / buildable_structures / starting_units / unit_factories
  const collect = (arr) => { if (Array.isArray(arr)) arr.forEach(x => { if (typeof x === 'string') set.add(x); }); };
  collect(plData.buildable_structures);
  collect(plData.structure_builder?.buildable_units);
  for (const r of (plData.starting_units_in_hyperspace?.required_units || [])) if (r.unit) set.add(r.unit);
  for (const r of (plData.starting_units_in_gravity_well?.required_units || [])) if (r.unit) set.add(r.unit);
  // Expand via unit_factory.buildable_units and structure_builder.buildable_units and carrier.buildable_strikecraft iteratively
  let changed = true;
  while (changed) {
    changed = false;
    for (const uid of [...set]) {
      const u = getEnt('unit', uid);
      if (!u?.data) continue;
      const more = [
        ...(u.data.unit_factory?.buildable_units || []),
        ...(u.data.structure_builder?.buildable_units || []),
        ...(u.data.carrier?.buildable_strikecraft || []),
        ...(u.data.planet?.starting_structures || []),
      ];
      for (const m of more) {
        if (typeof m === 'string' && !set.has(m)) { set.add(m); changed = true; }
      }
    }
  }
  return set;
}

// 1. Check real research coord overlaps: (domain, field, coord)
console.log('\n=== 1. RESEARCH COORD OVERLAPS (domain + field + coord) ===');
const realCoordOverlaps = [];
for (const pid of PLAYABLE) {
  const pl = getEnt('player', pid);
  const map = new Map();
  for (const rid of (pl.data.research?.research_subjects || [])) {
    const r = getEnt('research_subject', rid);
    if (!r?.data?.field_coord) continue;
    const key = `${r.data.domain}|${r.data.field}|${r.data.field_coord[0]},${r.data.field_coord[1]}`;
    if (map.has(key)) {
      realCoordOverlaps.push({ player: pid, key, a: map.get(key), b: rid });
    } else map.set(key, rid);
  }
}
console.log(`  Real (domain, field, coord) overlaps: ${realCoordOverlaps.length}`);
for (const o of realCoordOverlaps.slice(0, 20)) console.log('   ', JSON.stringify(o));

// 2. Check starting_units forced_leveled_up_ability & loadouts properly
console.log('\n=== 2. STARTING FORCED ABILITY & LOADOUT CHECK ===');
function getUnitAbilities(uData) {
  if (!uData?.abilities) return [];
  if (Array.isArray(uData.abilities)) {
    return uData.abilities.flatMap(a => {
      if (typeof a === 'string') return [a];
      if (Array.isArray(a.abilities)) return a.abilities;
      if (a.ability) return [a.ability];
      if (a.ability_id) return [a.ability_id];
      return [];
    });
  }
  return [];
}
for (const pid of PLAYABLE) {
  const pl = getEnt('player', pid);
  for (const req of (pl.data.starting_units_in_hyperspace?.required_units || [])) {
    if (req.options?.forced_leveled_up_ability) {
      const u = getEnt('unit', req.unit);
      const abs = getUnitAbilities(u?.data);
      const ok = abs.includes(req.options.forced_leveled_up_ability);
      console.log(`  ${pid} -> ${req.unit} forced=${req.options.forced_leveled_up_ability} ok=${ok} (unit has: ${abs.join(', ')})`);
    }
  }
}

const realLoadoutIssues = [];
for (const layer of ['main', 'sgr2']) {
  for (const [k, f] of layerFiles[layer]) {
    if (!k.startsWith('entities/') || !k.endsWith('.loadout')) continue;
    if (layer === 'sgr2' && layerFiles.main.has(k)) continue;
    const id = path.basename(f.rel, '.loadout');
    const u = getEnt('unit', id);
    const ld = readJson(f.full);
    if (!u?.data) { realLoadoutIssues.push({ layer, loadout: id, issue: 'no_unit' }); continue; }
    const abs = getUnitAbilities(u.data);
    for (const lo of (ld.loadouts || [])) {
      const bad = (lo.ability_picking_order || []).filter(i => i < 0 || i >= abs.length);
      if (bad.length) realLoadoutIssues.push({ layer, loadout: id, name: lo.name, abCount: abs.length, bad });
    }
  }
}
console.log(`  Real loadout issues: ${realLoadoutIssues.length}`);
for (const x of realLoadoutIssues) console.log('   ', JSON.stringify(x));

// 3. Check faction_picker_pages.manifest against FULL player accessible units
console.log('\n=== 3. FACTION PICKER vs FULL PLAYER ACCESSIBLE UNITS ===');
const fp = readJson(vfs.get('gui/front_end/faction_picker_pages.manifest').full);
const realFpMismatches = [];
for (const sec of (fp.unit_sections || [])) {
  const pl = getEnt('player', sec.race);
  if (!pl?.data) { realFpMismatches.push({ race: sec.race, issue: 'no_player' }); continue; }
  const allUnits = getPlayerAllUnits(pl.data);
  for (const uid of (sec.unit_ids || [])) {
    if (!allUnits.has(uid)) {
      realFpMismatches.push({ race: sec.race, section: sec.section_id, unit: uid });
    }
  }
}
console.log(`  Real faction_picker unit mismatches: ${realFpMismatches.length}`);
for (const m of realFpMismatches.slice(0, 30)) console.log('   ', JSON.stringify(m));
// Also check if sgr_goauld_baal has unit_sections in faction_picker_pages.manifest!
const fpRaces = new Set((fp.unit_sections || []).map(s => s.race));
console.log('  Races in faction_picker unit_sections:', [...fpRaces].join(', '));
console.log('  Playable players missing from faction_picker unit_sections:', PLAYABLE.filter(p => !fpRaces.has(p)).join(', '));

// 4. List ALL 32 unreferenced entities & 6 meshes & 4 portraits in MAIN from 08_orphans_and_vfx.json
console.log('\n=== 4. FULL LIST OF UNREFERENCED ENTITIES / MESHES / PORTRAITS / TEXTURES IN MAIN ===');
const orph = readJson(path.join(OUT_DIR, '08_orphans_and_vfx.json'));
for (const dir of ['entities', 'meshes', 'player_portraits', 'textures']) {
  const list = orph.orphanDetails[dir] || [];
  console.log(`  [${dir}] (${list.length}):`, list.map(x => x.rel).join(', '));
}

// 5. Check ALL action_value_id and target_filter_id references inside MAIN abilities, buffs, action_data_sources, unit_items!
console.log('\n=== 5. ACTION_VALUE_ID & TARGET_FILTER_ID VALIDATION IN MAIN ===');
const adsMap = new Map();
for (const [k, f] of vfs) {
  if (k.startsWith('entities/') && k.endsWith('.action_data_source')) {
    try {
      const id = path.basename(f.rel, '.action_data_source');
      const d = readJson(f.full);
      adsMap.set(id, {
        values: new Set((d.action_values || []).map(x => x.action_value_id)),
        filters: new Set((d.target_filters || []).map(x => x.target_filter_id)),
      });
    } catch {}
  }
}
// Uniforms target filters from action.uniforms
const uniformTargetFilters = new Set();
for (const layer of [...LAYER_ORDER].reverse()) {
  const f = layerFiles[layer].get('uniforms/action.uniforms');
  if (!f) continue;
  const d = readJson(f.full);
  for (const tf of (d.target_filters || [])) if (tf.target_filter_id) uniformTargetFilters.add(tf.target_filter_id);
}

const brokenActionVals = [];
const brokenTargetFilters = [];
for (const [k, f] of layerFiles.main) {
  const ext = path.extname(k);
  if (!['.ability', '.buff', '.unit_item', '.action_data_source'].includes(ext)) continue;
  const d = readJson(f.full);
  const topAds = ext === '.action_data_source' ? path.basename(f.rel, '.action_data_source') : d.action_data_source;
  const walk = (o, adsId, p = '') => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((x, i) => walk(x, adsId, `${p}[${i}]`)); return; }
    const curAds = typeof o.action_data_source === 'string' ? o.action_data_source : adsId;
    const adsInfo = curAds ? adsMap.get(curAds) : null;
    for (const [key, val] of Object.entries(o)) {
      const np = p ? `${p}.${key}` : key;
      if ((key === 'value_id' || key.endsWith('_value') || key === 'duration_value' || key === 'radius_value' || key === 'range_value' || key === 'damage_value' || key === 'chance_value') && typeof val === 'string') {
        // Only check if it looks like an action value id (not a built-in keyword/number)
        if (adsInfo && !['constant', 'uniforms'].includes(val) && !key.startsWith('modifier_')) {
          if (key === 'value_id' && !adsInfo.values.has(val)) {
            brokenActionVals.push({ file: f.rel, ads: curAds, path: np, value: val });
          }
        }
      }
      if (key === 'target_filter_id' && typeof val === 'string' && !np.startsWith('target_filters[')) {
        const inAds = adsInfo ? adsInfo.filters.has(val) : false;
        const inUni = uniformTargetFilters.has(val);
        if (!inAds && !inUni) {
          brokenTargetFilters.push({ file: f.rel, ads: curAds, path: np, filter: val });
        }
      }
      if (val && typeof val === 'object') walk(val, curAds, np);
    }
  };
  walk(d, topAds);
}
console.log(`  Broken action value_id refs in MAIN: ${brokenActionVals.length}`);
for (const b of brokenActionVals.slice(0, 20)) console.log('   ', JSON.stringify(b));
console.log(`  Broken target_filter_id refs in MAIN: ${brokenTargetFilters.length}`);
for (const b of brokenTargetFilters.slice(0, 20)) console.log('   ', JSON.stringify(b));

// 6. Check ALL unit_items and abilities for cross-faction prerequisite issues using FULL player accessible units!
console.log('\n=== 6. CHECK ALL PLAYER UNITS/ABILITIES/ITEMS REACHABILITY ===');
const unreachableUnits = [];
const unreachableAbilities = [];
const unreachableItems = [];
for (const pid of PLAYABLE) {
  const pl = getEnt('player', pid);
  const resIds = new Set(pl.data.research?.research_subjects || []);
  const allUnits = getPlayerAllUnits(pl.data);
  const checkPr = (pr) => {
    if (!pr || pr.length === 0) return { ok: true, missing: [] };
    const missing = [];
    let ok = false;
    for (const grp of pr) {
      const arr = Array.isArray(grp) ? grp : [grp];
      const miss = arr.filter(x => !resIds.has(x));
      if (miss.length === 0) ok = true;
      else missing.push(...miss);
    }
    return { ok, missing };
  };
  for (const uid of allUnits) {
    const u = getEnt('unit', uid);
    if (!u?.data) continue;
    const upr = checkPr(u.data.build?.prerequisites);
    if (!upr.ok) unreachableUnits.push({ player: pid, unit: uid, missing: upr.missing });
    for (const abId of getUnitAbilities(u.data)) {
      const ab = getEnt('ability', abId);
      if (!ab?.data) continue;
      const apr = checkPr(ab.data.prerequisites);
      if (!apr.ok) unreachableAbilities.push({ player: pid, unit: uid, ability: abId, missing: apr.missing });
    }
  }
  const allItems = new Set([
    ...(pl.data.unit_items?.ship_components || []),
    ...(pl.data.unit_items?.planet_components || []),
    ...(pl.data.unit_items?.starbase_components || []),
    ...(pl.data.buildable_items || []),
  ]);
  for (const itId of allItems) {
    const it = getEnt('unit_item', itId);
    if (!it?.data) continue;
    const ipr = checkPr(it.data.prerequisites);
    if (!ipr.ok) unreachableItems.push({ player: pid, item: itId, missing: ipr.missing });
  }
}
console.log(`  Unreachable units: ${unreachableUnits.length}`);
for (const x of unreachableUnits.slice(0, 15)) console.log('   ', JSON.stringify(x));
console.log(`  Unreachable abilities: ${unreachableAbilities.length}`);
for (const x of unreachableAbilities.slice(0, 15)) console.log('   ', JSON.stringify(x));
console.log(`  Unreachable items: ${unreachableItems.length}`);
for (const x of unreachableItems.slice(0, 15)) console.log('   ', JSON.stringify(x));

// 7. Check base scenarios for "skybox_random"
const baseScenDir = path.join(ROOTS.base, 'scenarios');
console.log('\n=== 7. BASE SCENARIO CHECK ===');
console.log('  Base scenarios count:', fs.readdirSync(baseScenDir).length);
