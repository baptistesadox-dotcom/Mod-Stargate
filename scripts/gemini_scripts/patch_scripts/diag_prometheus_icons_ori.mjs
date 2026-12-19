import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));

// 1. Inspect exhaust.0 and exhaust.1 binary transforms in tauri_x303_prometheus.mesh!
console.log('=== 1. PROMETHEUS MESH EXHAUST POINTS ===');
const buf = fs.readFileSync(path.join(MAIN, 'meshes', 'tauri_x303_prometheus.mesh'));
for (const pt of ['exhaust.0', 'exhaust.1']) {
  let idx = buf.indexOf(pt);
  while (idx !== -1) {
    // Sins 2 mesh point format: [uint32 len][string bytes][float32 pos x,y,z][float32 rot 3x3 (9 floats)]
    const lenPrefix = buf.readUInt32LE(idx - 4);
    const after = idx + pt.length;
    const floats = [];
    for (let f = 0; f < 12 && after + f * 4 + 4 <= buf.length; f++) {
      floats.push(+buf.readFloatLE(after + f * 4).toFixed(3));
    }
    console.log(`  "${pt}" @ offset ${idx} (lenPrefix=${lenPrefix}): pos=[${floats.slice(0,3).join(', ')}] rot=[${floats.slice(3,12).join(', ')}]`);
    idx = buf.indexOf(pt, idx + 1);
  }
}

// 2. Check ALL Ori units (playable + NPC) to see if ANY references 'aurora' mesh or skin!
console.log('\n=== 2. ORI UNITS CHECK FOR AURORA ===');
for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.includes('ori') && (x.endsWith('.unit') || x.endsWith('.unit_skin') || x.endsWith('.player')))) {
  const txt = fs.readFileSync(path.join(MAIN, 'entities', f), 'utf8');
  if (/aurora|ancients/i.test(txt)) {
    const matches = txt.match(/[a-z0-9_]*(aurora|ancients)[a-z0-9_]*/gi) || [];
    console.log(`  ${f}: ${[...new Set(matches)].join(', ')}`);
  }
}

// 3. Check ALL Tau'ri ships with max_range_weapon_index pointing to long-range missiles while having shorter-range railguns!
console.log('\n=== 3. ALL STARGATE SHIPS WITH MAX_RANGE_WEAPON_INDEX MISMATCH ===');
for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.endsWith('.unit'))) {
  const u = rj(path.join(MAIN, 'entities', f));
  const ws = u.weapons?.weapons || [];
  if (ws.length < 2) continue;
  const idx = u.weapons?.max_range_weapon_index ?? 0;
  const wAtIdx = ws[idx]?.weapon;
  const getW = (id) => {
    for (const r of [MAIN, SGR2]) {
      const p = path.join(r, 'entities', `${id}.weapon`);
      if (fs.existsSync(p)) return rj(p);
    }
    return null;
  };
  const wdIdx = wAtIdx ? getW(wAtIdx) : null;
  const ranges = ws.map((w, i) => ({ i, id: w.weapon, rng: getW(w.weapon)?.range || 0, type: getW(w.weapon)?.weapon_type }));
  const combat = ranges.filter(x => x.type !== 'planet_bombing' && x.rng > 0 && !x.id.includes('_pd'));
  if (combat.length < 2) continue;
  const minCombatRng = Math.min(...combat.map(x => x.rng));
  const idxRng = wdIdx?.range || 0;
  if (idxRng - minCombatRng >= 1500 && f.startsWith('tauri_')) {
    console.log(`  ${f}: idx=${idx} (${wAtIdx}, rng=${idxRng}) vs minCombatRng=${minCombatRng} (${combat.find(x=>x.rng===minCombatRng)?.id})`);
  }
}

// 4. List all main_view_icon.png in MAIN grouped by prefix so we can see which packs exist!
console.log('\n=== 4. MAIN_VIEW_ICON PNG GROUPS IN MAIN ===');
const icons = fs.readdirSync(path.join(MAIN, 'textures')).filter(x => x.endsWith('_main_view_icon.png'));
const byPref = {};
for (const ic of icons) {
  const pref = ic.split('_')[0];
  if (!byPref[pref]) byPref[pref] = [];
  byPref[pref].push(ic);
}
for (const [k, v] of Object.entries(byPref)) {
  console.log(`  ${k.padEnd(12)} (${v.length}): ${v.slice(0, 6).join(', ')}`);
}

// 5. Check Rapport_pour_l_utilisateur.md for Hor'kesh crash note if present
const rapPath = 'C:\\Users\\bapti\\Downloads\\SGR2_Ameliorations\\Travail_programme\\Rapport_pour_l_utilisateur.md';
if (fs.existsSync(rapPath)) {
  const txt = fs.readFileSync(rapPath, 'utf8');
  console.log('\n=== 5. HOR\'KESH MENTIONS IN RAPPORT_POUR_L_UTILISATEUR.MD ===');
  for (const line of txt.split(/\r?\n/)) {
    if (/horkesh|hor'kesh|prom|asgard|tau'ri|marche|marché|zoom|envers/i.test(line)) {
      console.log(' ', line.slice(0, 180));
    }
  }
}
