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

console.log('Indexing 4 layers...');
const layerFiles = {};
const vfs = new Map(); // relLower -> { layer, full, rel, size }
for (const layer of LAYER_ORDER) {
  const list = walk(ROOTS[layer]);
  layerFiles[layer] = new Map(list.map(f => [f.relLower, f]));
}
for (const layer of [...LAYER_ORDER].reverse()) {
  for (const [k, f] of layerFiles[layer]) {
    vfs.set(k, { ...f, layer });
  }
}

function readJson(fullPath) {
  const raw = fs.readFileSync(fullPath, 'utf8');
  const hasBom = raw.charCodeAt(0) === 0xfeff;
  const clean = hasBom ? raw.slice(1) : raw;
  const data = JSON.parse(clean);
  return { data, hasBom, raw: clean };
}

function resolveVfs(rel) {
  return vfs.get(rel.replace(/\\/g, '/').toLowerCase()) || null;
}

// 1. Parse ALL JSON files in MAIN and check syntax + BOM + duplicate keys
const JSON_EXTS = new Set([
  '.entity_manifest', '.ability', '.action_data_source', '.unit', '.unit_skin',
  '.weapon', '.buff', '.unit_item', '.research_subject', '.loadout', '.player',
  '.npc_reward', '.manifest', '.localized_text', '.mesh_material', '.sound',
  '.uniforms', '.brush', '.death_sequence', '.death_sequence_group',
  '.beam_effect', '.particle_effect', '.shield_effect', '.exhaust_trail_effect',
  '.player_ai_personality', '.player_color_group', '.player_icon', '.player_portrait',
  '.scenario', '.start_mode', '.formation', '.flight_pattern', '.exotic', '.gui'
]);

const jsonErrors = [];
const bomFiles = [];
const parsedMain = new Map(); // relLower -> data

for (const [relLower, f] of layerFiles.main) {
  const ext = path.extname(relLower);
  if (JSON_EXTS.has(ext) || relLower === '.mod_meta_data') {
    try {
      const r = readJson(f.full);
      if (r.hasBom) bomFiles.push(f.rel);
      parsedMain.set(relLower, r.data);
    } catch (e) {
      jsonErrors.push({ file: f.rel, error: e.message });
    }
  }
}
console.log(`Main JSON parsed: ${parsedMain.size}, errors: ${jsonErrors.length}, BOMs: ${bomFiles.length}`);

// Also parse SGR2 and MEM JSONs for syntax errors (dependencies health)
const depJsonErrors = [];
for (const layer of ['sgr2', 'mem']) {
  for (const [relLower, f] of layerFiles[layer]) {
    const ext = path.extname(relLower);
    if (JSON_EXTS.has(ext) || relLower === '.mod_meta_data') {
      try {
        readJson(f.full);
      } catch (e) {
        depJsonErrors.push({ layer, file: f.rel, error: e.message });
      }
    }
  }
}
console.log(`Dep (SGR2+MEM) JSON errors: ${depJsonErrors.length}`);

// 2. Manifest Integrity Check
const ENTITY_TYPES = [
  'ability', 'action_data_source', 'buff', 'exotic', 'flight_pattern',
  'formation', 'loadout', 'npc_reward', 'player', 'research_subject',
  'start_mode', 'unit', 'unit_item', 'unit_skin', 'weapon'
];

const manifestsByLayer = {};
const mergedManifests = {};
const manifestIssues = {
  unregisteredNewInMain: [],
  missingFileForMainManifestId: [],
  duplicateInMainManifest: [],
  alreadyInLowerManifest: [],
  unregisteredNewInSgr2: [],
  missingFileForSgr2ManifestId: [],
};

for (const et of ENTITY_TYPES) {
  manifestsByLayer[et] = {};
  const merged = new Set();
  for (const layer of LAYER_ORDER) {
    const f = layerFiles[layer].get(`entities/${et}.entity_manifest`);
    if (f) {
      try {
        const d = readJson(f.full).data;
        const ids = d.ids || [];
        manifestsByLayer[et][layer] = ids;
        for (const id of ids) merged.add(id);
      } catch (e) {
        manifestsByLayer[et][layer] = [];
      }
    } else {
      manifestsByLayer[et][layer] = [];
    }
  }
  mergedManifests[et] = merged;

  // Check duplicates inside main manifest
  const seen = new Set();
  for (const id of manifestsByLayer[et].main) {
    if (seen.has(id)) manifestIssues.duplicateInMainManifest.push({ type: et, id });
    seen.add(id);
    // Check if file exists
    if (!resolveVfs(`entities/${id}.${et}`)) {
      manifestIssues.missingFileForMainManifestId.push({ type: et, id });
    }
    // Check if already in sgr2/mem/base manifest
    for (const lower of ['sgr2', 'mem', 'base']) {
      if (manifestsByLayer[et][lower].includes(id)) {
        manifestIssues.alreadyInLowerManifest.push({ type: et, id, lower });
      }
    }
  }

  // Check every entity file in main of type `et`: is it in mergedManifests[et]?
  const suffix = `.${et}`;
  for (const [relLower, f] of layerFiles.main) {
    if (relLower.startsWith('entities/') && relLower.endsWith(suffix)) {
      const id = path.basename(f.rel, suffix);
      if (!merged.has(id)) {
        manifestIssues.unregisteredNewInMain.push({ type: et, id, file: f.rel });
      }
    }
  }
  // Check sgr2 too
  for (const id of manifestsByLayer[et].sgr2) {
    if (!resolveVfs(`entities/${id}.${et}`)) {
      manifestIssues.missingFileForSgr2ManifestId.push({ type: et, id });
    }
  }
  for (const [relLower, f] of layerFiles.sgr2) {
    if (relLower.startsWith('entities/') && relLower.endsWith(suffix)) {
      const id = path.basename(f.rel, suffix);
      if (!merged.has(id)) {
        manifestIssues.unregisteredNewInSgr2.push({ type: et, id, file: f.rel });
      }
    }
  }
}

