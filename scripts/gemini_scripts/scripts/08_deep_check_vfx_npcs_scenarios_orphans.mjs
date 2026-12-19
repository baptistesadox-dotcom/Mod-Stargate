import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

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

// 1. Verify color_groups, reputation_panels, starting_units abilities
console.log('=== 1. NPC COLOR GROUPS, REPUTATION PANELS, STARTING ABILITIES ===');
const colorGroups = new Set();
const textures = new Set();
const brushes = new Set();
for (const [k] of vfs) {
  const ext = path.extname(k);
  const stem = path.basename(k, ext);
  if (k.startsWith('player_colors/') && ext === '.player_color_group') colorGroups.add(stem);
  if (k.startsWith('textures/')) textures.add(stem);
  if (k.startsWith('brushes/')) brushes.add(stem);
}
for (const [k, f] of layerFiles.main) {
  if (!k.startsWith('entities/') || !k.endsWith('.player')) continue;
  const d = readJson(f.full);
  if (d.npc?.visuals) {
    for (const v of d.npc.visuals) {
      const cgOk = colorGroups.has((v.color_group || '').toLowerCase());
      const rpOk = textures.has((v.reputation_panel || '').toLowerCase()) || brushes.has((v.reputation_panel || '').toLowerCase());
      console.log(`  ${f.rel}: color_group="${v.color_group}" (ok=${cgOk}), reputation_panel="${v.reputation_panel}" (ok=${rpOk})`);
    }
  }
  // Check starting_units_in_hyperspace forced_leveled_up_ability
  const reqs = d.starting_units_in_hyperspace?.required_units || [];
  for (const r of reqs) {
    if (r.options?.forced_leveled_up_ability) {
      const uFile = vfs.get(`entities/${r.unit}.unit`);
      const uData = uFile ? readJson(uFile.full) : null;
      const uAbilities = (uData?.abilities || []).map(a => a.ability || a);
      const hasAb = uAbilities.includes(r.options.forced_leveled_up_ability);
      console.log(`  ${f.rel}: start unit=${r.unit} forced_ability=${r.options.forced_leveled_up_ability} -> unit actually has it? ${hasAb} (unit abilities: ${uAbilities.join(', ')})`);
    }
  }
}

// 2. Complete Weapons Effect Audit in MAIN (all 233 weapons in main)
console.log('\n=== 2. COMPLETE MAIN WEAPONS VFX AUDIT ===');
const allEffects = new Set();
for (const [k] of vfs) {
  if (k.startsWith('effects/')) allEffects.add(path.basename(k, path.extname(k)).toLowerCase());
}
const weaponVfxStats = { total: 0, allValid: 0, missingMuzzle: 0, missingTravel: 0, missingBeam: 0, missingHitHull: 0, missingHitShield: 0 };
const missingEffectExamples = {};
for (const [k, f] of layerFiles.main) {
  if (!k.startsWith('entities/') || !k.endsWith('.weapon')) continue;
  weaponVfxStats.total++;
  const d = readJson(f.full);
  const ef = d.effects || {};
  let ok = true;
  for (const [field, statKey] of [
    ['muzzle_effect', 'missingMuzzle'],
    ['projectile_travel_effect', 'missingTravel'],
    ['beam_effect', 'missingBeam'],
    ['hit_hull_effect', 'missingHitHull'],
    ['hit_shield_effect', 'missingHitShield'],
  ]) {
    if (ef[field] && !allEffects.has(ef[field].toLowerCase())) {
      weaponVfxStats[statKey]++;
      ok = false;
      if (!missingEffectExamples[field]) missingEffectExamples[field] = new Set();
      missingEffectExamples[field].add(ef[field]);
    }
  }
  if (ok) weaponVfxStats.allValid++;
}
console.log('  MAIN weapon VFX stats:', JSON.stringify(weaponVfxStats));
for (const [field, set] of Object.entries(missingEffectExamples)) {
  console.log(`  ${field} unique missing (${set.size}):`, [...set].sort().slice(0, 20).join(', '));
}

