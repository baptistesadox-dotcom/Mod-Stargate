import { computeFactionModifiers, buildCombatUnitInstance, resolveTacticalBattle } from './combat_engine.mjs';

// Deterministic fast PRNG (Mulberry32)
export function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DOCTRINES = ['rush', 'balanced', 'tech_boom', 'carrier_swarm', 'fortress'];
export const MAP_SIZES = ['20p', '40p', '70p', '100p', '150p', '200p'];
const LEGACY_MAP_ALIAS = { small: '20p', medium: '40p', large: '70p', giant: '100p', massive: '200p' };
export function normalizeMapSize(size) {
  if (MAP_SIZES.includes(size)) return size;
  return LEGACY_MAP_ALIAS[size] || '70p';
}
export const MAP_PLANET_COUNTS = {
  v1:  { '20p': 20, '40p': 40, '70p': 70, '100p': 100, '150p': 150, '200p': 200 },
  ffa: { '20p': 20, '40p': 40, '70p': 70, '100p': 100, '150p': 150, '200p': 200 }
};

const BIOME_PROFILES = {
  terran:      { popCap: 360, metalAst: 1, crysAst: 1, militiaSup: 40, baseHp: 3500 },
  oceanic:     { popCap: 320, metalAst: 1, crysAst: 2, militiaSup: 65, baseHp: 3200 },
  desert:      { popCap: 280, metalAst: 2, crysAst: 1, militiaSup: 55, baseHp: 3000 },
  ice:         { popCap: 240, metalAst: 1, crysAst: 3, militiaSup: 75, baseHp: 2800 },
  volcanic:    { popCap: 220, metalAst: 3, crysAst: 1, militiaSup: 80, baseHp: 2800 },
  ferrous:     { popCap: 180, metalAst: 3, crysAst: 1, militiaSup: 60, baseHp: 2400 },
  crystalline: { popCap: 180, metalAst: 1, crysAst: 3, militiaSup: 65, baseHp: 2400 },
  asteroid:    { popCap: 120, metalAst: 2, crysAst: 1, militiaSup: 25, baseHp: 1800 }
};
const BIOME_KEYS = Object.keys(BIOME_PROFILES);

function pickBiome(rng, ecoBias) {
  if (ecoBias === 'metal_rich' && rng() < 0.45) return rng() < 0.5 ? 'volcanic' : 'ferrous';
  if (ecoBias === 'crystal_rich' && rng() < 0.45) return rng() < 0.5 ? 'ice' : 'crystalline';
  if (ecoBias === 'commerce_rich' && rng() < 0.45) return rng() < 0.5 ? 'terran' : 'oceanic';
  return BIOME_KEYS[Math.floor(rng() * BIOME_KEYS.length)];
}

// Generate a strictly symmetric 1v1 galaxy graph for 20, 40, 70, 100, 150, or 200 planets.
// Uses a symmetric concentric multi-arm web above 40 planets so frontier hop distance stays 5-7 hops.
export function generateSymmetric1v1Map(size, rng, ecoBias, militiaMult) {
  const norm = normalizeMapSize(size);
  const total = MAP_PLANET_COUNTS.v1[norm] || 70;
  const halfCount = Math.floor(total / 2);
  const planets = [];
  const isRingWeb = halfCount >= 20;

  // Exact concentric ring layouts summing to halfCount - 1 (plus Homeworld 0)
  const webRingMap = {
    20:  [3, 7, 9],             // 40p total (20/half)
    35:  [3, 7, 12, 12],        // 70p total (35/half)
    50:  [4, 10, 16, 19],       // 100p total (50/half)
    75:  [4, 10, 18, 22, 20],   // 150p total (75/half)
    100: [4, 12, 24, 32, 27]    // 200p total (100/half)
  };
  const webRings = isRingWeb ? (webRingMap[halfCount] || [4, 10, 16, Math.max(4, halfCount - 31)]) : null;
  const ringOfIdx = i => {
    if (i === 0) return 0;
    let acc = 1;
    for (let r = 0; r < webRings.length; r++) {
      if (i < acc + webRings[r]) return r + 1;
      acc += webRings[r];
    }
    return webRings.length;
  };

  // Mirror planets: 0..halfCount-1 belong to side 0 half, halfCount..2*halfCount-1 mirror side 1
  const halfSpecs = [];
  for (let i = 0; i < halfCount; i++) {
    let type, tierDist;
    if (isRingWeb) {
      const r = ringOfIdx(i);
      type = i === 0 ? 'terran' : (r === 1 ? 'asteroid' : pickBiome(rng, ecoBias));
      tierDist = r === 0 ? 0 : (r <= 2 ? 1 : (r === 3 ? 2 : 3));
    } else {
      type = i === 0 ? 'terran' : (i <= 2 ? 'asteroid' : pickBiome(rng, ecoBias));
      tierDist = i === 0 ? 0 : (i <= 2 ? 1 : (i < halfCount - 2 ? 2 : 3));
    }
    const prof = BIOME_PROFILES[type];
    halfSpecs.push({
      type,
      popCap: prof.popCap,
      metalAst: prof.metalAst,
      crysAst: prof.crysAst,
      militiaSup: i === 0 ? 0 : Math.round(prof.militiaSup * (0.7 + 0.35 * tierDist) * militiaMult),
      tierDist
    });
  }

  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < halfCount; i++) {
      const sp = halfSpecs[i];
      const id = side * halfCount + i;
      planets.push({
        id,
        owner: i === 0 ? side : -1,
        isHome: i === 0,
        homeOf: i === 0 ? side : -1,
        type: sp.type,
        pop: i === 0 ? 180 : 40,
        popCap: sp.popCap,
        metalAst: sp.metalAst,
        crysAst: sp.crysAst,
        metalExt: 0,
        crysExt: 0,
        commLv: i === 0 ? 1 : 0,
        mineLv: i === 0 ? 1 : 0,
        defLv: i === 0 ? 1 : 0,
        logLv: i === 0 ? 1 : 0,
        hp: i === 0 ? 5000 : BIOME_PROFILES[sp.type].baseHp,
        maxHp: i === 0 ? 5000 : BIOME_PROFILES[sp.type].baseHp,
        militiaSup: sp.militiaSup,
        neighbors: [],
        structures: [], // [{ uid, role }]
        starbase: false,
        planetItems: []
      });
    }
  }

  const link = (a, b) => {
    if (a === b) return;
    if (!planets[a].neighbors.includes(b)) planets[a].neighbors.push(b);
    if (!planets[b].neighbors.includes(a)) planets[b].neighbors.push(a);
  };

  if (isRingWeb) {
    // Build strictly mirrored concentric multi-arm sector per half
    const ringStarts = [];
    let acc = 1;
    for (const sz of webRings) { ringStarts.push(acc); acc += sz; }

    for (let side = 0; side < 2; side++) {
      const off = side * halfCount;
      for (let k = 0; k < webRings[0]; k++) {
        const cur = off + ringStarts[0] + k;
        link(off + 0, cur);
        link(cur, off + ringStarts[0] + ((k + 1) % webRings[0]));
      }
      for (let r = 1; r < webRings.length; r++) {
        const curLen = webRings[r];
        const prevLen = webRings[r - 1];
        const curStart = ringStarts[r];
        const prevStart = ringStarts[r - 1];
        for (let k = 0; k < curLen; k++) {
          const cur = off + curStart + k;
          const par = off + prevStart + Math.floor((k * prevLen) / curLen);
          link(par, cur);
          link(cur, off + curStart + ((k + 1) % curLen));
        }
      }
    }

    // Symmetric frontier rim bridges + 2 deep star-lane bridges
    const rimStart = ringStarts[webRings.length - 1];
    const rimLen = webRings[webRings.length - 1];
    const nBridges = halfCount >= 75 ? 6 : 4;
    for (let b = 0; b < nBridges; b++) {
      const node = rimStart + Math.floor((b * rimLen) / nBridges);
      link(node, halfCount + node);
    }
    const midRingIdx = Math.min(2, webRings.length - 2);
    const midStart = ringStarts[midRingIdx];
    const midLen = webRings[midRingIdx];
    link(midStart, halfCount + midStart);
    link(midStart + Math.floor(midLen / 2), halfCount + midStart + Math.floor(midLen / 2));
  } else {
    // Build symmetric lane graph within each half + 2 frontier chokepoint bridges between halves
    for (let side = 0; side < 2; side++) {
      const off = side * halfCount;
      link(off + 0, off + 1);
      link(off + 0, off + 2);
      for (let i = 3; i < halfCount; i++) {
        const prev = Math.max(1, i - 2);
        link(off + prev, off + i);
        if (i > 3) link(off + i - 1, off + i);
      }
    }
    link(halfCount - 1, 2 * halfCount - 1);
    if (halfCount >= 6) link(halfCount - 2, 2 * halfCount - 2);
  }

  return planets;
}

