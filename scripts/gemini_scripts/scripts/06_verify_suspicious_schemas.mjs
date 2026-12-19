import fs from 'node:fs';
import path from 'node:path';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};

function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

// 1. Search ALL base game JSON/text files (entities, uniforms, player_ai_personalities, etc.) for suspicious keys
const SUSPECTS = [
  'fleet_mix',
  'priority_scheduler_overrides',
  'force_design',
  'diplomatic_tag',
  'bypass_shields_chance',
  'min_unit_level',
  'fleet_attack_timeout_duration_in_minutes',
  'fleet_colonize_timeout_duration_in_minutes',
  'forced_leveled_up_ability',
  'sgr_npc_asuran_base_code_command',
];

const baseSearchDirs = ['entities', 'uniforms', 'player_ai_personalities', 'gui', 'brushes'];
console.log('=== SEARCHING BASE GAME TEXT FILES FOR SUSPECT KEYS ===');
const baseTextCache = [];
for (const d of baseSearchDirs) {
  const fullDir = path.join(ROOTS.base, d);
  if (!fs.existsSync(fullDir)) continue;
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) walk(f);
      else if (fs.statSync(f).size < 2 * 1024 * 1024) {
        baseTextCache.push({ rel: path.relative(ROOTS.base, f), content: fs.readFileSync(f, 'utf8') });
      }
    }
  };
  walk(fullDir);
}
for (const s of SUSPECTS) {
  const hits = baseTextCache.filter(x => x.content.includes(s)).map(x => x.rel);
  console.log(`  "${s}": ${hits.length} hits -> ${hits.slice(0, 6).join(', ')}`);
}

// 2. Inspect exact examples from MAIN vs BASE!
console.log('\n=== INSPECTING MAIN EXAMPLES ===');
const ancs = readJson(path.join(ROOTS.main, 'entities', 'sgr_ancients.player'));
console.log('sgr_ancients.player diplomatic_tag:', JSON.stringify(ancs.diplomatic_tag));
console.log('sgr_ancients.player ai keys:', Object.keys(ancs.ai || {}));
console.log('sgr_ancients.player ai.fleet_mix:', JSON.stringify(ancs.ai?.fleet_mix));
console.log('sgr_ancients.player ai.force_design:', JSON.stringify(ancs.ai?.force_design));
console.log('sgr_ancients.player ai.priority_scheduler_overrides:', JSON.stringify(ancs.ai?.priority_scheduler_overrides));
console.log('sgr_ancients.player military tier sample unit_modifiers:', JSON.stringify(ancs.research?.research_domains?.military?.research_tiers?.map(t => t.player_modifiers?.unit_modifiers).filter(Boolean).slice(0, 2)));

const baseTrader = readJson(path.join(ROOTS.base, 'entities', 'trader_loyalist.player'));
console.log('\nBASE trader_loyalist.player ai keys:', Object.keys(baseTrader.ai || {}));
console.log('BASE trader_loyalist.player top keys:', Object.keys(baseTrader));

// Check Base player_ai_personalities
console.log('\n=== PLAYER AI PERSONALITIES ===');
const mainAiPers = readJson(path.join(ROOTS.main, 'player_ai_personalities', 'sgr87_coordination.player_ai_personality'));
console.log('MAIN sgr87_coordination.player_ai_personality:', JSON.stringify(mainAiPers, null, 2));
const baseAiPersList = fs.readdirSync(path.join(ROOTS.base, 'player_ai_personalities'));
console.log('BASE player_ai_personalities files:', baseAiPersList.join(', '));
const sampleBaseAiPers = readJson(path.join(ROOTS.base, 'player_ai_personalities', baseAiPersList[0]));
console.log(`BASE ${baseAiPersList[0]}:`, JSON.stringify(sampleBaseAiPers, null, 2).slice(0, 1200));

// Check MAIN uniforms/player_ai.uniforms vs BASE uniforms/player_ai.uniforms
console.log('\n=== PLAYER_AI.UNIFORMS DIFF ===');
const mainPlayerAiU = readJson(path.join(ROOTS.main, 'uniforms', 'player_ai.uniforms'));
const basePlayerAiU = readJson(path.join(ROOTS.base, 'uniforms', 'player_ai.uniforms'));
console.log('MAIN player_ai.uniforms top keys:', Object.keys(mainPlayerAiU));
console.log('BASE player_ai.uniforms top keys:', Object.keys(basePlayerAiU));
const extraAiU = Object.keys(mainPlayerAiU).filter(k => !(k in basePlayerAiU));
const missingAiU = Object.keys(basePlayerAiU).filter(k => !(k in mainPlayerAiU));
console.log('Extra in MAIN player_ai.uniforms:', extraAiU);
console.log('Missing in MAIN player_ai.uniforms:', missingAiU);