console.log('Manifest issues:', Object.fromEntries(Object.entries(manifestIssues).map(([k, v]) => [k, v.length])));

// 3. Build Asset Indexes in VFS (textures, meshes, materials, sounds, effects, brushes, portraits, icons, colors, death_sequences)
const vfsByDirAndStem = {
  textures: new Set(),
  meshes: new Set(),
  mesh_materials: new Set(),
  sounds: new Set(),
  sound_ogg: new Set(),
  effects_particle: new Set(),
  effects_beam: new Set(),
  effects_shield: new Set(),
  effects_exhaust: new Set(),
  brushes: new Set(),
  player_portraits: new Set(),
  player_icons: new Set(),
  player_colors: new Set(),
  player_ai_personalities: new Set(),
  death_sequence_groups: new Set(),
  death_sequences: new Set(),
  scenarios: new Set(),
  texture_animations: new Set(),
  skyboxes: new Set(),
  gravity_well_props: new Set(),
};

for (const [relLower, f] of vfs) {
  const ext = path.extname(relLower);
  const stem = path.basename(relLower, ext);
  if (relLower.startsWith('textures/')) vfsByDirAndStem.textures.add(stem);
  else if (relLower.startsWith('meshes/') && ext === '.mesh') vfsByDirAndStem.meshes.add(stem);
  else if (relLower.startsWith('mesh_materials/') && ext === '.mesh_material') vfsByDirAndStem.mesh_materials.add(stem);
  else if (relLower.startsWith('sounds/') && ext === '.sound') vfsByDirAndStem.sounds.add(stem);
  else if (relLower.startsWith('sounds/') && ext === '.ogg') vfsByDirAndStem.sound_ogg.add(stem);
  else if (relLower.startsWith('effects/') && ext === '.particle_effect') vfsByDirAndStem.effects_particle.add(stem);
  else if (relLower.startsWith('effects/') && ext === '.beam_effect') vfsByDirAndStem.effects_beam.add(stem);
  else if (relLower.startsWith('effects/') && ext === '.shield_effect') vfsByDirAndStem.effects_shield.add(stem);
  else if (relLower.startsWith('effects/') && ext === '.exhaust_trail_effect') vfsByDirAndStem.effects_exhaust.add(stem);
  else if (relLower.startsWith('brushes/') && ext === '.brush') vfsByDirAndStem.brushes.add(stem);
  else if (relLower.startsWith('player_portraits/') && ext === '.player_portrait') vfsByDirAndStem.player_portraits.add(stem);
  else if (relLower.startsWith('player_icons/') && ext === '.player_icon') vfsByDirAndStem.player_icons.add(stem);
  else if (relLower.startsWith('player_colors/') && ext === '.player_color_group') vfsByDirAndStem.player_colors.add(stem);
  else if (relLower.startsWith('player_ai_personalities/') && ext === '.player_ai_personality') vfsByDirAndStem.player_ai_personalities.add(stem);
  else if (relLower.startsWith('death_sequences/') && ext === '.death_sequence_group') vfsByDirAndStem.death_sequence_groups.add(stem);
  else if (relLower.startsWith('death_sequences/') && ext === '.death_sequence') vfsByDirAndStem.death_sequences.add(stem);
  else if (relLower.startsWith('scenarios/') && ext === '.scenario') vfsByDirAndStem.scenarios.add(stem);
  else if (relLower.startsWith('texture_animations/') && ext === '.texture_animation') vfsByDirAndStem.texture_animations.add(stem);
  else if (relLower.startsWith('skyboxes/') && ext === '.skybox') vfsByDirAndStem.skyboxes.add(stem);
  else if (relLower.startsWith('gravity_well_props/')) vfsByDirAndStem.gravity_well_props.add(stem);
}