// Generate an N-player strictly symmetric FFA galaxy with exact planet counts: 20, 40, 70, 100, 150, 200
export function generateFfaMap(numPlayers, rng, ecoBias, militiaMult, size = '70p') {
  const norm = normalizeMapSize(size);
  const total = MAP_PLANET_COUNTS.ffa[norm] || 70;
  const perPlayer = Math.max(2, Math.floor(total / numPlayers));
  const rem = Math.max(0, total - perPlayer * numPlayers);
  const isRingWeb = perPlayer >= 12;
  const planets = [];

  const sliceSpecs = [];
  for (let i = 0; i < perPlayer; i++) {
    const type = i === 0 ? 'terran' : ((isRingWeb ? i <= 3 : i === 1) ? 'asteroid' : pickBiome(rng, ecoBias));
    const prof = BIOME_PROFILES[type];
    const milScale = i === 0 ? 0
      : (isRingWeb
        ? (i <= 3 ? 0.65 : (i <= 9 ? 0.90 : 1.12))
        : (i === 1 ? 0.65 : 1.05));
    sliceSpecs.push({
      type,
      popCap: prof.popCap,
      metalAst: prof.metalAst,
      crysAst: prof.crysAst,
      militiaSup: i === 0 ? 0 : Math.round(prof.militiaSup * milScale * militiaMult)
    });
  }

  const makePlanet = (id, owner, isHome, sp) => ({
    id,
    owner,
    isHome,
    homeOf: isHome ? owner : -1,
    type: sp.type,
    pop: isHome ? 180 : 40,
    popCap: sp.popCap,
    metalAst: sp.metalAst,
    crysAst: sp.crysAst,
    metalExt: 0,
    crysExt: 0,
    commLv: isHome ? 1 : 0,
    mineLv: isHome ? 1 : 0,
    defLv: isHome ? 1 : 0,
    logLv: isHome ? 1 : 0,
    hp: isHome ? 5000 : BIOME_PROFILES[sp.type].baseHp,
    maxHp: isHome ? 5000 : BIOME_PROFILES[sp.type].baseHp,
    militiaSup: sp.militiaSup,
    neighbors: [],
    structures: [],
    starbase: false,
    planetItems: []
  });

  for (let p = 0; p < numPlayers; p++) {
    for (let i = 0; i < perPlayer; i++) {
      planets.push(makePlanet(p * perPlayer + i, i === 0 ? p : -1, i === 0, sliceSpecs[i]));
    }
  }

  // Symmetric shared central hubs when total is not divisible by numPlayers (e.g. 20=16+4, 70=64+6, 100=96+4, 150=144+6)
  const hubStart = planets.length;
  const hubRingCount = Math.min(4, rem);
  const coreCount = Math.max(0, rem - hubRingCount);
  const hubBiome = pickBiome(rng, ecoBias);
  const hubProf = BIOME_PROFILES[hubBiome];
  for (let h = 0; h < hubRingCount; h++) {
    planets.push(makePlanet(hubStart + h, -1, false, {
      type: hubBiome,
      popCap: hubProf.popCap,
      metalAst: hubProf.metalAst,
      crysAst: hubProf.crysAst,
      militiaSup: Math.round(hubProf.militiaSup * 1.15 * militiaMult)
    }));
  }
  const coreStart = planets.length;
  const coreBiome = pickBiome(rng, ecoBias);
  const coreProf = BIOME_PROFILES[coreBiome];
  for (let c = 0; c < coreCount; c++) {
    planets.push(makePlanet(coreStart + c, -1, false, {
      type: coreBiome,
      popCap: coreProf.popCap,
      metalAst: coreProf.metalAst,
      crysAst: coreProf.crysAst,
      militiaSup: Math.round(coreProf.militiaSup * 1.25 * militiaMult)
    }));
  }

  const link = (a, b) => {
    if (a === b) return;
    if (!planets[a].neighbors.includes(b)) planets[a].neighbors.push(b);
    if (!planets[b].neighbors.includes(a)) planets[b].neighbors.push(a);
  };

  for (let p = 0; p < numPlayers; p++) {
    const off = p * perPlayer;
    const nextOff = ((p + 1) % numPlayers) * perPlayer;
    const oppOff = ((p + Math.floor(numPlayers / 2)) % numPlayers) * perPlayer;
    const fin = perPlayer - 1;

    if (perPlayer === 2) {
      link(off + 0, off + 1);
      link(off + 1, nextOff + 1);
    } else if (isRingWeb) {
      // Concentric multi-ring sector (perPlayer = 12 for 100p, 18 for 150p, 25 for 200p)
      const rSizes = perPlayer === 12 ? [3, 5, 3]
        : (perPlayer === 18 ? [3, 5, 6, 3] : [3, 6, 9, perPlayer - 19]);
      const rStarts = [];
      let acc = 1;
      for (const sz of rSizes) { rStarts.push(acc); acc += sz; }
      for (let k = 0; k < rSizes[0]; k++) {
        link(off + 0, off + rStarts[0] + k);
        if (k < rSizes[0] - 1) link(off + rStarts[0] + k, off + rStarts[0] + k + 1);
      }
      for (let r = 1; r < rSizes.length; r++) {
        for (let k = 0; k < rSizes[r]; k++) {
          const par = rStarts[r - 1] + Math.floor((k * rSizes[r - 1]) / rSizes[r]);
          link(off + par, off + rStarts[r] + k);
          if (k < rSizes[r] - 1) link(off + rStarts[r] + k, off + rStarts[r] + k + 1);
        }
      }
      // Inter-sector symmetric borders + central core ring + cross-galaxy star lane
      const lastR = rSizes.length - 1;
      for (let r = 1; r < lastR; r++) {
        link(off + rStarts[r] + rSizes[r] - 1, nextOff + rStarts[r]);
      }
      link(off + fin, nextOff + rStarts[lastR]);
      const hubA = Math.min(fin, rStarts[lastR] + Math.floor(rSizes[lastR] / 2));
      const hubB = Math.min(fin, hubA + 1);
      link(off + hubA, nextOff + hubA);
      if (numPlayers >= 4 && rem === 0) link(off + hubB, oppOff + hubB);
    } else {
      // Two-branch symmetric sector+ring+hub graph (perPlayer = 5, 8, 12)
      link(off + 0, off + 1);
      link(off + 0, off + 2);
      for (let i = 3; i < fin; i++) link(off + i - 2, off + i);
      link(off + fin - 2, off + fin);
      link(off + fin - 1, off + fin);
      link(off + fin - 2, nextOff + fin - 1);
      link(off + fin, nextOff + fin);
      if (numPlayers >= 4 && rem === 0) link(off + fin, oppOff + fin);
    }

    // Connect each player's rim symmetrically to the shared central hubs & universal core
    if (hubRingCount > 0) {
      link(off + fin, hubStart + (p % hubRingCount));
    }
    for (let c = 0; c < coreCount; c++) {
      link(off + fin, coreStart + c);
    }
  }

  // Ring-connect the central hub ring + link universal cores
  if (hubRingCount > 1) {
    for (let h = 0; h < hubRingCount; h++) link(hubStart + h, hubStart + ((h + 1) % hubRingCount));
  }
  if (coreCount > 1) {
    for (let c = 0; c < coreCount - 1; c++) link(coreStart + c, coreStart + c + 1);
  }
  if (hubRingCount > 0 && coreCount > 0) {
    for (let h = 0; h < hubRingCount; h++) link(hubStart + h, coreStart + (h % coreCount));
  }

  return planets;
}

// Firepower without the weapons still locked behind a research.
export function activeDps(u, techs) {
  let d = u.totalBaseDps;
  for (const w of u.weapons) if (w.gate && !w.isBombing && !hasPrereqs(w.gate, techs)) d -= w.baseDps * w.count * (w.isPD ? 0.6 : 1);
  return d;
}

export function hasPrereqs(prereqs, techSet) {
  if (!prereqs || !prereqs.length) return true;
  // Exact Sins II semantics: outer array is OR, inner group is AND
  return prereqs.some(grp => grp.every(rId => techSet.has(rId)));
}

function canAfford(pState, price, exotics = null) {
  if (pState.credits < (price.credits || 0)) return false;
  if (pState.metal < (price.metal || 0)) return false;
  if (pState.crystal < (price.crystal || 0)) return false;
  if (exotics) {
    for (const [et, cnt] of Object.entries(exotics)) {
      if ((pState.exotics[et] || 0) < cnt) return false;
    }
  }
  return true;
}

function spend(pState, price, exotics = null) {
  pState.credits -= (price.credits || 0);
  pState.metal -= (price.metal || 0);
  pState.crystal -= (price.crystal || 0);
  if (exotics) {
    for (const [et, cnt] of Object.entries(exotics)) {
      pState.exotics[et] = (pState.exotics[et] || 0) - cnt;
    }
  }
}

function computeMaxSupply(pState, planets) {
  const f = pState.faction;
  const emp = pState.mods.emp;
  if (f.isWraithSupply) {
    // Real Wraith mechanic read dynamically from JSON: base + origin_planet + pop * wraith_colonize + planet items + additive techs, scaled by scalar techs
    let baseSup = (f.supplyLevels[0] && f.supplyLevels[0].maxSupply) || 100;
    baseSup += (f.startPlanetSupplyAdd || 0);
    const popFactor = typeof f.wraithPopSupplyFactor === 'number' ? f.wraithPopSupplyFactor : 0.25;
    const piMap = f.planetItemSupplyMap || {};
    for (const pl of planets) {
      if (pl.owner !== pState.idx) continue;
      baseSup += pl.pop * popFactor;
      for (const pi of pl.planetItems) {
        if (piMap[pi]) baseSup += piMap[pi];
      }
    }
    return Math.round((baseSup + emp.max_supply_add) * (1 + emp.max_supply_scalar));
  }

  let cap = 100;
  for (const lv of f.supplyLevels) {
    if (hasPrereqs(lv.prereqs, pState.techs)) cap = Math.max(cap, lv.maxSupply);
  }
  return Math.round((cap + emp.max_supply_add) * (1 + emp.max_supply_scalar));
}

