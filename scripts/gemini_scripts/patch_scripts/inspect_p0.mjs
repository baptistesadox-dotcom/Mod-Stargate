import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const BASE = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2';

const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));

console.log('=== 1. NPC RAID REWARD REFERENCE ===');
console.log('sgr_npc_nakai_deep_raid.npc_reward:\n', fs.readFileSync(path.join(MAIN, 'entities', 'sgr_npc_nakai_deep_raid.npc_reward'), 'utf8'));

console.log('\n=== 2. PLAYER_PORTRAIT & PLAYER_ICON FORMATS ===');
console.log('MAIN Asurans0.player_portrait:\n', fs.readFileSync(path.join(MAIN, 'player_portraits', 'Asurans0.player_portrait'), 'utf8'));
const sgr2PortDir = path.join(SGR2, 'player_portraits');
console.log('SGR2 portraits:', fs.readdirSync(sgr2PortDir).join(', '));
console.log('SGR2 sgr_npc_aschen_0.player_portrait:\n', fs.readFileSync(path.join(sgr2PortDir, 'sgr_npc_aschen_0.player_portrait'), 'utf8'));
console.log('SGR2 sgr_npc_aschen.player_icon:\n', fs.readFileSync(path.join(SGR2, 'player_icons', 'sgr_npc_aschen.player_icon'), 'utf8'));
console.log('SGR2 sgr_npc_aschen.player_color_group:\n', fs.readFileSync(path.join(SGR2, 'player_colors', 'sgr_npc_aschen.player_color_group'), 'utf8'));

console.log('\n=== 3. ORI CRUSADE vs NAKAI AUCTIONS & REWARDS ===');
const oriC = rj(path.join(MAIN, 'entities', 'sgr_npc_ori_crusade.player'));
const nakai = rj(path.join(MAIN, 'entities', 'sgr_npc_nakai.player'));
console.log('ori_crusade auctions:', JSON.stringify(oriC.npc.auctions));
console.log('ori_crusade reputation:', JSON.stringify(oriC.npc.reputation, null, 2));
console.log('nakai auctions:', JSON.stringify(nakai.npc.auctions, null, 2));

console.log('\n=== 4. GOAULD vs BAAL AI BLOCKS ===');
const goa = rj(path.join(MAIN, 'entities', 'sgr_goauld.player'));
const baal = rj(path.join(MAIN, 'entities', 'sgr_goauld_baal.player'));
console.log('goauld force_design:', JSON.stringify(goa.ai.force_design));
console.log('goauld fleet_mix:', JSON.stringify(goa.ai.fleet_mix));
console.log('baal fleet_mix:', JSON.stringify(baal.ai.fleet_mix));

console.log('\n=== 5. VALID ARES PRIORITY SCHEDULER DOCTRINE TYPES IN BASE 2.20 ===');
const baseAiU = rj(path.join(BASE, 'uniforms', 'player_ai.uniforms'));
const docTypes = new Set();
const collectDocs = (o) => {
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o)) { o.forEach(collectDocs); return; }
  if (o.doctrine?.type) docTypes.add(`${o.doctrine.type} (keys: ${Object.keys(o.doctrine).join(',')})`);
  Object.values(o).forEach(collectDocs);
};
collectDocs(baseAiU);
for (const f of fs.readdirSync(path.join(BASE, 'player_ai_personalities'))) {
  collectDocs(rj(path.join(BASE, 'player_ai_personalities', f)));
}
console.log('Base Ares doctrine types:\n  ' + [...docTypes].sort().join('\n  '));

console.log('\n=== 6. ORI, ASURANS, ANCIENTS PRIORITY SCHEDULER OVERRIDES ===');
for (const pid of ['sgr_ori', 'sgr_ancients', 'sgr_asurans']) {
  const pl = rj(path.join(MAIN, 'entities', `${pid}.player`));
  console.log(`--- ${pid} (${pl.ai.priority_scheduler_overrides?.entries?.length} entries) ---`);
  for (const e of (pl.ai.priority_scheduler_overrides?.entries || [])) {
    console.log(`  p=${e.priority} id=${e.id} avail=${e.availability||'-'} nbs=${e.not_before_seconds||0} doc=${JSON.stringify(e.doctrine)}`);
  }
}

console.log('\n=== 7. CHECK BASE RESEARCH_LABS / SUPPLY / EXOTICS IN BASE PLAYER_AI.UNIFORMS ===');
console.log('BASE priority_scheduler entries:');
for (const e of (baseAiU.priority_scheduler?.entries || [])) {
  console.log(`  p=${e.priority} id=${e.id} avail=${e.availability||'-'} nbs=${e.not_before_seconds||0} doc=${JSON.stringify(e.doctrine)}`);
}

console.log('\n=== 8. CHECK TARGET_GAME_VERSION FORMAT IN LOGS ===');
const logTxt = fs.readFileSync('C:\\Users\\bapti\\AppData\\Local\\sins2\\logs\\sins2_log_333_[2026-12-17][16-04-38]_29488.txt', 'utf8');
for (const line of logTxt.split(/\r?\n/).filter(l => l.includes('Found mod :') || l.includes('Adding Available Mod')).slice(0, 15)) {
  console.log(' ', line.slice(40, 240));
}

console.log('\n=== 9. CHECK GOAULD_CRUISER_HORKESH & RESEARCH ===');
console.log('goauld_research_v7_osiris_horkesh.research_subject:\n', fs.readFileSync(path.join(MAIN, 'entities', 'goauld_research_v7_osiris_horkesh.research_subject'), 'utf8'));
const hork = rj(path.join(MAIN, 'entities', 'goauld_cruiser_horkesh.unit'));
console.log('goauld_cruiser_horkesh.unit build:', JSON.stringify(hork.build));
console.log('goauld_cruiser_horkesh.unit health[0]:', JSON.stringify(hork.health?.levels?.[0]));
console.log('goauld_cruiser_horkesh.unit weapons count:', hork.weapons?.weapons?.length, 'abilities:', JSON.stringify(hork.abilities));

console.log('\n=== 10. CHECK WRAITH RESEARCH SUBJECTS FOR ITEMS.LEVELS PREREQS ===');
const wPl = rj(path.join(MAIN, 'entities', 'sgr_wraith.player'));
console.log('Wraith cruiser/ship item techs:', (wPl.research?.research_subjects || []).filter(r => r.includes('cruiser') || r.includes('component') || r.includes('hull') || r.includes('armor') || r.includes('slot') || r.includes('destroyer') || r.includes('battlecruiser')));
