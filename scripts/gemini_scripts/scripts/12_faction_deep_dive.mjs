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
function getEnt(type, id) {
  const f = vfs.get(`entities/${id.toLowerCase()}.${type}`);
  if (!f) return null;
  try { return { layer: f.layer, rel: f.rel, data: readJson(f.full) }; } catch { return null; }
}

const locEn = {};
const locFr = {};
for (const layer of [...LAYER_ORDER].reverse()) {
  const fe = layerFiles[layer].get('localized_text/en.localized_text');
  if (fe) Object.assign(locEn, readJson(fe.full));
  const ff = layerFiles[layer].get('localized_text/fr.localized_text');
  if (ff) Object.assign(locFr, readJson(ff.full));
}
const tr = (k) => locFr[k] || locEn[k] || k || '';

// 0. Check how Base Game uses burst_pattern in .weapon files!
let baseTopBurst = 0, baseEffBurst = 0, mainTopBurst = 0, mainEffBurst = 0;
let baseTopBurstSample = null;
for (const [k, f] of layerFiles.base) {
  if (!k.startsWith('entities/') || !k.endsWith('.weapon')) continue;
  const d = readJson(f.full);
  if (d.burst_pattern) { baseTopBurst++; if (!baseTopBurstSample) baseTopBurstSample = { f: f.rel, top: d.burst_pattern, eff: d.effects?.burst_pattern, dmg: d.damage, cd: d.cooldown_duration }; }
  if (d.effects?.burst_pattern) baseEffBurst++;
}
const mainBothBurst = [];
for (const [k, f] of layerFiles.main) {
  if (!k.startsWith('entities/') || !k.endsWith('.weapon')) continue;
  const d = readJson(f.full);
  if (d.burst_pattern) mainTopBurst++;
  if (d.effects?.burst_pattern) mainEffBurst++;
  if (d.burst_pattern && d.effects?.burst_pattern) mainBothBurst.push({ f: f.rel, top: d.burst_pattern.length, eff: d.effects.burst_pattern.length });
}
console.log(`=== BURST PATTERN CHECK ===`);
console.log(`  BASE: top-level=${baseTopBurst} (sample=${JSON.stringify(baseTopBurstSample)}), effects=${baseEffBurst}`);
console.log(`  MAIN: top-level=${mainTopBurst}, effects=${mainEffBurst}, BOTH=${mainBothBurst.length} (samples: ${JSON.stringify(mainBothBurst.slice(0, 5))})`);

// 1. Check exact weapon DPS WITHOUT burst multiplication (Sins 2 damage is total per cooldown cycle, burst_pattern is visual/salvo split unless top-level multiplies!)
// Wait: let's check base game weapon DPS (e.g. trader_battle_capital_ship_autocannon) to be 100% sure!
for (const wf of ['trader_battle_capital_ship_heavy_autocannon', 'trader_loyalist_titan_heavy_gauss', 'advent_loyalist_titan_beam', 'vasari_loyalist_titan_wave']) {
  const w = getEnt('weapon', wf);
  if (w?.data) console.log(`  BASE weapon ${wf}: dmg=${w.data.damage}, cd=${w.data.cooldown_duration}, topBurst=${JSON.stringify(w.data.burst_pattern)}, effBurst=${JSON.stringify(w.data.effects?.burst_pattern)}`);
}
// Compare with all 9 Stargate Titans!
console.log('\n=== ALL 9 STARGATE TITANS & BASE GAME TITANS COMPARISON ===');
const factionsFull = readJson(path.join(OUT_DIR, '11_factions_full.json'));
const PLAYABLE = ['sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_goauld_baal', 'sgr_wraith', 'sgr_asurans', 'sgr_ori', 'sgr_tauri'];

