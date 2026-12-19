import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};
const OUT_DIR = 'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch';

function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

// 1. Check base diplomatic_tag.uniforms & ALL main players' diplomatic_tag
console.log('=== 1. DIPLOMATIC TAGS ===');
const baseDipPath = path.join(ROOTS.base, 'uniforms', 'diplomatic_tag.uniforms');
if (fs.existsSync(baseDipPath)) {
  console.log('BASE uniforms/diplomatic_tag.uniforms:\n', fs.readFileSync(baseDipPath, 'utf8'));
}
for (const f of fs.readdirSync(path.join(ROOTS.main, 'entities')).filter(x => x.endsWith('.player'))) {
  const d = readJson(path.join(ROOTS.main, 'entities', f));
  console.log(`  MAIN ${f}: diplomatic_tag=${JSON.stringify(d.diplomatic_tag)}, race_name=${JSON.stringify(d.race_name)}, ai.has_force_design=${Boolean(d.ai?.force_design)}, ai.has_fleet_mix=${Boolean(d.ai?.fleet_mix)}, ai.has_priority_sched=${Boolean(d.ai?.priority_scheduler_overrides)}`);
}
// Check base players for diplomatic_tag or ai keys
console.log('BASE players ai keys:');
for (const f of fs.readdirSync(path.join(ROOTS.base, 'entities')).filter(x => x.endsWith('.player'))) {
  const d = readJson(path.join(ROOTS.base, 'entities', f));
  if (!d.npc) console.log(`  BASE ${f}: diplomatic_tag=${JSON.stringify(d.diplomatic_tag)}, ai keys=${JSON.stringify(Object.keys(d.ai || {}))}`);
}

// 2. Check ALL base units with items.levels.length > 1 vs main units with min_unit_level
console.log('\n=== 2. ITEMS.LEVELS SCHEMA ===');
for (const f of fs.readdirSync(path.join(ROOTS.base, 'entities')).filter(x => x.endsWith('.unit'))) {
  const d = readJson(path.join(ROOTS.base, 'entities', f));
  if (d.items?.levels?.length > 1) {
    console.log(`  BASE ${f}:`, JSON.stringify(d.items.levels));
    break;
  }
}
let baseMaxLevelsCount = 0;
const baseItemsKeys = new Set();
for (const f of fs.readdirSync(path.join(ROOTS.base, 'entities')).filter(x => x.endsWith('.unit'))) {
  const d = readJson(path.join(ROOTS.base, 'entities', f));
  if (d.items?.levels) {
    if (d.items.levels.length > baseMaxLevelsCount) baseMaxLevelsCount = d.items.levels.length;
    for (const lv of d.items.levels) Object.keys(lv).forEach(k => baseItemsKeys.add(k));
  }
}
console.log(`  BASE max items.levels length=${baseMaxLevelsCount}, all level keys=${JSON.stringify([...baseItemsKeys])}`);
for (const f of fs.readdirSync(path.join(ROOTS.main, 'entities')).filter(x => x.endsWith('.unit'))) {
  const d = readJson(path.join(ROOTS.main, 'entities', f));
  if (d.items?.levels?.some(lv => 'min_unit_level' in lv)) {
    console.log(`  MAIN ${f}: items.levels=${JSON.stringify(d.items.levels)}, has_levels=${Boolean(d.levels)}`);
  }
}

// 3. Check ALL base npc_reward types & keys vs main npc_rewards
console.log('\n=== 3. NPC REWARD SCHEMAS ===');
const baseRewardTypes = {};
for (const f of fs.readdirSync(path.join(ROOTS.base, 'entities')).filter(x => x.endsWith('.npc_reward'))) {
  const d = readJson(path.join(ROOTS.base, 'entities', f));
  const t = d.type || '(none)';
  if (!baseRewardTypes[t]) baseRewardTypes[t] = { count: 0, sample: f, keys: new Set() };
  baseRewardTypes[t].count++;
  Object.keys(d).forEach(k => baseRewardTypes[t].keys.add(k));
}
for (const [t, info] of Object.entries(baseRewardTypes)) {
  console.log(`  BASE type=${t} (${info.count}x, e.g. ${info.sample}): keys=${[...info.keys].join(', ')}`);
}
const mainRewardTypes = {};
for (const f of fs.readdirSync(path.join(ROOTS.main, 'entities')).filter(x => x.endsWith('.npc_reward'))) {
  const d = readJson(path.join(ROOTS.main, 'entities', f));
  const t = d.type || '(none)';
  if (!mainRewardTypes[t]) mainRewardTypes[t] = [];
  mainRewardTypes[t].push({ f, keys: Object.keys(d) });
}
for (const [t, list] of Object.entries(mainRewardTypes)) {
  console.log(`  MAIN type=${t} (${list.length}x): sample=${list[0].f} keys=${list[0].keys.join(', ')}`);
}
// Print a base raid npc_reward if any
for (const f of fs.readdirSync(path.join(ROOTS.base, 'entities')).filter(x => x.endsWith('.npc_reward') && x.includes('raid'))) {
  console.log(`  BASE raid reward ${f}:\n`, fs.readFileSync(path.join(ROOTS.base, 'entities', f), 'utf8'));
}