function computePlanetIncome(pState, pl) {
  const f = pState.faction;
  const emp = pState.mods.emp;
  let cr = 0, m = 0, c = 0;

  if (pl.isHome) {
    cr += f.homeIncome.credits || 0;
    m += f.homeIncome.metal || 0;
    c += f.homeIncome.crystal || 0;
  }

  const pt = f.planetTypes[pl.type] || f.planetTypes.terran || Object.values(f.planetTypes)[0];
  if (pt) {
    const cLv = pt.commerce[Math.min(pl.commLv, pt.commerce.length - 1)] || {};
    cr += (cLv.credits_income_rate || 0) + (cLv.credits_income_rate_per_population || 0) * pl.pop;
    const mLv = pt.mining[Math.min(pl.mineLv, pt.mining.length - 1)] || {};
    m += (mLv.metal_income_rate || 0) + (mLv.metal_income_rate_per_population || 0) * pl.pop;
    c += (mLv.crystal_income_rate || 0) + (mLv.crystal_income_rate_per_population || 0) * pl.pop;
  }

  // Orbital extractors
  m += pl.metalExt * (f.asteroidRates.metal || 0.3);
  c += pl.crysExt * (f.asteroidRates.crystal || 0.3);

  // Trade ports
  const tradePorts = pl.structures.filter(s => s.role === 'trade_port').length;
  if (tradePorts > 0) {
    cr += tradePorts * (f.tradeRates.credits || 1.2) * (1 + emp.trade_credits_income_rate);
    m += tradePorts * (f.tradeRates.metal || 0.6) * 0.5 * (1 + emp.trade_metal_income_rate);
    c += tradePorts * (f.tradeRates.crystal || 0.6) * 0.5 * (1 + emp.trade_crystal_income_rate);
  }

  // Starting planet components (e.g. Wraith Origin Planet +10 cr/s, Goa'uld Temple)
  if (pl.isHome) {
    for (const comp of f.startPlanetComps) {
      for (const pm of (comp.planetMods || [])) {
        const val = Array.isArray(pm.values) ? (pm.values[0] || 0) : (pm.value || 0);
        if (/credit.*income/i.test(pm.modifier_type) && pm.value_behavior !== 'scalar') cr += val;
        if (/metal.*income/i.test(pm.modifier_type) && pm.value_behavior !== 'scalar') m += val;
        if (/crystal.*income/i.test(pm.modifier_type) && pm.value_behavior !== 'scalar') c += val;
      }
    }
  }

  // Planet items bonus
  if (pl.planetItems.length > 0) {
    cr *= (1 + 0.08 * pl.planetItems.length);
    m *= (1 + 0.08 * pl.planetItems.length);
    c *= (1 + 0.08 * pl.planetItems.length);
  }

  // Apply research economy scalars
  cr *= (1 + emp.credits_income_rate);
  m *= (1 + emp.metal_income_rate);
  c *= (1 + emp.crystal_income_rate);

  return { cr, m, c };
}

function buildMilitiaUnits(supplyBudget, rng) {
  // Neutral militia defense fleet (balanced frigate/cruiser mix proportional to planet tier)
  const units = [];
  let rem = supplyBudget;
  while (rem >= 8) {
    const isCruiser = rem >= 22 && rng() < 0.4;
    const sup = isCruiser ? 18 : 8;
    const maxHull = isCruiser ? 1800 : 850;
    const maxArmor = isCruiser ? 900 : 400;
    const maxShield = isCruiser ? 1100 : 450;
    units.push({
      uid: isCruiser ? 'militia_cruiser' : 'militia_frigate',
      role: isCruiser ? 'cruiser' : 'frigate',
      kind: isCruiser ? 'cruiser' : 'frigate',
      durability: isCruiser ? 220 : 100,
      isStructure: false, isInhibitor: false, isRepairBay: false,
      supply: sup, level: 1, side: 1, x: 10800,
      speed: 750, hyperCharge: 10,
      hull: maxHull, maxHull, armor: maxArmor, maxArmor, armorStr: 150,
      shield: maxShield, maxShield,
      hullRegen: 1, armorRegen: 0.5, shieldRegen: 2,
      burstPct: 0, burstCd: 30, burstCdLeft: 0,
      weapons: [{ dps: isCruiser ? 22 : 11, pen: 220, range: 5500, bypass: 0, isMissile: false, isDrone: false, isPD: false, validTargets: null }],
      maxRange: 5500, rangeIndex: 5500, pdDps: isCruiser ? 4 : 1, bombDps: 0, totalEstDps: isCruiser ? 22 : 11,
      squadrons: [], am: 0, maxAm: 0, amRegen: 0, abilities: [],
      dpsBuffMult: 1, dpsBuffTimer: 0, jamDebuffMult: 1, jamDebuffTimer: 0,
      retreating: false, retreatTimer: 0, alive: true, escaped: false,
      dmgDealt: 0, scDmgDealt: 0, abDmgDealt: 0, abHealDone: 0
    });
    rem -= sup;
  }
  return units;
}

function getStructureByRole(factionData, role) {
  return Object.values(factionData.units).find(u => u.role === role) || null;
}

function getUsedSupply(pState) {
  let s = pState.faction.extraSupply || 0;
  for (const sh of pState.fleet) s += sh.supply;
  for (const q of pState.shipQueue) s += q.supply;
  return s;
}

function canBuildLimitedUnit(pState, unitDef) {
  const limits = pState.faction.globalLimits;
  for (const tag of unitDef.tags) {
    if (limits[tag] !== undefined) {
      let count = 0;
      for (const sh of pState.fleet) if (pState.faction.units[sh.uid].tags.includes(tag)) count++;
      for (const q of pState.shipQueue) if (pState.faction.units[q.uid].tags.includes(tag)) count++;
      if (count >= limits[tag]) return false;
    }
  }
  return true;
}

function getDoctrineWeights(doctrine) {
  switch (doctrine) {
    case 'rush':          return { ecoShare: 0.25, labRamp: 0.65, shipAggro: 1.4, carrierBias: 0.9, fortressBias: 0.5, attackThresh: 1.15, titanMinTime: 2400 };
    case 'tech_boom':     return { ecoShare: 0.50, labRamp: 1.35, shipAggro: 0.85, carrierBias: 1.0, fortressBias: 1.0, attackThresh: 1.32, titanMinTime: 1650 };
    case 'carrier_swarm': return { ecoShare: 0.35, labRamp: 1.0, shipAggro: 1.05, carrierBias: 2.0, fortressBias: 0.9, attackThresh: 1.22, titanMinTime: 1950 };
    case 'fortress':      return { ecoShare: 0.42, labRamp: 1.1, shipAggro: 0.8, carrierBias: 1.0, fortressBias: 2.2, attackThresh: 1.38, titanMinTime: 1850 };
    default:              return { ecoShare: 0.38, labRamp: 1.0, shipAggro: 1.0, carrierBias: 1.1, fortressBias: 1.0, attackThresh: 1.24, titanMinTime: 1900 };
  }
}

function scoreUnitForBuild(unitDef, pState, dw, timeSec, rng) {
  if (!['corvette', 'frigate', 'cruiser', 'superheavy', 'capital', 'titan'].includes(unitDef.role)) return -1;
  if (unitDef.isScout || unitDef.isColonyShip) return -1;
  if (unitDef.totalBaseDps + unitDef.squadCap * 25 + unitDef.abilities.length * 10 <= 0) return -1;
  if (!hasPrereqs(unitDef.prereqs, pState.techs)) return -1;
  if (!canBuildLimitedUnit(pState, unitDef)) return -1;

  // Check factory requirement
  if (unitDef.role === 'titan' && !pState.hasTitanFactory) return -1;
  if (unitDef.role === 'capital' && !pState.hasCapFactory) return -1;
  if (!['titan', 'capital'].includes(unitDef.role) && !pState.hasFrigFactory) return -1;

  const lv0 = unitDef.levels[0];
  const ehp = lv0.hull + lv0.armor + lv0.shield;
  const estDps = activeDps(unitDef, pState.techs) + unitDef.squadCap * 32 + unitDef.abilities.length * 12;
  const sup = Math.max(1, unitDef.supply);
  const eqCost = unitDef.price.credits + unitDef.price.metal * 2.5 + unitDef.price.crystal * 3.5 + 1;

  // Base combat value per supply & cost
  let score = (estDps / sup) * 1.4 + (ehp / sup) * 0.004 + (estDps / (eqCost / 1000)) * 0.15;

  // Phase & composition shaping
  if (unitDef.role === 'titan') score *= (timeSec >= dw.titanMinTime ? 4.5 : 0.1);
  else if (unitDef.role === 'capital') {
    const capSup = pState.fleet.filter(s => s.role === 'capital').reduce((a, b) => a + b.supply, 0);
    const totalSup = Math.max(1, getUsedSupply(pState));
    score *= (capSup / totalSup < 0.42 ? 1.85 : 0.75);
    if (unitDef.isHero) score *= 1.3;
  } else if (unitDef.role === 'superheavy') {
    score *= (timeSec > 900 ? 1.45 : 0.9);
  } else if (unitDef.role === 'cruiser') {
    score *= (timeSec > 450 ? 1.25 : 0.95);
  } else if (unitDef.role === 'corvette' || unitDef.role === 'frigate') {
    score *= (timeSec < 900 ? 1.35 * dw.shipAggro : 0.65);
  }

  if (unitDef.squadCap >= 2) score *= dw.carrierBias;
  // Ensure fleets include enough real planet-bombing ships (~60 bomb DPS to capture planets cleanly)
  if (unitDef.totalBombDps > 0 && timeSec > 300) {
    let curBomb = 0;
    for (const sh of pState.fleet) curBomb += (pState.faction.units[sh.uid].totalBombDps || 0);
    if (curBomb < 60) score *= 1.55;
  }
  // Slight stochastic variety so AI explores full roster across thousands of runs
  score *= (0.85 + rng() * 0.30);
  return score;
}