function unitRawDpsNoBurst(uid) {
  const u = getEnt('unit', uid);
  if (!u?.data) return null;
  const d = u.data;
  const lv0 = d.health?.levels?.[0] || {};
  const lv9 = d.health?.levels?.[d.health.levels.length - 1] || lv0;
  let dpsNoBurst = 0, dpsWithTopBurst = 0, bombDps = 0, penSum = 0, maxRange = 0, bypassDps = 0;
  for (const wRef of (d.weapons?.weapons || [])) {
    const w = getEnt('weapon', wRef.weapon)?.data;
    if (!w) continue;
    const isBomb = w.weapon_type === 'planet_bombing' || (w.attack_target_type_groups || []).includes('planet');
    const raw = (w.damage || 0) / Math.max(w.cooldown_duration || 1, 0.05);
    const mult = Array.isArray(w.burst_pattern) && w.burst_pattern.length ? w.burst_pattern.length : 1;
    if (isBomb) { bombDps += raw; continue; }
    dpsNoBurst += raw;
    dpsWithTopBurst += raw * mult;
    penSum += (w.penetration || 0) * raw;
    maxRange = Math.max(maxRange, w.range || 0);
    const bp = w.firing?.bypass_shields_chance ?? w.firing?.torpedo_firing_definition?.bypass_shields_chance ?? 0;
    bypassDps += raw * bp;
  }
  const skin = d.skins?.[0] ? getEnt('unit_skin', d.skins[0])?.data : null;
  const name = tr(skin?.skin_stages?.[0]?.gui?.name) || uid;
  const ehp0 = (lv0.max_hull_points || 0) + (lv0.max_shield_points || 0) + (lv0.max_armor_points || 0) * (1 + (lv0.armor_strength || 0) / 100);
  const ehp500 = (lv0.max_hull_points || 0) + (lv0.max_shield_points || 0) + (lv0.max_armor_points || 0) * (1 + Math.max(0, (lv0.armor_strength || 0) - 500) / 100);
  const pr = d.build?.price || {};
  const ex = (d.build?.exotic_price || []).reduce((s, e) => s + (e.count || 0), 0);
  return {
    id: uid,
    name,
    supply: d.build?.supply_cost || 0,
    buildTime: d.build?.build_time || 0,
    cost: `${pr.credits||0}/${pr.metal||0}/${pr.crystal||0} (+${ex}ex)`,
    hull: lv0.max_hull_points || 0,
    armor: lv0.max_armor_points || 0,
    armorStr: lv0.armor_strength || 0,
    shield: lv0.max_shield_points || 0,
    sRegen: lv0.shield_point_restore_rate || 0,
    hRegen: lv0.hull_point_restore_rate || 0,
    ehp500: Math.round(ehp500),
    dpsNoBurst: +dpsNoBurst.toFixed(1),
    dpsWithTopBurst: +dpsWithTopBurst.toFixed(1),
    bombDps: +bombDps.toFixed(1),
    avgPen: dpsNoBurst > 0 ? Math.round(penSum / dpsNoBurst) : 0,
    bypass: dpsNoBurst > 0 ? +(bypassDps / dpsNoBurst).toFixed(2) : 0,
    maxRange,
    squads: d.carrier?.base_max_squadron_capacity || 0,
    speed: d.physics?.max_linear_speed || 0,
    abilities: (d.abilities || []).flatMap(a => a.abilities || []).map(a => tr(getEnt('ability', a)?.data?.gui?.name) || a),
  };
}

const titanList = [
  ['sgr_ancients', 'ancients_titan_atlantis'],
  ['sgr_asgard', 'asgard_titan_thor'],
  ['sgr_goauld', 'goauld_titan_anubis'],
  ['sgr_goauld_baal', 'goauld_titan_baal'],
  ['sgr_wraith', 'wraith_titan_superhive'],
  ['sgr_asurans', 'asurans_titan_epheus'],
  ['sgr_ori', 'ori_titan_supergate_avatar'],
  ['sgr_tauri', 'tauri_titan_hephestus'],
  ['sgr_tauri', 'tauri_bc305_titan'],
  ['BASE', 'trader_loyalist_titan'],
  ['BASE', 'advent_loyalist_titan'],
  ['BASE', 'vasari_loyalist_titan'],
];
for (const [fac, uid] of titanList) {
  const s = unitRawDpsNoBurst(uid);
  if (!s) continue;
  console.log(`  [${fac.padEnd(15)}] ${s.id.padEnd(28)} ("${s.name}") | Sup=${s.supply} | Cost=${s.cost} | H/A(str)/S=${s.hull}/${s.armor}(${s.armorStr})/${s.shield} (EHP500=${s.ehp500}) | sReg=${s.sRegen} hReg=${s.hRegen} | DPS=${s.dpsNoBurst} (burst:${s.dpsWithTopBurst}) Bomb=${s.bombDps} Pen=${s.avgPen} Rng=${s.maxRange} Byp=${s.bypass} | SC=${s.squads} Spd=${s.speed}`);
}