// Merge localized_text across layers (base -> mem -> sgr2 -> main)
const loc = { en: {}, fr: {} };
const locMainKeys = { en: new Set(), fr: new Set() };
const locSgr2Keys = { en: new Set() };
for (const lang of ['en', 'fr']) {
  for (const layer of [...LAYER_ORDER].reverse()) {
    const f = layerFiles[layer].get(`localized_text/${lang}.localized_text`);
    if (f) {
      try {
        const d = readJson(f.full).data;
        for (const [k, v] of Object.entries(d)) {
          loc[lang][k] = v;
          if (layer === 'main') locMainKeys[lang].add(k);
          if (layer === 'sgr2' && lang === 'en') locSgr2Keys.en.add(k);
        }
      } catch (e) {}
    }
  }
}
console.log(`Merged localized_text: EN=${Object.keys(loc.en).length} (main:${locMainKeys.en.size}), FR=${Object.keys(loc.fr).length} (main:${locMainKeys.fr.size})`);

// Load merged unit_tags and unit_mutations from uniforms
function loadMergedUniformArray(filename, key) {
  let arr = [];
  for (const layer of [...LAYER_ORDER].reverse()) {
    const f = layerFiles[layer].get(`uniforms/${filename}`);
    if (!f) continue;
    try {
      const d = readJson(f.full).data;
      if (d[`overwrite_${key}`]) arr = [];
      if (Array.isArray(d[key])) arr = arr.concat(d[key]);
    } catch (e) {}
  }
  return arr;
}

const unitTagsArr = loadMergedUniformArray('unit_tag.uniforms', 'unit_tags');
const validUnitTags = new Set(unitTagsArr.map(x => typeof x === 'string' ? x : x.name));
const unitMutationsArr = loadMergedUniformArray('unit_mutation.uniforms', 'mutations');
const validUnitMutations = new Set(unitMutationsArr.map(x => typeof x === 'string' ? x : x.name));
console.log(`Valid unit_tags: ${validUnitTags.size}, unit_mutations: ${validUnitMutations.size}`);

// Helper to get resolved entity JSON from VFS (cached)
const entityCache = new Map();
function getEntity(type, id) {
  const key = `${type}:${id}`;
  if (entityCache.has(key)) return entityCache.get(key);
  const f = resolveVfs(`entities/${id}.${type}`);
  if (!f) { entityCache.set(key, null); return null; }
  try {
    const d = readJson(f.full).data;
    const res = { layer: f.layer, rel: f.rel, data: d };
    entityCache.set(key, res);
    return res;
  } catch (e) {
    entityCache.set(key, { layer: f.layer, rel: f.rel, error: e.message });
    return entityCache.get(key);
  }
}

// 4. Deep Reference Validation across ALL files in MAIN + ALL Stargate entities from SGR2/MEM
// Collect all entity files that are either in MAIN or belong to Stargate (in SGR2/MEM, resolved via VFS)
const auditTargets = []; // { rel, layer, ext, data }
const visitedRel = new Set();

// First add all JSON files from main
for (const [relLower, data] of parsedMain) {
  const f = layerFiles.main.get(relLower);
  auditTargets.push({ rel: f.rel, relLower, layer: 'main', ext: path.extname(relLower), data });
  visitedRel.add(relLower);
}
// Then add all SGR2 and MEM JSON files that were NOT overridden by main (so we audit the complete active Stargate mod stack!)
for (const layer of ['sgr2', 'mem']) {
  for (const [relLower, f] of layerFiles[layer]) {
    if (visitedRel.has(relLower)) continue;
    const ext = path.extname(relLower);
    if (!JSON_EXTS.has(ext)) continue;
    try {
      const data = readJson(f.full).data;
      auditTargets.push({ rel: f.rel, relLower, layer, ext, data });
      visitedRel.add(relLower);
    } catch (e) {}
  }
}
console.log(`Total active Stargate-stack JSON files to validate: ${auditTargets.length} (main: ${parsedMain.size})`);

// Reference checks
const refErrors = []; // { sourceFile, sourceLayer, category, field, targetId, detail }
const referencedMainAssets = new Set(); // track used assets in main

function markUsed(relLower) {
  referencedMainAssets.add(relLower);
}

function addRefError(src, category, field, targetId, detail = '') {
  refErrors.push({
    sourceFile: src.rel,
    sourceLayer: src.layer,
    category,
    field,
    targetId,
    detail,
  });
}

function checkEntityRef(src, type, field, id) {
  if (!id || typeof id !== 'string') return;
  markUsed(`entities/${id.toLowerCase()}.${type}`);
  const f = resolveVfs(`entities/${id}.${type}`);
  if (!f) {
    addRefError(src, `missing_${type}`, field, id, `File entities/${id}.${type} not found in VFS`);
  } else if (!mergedManifests[type].has(id)) {
    addRefError(src, `unmanifested_${type}`, field, id, `File exists in [${f.layer}] but ID not in ${type}.entity_manifest`);
  }
}