// 4. Check ALL 5 Asuran drone weapons
console.log('\n=== 4. ASURAN DRONE WEAPONS ===');
for (const f of fs.readdirSync(path.join(ROOTS.main, 'entities')).filter(x => x.startsWith('asurans_drone') && x.endsWith('.weapon'))) {
  const d = readJson(path.join(ROOTS.main, 'entities', f));
  console.log(`  ${f}: top.bypass=${d.bypass_shields_chance}, nested.bypass=${d.firing?.torpedo_firing_definition?.bypass_shields_chance}, dmg=${d.damage}, cd=${d.cooldown_duration}, pen=${d.penetration}`);
}

// 5. Check ALL NPC visuals in MAIN
console.log('\n=== 5. MAIN NPC VISUALS & PORTRAITS ===');
for (const f of fs.readdirSync(path.join(ROOTS.main, 'entities')).filter(x => x.includes('npc') && x.endsWith('.player'))) {
  const d = readJson(path.join(ROOTS.main, 'entities', f));
  console.log(`  ${f}: visuals=${JSON.stringify(d.npc?.visuals)}, rewards_count=${d.npc?.rewards?.length}, simple_raid=${Boolean(d.npc?.simple_raid)}, ai_params=${JSON.stringify(d.npc?.ai_params)}`);
}

// 6. Check faction_picker_pages.manifest & brushes
console.log('\n=== 6. GUI FACTION PICKER & BRUSHES ===');
for (const layer of ['main', 'sgr2', 'base']) {
  const p = path.join(ROOTS[layer], 'gui', 'front_end', 'faction_picker_pages.manifest');
  if (fs.existsSync(p)) console.log(`[${layer}] faction_picker_pages.manifest:\n${fs.readFileSync(p, 'utf8')}`);
}
for (const f of fs.readdirSync(path.join(ROOTS.main, 'brushes'))) {
  console.log(`  brush ${f}: ${fs.readFileSync(path.join(ROOTS.main, 'brushes', f), 'utf8').trim()}`);
}

// 7. Check projectile_travel_effect missing across MAIN & SGR2 weapons
console.log('\n=== 7. MISSING PROJECTILE_TRAVEL_EFFECT ===');
const allEffects = new Set();
for (const layer of ['main', 'sgr2', 'mem', 'base']) {
  const dir = path.join(ROOTS[layer], 'effects');
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) allEffects.add(path.basename(f, path.extname(f)).toLowerCase());
}
const missingTravelMain = new Map();
for (const f of fs.readdirSync(path.join(ROOTS.main, 'entities')).filter(x => x.endsWith('.weapon'))) {
  const d = readJson(path.join(ROOTS.main, 'entities', f));
  const te = d.effects?.projectile_travel_effect;
  if (te && !allEffects.has(te.toLowerCase())) {
    if (!missingTravelMain.has(te)) missingTravelMain.set(te, []);
    missingTravelMain.get(te).push(f);
  }
}
console.log(`  Missing projectile_travel_effect in MAIN: ${missingTravelMain.size} unique IDs`);
for (const [k, v] of missingTravelMain) console.log(`    (${v.length}x) ${k} <- ${v[0]}`);

// 8. Check MAIN .player starting_units_in_hyperspace.required_units[].options.forced_leveled_up_ability
console.log('\n=== 8. FORCED_LEVELED_UP_ABILITY & UNIT_MODIFIERS.TAGS ===');
for (const f of fs.readdirSync(path.join(ROOTS.main, 'entities')).filter(x => x.endsWith('.player'))) {
  const d = readJson(path.join(ROOTS.main, 'entities', f));
  const s = JSON.stringify(d.starting_units_in_hyperspace || {});
  if (s.includes('forced_leveled_up_ability')) {
    console.log(`  ${f} starting_units_in_hyperspace:`, s);
  }
  const milTiers = d.research?.research_domains?.military?.research_tiers || [];
  for (let i = 0; i < milTiers.length; i++) {
    const um = milTiers[i].player_modifiers?.unit_modifiers || [];
    const withTags = um.filter(m => 'tags' in m);
    if (withTags.length) console.log(`  ${f} mil tier ${i} unit_modifiers with tags:`, JSON.stringify(withTags));
  }
}

// Check if base research_subject or player has unit_modifiers with tags anywhere
let baseUnitModTags = 0;
for (const f of fs.readdirSync(path.join(ROOTS.base, 'entities')).filter(x => x.endsWith('.research_subject') || x.endsWith('.player'))) {
  const d = readJson(path.join(ROOTS.base, 'entities', f));
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (Array.isArray(o.unit_modifiers)) {
      for (const m of o.unit_modifiers) if (m && 'tags' in m) baseUnitModTags++;
    }
    Object.values(o).forEach(walk);
  };
  walk(d);
}
console.log(`  Base game unit_modifiers with 'tags' count: ${baseUnitModTags}`);