// 2. Check ALL Starbases across the 8 factions!
console.log('\n=== STARBASES ACROSS 8 FACTIONS ===');
for (const pid of PLAYABLE) {
  const f = factionsFull[pid];
  const sbs = f.units.filter(u => u.tags.includes('starbase'));
  for (const sb of sbs) {
    const s = unitRawDpsNoBurst(sb.id);
    console.log(`  [${pid.padEnd(15)}] ${s.id.padEnd(28)} ("${s.name}") | Cost=${s.cost} | H/A(str)/S=${s.hull}/${s.armor}(${s.armorStr})/${s.shield} (EHP500=${s.ehp500}) | DPS=${s.dpsNoBurst} Pen=${s.avgPen} Rng=${s.maxRange} | SC=${s.squads}`);
  }
}

// 3. Detailed Goa'uld vs Goa'uld Ba'al diff!
console.log('\n=== GOAULD vs GOAULD_BAAL DIFF ===');
const gPl = getEnt('player', 'sgr_goauld').data;
const bPl = getEnt('player', 'sgr_goauld_baal').data;
const gUnits = new Set(gPl.buildable_units || []);
const bUnits = new Set(bPl.buildable_units || []);
console.log('  Only in Goauld units:', [...gUnits].filter(x => !bUnits.has(x)));
console.log('  Only in Baal units:', [...bUnits].filter(x => !gUnits.has(x)));
const gRes = new Set(gPl.research?.research_subjects || []);
const bRes = new Set(bPl.research?.research_subjects || []);
console.log('  Only in Goauld research:', [...gRes].filter(x => !bRes.has(x)));
console.log('  Only in Baal research:', [...bRes].filter(x => !gRes.has(x)));
console.log('  Goauld factional_victory:', JSON.stringify(gPl.factional_victory));
console.log('  Baal factional_victory:', JSON.stringify(bPl.factional_victory));
console.log('  Goauld race:', gPl.race, '| Baal race:', bPl.race);

// 4. Inspect Wraith max_supply & planet mechanics!
console.log('\n=== WRAITH ECONOMY, SUPPLY & PLANET MECHANICS ===');
const wPl = getEnt('player', 'sgr_wraith').data;
console.log('  Wraith max_supply:', JSON.stringify(wPl.max_supply));
console.log('  Wraith planet_components:', JSON.stringify(wPl.planet_components));
console.log('  Wraith structures:', JSON.stringify(wPl.structures));
console.log('  Wraith factional_victory:', JSON.stringify(wPl.factional_victory));
// Check Wraith research subjects that modify max_supply!
const wSupplyTechs = (wPl.research?.research_subjects || []).filter(r => r.includes('supply') || r.includes('hive') || r.includes('cull'));
console.log('  Wraith supply/hive/cull techs:', wSupplyTechs.slice(0, 20));
for (const r of wSupplyTechs.filter(x => x.includes('supply'))) {
  const rd = getEnt('research_subject', r)?.data;
  console.log(`    ${r}: tier=${rd?.tier}, mods=${JSON.stringify(rd?.player_modifiers)}`);
}

// 5. Inspect Factional Victories of ALL 8 factions!
console.log('\n=== FACTIONAL VICTORIES (ALL 8 FACTIONS) ===');
for (const pid of PLAYABLE) {
  const p = getEnt('player', pid).data;
  console.log(`  ${pid.padEnd(16)}: ${JSON.stringify(p.factional_victory)}`);
}

