import fs from 'node:fs';
import path from 'node:path';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};

function walk(dir, baseDir = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      walk(full, baseDir, out);
    } else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      const st = fs.statSync(full);
      out.push({ rel, size: st.size, full });
    }
  }
  return out;
}

const summary = {};
const fileMaps = {};

for (const [key, root] of Object.entries(ROOTS)) {
  const files = walk(root);
  fileMaps[key] = new Map(files.map(f => [f.rel.toLowerCase(), f]));
  const byTopDir = {};
  const byExt = {};
  let totalBytes = 0;
  for (const f of files) {
    totalBytes += f.size;
    const top = f.rel.includes('/') ? f.rel.split('/')[0] : '(root)';
    byTopDir[top] = (byTopDir[top] || 0) + 1;
    const ext = path.extname(f.rel).toLowerCase() || '(none)';
    byExt[ext] = (byExt[ext] || 0) + 1;
  }
  summary[key] = {
    root,
    fileCount: files.length,
    totalMB: +(totalBytes / (1024 * 1024)).toFixed(2),
    byTopDir,
    byExt,
  };
}

// Compute override relationships for main mod
const mainFiles = Array.from(fileMaps.main.values());
let overridesSgr2 = 0;
let overridesMem = 0;
let overridesBase = 0;
let overridesMultiple = 0;
let brandNew = 0;
const overrideBreakdown = {};

for (const f of mainFiles) {
  const k = f.rel.toLowerCase();
  const inSgr2 = fileMaps.sgr2.has(k);
  const inMem = fileMaps.mem.has(k);
  const inBase = fileMaps.base.has(k);
  const top = f.rel.includes('/') ? f.rel.split('/')[0] : '(root)';
  if (!overrideBreakdown[top]) {
    overrideBreakdown[top] = { total: 0, new: 0, ov_sgr2: 0, ov_mem: 0, ov_base: 0 };
  }
  overrideBreakdown[top].total++;
  const hits = (inSgr2 ? 1 : 0) + (inMem ? 1 : 0) + (inBase ? 1 : 0);
  if (hits === 0) {
    brandNew++;
    overrideBreakdown[top].new++;
  } else {
    if (hits > 1) overridesMultiple++;
    if (inSgr2) { overridesSgr2++; overrideBreakdown[top].ov_sgr2++; }
    if (inMem) { overridesMem++; overrideBreakdown[top].ov_mem++; }
    if (inBase) { overridesBase++; overrideBreakdown[top].ov_base++; }
  }
}

// Read metadata files
const metadata = {};
for (const key of ['main', 'sgr2', 'mem']) {
  const p = path.join(ROOTS[key], '.mod_meta_data');
  if (fs.existsSync(p)) {
    metadata[key] = fs.readFileSync(p, 'utf8');
  }
}
const creditsPath = path.join(ROOTS.main, 'CREDITS.txt');
const credits = fs.existsSync(creditsPath) ? fs.readFileSync(creditsPath, 'utf8') : null;

// Check if base game has a specific data subdir (like 'entities' at root or under something)
const baseTop = fs.readdirSync(ROOTS.base, { withFileTypes: true }).map(e => `${e.isDirectory() ? '[D]' : '[F]'} ${e.name}`);

const result = {
  summary,
  baseTop,
  mainOverrides: {
    totalMainFiles: mainFiles.length,
    brandNew,
    overridesSgr2,
    overridesMem,
    overridesBase,
    overridesMultiple,
    overrideBreakdown,
  },
  metadata,
  credits,
};

fs.writeFileSync(
  'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch\\01_inventory.json',
  JSON.stringify(result, null, 2)
);

console.log('=== SUMMARY ===');
for (const [k, v] of Object.entries(summary)) {
  console.log(`\n[${k}] ${v.fileCount} files (${v.totalMB} MB)`);
  console.log('  TopDirs:', JSON.stringify(v.byTopDir));
  console.log('  Exts:', JSON.stringify(v.byExt));
}
console.log('\n=== MAIN OVERRIDES ===');
console.log(JSON.stringify(result.mainOverrides, null, 2));
console.log('\n=== METADATA ===');
for (const [k, v] of Object.entries(metadata)) {
  console.log(`--- ${k} .mod_meta_data ---\n${v}`);
}
if (credits) console.log(`--- main CREDITS.txt ---\n${credits}`);
console.log('\n=== BASE TOP ===');
console.log(baseTop.join(', '));
