import { loadAllGameData, PLAYABLE_FACTIONS } from './data_loader.mjs';
import { simulateFullMatch, simulateArenaDuel } from './match_engine.mjs';

const t0 = Date.now();
const data = loadAllGameData();
console.log(`Loaded gameData in ${Date.now() - t0}ms. Factions: ${PLAYABLE_FACTIONS.join(', ')}`);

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

console.log('\n--- 1v1 FULL MATCHES SMOKE TEST ---');
const m0 = Date.now();
for (let i = 0; i < pairs.length; i++) {
  const [a, b] = pairs[i];
  const r = simulateFullMatch(data, [a, b], {
    mapSize: ['small', 'medium', 'medium', 'large'][i],
    seed: 2000 + i
  });
  console.log(`1v1 ${a} vs ${b} (${r.mapSize}) => winner=${r.winnerFaction} (${r.winReason}) at ${Math.round(r.durationSec/60)}m`);
  for (const p of r.players) {
    console.log(`   [${p.factionId}] doc=${p.doctrine} alive=${p.alive} pls=${p.planetsEnd}(pk=${p.peakPlanets}) tech=${p.techsDone}(T${p.maxTier}) titan=${p.titanBuiltAt >= 0 ? Math.round(p.titanBuiltAt/60)+'m' : 'no'} sb=${p.starbasesBuilt} K/D=${p.supplyKilled}/${p.supplyLost} bat=${p.battlesWon}W/${p.battlesLost}L`);
  }
}
console.log(`4x 1v1 matches took ${Date.now() - m0}ms`);

console.log('\n--- 8-PLAYER FFA FULL MATCH SMOKE TEST ---');
const f0 = Date.now();
const ffa = simulateFullMatch(data, [...PLAYABLE_FACTIONS], {
  mapSize: 'large',
  seed: 9999
});
console.log(`8P FFA => winner=${ffa.winnerFaction} (${ffa.winReason}) at ${Math.round(ffa.durationSec/60)}m (${Date.now() - f0}ms)`);
for (const p of ffa.players) {
  console.log(`   [${p.factionId}] doc=${p.doctrine} alive=${p.alive} pls=${p.planetsEnd}(pk=${p.peakPlanets}) tech=${p.techsDone}(T${p.maxTier}) titan=${p.titanBuiltAt ? Math.round(p.titanBuiltAt/60)+'m' : 'no'} sb=${p.starbasesBuilt} K/D=${p.supplyKilled}/${p.supplyLost} bat=${p.battlesWon}W/${p.battlesLost}L`);
}