function checkAssetRef(src, bucket, dir, extList, field, id) {
  if (!id || typeof id !== 'string') return;
  const low = id.toLowerCase();
  for (const ext of extList) markUsed(`${dir}/${low}${ext}`);
  if (!vfsByDirAndStem[bucket].has(low)) {
    addRefError(src, `missing_${bucket}`, field, id, `Not found in ${dir}/`);
  }
}

function checkBrushOrTexture(src, field, id) {
  if (!id || typeof id !== 'string') return;
  const low = id.toLowerCase();
  markUsed(`textures/${low}.png`);
  markUsed(`textures/${low}.dds`);
  markUsed(`brushes/${low}.brush`);
  if (!vfsByDirAndStem.textures.has(low) && !vfsByDirAndStem.brushes.has(low) && !vfsByDirAndStem.texture_animations.has(low)) {
    addRefError(src, 'missing_texture_or_brush', field, id, 'Not found in textures/, brushes/, or texture_animations/');
  }
}

function checkLocKey(src, field, key) {
  if (!key || typeof key !== 'string') return;
  // Ignore obvious non-loc strings if any, or check both EN and FR
  const inEn = Object.prototype.hasOwnProperty.call(loc.en, key);
  const inFr = Object.prototype.hasOwnProperty.call(loc.fr, key);
  if (!inEn) {
    addRefError(src, 'missing_loc_en', field, key, 'Missing in en.localized_text');
  }
  if (!inFr) {
    addRefError(src, 'missing_loc_fr', field, key, 'Missing in fr.localized_text');
  }
}

// Pre-index action_value_ids per action_data_source
const adsValuesCache = new Map();
function getAdsValueIds(adsId) {
  if (adsValuesCache.has(adsId)) return adsValuesCache.get(adsId);
  const e = getEntity('action_data_source', adsId);
  if (!e || !e.data) { adsValuesCache.set(adsId, null); return null; }
  const set = new Set();
  for (const av of (e.data.action_values || [])) {
    if (av.action_value_id) set.add(av.action_value_id);
  }
  adsValuesCache.set(adsId, set);
  return set;
}

// Generic recursive walker for known reference keys in Sins 2 JSON schemas
const ENTITY_REF_KEYS = {
  // single string or array of strings
  unit: new Set(['unit', 'unit_type', 'spawn_unit', 'strikecraft_unit', 'planet_elevator_unit', 'capital_ship_unit', 'home_planet_unit', 'starbase_unit', 'titan_unit', 'factory_unit', 'extractor_unit', 'probe_unit']),
  unit_list: new Set(['buildable_units', 'starting_units', 'unit_types', 'units', 'required_units', 'planet_types', 'buildable_strikecraft', 'strikecraft_units']),
  unit_skin: new Set(['skin', 'unit_skin']),
  unit_skin_list: new Set(['skins']),
  weapon: new Set(['weapon']),
  ability: new Set(['ability', 'ability_id']),
  ability_list: new Set(['abilities']),
  buff: new Set(['buff', 'buff_id', 'buff_on_self', 'buff_on_target', 'buff_on_spawner', 'buff_on_gravity_well', 'buff_on_planet']),
  buff_list: new Set(['buffs']),
  action_data_source: new Set(['action_data_source']),
  unit_item: new Set(['unit_item', 'item']),
  unit_item_list: new Set(['unit_items', 'starting_items', 'buildable_items', 'items']),
  research_subject: new Set(['research_subject', 'prerequisite_research_subject']),
  research_subject_list: new Set(['research_subjects']),
  npc_reward: new Set(['npc_reward', 'reward']),
  npc_reward_list: new Set(['npc_rewards', 'rewards']),
  player: new Set(['player', 'player_id']),
  player_list: new Set(['pickable_players', 'npc_players_with_reputation', 'players']),
  exotic: new Set(['exotic_type']),
  formation: new Set(['formation']),
  flight_pattern: new Set(['flight_pattern']),
};

