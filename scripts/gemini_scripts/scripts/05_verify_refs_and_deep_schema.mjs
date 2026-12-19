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

const layerFiles = {};
const vfs = new Map();
for (const layer of LAYER_ORDER) {
  const list = walk(ROOTS[layer]);
  layerFiles[layer] = new Map(list.map(f => [f.relLower, f]));
}
for (const layer of [...LAYER_ORDER].reverse()) {
  for (const [k, f] of layerFiles[layer]) vfs.set(k, { ...f, layer });
}

function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

// 1. Check Base Game conventions for: sounds, effects, npc.visuals, weapon_tags
console.log('=== CHECK 1: BASE GAME CONVENTIONS ===');
const baseSoundStems = new Set();
const baseOggStems = new Set();
const baseEffectStems = new Set();
const baseEffectExts = new Set();
for (const [relLower] of vfs) {
  const ext = path.extname(relLower);
  const stem = path.basename(relLower, ext);
  if (relLower.startsWith('sounds/')) {
    if (ext === '.sound') baseSoundStems.add(stem);
    if (ext === '.ogg') baseOggStems.add(stem);
  }
  if (relLower.startsWith('effects/')) {
    baseEffectStems.add(stem);
    baseEffectExts.add(ext);
  }
}
for (const probe of ['ui_set_rally_point', 'button_pressed', 'ui_common_ping', 'asgard_pulse_pd_hit_hull', 'asurans_disruptor_hit_hull', 'ancients_beam_hit_hull', 'asgard_strikecraft_beam', 'vasari_siege_cruiser_planet_bombing_weapon_beam']) {
  const matches = [];
  for (const [relLower, f] of vfs) {
    if (relLower.includes(probe)) matches.push(`[${f.layer}] ${f.rel}`);
  }
  console.log(`  Probe "${probe}": ${matches.length ? matches.slice(0, 5).join(', ') : 'NOT FOUND ANYWHERE'}`);
}

// Check what base game trader_loyalist.player uses for sounds.user_interface_sounds!
const baseTrader = readJson(path.join(ROOTS.base, 'entities', 'trader_loyalist.player'));
console.log('  Base trader_loyalist.player set_rally_point:', JSON.stringify(baseTrader.sounds?.user_interface_sounds?.set_rally_point));
console.log('  Base trader_loyalist.player ping_attention:', JSON.stringify(baseTrader.sounds?.user_interface_sounds?.ping_attention));
// Check base game pirate_npc.player npc.visuals
const basePirate = readJson(path.join(ROOTS.base, 'entities', 'pirate_npc.player'));
console.log('  Base pirate_npc.player npc.visuals[0]:', JSON.stringify(basePirate.npc?.visuals?.[0]));
// Check base game weapon.uniforms weapon_tags
const mergedWeaponTags = new Set();
for (const layer of [...LAYER_ORDER].reverse()) {
  const f = layerFiles[layer].get('uniforms/weapon.uniforms');
  if (!f) continue;
  const d = readJson(f.full);
  for (const t of (d.weapon_tags || [])) {
    mergedWeaponTags.add(typeof t === 'string' ? t : t.name);
  }
}
console.log('  Merged weapon_tags:', Array.from(mergedWeaponTags).sort().join(', '));

// Check base game effects matching 'vasari_siege_cruiser_planet_bombing'
const vasariBombEffects = [];
for (const [relLower, f] of vfs) {
  if (relLower.startsWith('effects/') && relLower.includes('planet_bombing')) vasariBombEffects.push(`[${f.layer}] ${f.rel}`);
}
console.log('  VFS planet_bombing effects sample:', vasariBombEffects.slice(0, 10).join(', '));

// Check how base game .weapon files reference hit_hull_effect / beam_effect!
const baseBeamWeapon = readJson(path.join(ROOTS.base, 'entities', 'vasari_siege_capital_ship_planet_bombing.weapon'));
console.log('  Base vasari_siege_capital_ship_planet_bombing.weapon effects:', JSON.stringify(baseBeamWeapon.effects));
const mainAsgardPd = readJson(path.join(ROOTS.main, 'entities', 'asgard_capital_beliskner_pulse_pd.weapon'));
console.log('  Main asgard_capital_beliskner_pulse_pd.weapon effects:', JSON.stringify(mainAsgardPd.effects));

// 2. Check ALL weapon/ability/buff/unit_skin effect references strictly (checking .particle_effect, .beam_effect, .shield_effect, .exhaust_trail_effect)
console.log('\n=== CHECK 2: STRICT MISSING EFFECTS & SOUNDS IN MAIN AND ACTIVE SGR2 ===');
const missingEffectsMain = new Map();
const missingEffectsSgr2 = new Map();
const missingSoundsMain = new Map();
const missingSoundsSgr2 = new Map();
const invalidWeaponTags = [];
const invalidUnitTags = [];