// Also check ALL 165 effects in MAIN: how many are actually referenced anywhere in active VFS?
console.log('\n=== 3. ORPHAN / UNUSED FILES AUDIT IN MAIN ===');
// Build a giant text corpus of all active JSON files in main + non-overridden sgr2 + mem
// Wait: more accurate is checking exact identifier strings across all active JSON files!
const activeStrings = new Set();
const visitedRel = new Set();
function collectStrings(o) {
  if (typeof o === 'string') {
    activeStrings.add(o.toLowerCase());
    if (o.includes('.')) activeStrings.add(o.replace(/\.[^.]+$/, '').toLowerCase());
  } else if (Array.isArray(o)) {
    for (const x of o) collectStrings(x);
  } else if (o && typeof o === 'object') {
    for (const v of Object.values(o)) collectStrings(v);
  }
}

// Include all non-manifest JSON files from main, sgr2, mem (resolved with priority) + base uniforms/scenarios
for (const layer of ['main', 'sgr2', 'mem']) {
  for (const [k, f] of layerFiles[layer]) {
    if (visitedRel.has(k)) continue;
    visitedRel.add(k);
    if (k.endsWith('.entity_manifest') || k.endsWith('.localized_text')) continue;
    const ext = path.extname(k);
    if (['.ability', '.action_data_source', '.unit', '.unit_skin', '.weapon', '.buff', '.unit_item', '.research_subject', '.loadout', '.player', '.npc_reward', '.manifest', '.mesh_material', '.sound', '.uniforms', '.brush', '.death_sequence', '.death_sequence_group', '.beam_effect', '.particle_effect', '.shield_effect', '.exhaust_trail_effect', '.player_ai_personality', '.player_color_group', '.player_icon', '.player_portrait', '.start_mode'].includes(ext)) {
      try { collectStrings(readJson(f.full)); } catch (e) {}
    }
  }
}

// Check which files in MAIN are NOT in activeStrings!
const orphansByDir = {};
let totalOrphanBytes = 0;
let totalOrphanCount = 0;
const orphanDetails = {};
for (const [k, f] of layerFiles.main) {
  const top = k.includes('/') ? k.split('/')[0] : '(root)';
  if (['(root)', 'uniforms', 'localized_text', 'gui', 'scenarios'].includes(top)) continue;
  if (k.endsWith('.entity_manifest')) continue;
  // Also skip files that override an sgr2/mem/base file (they might be referenced by base game or engine conventions)
  if (layerFiles.sgr2.has(k) || layerFiles.mem.has(k) || layerFiles.base.has(k)) continue;
  const ext = path.extname(k);
  const stem = path.basename(k, ext);
  // Check for textures with HiDPI suffixes like 150 / 200 or _da / _n / _orm? No, Sins 2 uses exact stem + 150/200 for UI textures!
  const stemNoDpi = stem.replace(/(150|200)$/, '');
  const isUsed = activeStrings.has(stem) || activeStrings.has(path.basename(k)) || (top === 'textures' && activeStrings.has(stemNoDpi));
  if (!isUsed) {
    if (!orphansByDir[top]) orphansByDir[top] = { count: 0, mb: 0 };
    orphansByDir[top].count++;
    orphansByDir[top].mb = +(orphansByDir[top].mb + f.size / (1024 * 1024)).toFixed(2);
    totalOrphanCount++;
    totalOrphanBytes += f.size;
    if (!orphanDetails[top]) orphanDetails[top] = [];
    orphanDetails[top].push({ rel: f.rel, kb: +(f.size / 1024).toFixed(1) });
  }
}
console.log(`  Total potentially unreferenced new files in MAIN: ${totalOrphanCount} (${(totalOrphanBytes / (1024 * 1024)).toFixed(2)} MB)`);
console.log('  By directory:', JSON.stringify(orphansByDir, null, 2));
for (const [dir, list] of Object.entries(orphanDetails)) {
  console.log(`  Sample unreferenced in ${dir} (${list.length}):`, list.slice(0, 12).map(x => `${x.rel} (${x.kb}KB)`).join(', '));
}