// Check asurans_drone.weapon vs ancients_drone.weapon vs base bypass_shields_chance weapon
console.log('\n=== BYPASS_SHIELDS_CHANCE COMPARISON ===');
console.log('MAIN asurans_drone.weapon:', JSON.stringify(readJson(path.join(ROOTS.main, 'entities', 'asurans_drone.weapon')), null, 2));
const ancDronePath = fs.existsSync(path.join(ROOTS.main, 'entities', 'ancients_drone.weapon'))
  ? path.join(ROOTS.main, 'entities', 'ancients_drone.weapon')
  : path.join(ROOTS.sgr2, 'entities', 'ancients_drone.weapon');
console.log('ACTIVE ancients_drone.weapon:', JSON.stringify(readJson(ancDronePath), null, 2));
console.log('BASE dlc3_herald_bomber_strikecraft_phase_dart.weapon:', JSON.stringify(readJson(path.join(ROOTS.base, 'entities', 'dlc3_herald_bomber_strikecraft_phase_dart.weapon')), null, 2));

// Check wraith_cruiser_battlecruiser.unit items.levels vs base capital/cruiser items.levels
console.log('\n=== ITEMS.LEVELS COMPARISON ===');
const wraithBc = readJson(path.join(ROOTS.main, 'entities', 'wraith_cruiser_battlecruiser.unit'));
console.log('MAIN wraith_cruiser_battlecruiser.unit items:', JSON.stringify(wraithBc.items, null, 2));
const baseCap = readJson(path.join(ROOTS.base, 'entities', 'trader_battle_capital_ship.unit'));
console.log('BASE trader_battle_capital_ship.unit items:', JSON.stringify(baseCap.items, null, 2));

// Check sgr_npc_asuran_base_code_command.npc_reward vs base raid/npc_reward
console.log('\n=== NPC REWARD COMPARISON ===');
console.log('MAIN sgr_npc_asuran_base_code_command.npc_reward:', JSON.stringify(readJson(path.join(ROOTS.main, 'entities', 'sgr_npc_asuran_base_code_command.npc_reward')), null, 2));
const basePirateRaid = readJson(path.join(ROOTS.base, 'entities', 'pirate_raid.npc_reward'));
console.log('BASE pirate_raid.npc_reward:', JSON.stringify(basePirateRaid, null, 2));

// Check pirate_0 in base player_portraits / player_icons / textures
console.log('\n=== NPC PORTRAIT / ICON RESOLUTION ===');
for (const name of ['pirate_0', 'tollan_ion_cannon_tooltip_picture', 'tollan_ion_cannon_hud_icon', 'sgr_npc_ori_crusade', 'sgr_npc_lucian']) {
  const found = [];
  for (const layer of ['main', 'sgr2', 'base']) {
    for (const sub of ['player_portraits', 'player_icons', 'textures', 'brushes']) {
      const dir = path.join(ROOTS[layer], sub);
      if (!fs.existsSync(dir)) continue;
      for (const f of fs.readdirSync(dir)) {
        if (f.toLowerCase().startsWith(name.toLowerCase() + '.')) found.push(`[${layer}] ${sub}/${f}`);
      }
    }
  }
  console.log(`  "${name}": ${found.join(', ') || 'NONE'}`);
}

// Check ALL NPC .player files in base for npc.visuals
console.log('\n=== BASE NPC VISUALS SAMPLE ===');
for (const f of ['aluxian_npc.player', 'jiskun_npc.player', 'pirate_npc.player']) {
  const p = path.join(ROOTS.base, 'entities', f);
  if (fs.existsSync(p)) {
    const d = readJson(p);
    console.log(`  BASE ${f}: visuals[0]=${JSON.stringify(d.npc?.visuals?.[0])}, ai_params=${JSON.stringify(d.npc?.ai_params)}`);
  }
}

// Check gui/front_end/faction_picker_pages.manifest in main vs sgr2 vs base
console.log('\n=== FACTION PICKER PAGES ===');
for (const layer of ['main', 'sgr2', 'base']) {
  const p = path.join(ROOTS[layer], 'gui', 'front_end', 'faction_picker_pages.manifest');
  if (fs.existsSync(p)) console.log(`[${layer}] ${p}:\n${fs.readFileSync(p, 'utf8')}`);
}
