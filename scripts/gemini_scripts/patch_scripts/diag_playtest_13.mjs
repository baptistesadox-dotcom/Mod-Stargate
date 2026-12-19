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

// 1. HOR'KESH CRASH INVESTIGATION
console.log('=== 1. HOR\'KESH CRASH INVESTIGATION ===');
const hkU = getE('unit', 'goauld_cruiser_horkesh');
const hkSk = getE('unit_skin', 'goauld_cruiser_horkesh');
const hkMeshPath = path.join(MAIN, 'meshes', 'goauld_cruiser_horkesh.mesh');
const hkBuf = fs.readFileSync(hkMeshPath);
console.log('  mesh size:', hkBuf.length, 'first 32 bytes hex:', hkBuf.subarray(0, 32).toString('hex'));
// Compare header with a working Goa'uld mesh (e.g., goauld_cruiser_hatak.mesh or sgr2 mesh)
const hatakMeshPath = fs.existsSync(path.join(MAIN, 'meshes', 'goauld_cruiser_hatak.mesh'))
  ? path.join(MAIN, 'meshes', 'goauld_cruiser_hatak.mesh')
  : path.join(SGR2, 'meshes', 'goauld_cruiser_hatak.mesh');
if (fs.existsSync(hatakMeshPath)) {
  const hb = fs.readFileSync(hatakMeshPath);
  console.log('  hatak mesh size:', hb.length, 'first 32 bytes hex:', hb.subarray(0, 32).toString('hex'));
}
console.log('  horkesh unit weapons:', JSON.stringify(hkU.d.weapons));
console.log('  horkesh skin mesh & materials:', JSON.stringify(hkSk.d.skin_stages?.[0]?.unit_mesh));
const hkStr = hkBuf.toString('latin1').match(/[A-Za-z0-9_.\-]{4,}/g) || [];
console.log('  horkesh mesh ASCII strings:', [...new Set(hkStr)].slice(0, 40).join(', '));
// Check if referenced mesh_materials in horkesh binary actually exist!
for (const s of [...new Set(hkStr)]) {
  if (s.includes('horkesh') || s.includes('mat') || s.includes('goauld')) {
    const mm = fs.existsSync(path.join(MAIN, 'mesh_materials', `${s}.mesh_material`)) || fs.existsSync(path.join(SGR2, 'mesh_materials', `${s}.mesh_material`));
    if (s.includes('_0') || s.includes('mat') || s.includes('sgr')) console.log(`    mesh string "${s}" -> mesh_material exists? ${mm}`);
  }
}

// 2 & 3. PROMETHEUS RIGHT REACTOR LIGHT + WEAPON ORDER / ENGAGEMENT RANGE
console.log('\n=== 2 & 3. PROMETHEUS REACTOR & WEAPONS ===');
const promU = getE('unit', 'tauri_x303_prometheus');
const promSk = getE('unit_skin', 'tauri_x303_prometheus');
console.log('  prometheus weapons:', (promU.d.weapons?.weapons || []).map((w, i) => {
  const wd = getE('weapon', w.weapon)?.d;
  return `[${i}] ${w.weapon} (rng=${wd?.range}, type=${wd?.weapon_type}, dmg=${wd?.damage}, mp=${w.mesh_point})`;
}).join('\n    '));
console.log('  prometheus attack/movement/ai:', JSON.stringify({
  attack_target_type_groups_to_ignore: promU.d.attack_target_type_groups_to_ignore,
  weapons_range: promU.d.weapons?.max_range_weapon_index,
  spatial: promU.d.spatial,
  physics: promU.d.physics,
}));
console.log('  prometheus skin exhaust/ambient/effects:', JSON.stringify({
  unit_mesh: promSk.d.skin_stages?.[0]?.unit_mesh,
  exhaust_trails: promSk.d.skin_stages?.[0]?.effects?.exhaust_trail_effects,
  ambient_effects: promSk.d.skin_stages?.[0]?.effects?.ambient_effects,
  particle_effects: promSk.d.skin_stages?.[0]?.effects?.particle_effects,
  keys: Object.keys(promSk.d.skin_stages?.[0]?.effects || {}),
}, null, 2));
// Extract mesh_points from tauri_x303_prometheus.mesh
const promBuf = fs.readFileSync(path.join(MAIN, 'meshes', 'tauri_x303_prometheus.mesh'));
const promPts = [...new Set((promBuf.toString('latin1').match(/[A-Za-z0-9_.\-]{4,}/g) || []).filter(s => /exhaust|engine|thruster|light|muzzle|weapon|turret|point|reactor|glow|mat|prom/i.test(s)))];
console.log('  prometheus mesh points/strings:', promPts.slice(0, 50).join(', '));

