import fs from 'node:fs';
import path from 'node:path';

const LOG_DIR = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\logs';
const TARGETS = [
  'sins2_log_333_[2026-12-17][16-04-38]_29488.txt',
  'sins2_log_30096.txt',
  'sins2_log_16780.txt',
  'sins2_log_2216.txt',
];

for (const name of TARGETS) {
  const p = path.join(LOG_DIR, name);
  if (!fs.existsSync(p)) continue;
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  const stalls = [];
  const telemetry = [];
  const assetErrors = [];
  const entityErrors = [];

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.includes('AI STALL')) stalls.push(l.slice(0, 260));
    if (l.includes('player_telemetry_snapshot')) telemetry.push(l);
    if (/assert|exception|crash|missing_file|not found|unknown|invalid|corrupt|failed to load/i.test(l) && !l.includes('saved_game_picker') && !l.includes('front_end.scenario') && !l.includes('public_random') && !l.includes('modio\\5762')) {
      assetErrors.push(`L${i + 1}: ${l.slice(0, 240)}`);
    }
    if (/sgr_npc_asuran_base_code_command|sgr_npc_tollan|min_unit_level|bypass_shields|diplomatic_tag|send_raid_action/i.test(l)) {
      entityErrors.push(`L${i + 1}: ${l.slice(0, 240)}`);
    }
  }
  console.log(`\n=== ${name} ===`);
  console.log(`  Stalls: ${stalls.length}, Telemetry snapshots: ${telemetry.length}, Entity/Asset errors: ${assetErrors.length}, Suspect-keyword hits: ${entityErrors.length}`);
  if (stalls.length) {
    // Group stalls by player + kind
    const byPK = new Map();
    for (const s of stalls) {
      const m = s.match(/player="([^"]+)"\s+kind=(\w+)/);
      const k = m ? `${m[1]}:${m[2]}` : 'other';
      byPK.set(k, (byPK.get(k) || 0) + 1);
    }
    console.log('  Stalls by player:kind:', JSON.stringify(Object.fromEntries(byPK)));
    console.log('  Sample stalls:');
    for (const s of stalls.slice(0, 6)) console.log('   ', s);
  }
  if (telemetry.length) {
    console.log('  Last 10 telemetry snapshots (end-of-game state!):');
    for (const t of telemetry.slice(-10)) console.log('   ', t.slice(0, 240));
  }
  if (assetErrors.length) {
    const uniq = [...new Set(assetErrors.map(x => x.replace(/^L\d+:\s*\[[^\]]+\]\[\s*\d+\]/, '')))];
    console.log(`  Unique non-lobby errors/warnings (${uniq.length}):`);
    for (const u of uniq.slice(0, 25)) console.log('   ', u);
  }
  if (entityErrors.length) {
    console.log('  Suspect-keyword hits:');
    for (const e of entityErrors.slice(0, 10)) console.log('   ', e);
  }
}
