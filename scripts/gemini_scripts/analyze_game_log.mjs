import fs from 'fs';

const logPath = process.argv[2] || 'C:/Users/bapti/AppData/Local/sins2/logs/sins2_log_333_[2026-12-19][13-47-36]_25716.txt';
const lines = fs.readFileSync(logPath, 'utf8').split(/\r?\n/);
console.log(`Log: ${logPath} (${lines.length} lignes)`);

const matches = [];
let curMatch = { startLine: 0, players: new Map(), stalls: new Map(), maxTime: 0, oriEvents: [] };
let lastTime = -1;

for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  const mTel = l.match(/\[player_telemetry_snapshot\] Player status: (\{.*\})/);
  if (mTel) {
    const obj = JSON.parse(mTel[1]);
    if (obj.game_time_seconds < lastTime - 30) {
      if (curMatch.players.size) matches.push(curMatch);
      curMatch = { startLine: i + 1, players: new Map(), stalls: new Map(), maxTime: 0, oriEvents: [] };
    }
    lastTime = obj.game_time_seconds;
    if (obj.game_time_seconds > curMatch.maxTime) curMatch.maxTime = obj.game_time_seconds;
    const key = `${obj.player_index}:${obj.faction_definition_id}:${obj.name}`;
    if (!curMatch.players.has(key)) curMatch.players.set(key, []);
    curMatch.players.get(key).push(obj);
  }
  const mStall = l.match(/AI STALL player="([^"]+)" kind=([a-z_]+) duration=([0-9.]+) details=(\{.*\})/);
  if (mStall) {
    const k = `${mStall[1]} | ${mStall[2]}`;
    if (!curMatch.stalls.has(k)) curMatch.stalls.set(k, { count: 0, maxDur: 0, first: mStall[4], last: mStall[4] });
    const st = curMatch.stalls.get(k);
    st.count++;
    st.maxDur = Math.max(st.maxDur, parseFloat(mStall[3]));
    st.last = mStall[4];
  }
  if (/Les Bienheureux|sgr_ori|ori_mothership|ori_ark|ori_capital|ori_prior/i.test(l) && !/player_telemetry_snapshot/.test(l) && curMatch.oriEvents.length < 30) {
    curMatch.oriEvents.push(`L${i + 1}: ${l.slice(0, 220)}`);
  }
}
if (curMatch.players.size) matches.push(curMatch);

console.log(`Nombre de parties détectées dans le log : ${matches.length}`);

matches.forEach((m, idx) => {
  console.log(`\n================ PARTIE #${idx + 1} (durée max=${Math.round(m.maxTime / 60)} min, L${m.startLine}) ================`);
  for (const [k, snaps] of m.players.entries()) {
    const last = snaps[snaps.length - 1];
    const maxCap = Math.max(...snaps.map(s => s.capital_ships));
    const maxTit = Math.max(...snaps.map(s => s.titans));
    const maxSB = Math.max(...snaps.map(s => s.starbases));
    const maxSup = Math.max(...snaps.map(s => s.used_fleet_supply));
    console.log(
      k.padEnd(46),
      last.is_ai ? 'AI ' : 'HUM',
      `| ${String(Math.round(last.game_time_seconds / 60)).padStart(3)}m | pls=${String(last.planets).padStart(2)}`,
      `sup=${last.used_fleet_supply}/${last.max_fleet_supply}(pk${maxSup})`,
      `corv=${last.corvettes} fr=${last.frigates} cr=${last.cruisers} cap=${last.capital_ships}(max${maxCap}) tit=${last.titans}(max${maxTit}) sb=${maxSB}`,
      `| tech=${last.civilian_techs}c/${last.military_techs}m(T${last.civilian_research_tier}/T${last.military_research_tier})`,
      `| inc=${last.credits_income.toFixed(1)}/${last.metal_income.toFixed(1)}/${last.crystal_income.toFixed(1)}`,
      `| res=${Math.round(last.credits)}/${Math.round(last.metal)}/${Math.round(last.crystal)}`,
      last.has_lost ? 'LOST' : ''
    );
  }
  if (m.stalls.size) {
    console.log('\n--- BLOCAGES IA (AI STALL) ---');
    for (const [k, v] of [...m.stalls.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 20)) {
      console.log(`  ${String(v.count).padStart(3)}x (max ${Math.round(v.maxDur)}s) ${k.padEnd(45)} | last=${v.last.slice(0, 220)}`);
    }
  }
  // Timeline for Ori AI if present
  for (const [k, snaps] of m.players.entries()) {
    if (k.includes('sgr_ori')) {
      console.log(`\n--- CHRONOLOGIE ORI (${k}) ---`);
      for (const s of snaps) {
        const min = Math.round(s.game_time_seconds / 60);
        if (min % 15 === 0 || s === snaps[snaps.length - 1]) {
          console.log(`  t=${String(min).padStart(3)}m | pls=${String(s.planets).padStart(2)} sup=${s.used_fleet_supply}/${s.max_fleet_supply} | fr=${s.frigates} cr=${s.cruisers} cap=${s.capital_ships} tit=${s.titans} sb=${s.starbases} | tech=${s.civilian_techs}c/${s.military_techs}m (T${s.civilian_research_tier}/T${s.military_research_tier}) | res=${Math.round(s.credits)}/${Math.round(s.metal)}/${Math.round(s.crystal)}`);
        }
      }
    }
  }
});

console.log('\n================ ERREURS & AVERTISSEMENTS MOTEUR (HORS DEBUG IA) ================');
const engErrs = new Map();
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (/player_ai_fleet_data|player_ai_stall_monitor|player_ai_npc_controller|player_telemetry_snapshot|ico_client|discord_social|fmod_sound_system|AI0[0-9]|AI1[0-9]|player_ai_/.test(l)) continue;
  if (/error|warn|assert|fail|invalid|missing|crash|exception|corrupt|cannot|could not|unable|unknown/i.test(l)) {
    const clean = l.replace(/^\[\d+:\d+:\d+\.\d+\]\[\s*\d+\]/, '').trim();
    engErrs.set(clean, (engErrs.get(clean) || 0) + 1);
  }
}
for (const [k, v] of [...engErrs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40)) {
  console.log(`${String(v).padStart(5)}x | ${k.slice(0, 220)}`);
}