// Load merged unit_tags
const mergedUnitTags = new Set();
for (const layer of [...LAYER_ORDER].reverse()) {
  const f = layerFiles[layer].get('uniforms/unit_tag.uniforms');
  if (!f) continue;
  const d = readJson(f.full);
  for (const t of (d.unit_tags || [])) mergedUnitTags.add(typeof t === 'string' ? t : t.name);
}

// Check if sound stems in base trader_loyalist.player exist in base sounds/
const baseTraderSoundSample = baseTrader.sounds?.user_interface_sounds?.set_rally_point?.sound;
console.log('  Does base trader sound stem exist as .sound?', baseSoundStems.has(baseTraderSoundSample), 'as .ogg?', baseOggStems.has(baseTraderSoundSample));

// Let's also check ALL .sound files in base: do they have an internal ID or filename?
const sampleBaseSound = [...layerFiles.base.keys()].find(k => k.startsWith('sounds/') && k.endsWith('.sound'));
console.log('  Sample base .sound file:', sampleBaseSound, '->', JSON.stringify(readJson(layerFiles.base.get(sampleBaseSound).full)));

// Check ALL effects in base: how are particle_effects named?
const sampleBaseEffects = [...layerFiles.base.keys()].filter(k => k.startsWith('effects/') && k.includes('vasari_siege')).slice(0, 10);
console.log('  Sample base vasari_siege effects:', sampleBaseEffects.join(', '));

// Scan active main + non-overridden sgr2 entities
const activeEntities = [];
const seenRel = new Set();
for (const layer of ['main', 'sgr2', 'mem']) {
  for (const [relLower, f] of layerFiles[layer]) {
    if (seenRel.has(relLower)) continue;
    if (!relLower.startsWith('entities/')) continue;
    if (relLower.endsWith('.entity_manifest')) continue;
    seenRel.add(relLower);
    try {
      activeEntities.push({ layer, rel: f.rel, ext: path.extname(relLower), data: readJson(f.full) });
    } catch (e) {}
  }
}

for (const ent of activeEntities) {
  const walk = (o, p = '') => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((x, i) => walk(x, `${p}[${i}]`)); return; }
    for (const [k, v] of Object.entries(o)) {
      const np = p ? `${p}.${k}` : k;
      if ((k === 'muzzle_effect' || k === 'hit_hull_effect' || k === 'hit_shield_effect' || k === 'travel_effect' || k === 'particle_effect' || k === 'beam_effect' || k === 'shield_effect' || k === 'exhaust_trail_effect') && typeof v === 'string' && v.length > 0) {
        const low = v.toLowerCase();
        if (!baseEffectStems.has(low)) {
          const map = ent.layer === 'main' ? missingEffectsMain : missingEffectsSgr2;
          if (!map.has(v)) map.set(v, []);
          map.get(v).push(`${ent.rel} (${np})`);
        }
      }
      if ((k === 'sound' || k === 'fire_sound' || k === 'hit_hull_sound' || k === 'hit_shield_sound' || k === 'ambient_sound' || k === 'death_sound' || k === 'engine_sound') && typeof v === 'string' && v.length > 0) {
        const low = v.toLowerCase();
        if (!baseSoundStems.has(low) && !baseOggStems.has(low)) {
          const map = ent.layer === 'main' ? missingSoundsMain : missingSoundsSgr2;
          if (!map.has(v)) map.set(v, []);
          map.get(v).push(`${ent.rel} (${np})`);
        }
      }
      if (k === 'tags' && Array.isArray(v)) {
        if (np.includes('weapon_modifiers') || ent.ext === '.weapon') {
          for (const t of v) if (typeof t === 'string' && !mergedWeaponTags.has(t)) invalidWeaponTags.push({ layer: ent.layer, file: ent.rel, path: np, tag: t });
        } else if (ent.ext === '.unit') {
          for (const t of v) if (typeof t === 'string' && !mergedUnitTags.has(t)) invalidUnitTags.push({ layer: ent.layer, file: ent.rel, path: np, tag: t });
        }
      }
      if (v && typeof v === 'object') walk(v, np);
    }
  };
  walk(ent.data);
}

