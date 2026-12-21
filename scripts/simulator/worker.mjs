import { parentPort, workerData } from 'worker_threads';
import { simulateFullMatch, simulateArenaDuel } from './match_engine.mjs';

const { gameData, jobs } = workerData;
const results = [];

for (const job of jobs) {
  if (job.kind === '1v1') {
    const res = simulateFullMatch(gameData, [job.fA, job.fB], {
      seed: job.seed,
      mapSize: job.mapSize,
      maxTimeSec: job.maxTimeSec,
      ecoBias: job.ecoBias,
      militiaMult: job.militiaMult,
      marketsEnabled: job.marketsEnabled,
      raidsEnabled: job.raidsEnabled,
      doctrines: job.doctrines
    });
    results.push({ kind: '1v1', fA: job.fA, fB: job.fB, res });
  } else if (job.kind === 'ffa') {
    const res = simulateFullMatch(gameData, job.factions, {
      seed: job.seed,
      mapSize: job.mapSize || 'large',
      maxTimeSec: job.maxTimeSec,
      ecoBias: job.ecoBias,
      militiaMult: job.militiaMult,
      marketsEnabled: job.marketsEnabled,
      raidsEnabled: job.raidsEnabled
    });
    results.push({ kind: 'ffa', res });
  } else if (job.kind === 'arena') {
    const res = simulateArenaDuel(gameData, job.fA, job.fB, job.tier, job.supply, job.seed);
    results.push({ kind: 'arena', fA: job.fA, fB: job.fB, tier: job.tier, supply: job.supply, res });
  }
}

parentPort.postMessage(results);