function walkObject(src, obj, pathStr = '', currentAds = null) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      walkObject(src, obj[i], `${pathStr}[${i}]`, currentAds);
    }
    return;
  }

  // Track active action_data_source in scope
  const adsInScope = typeof obj.action_data_source === 'string' ? obj.action_data_source : currentAds;

  for (const [k, v] of Object.entries(obj)) {
    const p = pathStr ? `${pathStr}.${k}` : k;

    // Entity refs (context-sensitive for ambiguous keys)
    if (k === 'action_data_source' && typeof v === 'string') {
      checkEntityRef(src, 'action_data_source', p, v);
    } else if (k === 'buff' && typeof v === 'string') {
      checkEntityRef(src, 'buff', p, v);
    } else if (k === 'weapon' && typeof v === 'string') {
      checkEntityRef(src, 'weapon', p, v);
    } else if (k === 'ability' && typeof v === 'string') {
      checkEntityRef(src, 'ability', p, v);
    } else if (k === 'unit_skin' && typeof v === 'string') {
      checkEntityRef(src, 'unit_skin', p, v);
    } else if (k === 'skins' && Array.isArray(v)) {
      for (const s of v) if (typeof s === 'string') checkEntityRef(src, 'unit_skin', p, s);
    } else if (k === 'abilities' && Array.isArray(v)) {
      for (const a of v) {
        if (typeof a === 'string') checkEntityRef(src, 'ability', p, a);
        else if (a && typeof a === 'object' && typeof a.ability === 'string') checkEntityRef(src, 'ability', p, a.ability);
      }
    } else if (k === 'weapons' && Array.isArray(v)) {
      for (const w of v) {
        if (typeof w === 'string') checkEntityRef(src, 'weapon', p, w);
        else if (w && typeof w === 'object' && typeof w.weapon === 'string') checkEntityRef(src, 'weapon', p, w.weapon);
      }
    } else if (k === 'research_subjects' && Array.isArray(v)) {
      for (const r of v) if (typeof r === 'string') checkEntityRef(src, 'research_subject', p, r);
    } else if (k === 'prerequisites' && Array.isArray(v)) {
      // prerequisites in Sins 2 is array of arrays of research_subject IDs: [["rs1", "rs2"], ["rs3"]]
      for (const grp of v) {
        if (typeof grp === 'string') checkEntityRef(src, 'research_subject', p, grp);
        else if (Array.isArray(grp)) {
          for (const rs of grp) if (typeof rs === 'string') checkEntityRef(src, 'research_subject', p, rs);
        }
      }
    } else if (k === 'buildable_units' && Array.isArray(v)) {
      for (const u of v) if (typeof u === 'string') checkEntityRef(src, 'unit', p, u);
    } else if (k === 'unit' && typeof v === 'string' && !p.includes('tooltip')) {
      // In Sins 2, "unit" inside unit_factory/carrier/spawn/starting_units/loadout is a unit ID, EXCEPT when it's a target selector like "current_spawner" or "target"
      const SELECTORS = new Set(['current_spawner', 'target', 'first_spawner', 'previous_spawner', 'trigger_event_source', 'trigger_event_destination', 'planet', 'gravity_well_primary_fixture', 'star', 'operand_unit', 'strikecraft_owner', 'parent', 'self']);
      if (!SELECTORS.has(v)) {
        checkEntityRef(src, 'unit', p, v);
      }
    } else if (k === 'spawn_unit' && typeof v === 'string') {
      checkEntityRef(src, 'unit', p, v);
    } else if (k === 'unit_type' && typeof v === 'string') {
      // unit_type can be a unit ID (in spawn_unit_action, loadout, etc.) OR a unit_type enum (like "capital_ship", "frigate", "planet", "starbase", "titan", "corvette", "cruiser", "strikecraft", "structure", "loot", "debris", "fixture")
      const UNIT_TYPE_ENUMS = new Set(['capital_ship', 'frigate', 'cruiser', 'corvette', 'titan', 'strikecraft', 'structure', 'planet', 'star', 'starbase', 'loot', 'debris', 'fixture', 'missile', 'torpedo', 'phase_lane', 'asteroid', 'uncolonizable', 'orbital_structure', 'planet_elevator', 'ship', 'squadron']);
      if (!UNIT_TYPE_ENUMS.has(v) && (v.includes('_') || resolveVfs(`entities/${v}.unit`))) {
        // Only flag if inside spawn_unit_action / unit_factory / npc / player / loadout contexts
        if (p.includes('spawn') || p.includes('loadout') || p.includes('unit_type') && src.ext === '.player') {
          checkEntityRef(src, 'unit', p, v);
        }
      }
    } else if ((k === 'unit_items' || k === 'buildable_items') && Array.isArray(v)) {
      for (const it of v) {
        if (typeof it === 'string') checkEntityRef(src, 'unit_item', p, it);
      }
    } else if (k === 'unit_item' && typeof v === 'string') {
      checkEntityRef(src, 'unit_item', p, v);
    } else if (k === 'rewards' && Array.isArray(v) && src.ext === '.player') {
      for (const rw of v) {
        if (typeof rw === 'string') checkEntityRef(src, 'npc_reward', p, rw);
        else if (rw && typeof rw === 'object' && typeof rw.reward === 'string') checkEntityRef(src, 'npc_reward', p, rw.reward);
      }
    } else if (k === 'reward' && typeof v === 'string') {
      checkEntityRef(src, 'npc_reward', p, v);
    } else if (k === 'npc_rewards' && Array.isArray(v)) {
      for (const rw of v) if (typeof rw === 'string') checkEntityRef(src, 'npc_reward', p, rw);
    } else if (k === 'exotic_type' && typeof v === 'string') {
      checkEntityRef(src, 'exotic', p, v);
    } else if (k === 'formation' && typeof v === 'string') {
      checkEntityRef(src, 'formation', p, v);
    } else if (k === 'flight_pattern' && typeof v === 'string') {
      checkEntityRef(src, 'flight_pattern', p, v);
    } else if ((k === 'pickable_players' || k === 'npc_players_with_reputation') && Array.isArray(v)) {
      for (const pl of v) if (typeof pl === 'string') checkEntityRef(src, 'player', p, pl);
    } else if (k === 'tags' && Array.isArray(v) && (src.ext === '.unit' || src.ext === '.unit_item')) {
      for (const t of v) {
        if (typeof t === 'string' && !validUnitTags.has(t)) {
          addRefError(src, 'invalid_unit_tag', p, t, 'Not defined in merged unit_tag.uniforms');
        }
      }
    } else if (k === 'mutations' && Array.isArray(v)) {
      for (const m of v) {
        if (typeof m === 'string' && !validUnitMutations.has(m)) {
          addRefError(src, 'invalid_unit_mutation', p, m, 'Not defined in merged unit_mutation.uniforms');
        }
      }
    } else if (k === 'mutation' && typeof v === 'string') {
      if (!validUnitMutations.has(v)) {
        addRefError(src, 'invalid_unit_mutation', p, v, 'Not defined in merged unit_mutation.uniforms');
      }
    }
    // Assets
    else if (k === 'mesh' && typeof v === 'string') {
      checkAssetRef(src, 'meshes', 'meshes', ['.mesh'], p, v);
    } else if (k === 'mesh_material' && typeof v === 'string') {
      checkAssetRef(src, 'mesh_materials', 'mesh_materials', ['.mesh_material'], p, v);
    } else if (k === 'mesh_materials' && Array.isArray(v)) {
      for (const mm of v) if (typeof mm === 'string') checkAssetRef(src, 'mesh_materials', 'mesh_materials', ['.mesh_material'], p, mm);
    } else if ((k === 'base_color_texture' || k === 'normal_texture' || k === 'orm_texture' || k === 'emissive_texture' || k === 'mask_texture' || k === 'texture' || k === 'noise_texture' || k === 'color_texture') && typeof v === 'string') {
      checkAssetRef(src, 'textures', 'textures', ['.dds', '.png'], p, v);
    } else if ((k === 'hud_icon' || k === 'small_hud_icon' || k === 'tooltip_picture' || k === 'main_view_icon' || k === 'main_view_icon_under_construction' || k === 'picture' || k === 'icon' || k === 'portrait' || k === 'load_screen_character_brush' || k === 'brush' || k === 'skybox_icon') && typeof v === 'string') {
      if (k === 'portrait' && src.ext === '.player') {
        checkAssetRef(src, 'player_portraits', 'player_portraits', ['.player_portrait'], p, v);
      } else if (k === 'icon' && src.ext === '.player') {
        checkAssetRef(src, 'player_icons', 'player_icons', ['.player_icon'], p, v);
      } else if (k === 'load_screen_character_brush') {
        checkBrushOrTexture(src, p, v);
      } else {
        checkBrushOrTexture(src, p, v);
      }
    } else if (k === 'portraits' && Array.isArray(v) && src.ext === '.player') {
      for (const pr of v) if (typeof pr === 'string') checkAssetRef(src, 'player_portraits', 'player_portraits', ['.player_portrait'], p, pr);
    } else if (k === 'icons' && Array.isArray(v) && src.ext === '.player') {
      for (const ic of v) if (typeof ic === 'string') checkAssetRef(src, 'player_icons', 'player_icons', ['.player_icon'], p, ic);
    } else if (k === 'color_groups' && Array.isArray(v) && src.ext === '.player') {
      for (const cg of v) if (typeof cg === 'string') checkAssetRef(src, 'player_colors', 'player_colors', ['.player_color_group'], p, cg);
    } else if (k === 'ai_personality' && typeof v === 'string') {
      checkAssetRef(src, 'player_ai_personalities', 'player_ai_personalities', ['.player_ai_personality'], p, v);
    } else if (k === 'death_sequence_group' && typeof v === 'string') {
      checkAssetRef(src, 'death_sequence_groups', 'death_sequences', ['.death_sequence_group'], p, v);
    } else if (k === 'death_sequence' && typeof v === 'string') {
      checkAssetRef(src, 'death_sequences', 'death_sequences', ['.death_sequence'], p, v);
    } else if (k === 'shield_effect' && typeof v === 'string') {
      checkAssetRef(src, 'effects_shield', 'effects', ['.shield_effect'], p, v);
    } else if (k === 'exhaust_trail_effect' && typeof v === 'string') {
      checkAssetRef(src, 'effects_exhaust', 'effects', ['.exhaust_trail_effect'], p, v);
    } else if (k === 'beam_effect' && typeof v === 'string') {
      checkAssetRef(src, 'effects_beam', 'effects', ['.beam_effect'], p, v);
    } else if ((k === 'particle_effect' || k === 'muzzle_effect' || k === 'hit_hull_effect' || k === 'hit_shield_effect' || k === 'travel_effect' || k === 'effect') && typeof v === 'string') {
      // 'effect' can be particle_effect or beam_effect or shield_effect
      const low = v.toLowerCase();
      markUsed(`effects/${low}.particle_effect`);
      markUsed(`effects/${low}.beam_effect`);
      markUsed(`effects/${low}.shield_effect`);
      if (!vfsByDirAndStem.effects_particle.has(low) && !vfsByDirAndStem.effects_beam.has(low) && !vfsByDirAndStem.effects_shield.has(low)) {
        addRefError(src, 'missing_effect', p, v, 'Not found in effects/');
      }
    } else if ((k === 'sound' || k === 'fire_sound' || k === 'hit_hull_sound' || k === 'hit_shield_sound' || k === 'ambient_sound' || k === 'death_sound' || k === 'engine_sound' || k === 'loop_sound' || k === 'start_sound' || k === 'stop_sound') && typeof v === 'string') {
      checkAssetRef(src, 'sounds', 'sounds', ['.sound'], p, v);
    } else if (k === 'sounds' && Array.isArray(v)) {
      for (const s of v) {
        if (typeof s === 'string') {
          if (src.ext === '.sound') {
            // Inside a .sound file, "sounds" references .ogg filenames (with or without .ogg)
            const stem = s.toLowerCase().endsWith('.ogg') ? s.slice(0, -4).toLowerCase() : s.toLowerCase();
            markUsed(`sounds/${stem}.ogg`);
            if (!vfsByDirAndStem.sound_ogg.has(stem)) {
              addRefError(src, 'missing_ogg', p, s, 'Audio file not found in sounds/');
            }
          } else {
            checkAssetRef(src, 'sounds', 'sounds', ['.sound'], p, s);
          }
        }
      }
    } else if (k === 'ogg_files' && Array.isArray(v)) {
      for (const s of v) {
        if (typeof s === 'string') {
          const stem = s.toLowerCase().endsWith('.ogg') ? s.slice(0, -4).toLowerCase() : s.toLowerCase();
          markUsed(`sounds/${stem}.ogg`);
          if (!vfsByDirAndStem.sound_ogg.has(stem)) {
            addRefError(src, 'missing_ogg', p, s, 'Audio file not found in sounds/');
          }
        }
      }
    }
    // Action value references
    else if (k === 'value_id' && typeof v === 'string' && adsInScope) {
      const validVals = getAdsValueIds(adsInScope);
      if (validVals && !validVals.has(v)) {
        addRefError(src, 'missing_action_value_id', p, v, `Not found in action_data_source '${adsInScope}'`);
      }
    }
    // Localization keys
    else if ((k === 'name' || k === 'description' || k === 'tooltip_description' || k === 'race_name' || k === 'plural_name' || k === 'in_game_name' || k === 'short_description' || k === 'title') && typeof v === 'string') {
      // Only check loc keys in entity/uniform/portrait/icon/scenario files (not mesh_material or sound or effect names, nor raw player_portrait file_name)
      const locExts = new Set(['.unit', '.unit_skin', '.weapon', '.ability', '.buff', '.unit_item', '.research_subject', '.player', '.npc_reward', '.uniforms', '.scenario']);
      if (locExts.has(src.ext) && !p.includes('mesh_point') && !p.includes('modifier') && !p.includes('tag') && !p.includes('sound') && !p.includes('gui') && !p.includes('planet_name')) {
        // Ignore non-localized structural fields like unit_tag name, tier name, domain name
        if (src.ext === '.uniforms' && !p.includes('localized')) {
          // skip
        } else if (k === 'name' && (p.endsWith('stages.name') || p.includes('group') || p.includes('field') || p.includes('tier') || p.includes('action_values') || p.includes('damage_affector') || p.includes('track') || p.includes('skin_stage') || p.includes('stage_groups') || p.includes('sub_factions') || p.includes('domains') || p.includes('fields'))) {
          // skip internal identifiers
        } else if (v.includes('_') || v.includes('.')) {
          checkLocKey(src, p, v);
        }
      }
    }

    if (v && typeof v === 'object') {
      walkObject(src, v, p, adsInScope);
    }
  }
}