// 4. Inspect MAIN's 3 loadouts
console.log('\n=== 4. MAIN LOADOUTS ===');
for (const [k, f] of layerFiles.main) {
  if (k.endsWith('.loadout')) {
    console.log(`  ${f.rel} (overrides sgr2=${layerFiles.sgr2.has(k)}, base=${layerFiles.base.has(k)}):`, fs.readFileSync(f.full, 'utf8').slice(0, 300));
  }
}

// 5. Inspect MAIN's 3 scenarios (ZIP files) using PowerShell Expand-Archive to scratch
console.log('\n=== 5. SCENARIOS INSPECTION ===');
const scenTmp = path.join(OUT_DIR, 'scenarios_unzipped');
if (fs.existsSync(scenTmp)) fs.rmSync(scenTmp, { recursive: true, force: true });
fs.mkdirSync(scenTmp, { recursive: true });
for (const sf of ['sgr87_routes_2.scenario', 'sgr87_routes_4.scenario', 'sgr87_routes_6.scenario']) {
  const src = path.join(ROOTS.main, 'scenarios', sf);
  const dstZip = path.join(scenTmp, sf + '.zip');
  const dstDir = path.join(scenTmp, sf.replace('.scenario', ''));
  fs.copyFileSync(src, dstZip);
  execFileSync('powershell.exe', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${dstZip}' -DestinationPath '${dstDir}' -Force`]);
  const inner = fs.readdirSync(dstDir);
  console.log(`  ${sf} contents: ${inner.join(', ')}`);
  for (const inf of inner) {
    const p = path.join(dstDir, inf);
    const txt = fs.readFileSync(p, 'utf8');
    try {
      const jd = JSON.parse(txt);
      console.log(`    ${inf}: keys=${Object.keys(jd).join(', ')}, player_count=${jd.player_count ?? jd.players?.length ?? '-'}, galaxy_nodes=${jd.galaxy?.nodes?.length ?? '-'}`);
    } catch (e) {
      console.log(`    ${inf}: non-JSON (${txt.length} bytes)`);
    }
  }
}

// 6. Check uniforms/scenario.uniforms vs base uniforms/scenario.uniforms
console.log('\n=== 6. SCENARIO.UNIFORMS CHECK ===');
const baseScenU = readJson(path.join(ROOTS.base, 'uniforms', 'scenario.uniforms'));
const mainScenU = readJson(path.join(ROOTS.main, 'uniforms', 'scenario.uniforms'));
console.log(`  BASE scenario.uniforms: scenarios=${baseScenU.scenarios?.length}, keys=${Object.keys(baseScenU).join(', ')}`);
console.log(`  MAIN scenario.uniforms: ${JSON.stringify(mainScenU)}`);

// 7. Check player_portraits & player_icons & death_sequences in MAIN
console.log('\n=== 7. DEATH SEQUENCES & PLAYER ICONS/COLORS ===');
for (const sub of ['death_sequences', 'player_icons', 'player_colors']) {
  for (const f of fs.readdirSync(path.join(ROOTS.main, sub))) {
    console.log(`  ${sub}/${f}: ${fs.readFileSync(path.join(ROOTS.main, sub, f), 'utf8').trim()}`);
  }
}

fs.writeFileSync(path.join(OUT_DIR, '08_orphans_and_vfx.json'), JSON.stringify({
  weaponVfxStats,
  missingEffectExamples: Object.fromEntries(Object.entries(missingEffectExamples).map(([k, v]) => [k, [...v].sort()])),
  orphansByDir,
  orphanDetails,
}, null, 2));
