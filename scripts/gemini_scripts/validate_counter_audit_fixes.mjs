import fs from 'fs';
import path from 'path';

const L1 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const L2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const L3 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333';
const L4 = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2';
const LAYERS = [L1, L2, L3, L4];

const FACTIONS = [
  'sgr_ancients',
  'sgr_asgard',
  'sgr_goauld',
  'sgr_goauld_baal',
  'sgr_wraith',
  'sgr_tauri',
  'sgr_asurans',
  'sgr_ori',
];

function resolveFile(relPath) {
  for (const layer of LAYERS) {
    const p = path.join(layer, relPath);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function readJsonResolved(relPath) {
  const p = resolveFile(relPath);
  if (!p) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

// Simple lexical duplicate key checker for JSON objects
function findDuplicateKeys(jsonText) {
  const duplicates = [];
  let i = 0;
  const n = jsonText.length;

  function skipWs() {
    while (i < n && /\s/.test(jsonText[i])) i++;
  }
  function parseString() {
    i++; // opening "
    let s = '';
    while (i < n) {
      const ch = jsonText[i++];
      if (ch === '\\') {
        s += ch + (jsonText[i++] || '');
      } else if (ch === '"') {
        return s;
      } else {
        s += ch;
      }
    }
    throw new Error('Unterminated string');
  }
  function parseValue(pathStack) {
    skipWs();
    if (i >= n) return;
    const ch = jsonText[i];
    if (ch === '{') {
      i++;
      const seen = new Set();
      skipWs();
      if (jsonText[i] === '}') { i++; return; }
      while (i < n) {
        skipWs();
        const key = parseString();
        if (seen.has(key)) {
          duplicates.push([...pathStack, key].join('.'));
        }
        seen.add(key);
        skipWs();
        if (jsonText[i] === ':') i++;
        parseValue([...pathStack, key]);
        skipWs();
        if (jsonText[i] === ',') { i++; continue; }
        if (jsonText[i] === '}') { i++; break; }
      }
    } else if (ch === '[') {
      i++;
      let idx = 0;
      skipWs();
      if (jsonText[i] === ']') { i++; return; }
      while (i < n) {
        parseValue([...pathStack, `[${idx++}]`]);
        skipWs();
        if (jsonText[i] === ',') { i++; continue; }
        if (jsonText[i] === ']') { i++; break; }
      }
    } else if (ch === '"') {
      parseString();
    } else {
      while (i < n && !/[\s,}\]]/.test(jsonText[i])) i++;
    }
  }
  parseValue([]);
  return duplicates;
}

const errors = [];
const warnings = [];

// 1. Validate JSON syntax across all JSON-like files in L1
const jsonExts = new Set([
  '.unit', '.weapon', '.buff', '.ability', '.research_subject', '.player',
  '.start_mode', '.uniforms', '.localized_text', '.entity_manifest',
  '.unit_skin', '.particle_effect', '.beam_effect', '.exhaust_trail_effect',
  '.unit_item', '.npc_reward', '.action_data_source', '.formation', '.mod_meta_data',
  '.planet_bonuses', '.planet_type', '.exotic', '.research_domain', '.json'
]);

let totalL1Json = 0;
let l1DupFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (jsonExts.has(ext)) {
        totalL1Json++;
        const raw = fs.readFileSync(full, 'utf8');
        try {
          JSON.parse(raw);
          const dups = findDuplicateKeys(raw);
          if (dups.length > 0) {
            l1DupFiles.push({ file: path.relative(L1, full), dups });
          }
        } catch (e) {
          errors.push(`Invalid JSON in ${path.relative(L1, full)}: ${e.message}`);
        }
      }
    }
  }
}
walk(L1);
console.log(`[1] L1 JSON syntax check: ${totalL1Json} files parsed, ${errors.length} parse errors, ${l1DupFiles.length} files with duplicate keys.`);
if (l1DupFiles.length > 0) {
  for (const d of l1DupFiles) {
    errors.push(`Duplicate keys in L1 ${d.file}: ${d.dups.join(', ')}`);
  }
}