for (const src of auditTargets) {
  // Special handling for .sound files: check "ogg" / "files" / "variations"
  if (src.ext === '.sound' && src.data) {
    const checkOgg = (val, field) => {
      if (typeof val !== 'string') return;
      const stem = val.toLowerCase().endsWith('.ogg') ? val.slice(0, -4).toLowerCase() : val.toLowerCase();
      markUsed(`sounds/${stem}.ogg`);
      if (!vfsByDirAndStem.sound_ogg.has(stem)) {
        addRefError(src, 'missing_ogg', field, val, 'Audio file not found in sounds/');
      }
    };
    if (Array.isArray(src.data.files)) src.data.files.forEach((f, i) => checkOgg(f, `files[${i}]`));
    if (typeof src.data.file === 'string') checkOgg(src.data.file, 'file');
    if (Array.isArray(src.data.variations)) {
      src.data.variations.forEach((v, i) => {
        if (typeof v === 'string') checkOgg(v, `variations[${i}]`);
        else if (v && typeof v.file === 'string') checkOgg(v.file, `variations[${i}].file`);
      });
    }
  }
  walkObject(src, src.data);
}

// Group refErrors by category & sourceLayer
const refSummary = {};
for (const e of refErrors) {
  const k = `${e.sourceLayer}:${e.category}`;
  refSummary[k] = (refSummary[k] || 0) + 1;
}

