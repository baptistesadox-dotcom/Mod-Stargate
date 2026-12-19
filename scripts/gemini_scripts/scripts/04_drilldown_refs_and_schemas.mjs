import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = 'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch';
const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};

const refErrors = JSON.parse(fs.readFileSync(path.join(OUT_DIR, '03_ref_errors.json'), 'utf8'));
const unknownKeys = JSON.parse(fs.readFileSync(path.join(OUT_DIR, '03_unknown_keys.json'), 'utf8'));

console.log('=== UNKNOWN TOP KEYS (ALL 12) ===');
for (const u of unknownKeys) {
  console.log(`  [${u.layer}] ${u.file} -> ${u.key}`);
}

console.log('\n=== REF ERRORS BY LAYER & CATEGORY (SAMPLES) ===');
const grouped = {};
for (const e of refErrors) {
  const k = `${e.sourceLayer}:${e.category}`;
  if (!grouped[k]) grouped[k] = [];
  grouped[k].push(e);
}
for (const [k, list] of Object.entries(grouped)) {
  console.log(`\n--- ${k} (${list.length}) ---`);
  // Deduplicate by field+targetId to see patterns
  const uniq = new Map();
  for (const e of list) {
    const sig = `${e.field} = ${e.targetId}`;
    if (!uniq.has(sig)) uniq.set(sig, { ...e, count: 0 });
    uniq.get(sig).count++;
  }
  const items = Array.from(uniq.values()).sort((a, b) => b.count - a.count);
  for (const it of items.slice(0, 20)) {
    console.log(`  (${it.count}x) ${it.sourceFile} | ${it.field} = "${it.targetId}" | ${it.detail}`);
  }
}

// Inspect unit_tag.uniforms in base, mem, main
console.log('\n=== UNIFORMS INSPECTION ===');
for (const u of ['unit_tag.uniforms', 'player_race.uniforms', 'player_ai.uniforms', 'galaxy_generator.uniforms', 'scenario.uniforms', 'special_operation_unit.uniforms']) {
  const p = path.join(ROOTS.main, 'uniforms', u);
  if (fs.existsSync(p)) {
    console.log(`\n--- MAIN uniforms/${u} ---`);
    console.log(fs.readFileSync(p, 'utf8').slice(0, 1500));
  }
}

// Check if 'bypass_shields_chance', 'diplomatic_tag', 'raid' appear ANYWHERE in base game entities!
console.log('\n=== SEARCHING BASE GAME FOR UNKNOWN KEYS ===');
const baseEntDir = path.join(ROOTS.base, 'entities');
const baseFiles = fs.readdirSync(baseEntDir);
for (const needle of ['bypass_shields_chance', 'diplomatic_tag', '"raid"']) {
  const hits = [];
  for (const f of baseFiles) {
    const content = fs.readFileSync(path.join(baseEntDir, f), 'utf8');
    if (content.includes(needle)) hits.push(f);
    if (hits.length >= 5) break;
  }
  console.log(`  Base entities containing ${needle}: ${hits.length > 0 ? hits.join(', ') : 'NONE'}`);
}
// Also search base weapons for 'bypass' or 'shield'
const shieldKeysInBaseWeapons = new Set();
for (const f of baseFiles.filter(x => x.endsWith('.weapon'))) {
  const d = JSON.parse(fs.readFileSync(path.join(baseEntDir, f), 'utf8'));
  const walk = (o, p = '') => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (k.includes('bypass') || k.includes('shield') || k.includes('pierce') || k.includes('penetr')) {
        shieldKeysInBaseWeapons.add(p ? `${p}.${k}` : k);
      }
      if (v && typeof v === 'object') walk(v, p ? `${p}.${k}` : k);
    }
  };
  walk(d);
}
console.log('  Base weapon shield/bypass/pierce keys:', Array.from(shieldKeysInBaseWeapons).sort().join(', '));