// 2. Validate all 4 .start_mode files
const startModes = [
  'normal_start_mode.start_mode',
  'quick_start_mode.start_mode',
  'advanced_start_mode.start_mode',
  'basic_start_mode.start_mode',
];
console.log('\n[2] Start Modes Check:');
for (const sm of startModes) {
  const p = path.join(L1, 'entities', sm);
  if (!fs.existsSync(p)) {
    errors.push(`Missing L1 start_mode: ${sm}`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  const cfgs = data.faction_configurations || [];
  const byFaction = new Map(cfgs.map(c => [c.player_definition_id, c]));
  const missing = FACTIONS.filter(f => !byFaction.has(f));
  if (missing.length) {
    errors.push(`${sm} missing factions: ${missing.join(', ')}`);
  }
  const assetSet = new Set();
  const exoticSet = new Set();
  for (const f of FACTIONS) {
    const ov = byFaction.get(f);
    if (!ov) continue;
    assetSet.add(JSON.stringify(ov.starting_assets));
    exoticSet.add(JSON.stringify(ov.starting_exotics || null));
  }
  console.log(`  - ${sm}: ${cfgs.length} faction_configurations | assets variants: ${assetSet.size} (${[...assetSet].join(' / ')}) | exotics variants: ${exoticSet.size}`);
  // Check Goa'uld vs Ba'al parity
  const g = byFaction.get('sgr_goauld');
  const b = byFaction.get('sgr_goauld_baal');
  if (g && b) {
    const gFree = g.free_starting_capital_ship;
    const bFree = b.free_starting_capital_ship;
    if (gFree !== bFree) {
      warnings.push(`${sm}: free_starting_capital_ship mismatch between sgr_goauld (${gFree}) and sgr_goauld_baal (${bFree})`);
    }
  }
  if (assetSet.size > 1) {
    warnings.push(`${sm}: multiple starting_assets variants: ${[...assetSet].join(' | ')}`);
  }
}

// 3. Validate all 8 factions' research trees (coords + tier inversions)
console.log('\n[3] Research Trees Validation (all 8 factions):');
for (const f of FACTIONS) {
  const player = readJsonResolved(`entities/${f}.player`);
  const subjects = player?.research?.research_subjects || [];
  const subjMap = new Map();
  const coordMap = new Map();
  let collisions = 0;
  let inversions = 0;
  for (const sid of subjects) {
    const s = readJsonResolved(`entities/${sid}.research_subject`);
    if (!s) {
      errors.push(`${f}: missing research_subject ${sid}`);
      continue;
    }
    subjMap.set(sid, s);
    const key = `${s.domain}|${s.field}|${s.field_coord?.[0]},${s.field_coord?.[1]}`;
    if (coordMap.has(key)) {
      collisions++;
      errors.push(`${f}: coord collision at ${key} between ${coordMap.get(key)} and ${sid}`);
    } else {
      coordMap.set(key, sid);
    }
  }
  for (const [sid, s] of subjMap.entries()) {
    const prereqs = s.prerequisites || [];
    for (const group of prereqs) {
      const ids = Array.isArray(group) ? group : [group];
      for (const pid of ids) {
        const ps = subjMap.get(pid);
        if (!ps) {
          warnings.push(`${f}: ${sid} prereq ${pid} not in player research_subjects`);
        } else if (ps.tier > s.tier) {
          inversions++;
          errors.push(`${f}: tier inversion ${sid} (T${s.tier}) requires ${pid} (T${ps.tier})`);
        }
      }
    }
  }
  console.log(`  - ${f}: ${subjects.length} techs | collisions: ${collisions} | tier inversions: ${inversions}`);
}

// Check Atlantis specifically
const atlantisTech = readJsonResolved('entities/ancients_research_unlock_titan.research_subject');
console.log(`  -> Atlantis tech: tier=${atlantisTech.tier}, field=${atlantisTech.field}, coord=${JSON.stringify(atlantisTech.field_coord)}, price=${JSON.stringify(atlantisTech.price)}, time=${atlantisTech.research_time}`);

// 4. Validate the 3 fixed buffs in L1
console.log('\n[4] Fixed Buffs Check:');
const fixedBuffs = [
  'ancients_cruiser_mirus_bolster_shields.buff',
  'wraith_cruiser_battlecruiser_dart_kamikaze_on_target.buff',
  'goauld_item_emergency_shield_storage.buff',
];
for (const bf of fixedBuffs) {
  const p = path.join(L1, 'entities', bf);
  if (!fs.existsSync(p)) {
    errors.push(`Missing L1 buff override: ${bf}`);
    continue;
  }
  const raw = fs.readFileSync(p, 'utf8');
  const dups = findDuplicateKeys(raw);
  const parsed = JSON.parse(raw);
  const triggers = (parsed.trigger_event_actions || []).map(t => t.trigger_event_type);
  console.log(`  - ${bf}: dups=${dups.length}, triggers=[${triggers.join(', ')}]`);
  if (dups.length) errors.push(`${bf} still has duplicate keys: ${dups.join(', ')}`);
}

// 5. Validate all spawn_torpedo weapon files across L1 & L2 for misplaced effects.burst_pattern
console.log('\n[5] Spawn-Torpedo effects.burst_pattern Check (resolved L1+L2):');
const allWeaponNames = new Set();
for (const layer of [L1, L2]) {
  const edir = path.join(layer, 'entities');
  if (!fs.existsSync(edir)) continue;
  for (const fn of fs.readdirSync(edir)) {
    if (fn.endsWith('.weapon')) allWeaponNames.add(fn);
  }
}
let badTorpWeapons = [];
let totalTorpWeapons = 0;
for (const fname of [...allWeaponNames].sort()) {
  const w = readJsonResolved(`entities/${fname}`);
  if (!w) continue;
  if (w.firing?.firing_type === 'spawn_torpedo') {
    totalTorpWeapons++;
    if (w.effects && 'burst_pattern' in w.effects) {
      badTorpWeapons.push(fname);
    }
    if (fname.startsWith('tauri_')) {
      console.log(`  - ${fname}: root burst_pattern=${JSON.stringify(w.burst_pattern || null)}, effects.burst_pattern=${w.effects?.burst_pattern ? 'PRESENT!' : 'none'}`);
    }
  }
}
if (badTorpWeapons.length) {
  errors.push(`spawn_torpedo weapons still having effects.burst_pattern: ${badTorpWeapons.join(', ')}`);
}
console.log(`  -> Total spawn_torpedo weapons checked: ${totalTorpWeapons} | bad effects.burst_pattern: ${badTorpWeapons.length}`);

// 6. Validate player_ai.uniforms
console.log('\n[6] AI Uniforms Check:');
const aiUnif = JSON.parse(fs.readFileSync(path.join(L1, 'uniforms', 'player_ai.uniforms'), 'utf8'));
console.log(`  - research_labs: ${JSON.stringify(aiUnif.research_labs)}`);

// 7. Validate localized_text FR & EN
console.log('\n[7] Localized Text Check (FR & EN):');
const fr = JSON.parse(fs.readFileSync(path.join(L1, 'localized_text', 'fr.localized_text'), 'utf8'));
const en = JSON.parse(fs.readFileSync(path.join(L1, 'localized_text', 'en.localized_text'), 'utf8'));

const frSupplyHits = [];
const typoHits = [];
for (const [k, v] of Object.entries(fr)) {
  if (typeof v === 'string' && /\bsupply\b/i.test(v)) {
    frSupplyHits.push({ k, v });
  }
  if (typeof v === 'string' && /\b1\s+1\s+\d/.test(v)) {
    typoHits.push({ lang: 'fr', k, v });
  }
}
for (const [k, v] of Object.entries(en)) {
  if (typeof v === 'string' && (/\b1\s+1\s+\d/.test(v) || /\b1,1,\d/.test(v))) {
    typoHits.push({ lang: 'en', k, v });
  }
}
console.log(`  - Remaining '\\bsupply\\b' in FR: ${frSupplyHits.length} | double-number typos: ${typoHits.length}`);
for (const h of frSupplyHits.slice(0, 10)) {
  warnings.push(`FR still contains 'supply' in ${h.k}: ${h.v}`);
}
for (const t of typoHits) {
  errors.push(`Number typo in ${t.lang} ${t.k}: ${t.v}`);
}

// Verify supply tech numbers vs player.max_supply.levels
console.log('  - Supply tech values vs player max_supply.levels:');
const supplyPrefix = {
  sgr_ancients: 'ancients',
  sgr_asgard: 'asgard',
  sgr_goauld: 'goauld',
  sgr_goauld_baal: 'goauld',
  sgr_wraith: 'wraith',
  sgr_tauri: 'tauri',
  sgr_asurans: 'asurans',
  sgr_ori: 'ori',
};
for (const f of FACTIONS) {
  const player = readJsonResolved(`entities/${f}.player`);
  const levels = (player?.max_supply?.levels || []).map(l => l.max_supply);
  console.log(`    ${f}: levels=${JSON.stringify(levels)}`);
}

// Check all supply_0..7 keys in FR & EN
for (const [k, v] of Object.entries(fr)) {
  if (k.includes('supply') && (k.endsWith('_name') || k.endsWith('_description'))) {
    console.log(`    FR ${k}: ${v}`);
  }
}

// Check faction picker blurbs
console.log('  - Faction picker blurbs (FR):');
for (const [k, v] of Object.entries(fr)) {
  if (k.startsWith('sgr_') && k.includes('description')) {
    console.log(`    ${k}: ${v.slice(0, 140)}...`);
  }
}
for (const [k, v] of Object.entries(fr)) {
  if (k.includes('race') && k.includes('description')) {
    console.log(`    ${k}: ${v.slice(0, 140)}...`);
  }
}

// Check Thor/Adria shield values in unit vs FR/EN
const thorUnit = readJsonResolved('entities/asgard_titan_thor.unit');
const adriaUnit = readJsonResolved('entities/ori_adria_titan.unit');
console.log(`  - Thor actual max_shield_points: ${thorUnit?.health?.levels?.[0]?.max_shield_points}`);
console.log(`  - Adria actual max_shield_points: ${adriaUnit?.health?.levels?.[0]?.max_shield_points}`);
for (const [k, v] of Object.entries(fr)) {
  if (k.includes('thor') || k.includes('adria') || k.includes('ragnarok')) {
    if (v.includes('bouclier') || v.includes('shield') || v.includes('19')) {
      console.log(`    FR ${k}: ${v}`);
    }
  }
}

console.log('\n================ SUMMARY ================');
console.log(`Errors (${errors.length}):`);
for (const e of errors) console.log('  [ERROR]', e);
console.log(`Warnings (${warnings.length}):`);
for (const w of warnings) console.log('  [WARN]', w);
process.exit(errors.length > 0 ? 1 : 0);
