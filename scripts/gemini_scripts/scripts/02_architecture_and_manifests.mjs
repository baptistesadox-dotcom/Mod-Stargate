import fs from 'node:fs';
import path from 'node:path';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};

function readJsonSafe(p) {
  try {
    const raw = fs.readFileSync(p, 'utf8');
    // strip UTF-8 BOM if present
    const clean = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
    return { ok: true, data: JSON.parse(clean), raw };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

function listFiles(dir, extFilter = null) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => !extFilter || f.toLowerCase().endsWith(extFilter))
    .map(f => path.join(dir, f));
}

// 1. Inspect entity_manifests across all 4 layers
console.log('=== ENTITY MANIFESTS ===');
const manifestNames = new Set();
for (const k of ['main', 'sgr2', 'mem', 'base']) {
  for (const f of listFiles(path.join(ROOTS[k], 'entities'), '.entity_manifest')) {
    manifestNames.add(path.basename(f));
  }
}

const manifestReport = {};
for (const m of Array.from(manifestNames).sort()) {
  const row = {};
  for (const k of ['main', 'sgr2', 'mem', 'base']) {
    const p = path.join(ROOTS[k], 'entities', m);
    if (fs.existsSync(p)) {
      const r = readJsonSafe(p);
      row[k] = r.ok ? { count: (r.data.ids || []).length, ids: r.data.ids || [] } : { error: r.error };
    }
  }
  manifestReport[m] = row;
  const counts = ['main', 'sgr2', 'mem', 'base'].map(k => `${k}:${row[k] ? (row[k].count ?? 'ERR') : '-'}`).join(' | ');
  console.log(`  ${m.padEnd(36)} ${counts}`);
}

// Check if main manifests omit IDs that exist in sgr2, mem, or base!
console.log('\n=== MANIFEST DIFFS (MAIN vs LOWER LAYERS) ===');
for (const [m, row] of Object.entries(manifestReport)) {
  if (!row.main || !row.main.ids) continue;
  const mainSet = new Set(row.main.ids);
  for (const lower of ['sgr2', 'mem', 'base']) {
    if (!row[lower] || !row[lower].ids) continue;
    const missingFromMain = row[lower].ids.filter(id => !mainSet.has(id));
    if (missingFromMain.length > 0) {
      console.log(`  ${m}: main (${row.main.ids.length}) omits ${missingFromMain.length} IDs present in ${lower} (${row[lower].ids.length}). Sample: ${missingFromMain.slice(0, 8).join(', ')}`);
    }
  }
  // Check duplicates in main manifest
  if (mainSet.size !== row.main.ids.length) {
    const seen = new Set();
    const dups = [];
    for (const id of row.main.ids) {
      if (seen.has(id)) dups.push(id);
      seen.add(id);
    }
    console.log(`  [DUPLICATE] ${m}: ${dups.length} duplicates in main: ${dups.slice(0, 10).join(', ')}`);
  }
}

// 2. Inspect uniforms across all 4 layers
console.log('\n=== UNIFORMS ===');
const uniformNames = new Set();
for (const k of ['main', 'sgr2', 'mem', 'base']) {
  for (const f of listFiles(path.join(ROOTS[k], 'uniforms'), '.uniforms')) {
    uniformNames.add(path.basename(f));
  }
}
for (const u of Array.from(uniformNames).sort()) {
  const present = ['main', 'sgr2', 'mem', 'base'].filter(k => fs.existsSync(path.join(ROOTS[k], 'uniforms', u)));
  if (present.includes('main') || present.includes('sgr2') || present.includes('mem')) {
    console.log(`  ${u.padEnd(36)} in: ${present.join(', ')}`);
    if (present.includes('main')) {
      const mainU = readJsonSafe(path.join(ROOTS.main, 'uniforms', u));
      const baseU = present.includes('base') ? readJsonSafe(path.join(ROOTS.base, 'uniforms', u)) : null;
      const sgr2U = present.includes('sgr2') ? readJsonSafe(path.join(ROOTS.sgr2, 'uniforms', u)) : null;
      const memU = present.includes('mem') ? readJsonSafe(path.join(ROOTS.mem, 'uniforms', u)) : null;
      if (!mainU.ok) {
        console.log(`    [ERROR] main parse error: ${mainU.error}`);
      } else {
        const mainKeys = Object.keys(mainU.data);
        if (baseU?.ok) {
          const baseKeys = Object.keys(baseU.data);
          const missingBase = baseKeys.filter(k => !(k in mainU.data));
          const extraMain = mainKeys.filter(k => !(k in baseU.data));
          if (missingBase.length) console.log(`    [DIFF vs base] missing top keys: ${missingBase.join(', ')}`);
          if (extraMain.length) console.log(`    [DIFF vs base] extra top keys: ${extraMain.join(', ')}`);
        }
        if (sgr2U?.ok) {
          const missingSgr2 = Object.keys(sgr2U.data).filter(k => !(k in mainU.data));
          if (missingSgr2.length) console.log(`    [DIFF vs sgr2] missing top keys: ${missingSgr2.join(', ')}`);
        }
        if (memU?.ok) {
          const missingMem = Object.keys(memU.data).filter(k => !(k in mainU.data));
          if (missingMem.length) console.log(`    [DIFF vs mem] missing top keys: ${missingMem.join(', ')}`);
        }
      }
    }
  }
}

// 3. List all .player files across layers & resolved player.entity_manifest
console.log('\n=== PLAYERS ===');
const playerManifest = manifestReport['player.entity_manifest']?.main?.ids || [];
console.log(`Resolved player.entity_manifest (${playerManifest.length}):`, playerManifest.join(', '));
for (const pid of playerManifest) {
  let layer = null;
  let data = null;
  for (const k of ['main', 'sgr2', 'mem', 'base']) {
    const p = path.join(ROOTS[k], 'entities', `${pid}.player`);
    if (fs.existsSync(p)) {
      layer = k;
      data = readJsonSafe(p);
      break;
    }
  }
  const race = data?.ok ? (data.data.race_name || '-') : 'ERR';
  const name = data?.ok ? (data.data.name || '-') : 'ERR';
  const isNpc = data?.ok ? Boolean(data.data.npc) : false;
  const playable = data?.ok ? !isNpc : false;
  const unitsCount = data?.ok ? (data.data.buildable_units?.length ?? 0) : 0;
  const resCount = data?.ok ? (data.data.research?.research_subjects?.length ?? 0) : 0;
  console.log(`  ${pid.padEnd(32)} [${layer || 'MISSING'}] ${playable ? 'PLAYABLE' : 'NPC     '} race=${race} units=${unitsCount} research=${resCount}`);
}

// 4. List misc files in main
for (const dir of ['gui', 'brushes', 'death_sequences', 'player_ai_personalities', 'player_colors', 'player_icons', 'scenarios', 'localized_text']) {
  const files = listFiles(path.join(ROOTS.main, dir));
  console.log(`\n=== MAIN/${dir} (${files.length}) ===`);
  console.log(' ', files.map(f => path.basename(f)).join(', '));
}
