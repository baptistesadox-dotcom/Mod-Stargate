import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const BASE = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
function getE(type, id) {
  for (const [layer, root] of [['main', MAIN], ['sgr2', SGR2], ['base', BASE]]) {
    const p = path.join(root, 'entities', `${id}.${type}`);
    if (fs.existsSync(p)) return { layer, p, d: rj(p) };
  }
  return null;
}

// 1. Tauri planet labs + ALL planet items with 'lab' or 'research' or empty modifiers across MAIN
console.log('=== 1. PLANET LAB ITEMS CHECK ===');
for (const id of ['tauri_planet_area51_mil_lab', 'tauri_planet_sgc_astro_lab']) {
  console.log(`--- ${id} ---\n`, fs.readFileSync(path.join(MAIN, 'entities', `${id}.unit_item`), 'utf8'));
}
const emptyPlanetItems = [];
for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.endsWith('.unit_item'))) {
  const d = rj(path.join(MAIN, 'entities', f));
  if (d.item_type === 'planet_component') {
    const hasEffect = Boolean(d.planet_modifiers?.length || d.player_modifiers || d.ability || d.passive_buff || d.weapons?.length || d.is_factional_victory_objective);
    if (!hasEffect) emptyPlanetItems.push({ f, keys: Object.keys(d) });
  }
}
console.log('Planet items in MAIN with NO modifiers/ability/buff:', JSON.stringify(emptyPlanetItems, null, 2));

// 2. Prometheus exhaust_effects & right reactor light!
console.log('\n=== 2. PROMETHEUS EXHAUST_EFFECTS ===');
const promSk = rj(path.join(MAIN, 'entities', 'tauri_x303_prometheus.unit_skin'));
console.log(JSON.stringify(promSk.skin_stages?.[0]?.effects?.exhaust_effects, null, 2));
// Also check Prometheus mesh_material!
for (const f of fs.readdirSync(path.join(MAIN, 'mesh_materials')).filter(x => x.includes('prom'))) {
  console.log(`mesh_material ${f}:`, fs.readFileSync(path.join(MAIN, 'mesh_materials', f), 'utf8'));
}

// 3. Ori Crusade auxiliary units & Pirate/Lucian units skins/meshes!
console.log('\n=== 3. ORI CRUSADE & PIRATE SKINS/MESHES ===');
for (const uid of ['sgr87_aux_ori_frigate_knight', 'sgr87_aux_ori_corvette_interceptor', 'sgr87_aux_ori_cruiser_templar', 'sgr87_aux_ori_inquisitor', 'ancients_frigate_scout', 'pirate_light_frigate', 'pirate_siege_frigate', 'pirate_heavy_cruiser']) {
  const u = getE('unit', uid);
  const skId = u.d.skins?.[0] || u.d.skin_groups?.[0]?.skins?.[0];
  const sk = skId ? getE('unit_skin', skId) : null;
  console.log(`  ${uid} [${u.layer}] -> skin=${skId}[${sk?.layer}] -> mesh=${sk?.d?.skin_stages?.[0]?.unit_mesh?.mesh} | name_key=${sk?.d?.skin_stages?.[0]?.gui?.name}`);
}
// Also check sgr_npc_ori_crusade.player starting/home/defense units!
const oriC = rj(path.join(MAIN, 'entities', 'sgr_npc_ori_crusade.player'));
console.log('  ori_crusade full unit refs:', JSON.stringify(oriC).match(/[a-z0-9_]*(aurora|ancients|ori)[a-z0-9_]*/gi)?.filter((v, i, a) => a.indexOf(v) === i).slice(0, 30));

