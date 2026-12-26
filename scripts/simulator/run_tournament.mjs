import fs from 'fs';
import os from 'os';
import path from 'path';
import { Worker } from 'worker_threads';
import { fileURLToPath } from 'url';
import { loadAllGameData, LAYERS, PLAYABLE_FACTIONS, FACTION_LABELS } from './data_loader.mjs';
import { DOCTRINES, MAP_SIZES, MAP_PLANET_COUNTS } from './match_engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const opts = {
    matchesPerPair: 100,   // 28 pairs * 100 = 2,800 full 1v1 matches
    ffaCount: 400,         // 400 full 8-player FFA matches
    arenaPerPairTier: 20,  // 28 pairs * 4 tiers * 20 = 2,240 pure tactical arena duels
    threads: Math.max(1, Math.min(20, os.cpus().length - 2)),
    seed: 20260401,
    startMode: 'normal',
    marketsEnabled: true,
    raidsEnabled: true,
    multiFleet: true,
    useItems: true,
    useAbilities: true,
    useStrikecraft: true,
    useFiringArcs: true,
    matchup: null,
    mapSizes: [...MAP_SIZES],
    outJson: path.join(__dirname, 'simulation_results.json')
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--matches1v1' && argv[i + 1]) opts.matchesPerPair = parseInt(argv[++i], 10);
    else if (a === '--ffa' && argv[i + 1]) opts.ffaCount = parseInt(argv[++i], 10);
    else if (a === '--arena' && argv[i + 1]) opts.arenaPerPairTier = parseInt(argv[++i], 10);
    else if (a === '--threads' && argv[i + 1]) opts.threads = Math.max(1, parseInt(argv[++i], 10));
    else if (a === '--seed' && argv[i + 1]) opts.seed = parseInt(argv[++i], 10);
    else if (a === '--start-mode' && argv[i + 1]) opts.startMode = argv[++i];
    else if (a === '--no-markets') opts.marketsEnabled = false;
    else if (a === '--no-raids') opts.raidsEnabled = false;
    else if (a === '--no-multifleet') opts.multiFleet = false;
    else if (a === '--no-items') opts.useItems = false;
    else if (a === '--no-arcs') opts.useFiringArcs = false;
    else if (a === '--matchup' && argv[i + 1]) opts.matchup = argv[++i].split(',');
    else if (a === '--map-sizes' && argv[i + 1]) opts.mapSizes = argv[++i].split(',').filter(m => MAP_SIZES.includes(m));
    else if (a === '--out' && argv[i + 1]) opts.outJson = argv[++i];
  }
  if (!opts.mapSizes.length) opts.mapSizes = [...MAP_SIZES];
  return opts;
}

function wilsonCI(wins, n) {
  if (n === 0) return { pct: 0, lo: 0, hi: 0 };
  const z = 1.96;
  const p = wins / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / denom;
  return {
    pct: +(p * 100).toFixed(1),
    lo: +(Math.max(0, center - margin) * 100).toFixed(1),
    hi: +(Math.min(1, center + margin) * 100).toFixed(1)
  };
}

function runWorkerBatch(gameData, jobs) {
  return new Promise((resolve, reject) => {
    const w = new Worker(path.join(__dirname, 'worker.mjs'), {
      workerData: { gameData, jobs }
    });
    let out = null;
    w.on('message', msg => { out = msg; });
    w.on('error', reject);
    w.on('exit', code => {
      if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
      else resolve(out || []);
    });
  });
}