// 4. RESEARCH SUBJECTS MISSING PRICE (OR 0 PRICE)
console.log('\n=== 4. RESEARCH SUBJECTS WITHOUT PRICE IN MAIN ===');
const frLoc = rj(path.join(MAIN, 'localized_text', 'fr.localized_text'));
const noPriceRes = [];
for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.endsWith('.research_subject'))) {
  const d = rj(path.join(MAIN, 'entities', f));
  const pr = d.price;
  const sum = pr ? (pr.credits || 0) + (pr.metal || 0) + (pr.crystal || 0) : 0;
  if (!pr || sum === 0) {
    noPriceRes.push({ f, tier: d.tier, domain: d.domain, name: frLoc[d.name] || d.name, price: pr });
  }
}
console.log(`  Count without price: ${noPriceRes.length}`);
for (const r of noPriceRes.slice(0, 30)) console.log('   ', JSON.stringify(r));

// 5. TAURI RESEARCH LAB / PLANETARY RESEARCH STRUCTURE
console.log('\n=== 5. TAURI RESEARCH STRUCTURES & PLANET LABS ===');
const tauriPl = getE('player', 'sgr_tauri').d;
const tauriLabIds = [...(tauriPl.structures || []), ...(tauriPl.planet_components || [])].filter(id => id.includes('lab') || id.includes('research') || id.includes('sgc') || id.includes('area51') || id.includes('science') || id.includes('acad'));
for (const id of tauriLabIds) {
  const u = getE('unit', id);
  const it = getE('unit_item', id);
  if (u) console.log(`  [UNIT:${u.layer}] ${id} ("${frLoc[getE('unit_skin', u.d.skins?.[0])?.d?.skin_stages?.[0]?.gui?.name] || ''}"): research_provider=${JSON.stringify(u.d.research_provider)}, player_mods=${JSON.stringify(u.d.player_modifiers)}, planet_mods=${JSON.stringify(u.d.planet_modifiers)}, passive_buffs=${JSON.stringify(u.d.passive_buffs)}`);
  if (it) console.log(`  [ITEM:${it.layer}] ${id} ("${frLoc[it.d.name] || it.d.name}"): planet_mods=${JSON.stringify(it.d.planet_modifiers)}, player_mods=${JSON.stringify(it.d.player_modifiers)}, passive_buff=${JSON.stringify(it.d.passive_buff)}, research=${JSON.stringify(it.d.research_provider)}`);
}
// Compare with base trader_civilian_research_structure & trader_military_research_structure & planet lab item!
console.log('  BASE trader_orbital_lab_civilian:', JSON.stringify(getE('unit', 'trader_civilian_research_structure')?.d?.research_provider || getE('unit', 'trader_civilian_research_structure')?.d?.player_modifiers));
for (const f of fs.readdirSync(path.join(BASE, 'entities')).filter(x => x.includes('research') && x.endsWith('.unit_item')).slice(0, 3)) {
  const d = rj(path.join(BASE, 'entities', f));
  console.log(`  BASE item ${f}: planet_mods=${JSON.stringify(d.planet_modifiers)}, player_mods=${JSON.stringify(d.player_modifiers)}`);
}

// 6. MARKET IN SECTOR ("pas de marché dans le secteur")
console.log('\n=== 6. MARKETS CONFIGURATION (BASE vs MAIN) ===');
const basePlU = rj(path.join(BASE, 'uniforms', 'player.uniforms'));
const mainPlU = rj(path.join(MAIN, 'uniforms', 'player.uniforms'));
console.log('  BASE npc_players_with_reputation:', basePlU.npc_players_with_reputation);
console.log('  MAIN npc_players_with_reputation:', mainPlU.npc_players_with_reputation);
// Check which BASE NPCs have asset_markets / metal_market / crystal_market!
for (const nid of (basePlU.npc_players_with_reputation || [])) {
  const n = getE('player', nid)?.d?.npc;
  if (n?.asset_markets || n?.markets || n?.exotic_market || n?.metal_market || n?.crystal_market || n?.bounty_market) {
    console.log(`  BASE NPC ${nid} markets:`, Object.keys(n).filter(k => k.includes('market')));
  }
}
for (const nid of [...(mainPlU.npc_players_with_reputation || []), 'pirate_npc']) {
  const n = getE('player', nid)?.d?.npc;
  const mKeys = Object.keys(n || {}).filter(k => k.includes('market'));
  console.log(`  MAIN NPC ${nid} markets:`, mKeys.length ? mKeys : 'NONE');
}