// 4. Base Game trader_battle_capital_ship.unit weapons & attack range
console.log('\n=== 4. BASE CAPITAL WEAPONS & RANGE ===');
const baseCap = rj(path.join(BASE, 'entities', 'trader_battle_capital_ship.unit'));
console.log('  trader_battle_capital_ship weapons:', baseCap.weapons.weapons.map((w, i) => `[${i}] ${w.weapon} (rng=${getE('weapon', w.weapon)?.d?.range})`).join(', '));
console.log('  trader_battle_capital_ship weapons top keys:', Object.keys(baseCap.weapons), 'max_range_weapon_index:', baseCap.weapons.max_range_weapon_index);
// Check how Base Game sets max_range_weapon_index on ships with mixed range weapons!
for (const uid of ['trader_battle_capital_ship', 'trader_siege_capital_ship', 'trader_carrier_capital_ship', 'trader_support_capital_ship', 'advent_battle_capital_ship', 'vasari_battle_capital_ship']) {
  const u = rj(path.join(BASE, 'entities', `${uid}.unit`));
  const ws = u.weapons.weapons.map(w => ({ id: w.weapon, rng: getE('weapon', w.weapon)?.d?.range }));
  const idx = u.weapons.max_range_weapon_index;
  console.log(`  BASE ${uid}: max_range_weapon_index=${idx} -> ${ws[idx]?.id} (rng=${ws[idx]?.rng}), minRng=${Math.min(...ws.filter(x=>x.rng>3000).map(x=>x.rng))}, maxRng=${Math.max(...ws.map(x=>x.rng))}`);
}

// 5. Base Game market blocks from pranast_united_npc.player
console.log('\n=== 5. BASE MARKET BLOCKS (pranast_united_npc) ===');
const pran = rj(path.join(BASE, 'entities', 'pranast_united_npc.player')).npc;
console.log('  metal_market:', JSON.stringify(pran.metal_market));
console.log('  crystal_market:', JSON.stringify(pran.crystal_market));
console.log('  exotic_market:', JSON.stringify(pran.exotic_market));

// 6. Camera distance benchmark by unit class (BASE vs MAIN)
console.log('\n=== 6. CAMERA DISTANCE BY CLASS (BASE vs MAIN) ===');
for (const [label, root] of [['BASE', BASE], ['MAIN', MAIN]]) {
  const byGrp = {};
  for (const f of fs.readdirSync(path.join(root, 'entities')).filter(x => x.endsWith('.unit_skin'))) {
    const d = rj(path.join(root, 'entities', f));
    const s0 = d.skin_stages?.[0];
    const grp = s0?.main_view_icon?.group || 'other';
    if (!s0?.is_main_view_icon_visible_camera_distance) continue;
    if (!byGrp[grp]) byGrp[grp] = [];
    byGrp[grp].push(s0.is_main_view_icon_visible_camera_distance);
  }
  console.log(`  [${label}]`);
  for (const [g, arr] of Object.entries(byGrp).sort()) {
    const avg = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    console.log(`    ${g.padEnd(20)} (n=${String(arr.length).padStart(3)}): min=${Math.round(Math.min(...arr))} avg=${avg} max=${Math.round(Math.max(...arr))}`);
  }
}

// 7. Check which research_subjects BOTH unlock a unit AND apply modifiers!
console.log('\n=== 7. RESEARCH SUBJECTS THAT BOTH UNLOCK SHIPS & GIVE UPGRADES ===');
const hybridRes = [];
const unitUnlocks = new Map();
for (const root of [MAIN, SGR2]) {
  for (const f of fs.readdirSync(path.join(root, 'entities')).filter(x => x.endsWith('.unit'))) {
    const u = rj(path.join(root, 'entities', f));
    for (const grp of (u.build?.prerequisites || [])) {
      for (const r of (Array.isArray(grp) ? grp : [grp])) {
        if (!unitUnlocks.has(r)) unitUnlocks.set(r, []);
        unitUnlocks.get(r).push(f.slice(0, -5));
      }
    }
  }
}
for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.endsWith('.research_subject'))) {
  const id = f.slice(0, -17);
  const d = rj(path.join(MAIN, 'entities', f));
  const hasMods = Boolean(d.player_modifiers || d.empire_modifiers || d.unit_modifiers || d.weapon_modifiers || d.planet_modifiers || d.buff_providers?.length);
  const unlocks = unitUnlocks.get(id) || [];
  if (hasMods && unlocks.length > 0) {
    hybridRes.push({ id, tier: d.tier, unlocks: [...new Set(unlocks)] });
  }
}
console.log(`  Hybrid unlock+upgrade research subjects in MAIN: ${hybridRes.length}`);
for (const h of hybridRes.slice(0, 25)) console.log('   ', JSON.stringify(h));