async function main() {
  const opts = parseArgs(process.argv);
  const t0 = Date.now();
  console.log('=== SGR2 Lore & Balance Overhaul — Simulateur Multi-Cœurs ===');
  console.log(`Couche primaire L1 : ${LAYERS[0]}`);
  console.log(`Tailles de cartes  : ${opts.mapSizes.join(', ')} planètes`);
  console.log(`Chargement des 4 couches du mod...`);
  const gameData = loadAllGameData();
  console.log(`Données chargées en ${Date.now() - t0} ms (${PLAYABLE_FACTIONS.length} factions).`);

  // Build job list
  const jobs = [];
  const ecoBiases = ['balanced', 'metal_rich', 'crystal_rich', 'commerce_rich'];
  let seedCur = opts.seed;

  const pairs = [];
  if (opts.matchup && opts.matchup.length === 2) {
    pairs.push([opts.matchup[0], opts.matchup[1]]);
  } else {
    for (let i = 0; i < PLAYABLE_FACTIONS.length; i++) {
      for (let j = i + 1; j < PLAYABLE_FACTIONS.length; j++) {
        pairs.push([PLAYABLE_FACTIONS[i], PLAYABLE_FACTIONS[j]]);
      }
    }
  }

  // 1. Full 1v1 Matches (orthogonal across map sizes, eco biases, slot swaps, and doctrines!)
  const activeSizes = opts.mapSizes;
  for (const [fA, fB] of pairs) {
    for (let k = 0; k < opts.matchesPerPair; k++) {
      const mapSize = activeSizes[k % activeSizes.length];
      const ecoBias = ecoBiases[Math.floor(k / activeSizes.length) % ecoBiases.length];
      const docA = DOCTRINES[k % DOCTRINES.length];
      const docB = DOCTRINES[(k * 3 + Math.floor(k / DOCTRINES.length)) % DOCTRINES.length];
      const militiaMult = 0.8 + ((k % 9) * 0.05);
      // Swap slot order orthogonally to mapSize and ecoBias
      const swap = (Math.floor(k / (activeSizes.length * ecoBiases.length)) % 2 === 1);
      jobs.push({
        kind: '1v1',
        fA: swap ? fB : fA,
        fB: swap ? fA : fB,
        startMode: opts.startMode,
        mapSize,
        ecoBias,
        militiaMult,
        doctrines: swap ? [docB, docA] : [docA, docB],
        marketsEnabled: opts.marketsEnabled,
        raidsEnabled: opts.raidsEnabled,
        multiFleet: opts.multiFleet,
        useItems: opts.useItems,
        useAbilities: opts.useAbilities,
        useStrikecraft: opts.useStrikecraft,
        useFiringArcs: opts.useFiringArcs,
        seed: seedCur++
      });
    }
  }

  // 2. Full 8-player FFA Matches (cycling across all active map sizes, including 200-planet massive!)
  if (!opts.matchup) {
    for (let k = 0; k < opts.ffaCount; k++) {
      // Deterministic Fisher-Yates shuffle of faction seat order
      const seats = [...PLAYABLE_FACTIONS];
      let s = (opts.seed + k * 7919) >>> 0;
      for (let i = seats.length - 1; i > 0; i--) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const j = s % (i + 1);
        [seats[i], seats[j]] = [seats[j], seats[i]];
      }
      jobs.push({
        kind: 'ffa',
        factions: seats,
        startMode: opts.startMode,
        mapSize: activeSizes[k % activeSizes.length],
        ecoBias: ecoBiases[Math.floor(k / activeSizes.length) % ecoBiases.length],
        militiaMult: 0.85 + ((k % 7) * 0.05),
        marketsEnabled: opts.marketsEnabled,
        raidsEnabled: opts.raidsEnabled,
        multiFleet: opts.multiFleet,
        useItems: opts.useItems,
        useAbilities: opts.useAbilities,
        useStrikecraft: opts.useStrikecraft,
        useFiringArcs: opts.useFiringArcs,
        seed: seedCur++
      });
    }
  }

  // 3. Equal-Supply Tactical Arena Duels (T1..T4)
  const arenaTiers = [
    { tier: 1, supply: 300 },
    { tier: 2, supply: 700 },
    { tier: 3, supply: 1300 },
    { tier: 4, supply: 2000 }
  ];
  for (const [fA, fB] of pairs) {
    for (const at of arenaTiers) {
      for (let k = 0; k < opts.arenaPerPairTier; k++) {
        const swap = (k % 2 === 1);
        jobs.push({
          kind: 'arena',
          fA: swap ? fB : fA,
          fB: swap ? fA : fB,
          tier: at.tier,
          supply: at.supply,
          opts: {
            useItems: opts.useItems,
            useAbilities: opts.useAbilities,
            useStrikecraft: opts.useStrikecraft,
            useFiringArcs: opts.useFiringArcs
          },
          seed: seedCur++
        });
      }
    }
  }

  console.log(`Lancement de ${jobs.length} simulations sur ${opts.threads} threads (${pairs.length * opts.matchesPerPair} 1v1 + ${opts.matchup ? 0 : opts.ffaCount} FFA-8J + ${pairs.length * 4 * opts.arenaPerPairTier} duels tactiques)...`);
  const tSim0 = Date.now();

  // Interleave jobs across workers so heavy FFA jobs are evenly distributed
  const buckets = Array.from({ length: opts.threads }, () => []);
  for (let i = 0; i < jobs.length; i++) buckets[i % opts.threads].push(jobs[i]);

  const allBatches = await Promise.all(buckets.map(b => runWorkerBatch(gameData, b)));
  const allResults = allBatches.flat();
  const simMs = Date.now() - tSim0;
  console.log(`Terminé : ${allResults.length} simulations en ${(simMs / 1000).toFixed(2)}s (${Math.round(allResults.length / (simMs / 1000))} sim/s) !`);

  // === AGGREGATE STATISTICS ===
  const agg = {
    meta: {
      timestamp: new Date().toISOString(),
      totalSimulations: allResults.length,
      runtimeSec: +(simMs / 1000).toFixed(2),
      threads: opts.threads,
      seed: opts.seed,
      marketsEnabled: opts.marketsEnabled,
      raidsEnabled: opts.raidsEnabled,
      matches1v1: 0,
      matchesFfa: 0,
      arenaDuels: 0
    },
    v1: {},       // fId -> { games, wins, elimWins, timeoutWins, byMap, byPhase, byDoctrine, byEco, telemetry }
    matrix1v1: {},// fA -> fB -> { games, wins }
    ffa: {},      // fId -> { games, wins, survived, avgPlanets, avgTechs, avgMaxTier, titanRate }
    arena: {},    // tier -> fId -> { games, wins, draws, dmgGun, dmgSc, dmgAb, healAb, supKilled, supLost }
    arenaMatrix: {} // tier -> fA -> fB -> { games, wins }
  };

  for (const fId of PLAYABLE_FACTIONS) {
    agg.v1[fId] = {
      games: 0, wins: 0, elimWins: 0, timeoutWins: 0,
      byMap: Object.fromEntries(MAP_SIZES.map(m => [m, { g: 0, w: 0, sumPeakSup: 0, sumPeakPls: 0 }])),
      byPhase: { early_lt25: { g: 0, w: 0 }, mid_25_45: { g: 0, w: 0 }, late_45_70: { g: 0, w: 0 }, superlate_70p: { g: 0, w: 0 } },
      byDoctrine: Object.fromEntries(DOCTRINES.map(d => [d, { g: 0, w: 0 }])),
      byEco: { balanced: { g: 0, w: 0 }, metal_rich: { g: 0, w: 0 }, crystal_rich: { g: 0, w: 0 }, commerce_rich: { g: 0, w: 0 } },
      sumDuration: 0, sumPlanetsEnd: 0, sumPeakPlanets: 0, sumTechs: 0, sumMaxTier: 0,
      titansBuilt: 0, sumTitanTime: 0, sumStarbases: 0,
      sumSupKilled: 0, sumSupLost: 0, sumBatWon: 0, sumBatLost: 0,
      sumGunDmg: 0, sumScDmg: 0, sumAbDmg: 0, sumAbHeal: 0
    };
    agg.matrix1v1[fId] = {};
    for (const f2 of PLAYABLE_FACTIONS) agg.matrix1v1[fId][f2] = { g: 0, w: 0 };

    agg.ffa[fId] = {
      games: 0, wins: 0, survived: 0,
      byMap: Object.fromEntries(MAP_SIZES.map(m => [m, { g: 0, w: 0, sumPeakPls: 0, sumPeakSup: 0 }])),
      sumPlanetsEnd: 0, sumPeakPlanets: 0, sumTechs: 0, sumMaxTier: 0,
      titansBuilt: 0, sumStarbases: 0, sumSupKilled: 0, sumSupLost: 0
    };
  }
  for (const t of [1, 2, 3, 4]) {
    agg.arena[t] = {};
    agg.arenaMatrix[t] = {};
    for (const fId of PLAYABLE_FACTIONS) {
      agg.arena[t][fId] = { games: 0, wins: 0, draws: 0, sumGun: 0, sumSc: 0, sumAb: 0, sumHeal: 0, sumSupKilled: 0, sumSupLost: 0, sumDur: 0 };
      agg.arenaMatrix[t][fId] = {};
      for (const f2 of PLAYABLE_FACTIONS) agg.arenaMatrix[t][fId][f2] = { g: 0, w: 0 };
    }
  }

  let elim1v1Total = 0;

  for (const item of allResults) {
    if (item.kind === '1v1') {
      agg.meta.matches1v1++;
      const r = item.res;
      if (r.winReason === 'elimination') elim1v1Total++;
      const durMin = r.durationSec / 60;
      const phaseKey = durMin < 25 ? 'early_lt25' : (durMin < 45 ? 'mid_25_45' : (durMin < 70 ? 'late_45_70' : 'superlate_70p'));

      const p0 = r.players[0];
      const p1 = r.players[1];
      for (const [p, opp] of [[p0, p1], [p1, p0]]) {
        const st = agg.v1[p.factionId];
        const won = (r.winnerIdx === p.idx);
        st.games++;
        if (won) {
          st.wins++;
          if (r.winReason === 'elimination') st.elimWins++;
          else st.timeoutWins++;
        }
        st.byMap[r.mapSize].g++; if (won) st.byMap[r.mapSize].w++;
        st.byMap[r.mapSize].sumPeakSup += (p.peakMaxSupply || 0);
        st.byMap[r.mapSize].sumPeakPls += (p.peakPlanets || 0);
        st.byPhase[phaseKey].g++; if (won) st.byPhase[phaseKey].w++;
        st.byDoctrine[p.doctrine].g++; if (won) st.byDoctrine[p.doctrine].w++;
        st.byEco[r.ecoBias].g++; if (won) st.byEco[r.ecoBias].w++;

        st.sumDuration += r.durationSec;
        st.sumPlanetsEnd += p.planetsEnd;
        st.sumPeakPlanets += p.peakPlanets;
        st.sumTechs += p.techsDone;
        st.sumMaxTier += p.maxTier;
        if (p.titanBuiltAt >= 0) { st.titansBuilt++; st.sumTitanTime += p.titanBuiltAt; }
        st.sumStarbases += p.starbasesBuilt;
        st.sumSupKilled += p.supplyKilled;
        st.sumSupLost += p.supplyLost;
        st.sumBatWon += p.battlesWon;
        st.sumBatLost += p.battlesLost;
        st.sumGunDmg += p.gunDmg;
        st.sumScDmg += p.scDmg;
        st.sumAbDmg += p.abDmg;
        st.sumAbHeal += p.abHeal;

        agg.matrix1v1[p.factionId][opp.factionId].g++;
        if (won) agg.matrix1v1[p.factionId][opp.factionId].w++;
      }
    } else if (item.kind === 'ffa') {
      agg.meta.matchesFfa++;
      const r = item.res;
      for (const p of r.players) {
        const st = agg.ffa[p.factionId];
        const won = (r.winnerIdx === p.idx);
        st.games++;
        if (won) st.wins++;
        if (p.alive) st.survived++;
        if (st.byMap[r.mapSize]) {
          st.byMap[r.mapSize].g++;
          if (won) st.byMap[r.mapSize].w++;
          st.byMap[r.mapSize].sumPeakPls += (p.peakPlanets || 0);
          st.byMap[r.mapSize].sumPeakSup += (p.peakMaxSupply || 0);
        }
        st.sumPlanetsEnd += p.planetsEnd;
        st.sumPeakPlanets += p.peakPlanets;
        st.sumTechs += p.techsDone;
        st.sumMaxTier += p.maxTier;
        if (p.titanBuiltAt >= 0) st.titansBuilt++;
        st.sumStarbases += p.starbasesBuilt;
        st.sumSupKilled += p.supplyKilled;
        st.sumSupLost += p.supplyLost;
      }
    } else if (item.kind === 'arena') {
      agg.meta.arenaDuels++;
      const r = item.res;
      const t = item.tier;
      const stA = agg.arena[t][item.fA];
      const stB = agg.arena[t][item.fB];
      stA.games++; stB.games++;
      stA.sumDur += r.duration; stB.sumDur += r.duration;
      stA.sumGun += r.gunDmgA; stB.sumGun += r.gunDmgB;
      stA.sumSc += r.scDmgA; stB.sumSc += r.scDmgB;
      stA.sumAb += r.abDmgA; stB.sumAb += r.abDmgB;
      stA.sumHeal += r.abHealA; stB.sumHeal += r.abHealB;
      stA.sumSupKilled += r.supplyLostB; stA.sumSupLost += r.supplyLostA;
      stB.sumSupKilled += r.supplyLostA; stB.sumSupLost += r.supplyLostB;

      agg.arenaMatrix[t][item.fA][item.fB].g++;
      agg.arenaMatrix[t][item.fB][item.fA].g++;
      if (r.winner === 0) {
        stA.wins++;
        agg.arenaMatrix[t][item.fA][item.fB].w++;
      } else if (r.winner === 1) {
        stB.wins++;
        agg.arenaMatrix[t][item.fB][item.fA].w++;
      } else {
        stA.draws++; stB.draws++;
      }
    }
  }

  agg.meta.elimRate1v1Pct = agg.meta.matches1v1 ? +((elim1v1Total / agg.meta.matches1v1) * 100).toFixed(1) : 0;

  // Save raw JSON
  fs.writeFileSync(opts.outJson, JSON.stringify(agg, null, 2), 'utf8');
  console.log(`\nRésultats bruts exportés -> ${opts.outJson}`);

  // Print clean summary tables
  console.log(`\n=== 1. CLASSEMENT 1v1 COMPLET (${agg.meta.matches1v1} parties, ${agg.meta.elimRate1v1Pct}% par élimination) ===`);
  const ranked1v1 = [...PLAYABLE_FACTIONS].sort((a, b) => (agg.v1[b].wins / Math.max(1, agg.v1[b].games)) - (agg.v1[a].wins / Math.max(1, agg.v1[a].games)));
  for (const fId of ranked1v1) {
    const s = agg.v1[fId];
    const ci = wilsonCI(s.wins, s.games);
    const kd = (s.sumSupKilled / Math.max(1, s.sumSupLost)).toFixed(2);
    const avgTech = (s.sumTechs / Math.max(1, s.games)).toFixed(1);
    const avgTier = (s.sumMaxTier / Math.max(1, s.games)).toFixed(2);
    const titPct = ((s.titansBuilt / Math.max(1, s.games)) * 100).toFixed(1);
    const avgPl = (s.sumPeakPlanets / Math.max(1, s.games)).toFixed(1);
    console.log(
      `  ${FACTION_LABELS[fId].padEnd(10)} | WR: ${String(ci.pct).padStart(5)}% [${ci.lo}-${ci.hi}%] | K/D: ${kd.padStart(5)} | PkPls: ${avgPl.padStart(4)} | Tech: ${avgTech.padStart(4)} (T${avgTier}) | Titan: ${titPct.padStart(4)}%`
    );
  }

  console.log(`\n=== 1B. WINRATE 1v1 PAR TAILLE DE CARTE (ET PIC RAVITAILLEMENT MOYEN) ===`);
  console.log(`  ${'Faction'.padEnd(10)} | ` + activeSizes.map(m => m.padStart(13)).join(' | ') + ' |   Global');
  for (const fId of ranked1v1) {
    const s = agg.v1[fId];
    const cols = activeSizes.map(m => {
      const bm = s.byMap[m] || { g: 0, w: 0, sumPeakSup: 0 };
      const wr = bm.g ? ((bm.w / bm.g) * 100).toFixed(1) + '%' : '-';
      const sup = bm.g ? Math.round(bm.sumPeakSup / bm.g) : 0;
      return `${wr} (${sup})`.padStart(13);
    });
    const glob = ((s.wins / Math.max(1, s.games)) * 100).toFixed(1).padStart(7) + '%';
    console.log(`  ${FACTION_LABELS[fId].padEnd(10)} | ${cols.join(' | ')} | ${glob}`);
  }

  if (agg.meta.matchesFfa > 0) {
    console.log(`\n=== 2. CLASSEMENT FFA 8 JOUEURS (${agg.meta.matchesFfa} parties, baseline équilibre = 12.5%) ===`);
    const rankedFfa = [...PLAYABLE_FACTIONS].sort((a, b) => agg.ffa[b].wins - agg.ffa[a].wins);
    for (const fId of rankedFfa) {
      const s = agg.ffa[fId];
      const wr = ((s.wins / Math.max(1, s.games)) * 100).toFixed(1);
      const surv = ((s.survived / Math.max(1, s.games)) * 100).toFixed(1);
      const kd = (s.sumSupKilled / Math.max(1, s.sumSupLost)).toFixed(2);
      const titPct = ((s.titansBuilt / Math.max(1, s.games)) * 100).toFixed(1);
      const avgPl = (s.sumPeakPlanets / Math.max(1, s.games)).toFixed(1);
      console.log(
        `  ${FACTION_LABELS[fId].padEnd(10)} | Victoires: ${wr.padStart(5)}% | Survie: ${surv.padStart(5)}% | PkPls: ${avgPl.padStart(4)} | K/D: ${kd.padStart(5)} | Titan: ${titPct.padStart(5)}%`
      );
    }
    console.log(`\n=== 2B. WINRATE FFA PAR TAILLE DE CARTE (ET PIC PLANÈTES MOYEN) ===`);
    console.log(`  ${'Faction'.padEnd(10)} | ` + activeSizes.map(m => m.padStart(13)).join(' | ') + ' |   Global');
    for (const fId of rankedFfa) {
      const s = agg.ffa[fId];
      const cols = activeSizes.map(m => {
        const bm = s.byMap[m] || { g: 0, w: 0, sumPeakPls: 0 };
        const wr = bm.g ? ((bm.w / bm.g) * 100).toFixed(1) + '%' : '-';
        const pls = bm.g ? (bm.sumPeakPls / bm.g).toFixed(1) : '0';
        return `${wr} (${pls})`.padStart(13);
      });
      const glob = ((s.wins / Math.max(1, s.games)) * 100).toFixed(1).padStart(7) + '%';
      console.log(`  ${FACTION_LABELS[fId].padEnd(10)} | ${cols.join(' | ')} | ${glob}`);
    }
  }

  console.log(`\n=== 3. ARÈNE TACTIQUE PURE À RAVITAILLEMENT ÉGAL (${agg.meta.arenaDuels} duels) ===`);
  console.log(`  ${'Faction'.padEnd(10)} |   T1 (300) |   T2 (700) |  T3 (1300) |  T4 (2000+Tit) | Moyenne`);
  for (const fId of PLAYABLE_FACTIONS) {
    const vals = [1, 2, 3, 4].map(t => {
      const s = agg.arena[t][fId];
      return +((s.wins / Math.max(1, s.games)) * 100).toFixed(1);
    });
    const avg = (vals.reduce((a, b) => a + b, 0) / 4).toFixed(1);
    console.log(
      `  ${FACTION_LABELS[fId].padEnd(10)} | ${String(vals[0]).padStart(9)}% | ${String(vals[1]).padStart(9)}% | ${String(vals[2]).padStart(9)}% | ${String(vals[3]).padStart(13)}% | ${avg.padStart(6)}%`
    );
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
