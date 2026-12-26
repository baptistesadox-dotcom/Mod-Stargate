import { parentPort, workerData } from 'worker_threads';
import { simulateFullMatch, simulateArenaDuel, simulateCustomDuel } from './match_engine.mjs';

const { gameData, jobs, reportProgress } = workerData;
const results = [];
let doneSinceReport = 0;

for (const job of jobs) {
  if (job.kind === '1v1') {
    const res = simulateFullMatch(gameData, [job.fA, job.fB], {
      seed: job.seed,
      startMode: job.startMode,
      mapSize: job.mapSize,
      maxTimeSec: job.maxTimeSec,
      ecoBias: job.ecoBias,
      militiaMult: job.militiaMult,
      marketsEnabled: job.marketsEnabled,
      raidsEnabled: job.raidsEnabled,
      multiFleet: job.multiFleet,
      useItems: job.useItems,
      useAbilities: job.useAbilities,
      useStrikecraft: job.useStrikecraft,
      useFiringArcs: job.useFiringArcs,
      doctrines: job.doctrines,
      recordTimeline: job.recordTimeline
    });
    results.push({ kind: '1v1', fA: job.fA, fB: job.fB, res });
  } else if (job.kind === 'ffa') {
    const res = simulateFullMatch(gameData, job.factions, {
      seed: job.seed,
      startMode: job.startMode,
      mapSize: job.mapSize || '70p',
      maxTimeSec: job.maxTimeSec,
      ecoBias: job.ecoBias,
      militiaMult: job.militiaMult,
      marketsEnabled: job.marketsEnabled,
      raidsEnabled: job.raidsEnabled,
      multiFleet: job.multiFleet,
      useItems: job.useItems,
      useAbilities: job.useAbilities,
      useStrikecraft: job.useStrikecraft,
      useFiringArcs: job.useFiringArcs,
      doctrines: job.doctrines,
      recordTimeline: job.recordTimeline
    });
    results.push({ kind: 'ffa', res });
  } else if (job.kind === 'arena') {
    const res = simulateArenaDuel(gameData, job.fA, job.fB, job.tier, job.supply, job.seed, job.opts || {});
    results.push({ kind: 'arena', fA: job.fA, fB: job.fB, tier: job.tier, supply: job.supply, res });
  } else if (job.kind === 'duel') {
    const res = simulateCustomDuel(gameData, job.sideA, job.sideB, job.opts || {});
    results.push({ kind: 'duel', res });
  }

  if (reportProgress) {
    doneSinceReport++;
    if (doneSinceReport >= 4) {
      parentPort.postMessage({ type: 'progress', delta: doneSinceReport });
      doneSinceReport = 0;
    }
  }
}

if (reportProgress) {
  if (doneSinceReport > 0) parentPort.postMessage({ type: 'progress', delta: doneSinceReport });
  parentPort.postMessage({ type: 'done', results });
} else {
  parentPort.postMessage(results);
}