console.log(`  Missing effect IDs in MAIN: ${missingEffectsMain.size} unique IDs (${[...missingEffectsMain.values()].reduce((a, b) => a + b.length, 0)} refs)`);
console.log(`  Missing effect IDs in SGR2: ${missingEffectsSgr2.size} unique IDs (${[...missingEffectsSgr2.values()].reduce((a, b) => a + b.length, 0)} refs)`);
console.log(`  Missing sound IDs in MAIN: ${missingSoundsMain.size} unique IDs (${[...missingSoundsMain.values()].reduce((a, b) => a + b.length, 0)} refs)`);
console.log(`  Missing sound IDs in SGR2: ${missingSoundsSgr2.size} unique IDs (${[...missingSoundsSgr2.values()].reduce((a, b) => a + b.length, 0)} refs)`);
console.log(`  Invalid weapon tags: ${invalidWeaponTags.length}`, invalidWeaponTags.slice(0, 10));
console.log(`  Invalid unit tags: ${invalidUnitTags.length}`, invalidUnitTags.slice(0, 10));

// Print top 20 missing effects in main
console.log('\n  Top 25 missing effects in MAIN:');
for (const [id, refs] of [...missingEffectsMain.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 25)) {
  console.log(`    (${refs.length}x) ${id} <- e.g. ${refs[0]}`);
}
console.log('\n  Top 25 missing sounds in MAIN:');
for (const [id, refs] of [...missingSoundsMain.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 25)) {
  console.log(`    (${refs.length}x) ${id} <- e.g. ${refs[0]}`);
}

// 3. Full Deep Recursive Schema Key Check vs Base Game 2.20.0!
console.log('\n=== CHECK 3: DEEP NESTED SCHEMA KEY DIFF vs BASE 2.20.0 ===');
const baseSchemas = {}; // ext -> Set of normalized key paths (arrays collapsed to [])
function collectSchemaPaths(obj, set, prefix = '') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    for (const item of obj) collectSchemaPaths(item, set, `${prefix}[]`);
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    // Skip dynamic map keys (like skin_stages or localized keys or arbitrary dicts)
    const p = prefix ? `${prefix}.${k}` : k;
    set.add(p);
    if (v && typeof v === 'object') {
      // In Sins 2, some objects are string-keyed maps (like planet_types_to_build, user_interface_sounds, etc.)
      // Keep collecting
      collectSchemaPaths(v, set, p);
    }
  }
}

for (const [relLower, f] of layerFiles.base) {
  if (!relLower.startsWith('entities/') || relLower.endsWith('.entity_manifest')) continue;
  const ext = path.extname(relLower);
  if (!baseSchemas[ext]) baseSchemas[ext] = new Set();
  try {
    collectSchemaPaths(readJson(f.full), baseSchemas[ext]);
  } catch (e) {}
}

// Compare active main + sgr2 entities against baseSchemas
const unknownDeepKeys = new Map(); // "layer:ext:path" -> [files]
for (const ent of activeEntities) {
  const validSet = baseSchemas[ent.ext];
  if (!validSet || validSet.size === 0) continue;
  const check = (obj, prefix = '') => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      for (const item of obj) check(item, `${prefix}[]`);
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      // Ignore known dictionary containers whose keys are dynamic IDs
      const isDynamicDict = prefix.endsWith('planet_types') || prefix.endsWith('exotic_price') || prefix.endsWith('unit_limits') || prefix.endsWith('hud_skin') || prefix.endsWith('sound_overrides') || prefix.endsWith('music_tracks') || prefix.endsWith('stage_groups') || prefix.endsWith('skin_stages');
      if (!isDynamicDict && !validSet.has(p)) {
        const sig = `${ent.layer}:${ent.ext}:${p}`;
        if (!unknownDeepKeys.has(sig)) unknownDeepKeys.set(sig, []);
        unknownDeepKeys.get(sig).push(ent.rel);
        // don't recurse into already-unknown subtree to avoid noise
        continue;
      }
      if (v && typeof v === 'object') check(v, p);
    }
  };
  check(ent.data);
}

const sortedUnknownDeep = [...unknownDeepKeys.entries()].sort((a, b) => b[1].length - a[1].length);
console.log(`  Total distinct unknown deep schema paths: ${sortedUnknownDeep.length}`);
for (const [sig, files] of sortedUnknownDeep.slice(0, 60)) {
  console.log(`    (${files.length}x) ${sig}  [e.g. ${files[0]}]`);
}

fs.writeFileSync(path.join(OUT_DIR, '05_deep_schema_and_refs.json'), JSON.stringify({
  missingEffectsMain: Object.fromEntries(missingEffectsMain),
  missingEffectsSgr2: Object.fromEntries(missingEffectsSgr2),
  missingSoundsMain: Object.fromEntries(missingSoundsMain),
  missingSoundsSgr2: Object.fromEntries(missingSoundsSgr2),
  invalidWeaponTags,
  invalidUnitTags,
  unknownDeepKeys: Object.fromEntries(sortedUnknownDeep),
}, null, 2));