// 6. Inspect ALL 9 NPCs' ACTUAL rewards & galaxy_generator.uniforms spawn setup!
console.log('\n=== NPC REWARDS & SPAWN CONFIGURATION ===');
const NPCS = ['sgr_npc_aschen', 'sgr_npc_asurans', 'sgr_npc_ursini', 'sgr_npc_tollan', 'sgr_npc_nakai', 'sgr_npc_travelers', 'sgr_npc_ori_crusade', 'sgr_npc_free_jaffa', 'pirate_npc'];
for (const nid of NPCS) {
  const p = getEnt('player', nid)?.data;
  const npc = p?.npc || {};
  const rewList = [];
  for (const [k, v] of Object.entries(npc)) {
    if (k.includes('reward') || k.includes('reputation') || k.includes('market') || k.includes('auction') || k.includes('raid')) {
      rewList.push(`${k}=${JSON.stringify(v).slice(0, 220)}`);
    }
  }
  console.log(`\n  [${nid}] "${tr(npc.visuals?.[0]?.name)}"`);
  console.log(`    units: ${(p?.buildable_units || []).join(', ')}`);
  console.log(`    npc keys: ${Object.keys(npc).join(', ')}`);
  if (npc.reputation?.rewards) {
    console.log(`    reputation.rewards (${npc.reputation.rewards.length}):`, npc.reputation.rewards.map(r => `${r.reward}(lv${r.required_reputation_level}, cost=${r.influence_point_cost}, cd=${r.cooldown_duration})`).join(' | '));
  }
  if (npc.simple_raid) console.log(`    simple_raid: ${JSON.stringify(npc.simple_raid).slice(0, 200)}`);
  if (npc.market) console.log(`    market: ${JSON.stringify(npc.market).slice(0, 200)}`);
}

// 7. Build per-faction full roster summary & save to JSON for detailed inspection
const detailedRosters = {};
for (const pid of PLAYABLE) {
  const f = factionsFull[pid];
  const ships = f.units
    .filter(u => !u.tags.includes('structure') && !u.tags.includes('starbase') && !u.tags.includes('planet'))
    .map(u => ({ ...unitRawDpsNoBurst(u.id), cls: u.unitType, layer: u.layer, prereqs: u.prereqs }));
  const structs = f.units
    .filter(u => u.tags.includes('structure') || u.tags.includes('starbase'))
    .map(u => ({ ...unitRawDpsNoBurst(u.id), cls: u.unitType, layer: u.layer, prereqs: u.prereqs }));
  detailedRosters[pid] = {
    ships,
    structs,
    shipComponents: (getEnt('player', pid).data.ship_components || []).map(id => ({ id, name: tr(getEnt('unit_item', id)?.data?.gui?.name) })),
    planetComponents: (getEnt('player', pid).data.planet_components || []).map(id => ({ id, name: tr(getEnt('unit_item', id)?.data?.gui?.name) })),
  };
}
fs.writeFileSync(path.join(OUT_DIR, '12_detailed_rosters.json'), JSON.stringify(detailedRosters, null, 2));

// Print concise roster overview per faction
console.log('\n=== FULL ROSTER COUNTS & AVERAGE STATS PER FACTION ===');
for (const pid of PLAYABLE) {
  const r = detailedRosters[pid];
  const capShips = r.ships.filter(s => s.cls === 'capital_ship' || s.cls === 'mem_supercapital');
  const cruisers = r.ships.filter(s => s.cls === 'cruiser' || s.cls === 'mem_superheavy_cruiser');
  const frigs = r.ships.filter(s => s.cls === 'frigate');
  const corvs = r.ships.filter(s => s.cls === 'corvette');
  const titans = r.ships.filter(s => s.cls === 'titan');
  const sc = r.ships.filter(s => s.cls === 'strikecraft');
  console.log(`\n[${pid}] Titans(${titans.length}): ${titans.map(x=>x.name).join(', ')}`);
  console.log(`  Capitals(${capShips.length}): ${capShips.map(x=>`${x.name}[${x.supply}s,${x.dpsNoBurst}d,${x.ehp500}ehp]`).join(' | ')}`);
  console.log(`  Cruisers(${cruisers.length}): ${cruisers.map(x=>`${x.name}[${x.supply}s,${x.dpsNoBurst}d,${x.ehp500}ehp]`).join(' | ')}`);
  console.log(`  Frigates(${frigs.length}): ${frigs.map(x=>`${x.name}[${x.supply}s,${x.dpsNoBurst}d,${x.ehp500}ehp]`).join(' | ')}`);
  console.log(`  Corvettes(${corvs.length}): ${corvs.map(x=>`${x.name}[${x.supply}s,${x.dpsNoBurst}d,${x.ehp500}ehp]`).join(' | ')}`);
  console.log(`  Strikecraft(${sc.length}): ${sc.map(x=>`${x.name}[${x.dpsNoBurst}d,${x.hull}h]`).join(' | ')}`);
}