// 5. Schema Compatibility Check vs Base Game (Sins 2 v2.20.0)
// Collect all top-level keys used by Base Game for each entity type
const baseTopKeys = {};
for (const et of ENTITY_TYPES) {
  const keys = new Set();
  const suffix = `.${et}`;
  for (const [relLower, f] of layerFiles.base) {
    if (relLower.startsWith('entities/') && relLower.endsWith(suffix)) {
      try {
        const d = readJson(f.full).data;
        for (const k of Object.keys(d)) keys.add(k);
      } catch (e) {}
    }
  }
  baseTopKeys[et] = keys;
}

const unknownTopKeys = [];
for (const src of auditTargets) {
  if (!src.relLower.startsWith('entities/')) continue;
  const et = src.ext.slice(1);
  if (!baseTopKeys[et] || baseTopKeys[et].size === 0) continue;
  for (const k of Object.keys(src.data || {})) {
    if (!baseTopKeys[et].has(k)) {
      unknownTopKeys.push({ layer: src.layer, file: src.rel, type: et, key: k });
    }
  }
}

// 6. Localization parity check between main/en.localized_text and main/fr.localized_text
const mainEn = readJson(layerFiles.main.get('localized_text/en.localized_text').full).data;
const mainFr = readJson(layerFiles.main.get('localized_text/fr.localized_text').full).data;
const inEnNotFr = Object.keys(mainEn).filter(k => !(k in mainFr));
const inFrNotEn = Object.keys(mainFr).filter(k => !(k in mainEn));
const emptyEn = Object.entries(mainEn).filter(([, v]) => typeof v === 'string' && v.trim() === '').map(([k]) => k);
const emptyFr = Object.entries(mainFr).filter(([, v]) => typeof v === 'string' && v.trim() === '').map(([k]) => k);
// Also check SGR2 en.localized_text keys missing from merged FR!
const sgr2EnMissingInMergedFr = Array.from(locSgr2Keys.en).filter(k => !(k in loc.fr));
// Check identical EN & FR strings (potential untranslated descriptions > 30 chars)
const identicalLongEnFr = Object.keys(mainEn).filter(k => k in mainFr && typeof mainEn[k] === 'string' && mainEn[k].length > 30 && mainEn[k] === mainFr[k]);
// Check placeholder mismatch like {0}, {value}, etc.
const placeholderMismatches = [];
for (const k of Object.keys(mainEn)) {
  if (!(k in mainFr)) continue;
  const enStr = String(mainEn[k]);
  const frStr = String(mainFr[k]);
  const enToks = (enStr.match(/\{[^}]+\}/g) || []).sort().join('|');
  const frToks = (frStr.match(/\{[^}]+\}/g) || []).sort().join('|');
  if (enToks !== frToks) {
    placeholderMismatches.push({ key: k, enToks, frToks, en: enStr.slice(0, 120), fr: frStr.slice(0, 120) });
  }
}