// 7 & 10. ZOOM DISAPPEARANCE (is_main_view_icon_visible_camera_distance / spatial.radius) & ICON ORIENTATION
console.log('\n=== 10. CAMERA DISTANCE / ZOOM THRESHOLDS (BASE vs MAIN) ===');
const baseDists = [];
for (const f of fs.readdirSync(path.join(BASE, 'entities')).filter(x => x.endsWith('.unit_skin')).slice(0, 60)) {
  const d = rj(path.join(BASE, 'entities', f));
  const s0 = d.skin_stages?.[0];
  if (s0?.is_main_view_icon_visible_camera_distance) baseDists.push({ f, dist: s0.is_main_view_icon_visible_camera_distance, min: s0.min_camera_distance });
}
const mainDists = [];
for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.endsWith('.unit_skin'))) {
  const d = rj(path.join(MAIN, 'entities', f));
  const s0 = d.skin_stages?.[0];
  if (s0) mainDists.push({ f, dist: s0.is_main_view_icon_visible_camera_distance, min: s0.min_camera_distance });
}
const avg = arr => Math.round(arr.reduce((a, b) => a + b, 0) / Math.max(arr.length, 1));
console.log(`  BASE is_main_view_icon_visible_camera_distance: min=${Math.min(...baseDists.map(x=>x.dist))} avg=${avg(baseDists.map(x=>x.dist))} max=${Math.max(...baseDists.map(x=>x.dist))}`);
console.log(`  MAIN is_main_view_icon_visible_camera_distance: min=${Math.min(...mainDists.filter(x=>x.dist).map(x=>x.dist))} avg=${avg(mainDists.filter(x=>x.dist).map(x=>x.dist))} max=${Math.max(...mainDists.filter(x=>x.dist).map(x=>x.dist))}`);
console.log('  MAIN lowest 15 zoom distances:', mainDists.filter(x=>x.dist).sort((a,b)=>a.dist-b.dist).slice(0, 15).map(x=>`${x.f}:${x.dist}`).join(', '));
console.log('  MAIN unit_skins with missing dist:', mainDists.filter(x=>!x.dist).length);

// 8 & 9. WEAPON COUNTS ON TAURI & ASGARD SHIPS
console.log('\n=== 8 & 9. WEAPON MOUNT COUNTS ON TAURI & ASGARD ===');
for (const [fac, pid] of [['TAURI', 'sgr_tauri'], ['ASGARD', 'sgr_asgard']]) {
  const pl = getE('player', pid).d;
  const rows = [];
  for (const uid of (pl.buildable_units || [])) {
    const u = getE('unit', uid)?.d;
    const wc = (u?.weapons?.weapons || []).length;
    if (wc > 0) rows.push({ uid, wc, sup: u.build?.supply_cost });
  }
  rows.sort((a, b) => b.wc - a.wc);
  console.log(`  ${fac} top weapon-count ships:`, rows.slice(0, 12).map(r => `${r.uid}(${r.wc}w)`).join(', '));
}

// 11. ORI CRUSADE UNITS (Why is there an Aurora class?!)
console.log('\n=== 11. ORI CRUSADE UNITS & SKINS/MESHES ===');
const oriC = getE('player', 'sgr_npc_ori_crusade').d;
for (const uid of (oriC.buildable_units || [])) {
  const u = getE('unit', uid);
  const sk = u?.d?.skins?.[0] ? getE('unit_skin', u.d.skins[0]) : null;
  console.log(`  ${uid} [${u?.layer}] -> skin=${u?.d?.skins?.[0]} -> mesh=${sk?.d?.skin_stages?.[0]?.unit_mesh?.mesh} name="${frLoc[sk?.d?.skin_stages?.[0]?.gui?.name] || ''}"`);
}
console.log('  ori_crusade raid_types:', JSON.stringify(oriC.npc?.raid_types));

// 13. PIRATE / LUCIAN ALLIANCE UNITS (Check skin, mesh, raid_types!)
console.log('\n=== 13. PIRATE / LUCIAN ALLIANCE ===');
const pir = getE('player', 'pirate_npc').d;
console.log('  pirate_npc buildable_units:', pir.buildable_units);
console.log('  pirate_npc raid_types:', JSON.stringify(pir.npc?.raid_types)?.slice(0, 500));
for (const uid of (pir.buildable_units || [])) {
  const u = getE('unit', uid);
  console.log(`  ${uid} [${u?.layer}] skins=${JSON.stringify(u?.d?.skins)} skin_groups=${JSON.stringify(u?.d?.skin_groups)} mesh_check=${u?.d?.skins?.[0] ? getE('unit_skin', u.d.skins[0])?.d?.skin_stages?.[0]?.unit_mesh?.mesh : 'NO_SKINS_FIELD'}`);
}