function computeMaxUnlockedTier(points, tierThresholds) {
  let maxT = -1;
  for (let i = 0; i < tierThresholds.length; i++) {
    if (points >= tierThresholds[i]) maxT = i;
  }
  return maxT;
}

function pickNextResearch(pState, dw, timeSec, rng) {
  const f = pState.faction;
  const maxCivTier = computeMaxUnlockedTier(pState.civLabs, f.researchTiers.civilian);
  const maxMilTier = computeMaxUnlockedTier(pState.milLabs, f.researchTiers.military);

  const efDef = getStructureByRole(f, 'exotic_factory');
  const efPrereqs = efDef ? (efDef.prereqs || []).flat() : [];
  const candidates = [];
  for (const rs of Object.values(f.research)) {
    if (pState.techs.has(rs.id)) continue;
    if (pState.researchQueue.some(q => q.id === rs.id)) continue;
    const maxT = rs.domain === 'civilian' ? maxCivTier : maxMilTier;
    if (rs.tier > maxT) continue;
    if (!hasPrereqs(rs.prereqs, pState.techs)) continue;

    // Slight preference for newly unlocked higher tiers + critical strategic techs
    let priority = 8 + rs.tier * 1.6;
    if (pState.exoticFactories === 0 && timeSec >= 180 && efPrereqs.includes(rs.id)) priority += 20;
    if (f.aiResearchPriorities.includes(rs.id)) priority += 6;
    if (f.ultimateChain && f.ultimateChain.includes(rs.id) && timeSec > dw.titanMinTime - 900) priority += 16;
    if (f.titanChain && f.titanChain.includes(rs.id) && timeSec > dw.titanMinTime - 1000) priority += 12;
    if (/max_supply|fleet_supply|supply_cap/i.test(rs.id)) {
      const supRatio = getUsedSupply(pState) / Math.max(1, pState.maxSupply);
      priority += supRatio > 0.62 ? 16 : 6;
    }
    if (/titan/i.test(rs.id) && timeSec > dw.titanMinTime - 700) priority += 18;
    if (/starbase/i.test(rs.id) && timeSec > 600) priority += 7 * dw.fortressBias;
    if (/unlock_ship|unlock_unit|unlock_orbital|capital|cruiser|battlecruiser|battleship|mothership|hiveship/i.test(rs.id)) priority += 6;
    if (rs.weaponMods.length > 0 || rs.unitMods.length > 0) priority += 4.5 * dw.shipAggro;
    if (rs.planetMods.length > 0 || rs.empireMods.length > 0) priority += 4 * dw.ecoShare * 2;
    priority += rng() * 3.0;
    candidates.push({ rs, priority });
  }
  candidates.sort((a, b) => b.priority - a.priority);
  // Pick the highest-priority affordable tech among top 24 so exotic-locked T4 techs never stall the tree
  for (let i = 0; i < Math.min(24, candidates.length); i++) {
    const c = candidates[i].rs;
    if (canAfford(pState, c.price, c.exotics)) return c;
  }
  return null;
}

function getShipItemBonus(pState, unitDef) {
  if (!unitDef.itemSlots || unitDef.itemSlots <= 0) return null;
  const unlocked = pState.faction.shipItems.filter(it => hasPrereqs(it.prereqs, pState.techs));
  if (!unlocked.length) return null;
  const slots = Math.min(unitDef.itemSlots, unlocked.length, pState.equippedItemTier);
  if (slots <= 0) return null;
  // Realistic aggregate combat value of equipped ship components (parsed from real item modifiers)
  let hullMult = 0, armorMult = 0, shieldMult = 0, armorStr = 0, dmgMult = 0;
  for (let i = 0; i < slots; i++) {
    const it = unlocked[i % unlocked.length];
    for (const m of it.unitMods) {
      if (m.modifier_type === 'max_hull_points' && m.value_behavior === 'scalar') hullMult += Math.min(0.2, m.value || 0);
      if (m.modifier_type === 'max_armor_points' && m.value_behavior === 'scalar') armorMult += Math.min(0.2, m.value || 0);
      if (m.modifier_type === 'max_shield_points' && m.value_behavior === 'scalar') shieldMult += Math.min(0.2, m.value || 0);
      if (m.modifier_type === 'armor_strength') armorStr += Math.min(30, m.value || 0);
    }
    for (const m of it.weaponMods) {
      if (m.modifier_type === 'damage' && m.value_behavior === 'scalar') dmgMult += Math.min(0.15, m.value || 0);
    }
    // Baseline floor for utility/active components not captured in raw scalar fields
    if (hullMult + shieldMult + dmgMult === 0) { hullMult += 0.04; shieldMult += 0.04; }
  }
  return { hullMult: Math.min(0.45, hullMult), armorMult: Math.min(0.45, armorMult), shieldMult: Math.min(0.45, shieldMult), armorStr: Math.min(60, armorStr), dmgMult: Math.min(0.35, dmgMult) };
}

function sumEstTagMod(modMap, entityTags, key) {
  let total = (modMap.ALL && modMap.ALL[key]) || 0;
  let bestSpecific = 0;
  for (const t of (entityTags || [])) {
    const v = modMap[t] && modMap[t][key];
    if (v && v > bestSpecific) bestSpecific = v;
  }
  return total + bestSpecific;
}

function estimateFleetStrength(fleet, factionData, mods) {
  let str = 0;
  for (const sh of fleet) {
    const u = factionData.units[sh.uid];
    if (!u) continue;
    const lv = u.levels[Math.min(sh.level - 1, u.levels.length - 1)];
    const hp = lv.hull * (1 + sumEstTagMod(mods.unitByTag, u.tags, 'max_hull_points'))
      + lv.armor * (1 + sumEstTagMod(mods.unitByTag, u.tags, 'max_armor_points'))
      + lv.shield * (1 + sumEstTagMod(mods.unitByTag, u.tags, 'max_shield_points'));
    let gunDps = 0;
    for (const w of (u.weapons || [])) {
      if (w.isPD || w.isBomb) continue;
      const wMult = 1 + sumEstTagMod(mods.wpnByTag, w.tags, 'damage');
      gunDps += (w.dps || 0) * wMult;
    }
    const dps = (gunDps > 0 ? gunDps : u.totalBaseDps) + u.squadCap * 32 + u.abilities.length * 10;
    str += Math.sqrt(Math.max(1, hp) * Math.max(5, dps));
  }
  return str;
}

/**
 * Simulates a complete match from t=0 to maxTimeSec (default 5400s = 90 min).
 * Supports 1v1 or N-player FFA with randomized map, economy bias, militia, markets, raids, and AI doctrines.
 */