const report = {
  jsonErrors,
  depJsonErrors,
  bomFilesCount: bomFiles.length,
  bomFilesSample: bomFiles.slice(0, 20),
  manifestIssues,
  refSummary,
  refErrorsCount: refErrors.length,
  unknownTopKeysCount: unknownTopKeys.length,
  unknownTopKeysGrouped: Object.entries(
    unknownTopKeys.reduce((acc, x) => {
      const k = `${x.layer}:${x.type}.${x.key}`;
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]),
  localization: {
    mainEnCount: Object.keys(mainEn).length,
    mainFrCount: Object.keys(mainFr).length,
    inEnNotFrCount: inEnNotFr.length,
    inEnNotFrSample: inEnNotFr.slice(0, 30),
    inFrNotEnCount: inFrNotEn.length,
    inFrNotEnSample: inFrNotEn.slice(0, 30),
    emptyEnCount: emptyEn.length,
    emptyFrCount: emptyFr.length,
    sgr2EnMissingInMergedFrCount: sgr2EnMissingInMergedFr.length,
    sgr2EnMissingInMergedFrSample: sgr2EnMissingInMergedFr.slice(0, 30),
    identicalLongEnFrCount: identicalLongEnFr.length,
    identicalLongEnFrSample: identicalLongEnFr.slice(0, 30),
    placeholderMismatches,
  },
};

fs.writeFileSync(path.join(OUT_DIR, '03_technical_summary.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT_DIR, '03_ref_errors.json'), JSON.stringify(refErrors, null, 2));
fs.writeFileSync(path.join(OUT_DIR, '03_unknown_keys.json'), JSON.stringify(unknownTopKeys, null, 2));

console.log('\n=== TECHNICAL AUDIT SUMMARY ===');
console.log(JSON.stringify(report, null, 2));
