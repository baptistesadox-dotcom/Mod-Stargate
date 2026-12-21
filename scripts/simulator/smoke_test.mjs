import { loadAllGameData, LAYERS, PLAYABLE_FACTIONS } from './data_loader.mjs';
import { simulateFullMatch, simulateArenaDuel, generateSymmetric1v1Map, generateFfaMap, MAP_SIZES, createRng } from './match_engine.mjs';

const t0 = Date.now();
const data = loadAllGameData();
console.log(`Loaded gameData from ${LAYERS[0]} in ${Date.now() - t0}ms. Factions: ${PLAYABLE_FACTIONS.join(', ')}`);

const bfsDist = (pls, start, goal) => {
  const dist = new Int32Array(pls.length).fill(-1);
  const q = [start]; dist[start] = 0;
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    for (const v of pls[u].neighbors) if (dist[v] < 0) { dist[v] = dist[u] + 1; q.push(v); }
  }
  return { reachable: dist.filter(d => d >= 0).length, hops: dist[goal] };
};
console.log('\n--- MAP TOPOLOGY CHECK (20 / 40 / 70 / 100 / 150 / 200) ---');
for (const sz of MAP_SIZES) {
  const m1 = generateSymmetric1v1Map(sz, createRng(1), 'balanced', 1);
  const mF = generateFfaMap(8, createRng(2), 'balanced', 1, sz);
  const h1 = bfsDist(m1, 0, Math.floor(m1.length / 2));
  const perP = Math.floor(mF.length / 8);
  const hF = bfsDist(mF, 0, perP);
  console.log(`  ${sz.padEnd(5)} | 1v1: ${String(m1.length).padStart(3)}p (${h1.reachable}/${m1.length}, hops=${h1.hops}) | 8P FFA: ${String(mF.length).padStart(3)}p (${hF.reachable}/${mF.length}, neighborHops=${hF.hops})`);
}

console.log('\n--- ARENA DUELS SMOKE TEST (T1..T4) ---');
const pairs = [
  ['sgr_ancients', 'sgr_asgard'],
  ['sgr_goauld', 'sgr_wraith'],
  ['sgr_tauri', 'sgr_ori'],
  ['sgr_asurans', 'sgr_goauld_baal']
];
for (let i = 0; i < pairs.length; i++) {
  const [a, b] = pairs[i];
  const tier = i + 1;
  const sup = [300, 700, 1300, 2000][i];
  const r = simulateArenaDuel(data, a, b, tier, sup, 1000 + i);
  console.log(`T${tier} (${sup}sup) ${a} vs ${b} => winner=${r.winner} (${r.winner === 0 ? a : (r.winner === 1 ? b : 'DRAW')}) dur=${r.duration}s lost=${r.supplyLostA}/${r.supplyLostB} gun=${Math.round(r.gunDmgA)}/${Math.round(r.gunDmgB)} sc=${Math.round(r.scDmgA)}/${Math.round(r.scDmgB)} ab=${Math.round(r.abDmgA)}/${Math.round(r.abDmgB)}`);
}

console.log('\n--- 1v1 FULL MATCHES SMOKE TEST (20p / 70p / 150p / 200p) ---');
const m0 = Date.now();
const testSizes = ['20p', '70p', '150p', '200p'];
for (let i = 0; i < pairs.length; i++) {
  const [a, b] = pairs[i];
  const r = simulateFullMatch(data, [a, b], { mapSize: testSizes[i], seed: 2000 + i });
  console.log(`1v1 ${a} vs ${b} (${r.mapSize}, ${r.nWorlds}p) => winner=${r.winnerFaction} (${r.winReason}) at ${Math.round(r.durationSec/60)}m`);
  for (const p of r.players) {
    console.log(`   [${p.factionId}] doc=${p.doctrine} alive=${p.alive} pls=${p.planetsEnd}(pk=${p.peakPlanets}) tech=${p.techsDone}(T${p.maxTier}) titan=${p.titanBuiltAt >= 0 ? Math.round(p.titanBuiltAt/60)+'m' : 'no'} sb=${p.starbasesBuilt} K/D=${p.supplyKilled}/${p.supplyLost} bat=${p.battlesWon}W/${p.battlesLost}L`);
  }
}
console.log(`4x 1v1 matches took ${Date.now() - m0}ms`);

console.log('\n--- 8-PLAYER FFA FULL MATCH SMOKE TEST (70p & 200p) ---');
for (const sz of ['70p', '200p']) {
  const f0 = Date.now();
  const ffa = simulateFullMatch(data, [...PLAYABLE_FACTIONS], { mapSize: sz, seed: sz === '200p' ? 10001 : 9999 });
  console.log(`8P FFA (${ffa.mapSize}, ${ffa.nWorlds}p) => winner=${ffa.winnerFaction} (${ffa.winReason}) at ${Math.round(ffa.durationSec/60)}m (${Date.now() - f0}ms)`);
  for (const p of ffa.players) {
    console.log(`   [${p.factionId}] doc=${p.doctrine} alive=${p.alive} pls=${p.planetsEnd}(pk=${p.peakPlanets}) tech=${p.techsDone}(T${p.maxTier}) titan=${p.titanBuiltAt >= 0 ? Math.round(p.titanBuiltAt/60)+'m' : 'no'} sb=${p.starbasesBuilt} K/D=${p.supplyKilled}/${p.supplyLost} bat=${p.battlesWon}W/${p.battlesLost}L`);
  }
}