export function simulateFullMatch(gameData, factionIds, opts = {}) {
  const seed = opts.seed || 12345;
  const rng = createRng(seed);
  const orderRng = createRng(seed ^ 0x3945c4ad);
  const shuffleOrder = arr => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(orderRng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  const mapSize = normalizeMapSize(opts.mapSize || MAP_SIZES[Math.floor(rng() * MAP_SIZES.length)]);
  const maxTimeSec = opts.maxTimeSec || (['100p', '150p', '200p'].includes(mapSize) ? 7200 : 5400); // 120m on 100-200p maps, 90m otherwise
  const ecoBiases = ['balanced', 'metal_rich', 'crystal_rich', 'commerce_rich'];
  const ecoBias = opts.ecoBias || ecoBiases[Math.floor(rng() * ecoBiases.length)];
  const militiaMult = opts.militiaMult || (0.8 + rng() * 0.45);
  const marketsEnabled = opts.marketsEnabled !== false;
  const raidsEnabled = opts.raidsEnabled !== false;

  const planets = factionIds.length === 2
    ? generateSymmetric1v1Map(mapSize, rng, ecoBias, militiaMult)
    : generateFfaMap(factionIds.length, rng, ecoBias, militiaMult, mapSize);

  const players = factionIds.map((fId, idx) => {
    const faction = gameData.factions[fId];
    const doctrine = (opts.doctrines && opts.doctrines[idx]) || DOCTRINES[Math.floor(rng() * DOCTRINES.length)];
    const homePl = planets.find(p => p.homeOf === idx);
    if (faction.initial) {
      Object.assign(homePl, faction.initial);
      homePl.popCap = Math.max(homePl.popCap, homePl.pop);
    }
    const pState = {
      idx,
      factionId: fId,
      faction,
      doctrine,
      alive: true,
      homePlanetId: homePl.id,
      credits: faction.startAssets.credits,
      metal: faction.startAssets.metal,
      crystal: faction.startAssets.crystal,
      exotics: faction.initExo
        ? { defense: 0, offense: 0, utility: 0, economic: 0, ultimate: 0, ...faction.initExo }
        : { defense: 1, offense: 1, utility: 1, economic: 1, ultimate: 0 },
      techs: new Set(faction.starterTech || []),
      mods: null,
      researchQueue: [],
      exoticQueue: [],
      shipQueue: [],
      fleet: [], // [{ uid, role, supply, level, xp }]
      fleetPlanetId: homePl.id,
      travelTarget: -1,
      travelEta: 0,
      travelCarry: 0,
      civLabs: 0,
      milLabs: 0,
      hasFrigFactory: false,
      hasCapFactory: false,
      hasTitanFactory: false,
      exoticFactories: 0,
      mobileOrdered: 0,
      mobileInstalled: false,
      maxSupply: 120,
      equippedItemTier: 0,
      // Telemetry
      totalDamageDealt: 0,
      totalScDamage: 0,
      totalAbDamage: 0,
      totalAbHeal: 0,
      supplyKilled: 0,
      supplyLost: 0,
      battlesWon: 0,
      battlesLost: 0,
      titanBuiltAt: -1,
      starbasesBuilt: 0,
      maxTechTierReached: 0,
      peakPlanets: 1,
      peakMaxSupply: 120,
      eliminatedAt: -1
    };
    pState.mods = computeFactionModifiers(faction, pState.techs);
    pState.maxSupply = computeMaxSupply(pState, planets);
    pState.peakMaxSupply = pState.maxSupply;

    // Spawn starting structures, instant starting ships & delayed arrivals (hyperspace / free capital build)
    for (const st of (faction.startStructures || [])) {
      homePl.structures.push({ uid: st.uid, role: st.role });
      if (st.role === 'frigate_factory') pState.hasFrigFactory = true;
      if (st.role === 'capital_factory') pState.hasCapFactory = true;
      if (st.role === 'civ_lab') pState.civLabs++;
      if (st.role === 'mil_lab') pState.milLabs++;
    }
    for (const suId of faction.startCapUnits) {
      const u = faction.units[suId];
      if (u) pState.fleet.push({ uid: suId, role: u.role, supply: u.supply, level: 1, xp: 0 });
    }
    for (const arr of (faction.arrivals || [])) {
      const u = faction.units[arr.uid];
      if (u) pState.shipQueue.push({ uid: u.id, role: u.role, supply: u.supply, rem: arr.rem, initial: true });
    }
    return pState;
  });

  let winnerIdx = -1;
  let winReason = 'timeout_score';
  let endTime = maxTimeSec;

  const DT = 10; // 10-second strategic ticks

  for (let t = DT; t <= maxTimeSec; t += DT) {
    const alivePlayers = players.filter(p => p.alive);
    if (alivePlayers.length <= 1) {
      winnerIdx = alivePlayers.length === 1 ? alivePlayers[0].idx : -1;
      winReason = 'elimination';
      endTime = t;
      break;
    }
    // Shuffle player turn order deterministically each tick to eliminate seat-order bias
    shuffleOrder(alivePlayers);

    // 1. Economy, population growth, queues & AI macro decisions for each alive player
    for (const p of alivePlayers) {
      const f = p.faction;
      const dw = getDoctrineWeights(p.doctrine);
      const myPlanets = planets.filter(pl => pl.owner === p.idx);
      const homeOff = myPlanets.findIndex(q => q.id >= p.homePlanetId);
      if (homeOff > 0) myPlanets.push(...myPlanets.splice(0, homeOff));
      if (myPlanets.length === 0 || !planets[p.homePlanetId] || planets[p.homePlanetId].owner !== p.idx) {
        // Home planet lost -> eliminated! (standard Sins II Home Planet Victory!)
        p.alive = false;
        p.eliminatedAt = t;
        continue;
      }
      if (myPlanets.length > p.peakPlanets) p.peakPlanets = myPlanets.length;

      // Income & Planet growth
      let crInc = 0, mInc = 0, cInc = 0;
      for (const pl of myPlanets) {
        if (pl.pop < pl.popCap) pl.pop = Math.min(pl.popCap, pl.pop + 0.35 * DT);
        if (pl.hp < pl.maxHp) pl.hp = Math.min(pl.maxHp, pl.hp + 4 * DT);
        const inc = computePlanetIncome(p, pl);
        crInc += inc.cr; mInc += inc.m; cInc += inc.c;
      }
      p.credits += crInc * DT;
      p.metal += mInc * DT;
      p.crystal += cInc * DT;

      // NPC Market rebalancing (rebalance excess resources every 40s at realistic market rates)
      if (marketsEnabled && t % 40 === 0) {
        if (p.metal > 1200 && p.credits < 800) { p.metal -= 300; p.credits += 450; }
        if (p.crystal > 1200 && p.credits < 800) { p.crystal -= 300; p.credits += 450; }
        if (p.credits > 2400 && p.metal < 350) { p.credits -= 900; p.metal += 300; }
        if (p.credits > 2400 && p.crystal < 350) { p.credits -= 900; p.crystal += 300; }
      }

      // Advance Research Queue
      for (let i = p.researchQueue.length - 1; i >= 0; i--) {
        const q = p.researchQueue[i];
        const rate = 1 + (q.domain === 'civilian' ? p.mods.emp.civilian_research_rate : p.mods.emp.military_research_rate);
        q.rem -= DT * rate;
        if (q.rem <= 0) {
          p.techs.add(q.id);
          if (f.ultimateTech && q.id === f.ultimateTech && f.freeUltimate > 0) {
            p.exotics.ultimate = (p.exotics.ultimate || 0) + f.freeUltimate;
          }
          if (q.tier > p.maxTechTierReached) p.maxTechTierReached = q.tier;
          p.researchQueue.splice(i, 1);
          p.mods = computeFactionModifiers(f, p.techs);
        }
      }
      p.maxSupply = computeMaxSupply(p, planets);
      if (p.maxSupply > p.peakMaxSupply) p.peakMaxSupply = p.maxSupply;

      // Advance Exotic Queue
      for (let i = p.exoticQueue.length - 1; i >= 0; i--) {
        const q = p.exoticQueue[i];
        q.rem -= DT * Math.max(1, p.exoticFactories);
        if (q.rem <= 0) {
          p.exotics[q.type] = (p.exotics[q.type] || 0) + 1;
          p.exoticQueue.splice(i, 1);
        }
      }

      // Advance Ship Production Queue
      const shipBuildSpeed = Math.min(5, 1 + 0.35 * Math.max(0, myPlanets.length - 1));
      for (let i = p.shipQueue.length - 1; i >= 0; i--) {
        const q = p.shipQueue[i];
        q.rem -= DT * (q.initial ? 1 : shipBuildSpeed);
        if (q.rem <= 0) {
          p.fleet.push({ uid: q.uid, role: q.role, supply: q.supply, level: 1, xp: 0 });
          if (q.role === 'titan' && p.titanBuiltAt < 0) p.titanBuiltAt = t;
          p.shipQueue.splice(i, 1);
        }
      }

      // === AI MACRO SPENDING ===
      // (a) Core factories first (Frigate -> Capital -> Exotic -> Titan)
      if (!p.hasFrigFactory) {
        const ff = getStructureByRole(f, 'frigate_factory');
        if (ff && canAfford(p, ff.price)) {
          spend(p, ff.price);
          planets[p.homePlanetId].structures.push({ uid: ff.id, role: 'frigate_factory' });
          p.hasFrigFactory = true;
        }
      }
      if (!p.hasCapFactory && t >= 60) {
        const cf = getStructureByRole(f, 'capital_factory');
        if (cf && canAfford(p, cf.price)) {
          spend(p, cf.price);
          planets[p.homePlanetId].structures.push({ uid: cf.id, role: 'capital_factory' });
          p.hasCapFactory = true;
        }
      }
      if (p.exoticFactories < (t > 1200 ? 2 : 1) && t >= 240) {
        const ef = getStructureByRole(f, 'exotic_factory');
        if (ef && hasPrereqs(ef.prereqs, p.techs) && canAfford(p, ef.price)) {
          spend(p, ef.price);
          planets[p.homePlanetId].structures.push({ uid: ef.id, role: 'exotic_factory' });
          p.exoticFactories++;
        }
      }
      if (!p.hasTitanFactory && t >= dw.titanMinTime - 300) {
        const tf = getStructureByRole(f, 'titan_factory');
        if (tf && hasPrereqs(tf.prereqs, p.techs) && canAfford(p, tf.price, tf.exotics)) {
          spend(p, tf.price, tf.exotics);
          planets[p.homePlanetId].structures.push({ uid: tf.id, role: 'titan_factory' });
          p.hasTitanFactory = true;
        }
      }

      // (b) Build orbital extractors & planet track upgrades (scales cleanly on massive 200-planet maps)
      const fleetFillRatio = getUsedSupply(p) / Math.max(1, p.maxSupply);
      const ecoBudgetScale = fleetFillRatio < 0.55 ? 0.35 : 1.0;
      let ecoActions = 0;
      const maxEcoActions = fleetFillRatio < 0.55 ? 1 : Math.min(8, 2 + Math.floor(myPlanets.length / 4));
      for (const pl of myPlanets) {
        if (ecoActions >= maxEcoActions) break;
        if (pl.metalExt < pl.metalAst && canAfford(p, { credits: 200, metal: 0, crystal: 0 })) {
          spend(p, { credits: 200, metal: 0, crystal: 0 }); pl.metalExt++; ecoActions++; continue;
        }
        if (pl.crysExt < pl.crysAst && canAfford(p, { credits: 200, metal: 0, crystal: 0 })) {
          spend(p, { credits: 200, metal: 0, crystal: 0 }); pl.crysExt++; ecoActions++; continue;
        }
        if (rng() < dw.ecoShare * 0.25 * ecoBudgetScale) {
          if (pl.commLv < 4 && canAfford(p, { credits: 350 + pl.commLv * 250, metal: 80, crystal: 40 })) {
            spend(p, { credits: 350 + pl.commLv * 250, metal: 80, crystal: 40 }); pl.commLv++; ecoActions++;
          } else if (pl.mineLv < 3 && canAfford(p, { credits: 300 + pl.mineLv * 220, metal: 60, crystal: 60 })) {
            spend(p, { credits: 300 + pl.mineLv * 220, metal: 60, crystal: 60 }); pl.mineLv++; ecoActions++;
          } else if (pl.planetItems.length < 2 && t > 480 && f.planetItems.length > 0 && canAfford(p, { credits: 600, metal: 150, crystal: 150 })) {
            const availPi = f.planetItems.filter(pi => hasPrereqs(pi.prereqs, p.techs) && !pl.planetItems.includes(pi.id));
            if (availPi.length) {
              spend(p, { credits: 600, metal: 150, crystal: 150 });
              pl.planetItems.push(availPi[Math.floor(rng() * availPi.length)].id);
              ecoActions++;
            }
          }
        }
      }

      // (c) Build Civilian & Military Labs using real faction lab costs & tier curves!
      // Orbital labs + planet research tracks scale with empire size (up to ~3.5 research pts per owned planet)
      const milMaxNeeded = f.researchTiers.military[f.researchTiers.military.length - 1] || 25;
      const civMaxNeeded = f.researchTiers.civilian[f.researchTiers.civilian.length - 1] || 25;
      const empireLabCap = Math.max(4, Math.floor(myPlanets.length * 3.5));
      const timeLabTarget = Math.max(1, Math.floor((t / 130) * dw.labRamp));
      const desiredMil = Math.min(milMaxNeeded, empireLabCap, timeLabTarget);
      const desiredCiv = Math.min(civMaxNeeded, empireLabCap, Math.ceil(timeLabTarget * 0.9));

      const milLabDef = getStructureByRole(f, 'mil_lab');
      const civLabDef = getStructureByRole(f, 'civ_lab');
      const milLabPrice = (milLabDef && milLabDef.price) || { credits: 350, metal: 100, crystal: 100 };
      const civLabPrice = (civLabDef && civLabDef.price) || { credits: 350, metal: 100, crystal: 100 };

      if (p.milLabs < desiredMil && canAfford(p, milLabPrice)) {
        spend(p, milLabPrice); p.milLabs++;
      }
      if (p.civLabs < desiredCiv && canAfford(p, civLabPrice)) {
        spend(p, civLabPrice); p.civLabs++;
      }

      // (d) Queue Trade Ports on interior planets
      if (t > 360 && rng() < 0.15 * dw.ecoShare) {
        const tp = getStructureByRole(f, 'trade_port');
        if (tp && hasPrereqs(tp.prereqs, p.techs) && canAfford(p, tp.price)) {
          const pl = myPlanets[Math.floor(rng() * myPlanets.length)];
          if (pl.structures.filter(s => s.role === 'trade_port').length < 1) {
            spend(p, tp.price);
            pl.structures.push({ uid: tp.id, role: 'trade_port' });
          }
        }
      }

      // (e) Queue Research (up to 2 concurrent: 1 civ + 1 mil)
      if (p.researchQueue.length < 2) {
        const nextRs = pickNextResearch(p, dw, t, rng);
        if (nextRs && canAfford(p, nextRs.price, nextRs.exotics)) {
          spend(p, nextRs.price, nextRs.exotics);
          p.researchQueue.push({ id: nextRs.id, domain: nextRs.domain, tier: nextRs.tier, rem: nextRs.time });
        }
      }

      // (f) Queue Exotics when factory exists & pool is low (respecting ultimateTech + Wraith mobile refinery!)
      const hasHiveship = p.fleet.some(s =>
        s.uid === 'wraith_capital_hiveship' ||
        s.uid === 'wraith_cruiser_todd_hive' ||
        s.uid === 'wraith_capital_hiveship_kamikaze'
      );
      if (f.isWraithSupply && p.techs.has('wraith_research_unlock_item_mobile_exotic_factory') && !p.mobileOrdered && hasHiveship && canAfford(p, { credits: 1200, metal: 375, crystal: 250 })) {
        spend(p, { credits: 1200, metal: 375, crystal: 250 });
        p.mobileOrdered = t + 40;
      }
      if (p.mobileOrdered && p.mobileOrdered <= t) p.mobileInstalled = true;
      const hasExoCap = p.exoticFactories > 0 || (f.isWraithSupply && p.mobileInstalled && hasHiveship);
      if (hasExoCap && p.exoticQueue.length < 2) {
        const titDef = getStructureByRole(f, 'titan') || Object.values(f.units).find(u => u.role === 'titan');
        const titEx = (titDef && titDef.exotics) || {};
        const exoTypes = t > dw.titanMinTime - 700
          ? ['ultimate', 'offense', 'defense', 'utility', 'economic']
          : ['offense', 'defense', 'utility', 'economic'];
        const need = exoTypes.find(et => {
          if (et === 'ultimate' && f.ultimateTech && !p.techs.has(f.ultimateTech)) return false;
          const target = Math.max(et === 'ultimate' ? 4 : 3, (titEx[et] || 0) + 1);
          return (p.exotics[et] || 0) < target;
        });
        if (need && f.exoticsDef[need] && canAfford(p, f.exoticsDef[need].price)) {
          spend(p, f.exoticsDef[need].price);
          p.exoticQueue.push({ type: need, rem: f.exoticsDef[need].time });
        }
      }

      // (g) Upgrade ship component tier on capitals/titans over time
      if (t > 600 && p.equippedItemTier < 4 && canAfford(p, { credits: 650, metal: 180, crystal: 180 })) {
        if (rng() < 0.08) {
          spend(p, { credits: 650, metal: 180, crystal: 180 });
          p.equippedItemTier++;
        }
      }

      // (h) Fortify frontier planets with Defense Turrets, Repair Bays, Jump Inhibitors & Starbases!
      const frontierPlanets = myPlanets.filter(pl => pl.neighbors.some(nid => planets[nid].owner !== p.idx && planets[nid].owner !== -1));
      if (frontierPlanets.length > 0 && rng() < 0.25 * dw.fortressBias) {
        const fpl = frontierPlanets[Math.floor(rng() * frontierPlanets.length)];
        // Starbase first on key chokepoint
        if (!fpl.starbase && t > 720) {
          const sb = getStructureByRole(f, 'starbase');
          if (sb && hasPrereqs(sb.prereqs, p.techs) && canAfford(p, sb.price, sb.exotics)) {
            spend(p, sb.price, sb.exotics);
            fpl.structures.push({ uid: sb.id, role: 'starbase' });
            fpl.starbase = true;
            p.starbasesBuilt++;
          }
        }
        // Defense platforms & repair bay & inhibitor
        const defCount = fpl.structures.filter(s => s.role === 'defense').length;
        if (defCount < Math.round(4 * dw.fortressBias)) {
          const defs = Object.values(f.units).filter(u => u.role === 'defense' && hasPrereqs(u.prereqs, p.techs));
          if (defs.length) {
            const dUnit = defs[Math.floor(rng() * defs.length)];
            if (canAfford(p, dUnit.price, dUnit.exotics)) {
              spend(p, dUnit.price, dUnit.exotics);
              fpl.structures.push({ uid: dUnit.id, role: 'defense' });
            }
          }
        }
        if (!fpl.structures.some(s => s.role === 'repair_bay')) {
          const rb = getStructureByRole(f, 'repair_bay');
          if (rb && hasPrereqs(rb.prereqs, p.techs) && canAfford(p, rb.price)) {
            spend(p, rb.price);
            fpl.structures.push({ uid: rb.id, role: 'repair_bay' });
          }
        }
        if (t > 1200 && !fpl.structures.some(s => s.role === 'inhibitor')) {
          const inh = getStructureByRole(f, 'inhibitor');
          if (inh && hasPrereqs(inh.prereqs, p.techs) && canAfford(p, inh.price)) {
            spend(p, inh.price);
            fpl.structures.push({ uid: inh.id, role: 'inhibitor' });
          }
        }
      }

      // (i) Build Ships up to maxSupply! (Reserve supply/resources for Titan once Titan Factory is ready!)
      const titDefReady = p.hasTitanFactory && p.titanBuiltAt < 0
        ? Object.values(f.units).find(u => u.role === 'titan' && hasPrereqs(u.prereqs, p.techs) && canBuildLimitedUnit(p, u))
        : null;
      const titanReserveSup = (titDefReady && p.maxSupply >= titDefReady.supply + 200) ? titDefReady.supply : 0;

      let buildsThisTick = 0;
      while (buildsThisTick < 3 && p.shipQueue.length < 6) {
        const usedSup = getUsedSupply(p);
        const freeSup = p.maxSupply - usedSup;
        if (freeSup < 6) break;

        // If Titan is ready & affordable, build it immediately!
        if (titDefReady && titDefReady.supply <= freeSup && canAfford(p, titDefReady.price, titDefReady.exotics)) {
          spend(p, titDefReady.price, titDefReady.exotics);
          p.shipQueue.push({ uid: titDefReady.id, role: 'titan', supply: titDefReady.supply, rem: titDefReady.buildTime });
          buildsThisTick++;
          break;
        }
        // Hold supply buffer if saving for Titan and we already have a decent standing fleet
        if (titanReserveSup > 0 && freeSup <= titanReserveSup + 30 && usedSup > 400) break;

        let bestUnit = null, bestScore = -1;
        for (const u of Object.values(f.units)) {
          if (u.supply > freeSup) continue;
          if (!canAfford(p, u.price, u.exotics)) continue;
          const sc = scoreUnitForBuild(u, p, dw, t, rng);
          if (sc > bestScore) { bestScore = sc; bestUnit = u; }
        }
        if (!bestUnit) break;
        spend(p, bestUnit.price, bestUnit.exotics);
        p.shipQueue.push({ uid: bestUnit.id, role: bestUnit.role, supply: bestUnit.supply, rem: bestUnit.buildTime });
        buildsThisTick++;
      }

      // (j) Fleet movement, homeworld defense, neutral expansion & enemy attacks!
      const homeUnderThreat = players.some(ep =>
        ep.alive && ep.idx !== p.idx && (
          ep.travelTarget === p.homePlanetId ||
          planets[p.homePlanetId].neighbors.some(nid => planets[nid].owner === ep.idx)
        )
      );
      if (homeUnderThreat && p.travelEta > 0 && p.travelTarget !== p.homePlanetId && p.fleetPlanetId !== p.homePlanetId) {
        // Emergency recall to defend Homeworld!
        p.travelTarget = p.homePlanetId;
        p.travelEta = Math.min(p.travelEta, 20);
      }

      if (p.travelEta > 0) {
        p.travelEta -= DT;
        if (p.travelEta <= 0) {
          p.travelCarry = Math.min(DT, Math.max(0, -p.travelEta));
          p.travelEta = 0;
          p.fleetPlanetId = p.travelTarget;
          p.travelTarget = -1;
          // Resolve arrival!
          const targetPl = planets[p.fleetPlanetId];
          if (targetPl.owner === -1) {
            // Fight neutral militia & colonize!
            const mil = buildMilitiaUnits(targetPl.militiaSup, rng);
            if (mil.length > 0 && p.fleet.length > 0) {
              const attInst = p.fleet.map(sh => buildCombatUnitInstance(f.units[sh.uid], f, p.mods, sh.level, getShipItemBonus(p, f.units[sh.uid]), 0, 500));
              const res = resolveTacticalBattle(attInst, mil, { rng, allowRetreatB: false });
              applyPostBattleFleetUpdate(p, attInst, res, 0);
              if (res.winner === 0) {
                targetPl.militiaSup = 0;
                targetPl.owner = p.idx;
              } else {
                p.fleetPlanetId = p.homePlanetId;
              }
            } else {
              targetPl.militiaSup = 0;
              targetPl.owner = p.idx;
            }
          } else if (targetPl.owner !== p.idx) {
            // FULL FLEET BATTLE vs ENEMY PLAYER + ORBITAL DEFENSES + STARBASE!
            const defPlayer = players[targetPl.owner];
            const attInst = p.fleet.map(sh => buildCombatUnitInstance(f.units[sh.uid], f, p.mods, sh.level, getShipItemBonus(p, f.units[sh.uid]), 0, 500));
            const defInst = [];
            const defFleetHere = defPlayer && defPlayer.alive && (
              (defPlayer.fleetPlanetId === targetPl.id && defPlayer.travelEta <= 0) ||
              (targetPl.isHome && defPlayer.travelTarget === targetPl.id && defPlayer.travelEta <= 30)
            );
            if (defFleetHere && defPlayer.travelEta > 0) {
              defPlayer.fleetPlanetId = targetPl.id;
              defPlayer.travelTarget = -1;
              defPlayer.travelEta = 0;
            }
            if (defFleetHere) {
              for (const sh of defPlayer.fleet) {
                const uDef = defPlayer.faction.units[sh.uid];
                defInst.push(buildCombatUnitInstance(uDef, defPlayer.faction, defPlayer.mods, sh.level, getShipItemBonus(defPlayer, uDef), 1, 10500));
              }
            }
            for (const st of targetPl.structures) {
              if (['starbase', 'defense', 'inhibitor', 'repair_bay'].includes(st.role)) {
                const sDef = defPlayer.faction.units[st.uid];
                if (sDef) defInst.push(buildCombatUnitInstance(sDef, defPlayer.faction, defPlayer.mods, 1, null, 1, 11300));
              }
            }

            let attackerHolds = true;
            if (defInst.length > 0 && attInst.length > 0) {
              const isDefHome = targetPl.isHome;
              const res = resolveTacticalBattle(attInst, defInst, { rng, allowRetreatA: true, allowRetreatB: !isDefHome });
              applyPostBattleFleetUpdate(p, attInst, res, 0);
              if (defFleetHere) applyPostBattleFleetUpdate(defPlayer, defInst.filter(u => !u.isStructure), res, 1);

              // Update surviving orbital structures on targetPl
              const aliveStructCounts = {};
              for (const su of defInst) if (su.isStructure && su.alive) aliveStructCounts[su.uid] = (aliveStructCounts[su.uid] || 0) + 1;
              targetPl.structures = targetPl.structures.filter(st => {
                if (!['starbase', 'defense', 'inhibitor', 'repair_bay'].includes(st.role)) return true;
                if ((aliveStructCounts[st.uid] || 0) > 0) { aliveStructCounts[st.uid]--; return true; }
                return false;
              });
              targetPl.starbase = targetPl.structures.some(s => s.role === 'starbase');

              attackerHolds = (res.winner === 0);
              if (attackerHolds) { p.battlesWon++; if (defPlayer) defPlayer.battlesLost++; }
              else if (res.winner === 1) { p.battlesLost++; if (defPlayer) defPlayer.battlesWon++; }
            }

            if (attackerHolds && p.fleet.length > 0) {
              // Orbital bombardment using real totalBombDps only (no phantom +12 DPS per non-bombing ship)
              let bombDps = 0;
              for (const sh of p.fleet) bombDps += (f.units[sh.uid].totalBombDps || 0);
              const bombDuration = 90; // realistic uncontested siege window before reinforcements arrive
              targetPl.hp -= bombDps * bombDuration;
              if (targetPl.hp <= 0) {
                targetPl.owner = p.idx;
                targetPl.hp = targetPl.maxHp * 0.4;
                targetPl.structures = [];
                targetPl.starbase = false;
                targetPl.planetItems = [];
                targetPl.commLv = Math.max(0, targetPl.commLv - 1);
                targetPl.mineLv = Math.max(0, targetPl.mineLv - 1);
              } else {
                p.fleetPlanetId = p.homePlanetId;
              }
            } else {
              p.fleetPlanetId = p.homePlanetId;
            }
          }
        }
      } else if (p.fleet.length > 0) {
        // Choose next strategic mission: defend endangered homeworld -> expand neutral -> attack enemy frontier
        const myStr = estimateFleetStrength(p.fleet, f, p.mods);
        const adjNeutral = [];
        const adjEnemy = [];
        for (const pl of myPlanets) {
          for (const nid of pl.neighbors) {
            const np = planets[nid];
            if (np.owner === -1 && !adjNeutral.includes(np)) adjNeutral.push(np);
            else if (np.owner !== p.idx && np.owner !== -1 && !adjEnemy.includes(np)) adjEnemy.push(np);
          }
        }

        // Priority 0: Defend Homeworld if an enemy is inbound or directly adjacent to Homeworld
        adjNeutral.sort((a, b) => a.militiaSup - b.militiaSup);
        const enemyInboundHome = players.some(ep => ep.alive && ep.idx !== p.idx && ep.travelTarget === p.homePlanetId);
        if (enemyInboundHome) {
          if (p.fleetPlanetId !== p.homePlanetId) {
            p.travelTarget = p.homePlanetId;
            p.travelEta = 20;
          }
        } else if (adjNeutral.length > 0 && myStr > adjNeutral[0].militiaSup * 17.5) {
          // Priority 1: expand to adjacent neutral planet once fleet comfortably beats militia strength (~16/sup)
          // Realistic Sins II transit = gravity-well crossing/colonization (27s) + phase-lane jump (18s / hSpeed), with sub-tick carry
          p.travelTarget = adjNeutral[0].id;
          const hSpeed = 1 + ((p.mods.unitByTag.ALL && p.mods.unitByTag.ALL.hyperspace_speed) || 0);
          p.travelEta = Math.max(15, (27 + 18 / hSpeed) - (p.travelCarry || 0));
          p.travelCarry = 0;
        } else if (adjEnemy.length > 0 && t > (p.doctrine === 'rush' ? 300 : 600)) {
          // Priority 2: pick weakest adjacent enemy planet and attack if strong enough
          let bestTarget = null, bestRatio = 0;
          for (const ep of adjEnemy) {
            const enemyP = players[ep.owner];
            let defStr = ep.structures.filter(s => s.role === 'defense').length * 140 + (ep.starbase ? 950 : 0) + 80;
            if (enemyP && enemyP.alive && (enemyP.fleetPlanetId === ep.id || ep.isHome)) {
              defStr += estimateFleetStrength(enemyP.fleet, enemyP.faction, enemyP.mods) * (enemyP.fleetPlanetId === ep.id ? 1.0 : 0.65);
            }
            const ratio = myStr / Math.max(1, defStr);
            if (ratio > bestRatio) { bestRatio = ratio; bestTarget = ep; }
          }
          if (bestTarget && bestRatio >= dw.attackThresh) {
            p.travelTarget = bestTarget.id;
            const hSpeed = 1 + ((p.mods.unitByTag.ALL && p.mods.unitByTag.ALL.hyperspace_speed) || 0);
            p.travelEta = Math.max(15, (30 + 20 / hSpeed) - (p.travelCarry || 0));
            p.travelCarry = 0;
          } else if (frontierPlanets.length > 0 && p.fleetPlanetId !== frontierPlanets[0].id) {
            // Stage fleet on frontier chokepoint to defend!
            p.travelTarget = frontierPlanets[0].id;
            p.travelEta = 30;
          }
        }
      }
    }

    // Periodic Pirate / Hostile NPC Raid event (every 12 min after t=15 min on a random player's frontier)
    if (raidsEnabled && t >= 900 && t % 720 === 0) {
      const raidSup = Math.min(280, Math.round(40 + (t / 60) * 3.5));
      for (const p of alivePlayers) {
        const myPls = planets.filter(pl => pl.owner === p.idx);
        if (!myPls.length) continue;
        const targetPl = myPls[Math.floor(rng() * myPls.length)];
        const raidUnits = buildMilitiaUnits(raidSup, rng);
        const defInst = [];
        for (const st of targetPl.structures) {
          if (['starbase', 'defense', 'inhibitor', 'repair_bay'].includes(st.role)) {
            const sDef = p.faction.units[st.uid];
            if (sDef) defInst.push(buildCombatUnitInstance(sDef, p.faction, p.mods, 1, null, 1, 11200));
          }
        }
        const fleetHere = p.fleetPlanetId === targetPl.id && p.travelEta <= 0;
        if (fleetHere) {
          for (const sh of p.fleet) {
            const uDef = p.faction.units[sh.uid];
            defInst.push(buildCombatUnitInstance(uDef, p.faction, p.mods, sh.level, getShipItemBonus(p, uDef), 1, 10500));
          }
        }
        if (defInst.length > 0) {
          const res = resolveTacticalBattle(raidUnits, defInst, { rng, allowRetreatA: false, allowRetreatB: false, maxSeconds: 90 });
          if (fleetHere) applyPostBattleFleetUpdate(p, defInst.filter(u => !u.isStructure), res, 1);
        } else {
          // Unprotected planet loses an extractor
          if (targetPl.metalExt > 0) targetPl.metalExt--;
          else if (targetPl.crysExt > 0) targetPl.crysExt--;
        }
      }
    }
  }

  // Timeout score resolution if no elimination by maxTimeSec
  if (winnerIdx < 0) {
    let bestScore = -1;
    for (const p of players) {
      if (!p.alive) continue;
      const myPls = planets.filter(pl => pl.owner === p.idx).length;
      const fleetSup = getUsedSupply(p);
      const score = myPls * 500 + fleetSup * 2.5 + p.techs.size * 25 + p.supplyKilled * 1.5;
      if (score > bestScore) { bestScore = score; winnerIdx = p.idx; }
    }
  }

  return {
    winnerIdx,
    winnerFaction: winnerIdx >= 0 ? players[winnerIdx].factionId : null,
    winReason,
    durationSec: endTime,
    mapSize,
    nWorlds: planets.length,
    ecoBias,
    players: players.map(p => ({
      idx: p.idx,
      factionId: p.factionId,
      doctrine: p.doctrine,
      alive: p.alive,
      planetsEnd: planets.filter(pl => pl.owner === p.idx).length,
      peakPlanets: p.peakPlanets,
      peakMaxSupply: p.peakMaxSupply,
      techsDone: p.techs.size,
      maxTier: p.maxTechTierReached,
      titanBuiltAt: p.titanBuiltAt,
      starbasesBuilt: p.starbasesBuilt,
      supplyKilled: Math.round(p.supplyKilled),
      supplyLost: Math.round(p.supplyLost),
      battlesWon: p.battlesWon,
      battlesLost: p.battlesLost,
      gunDmg: Math.round(p.totalDamageDealt),
      scDmg: Math.round(p.totalScDamage),
      abDmg: Math.round(p.totalAbDamage),
      abHeal: Math.round(p.totalAbHeal)
    }))
  };
}

function applyPostBattleFleetUpdate(pState, unitInstances, res, side) {
  pState.totalDamageDealt += res.stats.gunDmg[side];
  pState.totalScDamage += res.stats.scDmg[side];
  pState.totalAbDamage += res.stats.abDmg[side];
  pState.totalAbHeal += res.stats.abHeal[side];
  pState.supplyKilled += res.stats.supplyLost[1 - side];
  pState.supplyLost += res.stats.supplyLost[side];

  // Rebuild pState.fleet from surviving instances & grant XP to surviving Capitals/Titans!
  const killedSup = res.stats.supplyLost[1 - side];
  const survivingCaps = unitInstances.filter(u => u.alive && !u.isStructure && (u.role === 'capital' || u.role === 'titan'));
  const xpShare = survivingCaps.length > 0 ? (killedSup * 14) / survivingCaps.length : 0;

  const newFleet = [];
  for (let i = 0; i < unitInstances.length; i++) {
    const inst = unitInstances[i];
    if (!inst.alive || inst.isStructure) continue;
    const orig = pState.fleet[i] || { uid: inst.uid, role: inst.role, supply: inst.supply, level: inst.level, xp: 0 };
    let xp = orig.xp + ((inst.role === 'capital' || inst.role === 'titan') ? xpShare : 0);
    let lv = orig.level;
    while (lv < 10 && xp >= lv * 350) { xp -= lv * 350; lv++; }
    newFleet.push({ uid: inst.uid, role: inst.role, supply: inst.supply, level: lv, xp });
  }
  pState.fleet = newFleet;
}

/**
 * Pure Equal-Supply Tactical Fleet Arena Duel at a given Tech Tier (1, 2, 3, 4)
 * Isolates pure combat efficiency from macro/economic differences!
 */
export function simulateArenaDuel(gameData, fIdA, fIdB, tier, supplyBudget, seed) {
  const rng = createRng(seed);
  const buildFleet = (fId, side) => {
    const f = gameData.factions[fId];
    const techSet = new Set();
    for (const rs of Object.values(f.research)) {
      if (rs.tier <= tier) techSet.add(rs.id);
    }
    const mods = computeFactionModifiers(f, techSet);
    const eligible = Object.values(f.units).filter(u =>
      ['corvette', 'frigate', 'cruiser', 'superheavy', 'capital', 'titan'].includes(u.role) &&
      !u.isScout && !u.isColonyShip &&
      (u.totalBaseDps + u.squadCap * 25 > 0) &&
      hasPrereqs(u.prereqs, techSet)
    );

    // Realistic balanced fleet composition for the tier
    const ships = [];
    let rem = supplyBudget;
    const usedTags = {};
    const addUnit = u => {
      if (u.supply > rem) return false;
      for (const tag of u.tags) {
        if (f.globalLimits[tag] !== undefined && (usedTags[tag] || 0) >= f.globalLimits[tag]) return false;
      }
      for (const tag of u.tags) usedTags[tag] = (usedTags[tag] || 0) + 1;
      const lv = (u.role === 'capital' || u.role === 'titan') ? Math.min(10, 1 + tier * 2) : 1;
      ships.push(buildCombatUnitInstance(u, f, mods, lv, null, side, side === 0 ? 500 : 10500));
      rem -= u.supply;
      return true;
    };

    // Tier 4: include 1 Titan if available
    if (tier >= 4) {
      const titans = eligible.filter(u => u.role === 'titan');
      if (titans.length) addUnit(titans[Math.floor(rng() * titans.length)]);
    }
    // ~35% supply in Capitals
    const caps = eligible.filter(u => u.role === 'capital');
    let capTarget = supplyBudget * (tier >= 3 ? 0.36 : 0.28);
    let tries = 0;
    while (capTarget > 40 && caps.length && tries++ < 25) {
      const u = caps[Math.floor(rng() * caps.length)];
      if (addUnit(u)) capTarget -= u.supply;
    }
    // Fill rest with Superheavy/Cruisers/Frigates/Corvettes weighted by tier
    const lineUnits = eligible.filter(u => ['superheavy', 'cruiser', 'frigate', 'corvette'].includes(u.role));
    tries = 0;
    while (rem >= 10 && lineUnits.length && tries++ < 200) {
      const pool = tier >= 2
        ? lineUnits.filter(u => u.role !== 'corvette' || rng() < 0.25)
        : lineUnits;
      const u = (pool.length ? pool : lineUnits)[Math.floor(rng() * (pool.length ? pool.length : lineUnits.length))];
      addUnit(u);
    }
    return ships;
  };

  const fleetA = buildFleet(fIdA, 0);
  const fleetB = buildFleet(fIdB, 1);
  const res = resolveTacticalBattle(fleetA, fleetB, { rng, allowRetreatA: false, allowRetreatB: false, maxSeconds: 300 });
  return {
    winner: res.winner,
    duration: res.stats.duration,
    supplyLostA: res.stats.supplyLost[0],
    supplyLostB: res.stats.supplyLost[1],
    gunDmgA: res.stats.gunDmg[0], gunDmgB: res.stats.gunDmg[1],
    scDmgA: res.stats.scDmg[0], scDmgB: res.stats.scDmg[1],
    abDmgA: res.stats.abDmg[0], abDmgB: res.stats.abDmg[1],
    abHealA: res.stats.abHeal[0], abHealB: res.stats.abHeal[1]
  };
}
