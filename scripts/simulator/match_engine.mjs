import {
  computeFactionModifiers,
  getUnitModPair,
  getWeaponModPair,
  selectBestShipItems,
  buildCombatUnitInstance,
  resolveTacticalBattle
} from './combat_engine.mjs';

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

function makeBasePlanet(id, owner, isHome, sp) {
  return {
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
    shield: 0,
    maxShield: 0,
    militiaSup: sp.militiaSup,
    neighbors: [],
    structures: [], // [{ uid, role, items: [] }]
    starbase: false,
    planetItems: [] // item ids
  };
}

export function generateSymmetric1v1Map(size, rng, ecoBias, militiaMult) {
  const norm = normalizeMapSize(size);
  const total = MAP_PLANET_COUNTS.v1[norm] || 70;
  const halfCount = Math.floor(total / 2);
  const planets = [];
  const isRingWeb = halfCount >= 20;

  const webRingMap = {
    20:  [3, 7, 9],
    35:  [3, 7, 12, 12],
    50:  [4, 10, 16, 19],
    75:  [4, 10, 18, 22, 20],
    100: [4, 12, 24, 32, 27]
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
      planets.push(makeBasePlanet(side * halfCount + i, i === 0 ? side : -1, i === 0, halfSpecs[i]));
    }
  }

  const link = (a, b) => {
    if (a === b) return;
    if (!planets[a].neighbors.includes(b)) planets[a].neighbors.push(b);
    if (!planets[b].neighbors.includes(a)) planets[b].neighbors.push(a);
  };

  if (isRingWeb) {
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
        const curLen = webRings[r], prevLen = webRings[r - 1];
        const curStart = ringStarts[r], prevStart = ringStarts[r - 1];
        for (let k = 0; k < curLen; k++) {
          const cur = off + curStart + k;
          const par = off + prevStart + Math.floor((k * prevLen) / curLen);
          link(par, cur);
          link(cur, off + curStart + ((k + 1) % curLen));
        }
      }
    }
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
      : (isRingWeb ? (i <= 3 ? 0.65 : (i <= 9 ? 0.90 : 1.12)) : (i === 1 ? 0.65 : 1.05));
    sliceSpecs.push({
      type,
      popCap: prof.popCap,
      metalAst: prof.metalAst,
      crysAst: prof.crysAst,
      militiaSup: i === 0 ? 0 : Math.round(prof.militiaSup * milScale * militiaMult)
    });
  }

  for (let p = 0; p < numPlayers; p++) {
    for (let i = 0; i < perPlayer; i++) {
      planets.push(makeBasePlanet(p * perPlayer + i, i === 0 ? p : -1, i === 0, sliceSpecs[i]));
    }
  }

  const hubStart = planets.length;
  const hubRingCount = Math.min(4, rem);
  const coreCount = Math.max(0, rem - hubRingCount);
  const hubBiome = pickBiome(rng, ecoBias);
  const hubProf = BIOME_PROFILES[hubBiome];
  for (let h = 0; h < hubRingCount; h++) {
    planets.push(makeBasePlanet(hubStart + h, -1, false, {
      type: hubBiome, popCap: hubProf.popCap, metalAst: hubProf.metalAst, crysAst: hubProf.crysAst,
      militiaSup: Math.round(hubProf.militiaSup * 1.15 * militiaMult)
    }));
  }
  const coreStart = planets.length;
  const coreBiome = pickBiome(rng, ecoBias);
  const coreProf = BIOME_PROFILES[coreBiome];
  for (let c = 0; c < coreCount; c++) {
    planets.push(makeBasePlanet(coreStart + c, -1, false, {
      type: coreBiome, popCap: coreProf.popCap, metalAst: coreProf.metalAst, crysAst: coreProf.crysAst,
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
      link(off + 0, off + 1);
      link(off + 0, off + 2);
      for (let i = 3; i < fin; i++) link(off + i - 2, off + i);
      link(off + fin - 2, off + fin);
      link(off + fin - 1, off + fin);
      link(off + fin - 2, nextOff + fin - 1);
      link(off + fin, nextOff + fin);
      if (numPlayers >= 4 && rem === 0) link(off + fin, oppOff + fin);
    }
    if (hubRingCount > 0) link(off + fin, hubStart + (p % hubRingCount));
    for (let c = 0; c < coreCount; c++) link(off + fin, coreStart + c);
  }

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

export function hasPrereqs(prereqs, techSet) {
  if (!prereqs || !prereqs.length) return true;
  return prereqs.some(grp => grp.every(rId => techSet.has(rId)));
}

export function activeDps(u, techs, equippedItemIds = null) {
  let d = 0;
  for (const w of (u.weapons || [])) {
    if (w.isBombing) continue;
    if (w.reqItem && (!equippedItemIds || !equippedItemIds.has(w.reqItem))) continue;
    if (w.gate && !hasPrereqs(w.gate, techs)) continue;
    d += w.baseDps * w.count * (w.isPD ? 0.5 : 1);
  }
  return d;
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

function scalePrice(price, mult) {
  const m = Math.max(0.4, mult);
  return {
    credits: Math.round((price.credits || 0) * m),
    metal: Math.round((price.metal || 0) * m),
    crystal: Math.round((price.crystal || 0) * m)
  };
}

function getPlanetTypeDef(faction, plType) {
  return faction.planetTypes[plType] || faction.planetTypes.terran || Object.values(faction.planetTypes)[0] || null;
}

function syncPlanetTrackCaps(pState, pl) {
  const pt = getPlanetTypeDef(pState.faction, pl.type);
  const emp = pState.mods.emp;
  const prof = BIOME_PROFILES[pl.type] || BIOME_PROFILES.terran;
  const defLv = pt && pt.defense[Math.min(pl.defLv, pt.defense.length - 1)] || {};
  const baseHp = (pl.isHome ? 5000 : prof.baseHp) + (defLv.max_health_points || 0);
  const baseSh = defLv.max_shield_points || 0;
  if (baseHp > pl.maxHp) { pl.hp += (baseHp - pl.maxHp); pl.maxHp = baseHp; }
  if (baseSh > pl.maxShield) { pl.shield += (baseSh - pl.maxShield); pl.maxShield = baseSh; }
  pl.effPopCap = Math.max(pl.pop, Math.round((pl.popCap + emp.pop_max_add) * (1 + emp.pop_max_scalar)));
}

function getPlanetSlots(pState, pl) {
  const pt = getPlanetTypeDef(pState.faction, pl.type);
  const emp = pState.mods.emp;
  const logLv = pt && pt.logistics[Math.min(pl.logLv, pt.logistics.length - 1)] || {};
  const defLv = pt && pt.defense[Math.min(pl.defLv, pt.defense.length - 1)] || {};
  const maxCiv = Math.max(pl.isHome ? 10 : 4, (logLv.max_civilian_structure_slots || 0) + Math.round(emp.civ_slots_add));
  const maxMil = Math.max(pl.isHome ? 8 : 3, (defLv.max_military_structure_slots || 0) + Math.round(emp.mil_slots_add));
  const maxItems = Math.max(1, (logLv.max_planet_component_slots || 2) + Math.round(emp.planet_item_slots_add));
  let usedCiv = 0, usedMil = 0;
  for (const s of pl.structures) {
    const u = pState.faction.units[s.uid];
    const sr = u && u.slotsRequired;
    if (sr && sr.type === 'military') usedMil += sr.count;
    else if (sr && sr.type === 'civilian') usedCiv += sr.count;
    else if (['defense', 'starbase', 'inhibitor', 'repair_bay'].includes(s.role)) usedMil += 1;
    else usedCiv += 1;
  }
  return { maxCiv, maxMil, usedCiv, usedMil, maxItems };
}

function computeMaxSupply(pState, planets) {
  const f = pState.faction;
  const emp = pState.mods.emp;
  if (f.isWraithSupply) {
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

// Accurate scoped economy: separates commerce, mining, extractors, trade, and real planet_components!
function computePlanetIncome(pState, pl) {
  const f = pState.faction;
  const emp = pState.mods.emp;
  let cr = 0, m = 0, c = 0;

  if (pl.isHome) {
    cr += f.homeIncome.credits || 0;
    m += f.homeIncome.metal || 0;
    c += f.homeIncome.crystal || 0;
  }

  // Per-planet component modifiers (real JSON modifiers, no flat +8% hack!)
  let pCrScalar = 0, pMScalar = 0, pCScalar = 0;
  let pCrAdd = 0, pMAdd = 0, pCAdd = 0;
  let extraTradePts = 0;
  const piById = pState.planetItemById;
  for (const piId of pl.planetItems) {
    const it = piById.get(piId);
    if (!it) continue;
    for (const pm of (it.planetMods || [])) {
      const val = pm.value || 0;
      const mt = pm.modifier_type || '';
      if (/credit.*income/i.test(mt)) { if (pm.value_behavior === 'scalar') pCrScalar += val; else pCrAdd += val; }
      else if (/metal.*income/i.test(mt)) { if (pm.value_behavior === 'scalar') pMScalar += val; else pMAdd += val; }
      else if (/crystal.*income/i.test(mt)) { if (pm.value_behavior === 'scalar') pCScalar += val; else pCAdd += val; }
    }
    if (it.tradeCapacity) {
      const ep = it.tradeCapacity.export_points || {};
      extraTradePts += (ep.credits || 0) + (ep.metal || 0) + (ep.crystal || 0) + (it.tradeCapacity.import_points || 0) * 0.5;
    }
  }

  const pt = getPlanetTypeDef(f, pl.type);
  if (pt) {
    const cLv = pt.commerce[Math.min(pl.commLv, pt.commerce.length - 1)] || {};
    cr += (cLv.credits_income_rate || 0) * (1 + emp.commerce_credits_rate + pCrScalar)
        + (cLv.credits_income_rate_per_population || 0) * pl.pop * (1 + emp.commerce_credits_per_pop_rate + pCrScalar);

    const mLv = pt.mining[Math.min(pl.mineLv, pt.mining.length - 1)] || {};
    m += (mLv.metal_income_rate || 0) * (1 + emp.mining_metal_rate + pMScalar)
       + (mLv.metal_income_rate_per_population || 0) * pl.pop * (1 + emp.mining_metal_per_pop_rate + pMScalar);
    c += (mLv.crystal_income_rate || 0) * (1 + emp.mining_crystal_rate + pCScalar)
       + (mLv.crystal_income_rate_per_population || 0) * pl.pop * (1 + emp.mining_crystal_per_pop_rate + pCScalar);
  }

  // Orbital extractors (with dedicated orbital extraction modifiers!)
  m += pl.metalExt * (f.asteroidRates.metal || 0.3) * (1 + emp.orbital_metal_rate + pMScalar);
  c += pl.crysExt * (f.asteroidRates.crystal || 0.3) * (1 + emp.orbital_crystal_rate + pCScalar);

  // Trade ports + planet item trade capacity
  const tradePorts = pl.structures.filter(s => s.role === 'trade_port').length + extraTradePts * 0.35;
  if (tradePorts > 0) {
    cr += tradePorts * (f.tradeRates.credits || 1.2) * (1 + emp.trade_credits_income_rate);
    m += tradePorts * (f.tradeRates.metal || 0.6) * 0.5 * (1 + emp.trade_metal_income_rate);
    c += tradePorts * (f.tradeRates.crystal || 0.6) * 0.5 * (1 + emp.trade_crystal_income_rate);
  }

  // Starting planet components (e.g. Wraith Origin Planet +10 cr/s, Goa'uld Temple)
  if (pl.isHome) {
    for (const comp of f.startPlanetComps) {
      for (const pm of (comp.planetMods || [])) {
        const val = pm.value || 0;
        if (/credit.*income/i.test(pm.modifier_type) && pm.value_behavior !== 'scalar') cr += val;
        if (/metal.*income/i.test(pm.modifier_type) && pm.value_behavior !== 'scalar') m += val;
        if (/crystal.*income/i.test(pm.modifier_type) && pm.value_behavior !== 'scalar') c += val;
      }
    }
  }

  cr += pCrAdd; m += pMAdd; c += pCAdd;
  return { cr: Math.max(0, cr), m: Math.max(0, m), c: Math.max(0, c) };
}

function buildMilitiaUnits(supplyBudget, rng) {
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
      targetType: isCruiser ? 'cruiser' : 'frigate',
      role: isCruiser ? 'cruiser' : 'frigate',
      kind: isCruiser ? 'cruiser' : 'frigate',
      durability: isCruiser ? 220 : 100,
      isStructure: false, isInhibitor: false, isRepairBay: false,
      supply: sup, level: 1, side: 1, x: 10800, y: 0, angle: Math.PI,
      speed: 750, turnSpeed: 0.7, preferBroadside: false, hyperCharge: 10,
      hull: maxHull, maxHull, armor: maxArmor, maxArmor, armorStr: 150,
      shield: maxShield, maxShield,
      hullRegen: 1, armorRegen: 0.5, shieldRegen: 2,
      burstPct: 0, burstCd: 30, burstCdLeft: 0,
      weapons: [{
        id: 'militia_gun', tags: ['energy'], dps: isCruiser ? 22 : 11, pen: 220, range: 5500, bypass: 0,
        damageAffectType: 'hull_and_armor_and_shields', isMissile: false, isDrone: false, isPD: false,
        yawSpan: 360, azimuthRad: 0, yawSpeed: 80, torpHpPerSec: 0, torpSpeed: 0, validTargets: null
      }],
      maxRange: 5500, rangeIndex: 5500, pdDps: isCruiser ? 4 : 1, pdRange: 3500, pdRemaining: isCruiser ? 4 : 1,
      bombDps: 0, totalEstDps: isCruiser ? 22 : 11,
      squadrons: [], am: 0, maxAm: 0, amRegen: 0, abilities: [], passiveAuras: [],
      mitigations: [], augments: [], onDamagedStacker: null, onDeathRestore: null,
      tempBuffs: new Map(),
      effDmgMult: 1, effCdMult: 1, effRngMult: 1, effDmgTakenMult: 1, effArmorStrAdd: 0, effSpeedMult: 1, effEvasion: 0, weaponsDisabled: false,
      retreating: false, retreatTimer: 0, alive: true, escaped: false,
      dmgDealt: 0, scDmgDealt: 0, abDmgDealt: 0, abHealDone: 0, dmgTaken: 0, kills: 0
    });
    rem -= sup;
  }
  return units;
}

function getStructureByRole(factionData, role) {
  return Object.values(factionData.units).find(u => u.role === role) || null;
}

function getAllFleetShips(pState) {
  return pState.defFleet ? [...pState.fleet, ...pState.defFleet] : pState.fleet;
}

function getUsedSupply(pState) {
  let s = pState.extraSupply || 0;
  for (const sh of pState.fleet) s += sh.supply;
  if (pState.defFleet) for (const sh of pState.defFleet) s += sh.supply;
  for (const q of pState.shipQueue) s += q.supply;
  return s;
}

// Checks global AND star limits for ships (and planet limits when planet is given)
function canBuildLimitedUnit(pState, unitDef, planet = null) {
  const gLim = pState.faction.globalLimits || {};
  const sLim = pState.faction.starLimits || {};
  const pLim = pState.faction.planetLimits || {};
  const allShips = getAllFleetShips(pState);

  for (const tag of (unitDef.tags || [])) {
    const cap = gLim[tag] !== undefined ? gLim[tag] : (sLim[tag] !== undefined ? sLim[tag] : undefined);
    if (cap !== undefined) {
      let count = 0;
      for (const sh of allShips) if (pState.faction.units[sh.uid].tags.includes(tag)) count++;
      for (const q of pState.shipQueue) if (pState.faction.units[q.uid].tags.includes(tag)) count++;
      if (count >= cap) return false;
    }
    if (planet && pLim[tag] !== undefined) {
      let pCount = 0;
      for (const st of planet.structures) if (pState.faction.units[st.uid]?.tags.includes(tag)) pCount++;
      if (pCount >= pLim[tag]) return false;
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

// Fixed bug #1: uses exact w.baseDps * w.count, !w.isBombing, unlocked gates, equipped items & research modifiers!
function estimateFleetStrength(fleet, factionData, mods) {
  let str = 0;
  for (const sh of fleet) {
    const u = factionData.units[sh.uid];
    if (!u) continue;
    const lv = u.levels[Math.min((sh.level || 1) - 1, u.levels.length - 1)];
    const hm = getUnitModPair(mods, u, 'max_hull_points');
    const am = getUnitModPair(mods, u, 'max_armor_points');
    const sm = getUnitModPair(mods, u, 'max_shield_points');
    const hp = (lv.hull + hm.add) * (1 + hm.scalar)
      + (lv.armor + am.add) * (1 + am.scalar)
      + (lv.shield + sm.add) * (1 + sm.scalar);
    const eqSet = sh.items && sh.items.length ? new Set(sh.items) : null;
    let gunDps = 0;
    for (const w of (u.weapons || [])) {
      if (w.isBombing) continue;
      if (w.reqItem && (!eqSet || !eqSet.has(w.reqItem))) continue;
      if (w.gate && !hasPrereqs(w.gate, mods.unlocked)) continue;
      const dm = getWeaponModPair(mods, u, w, 'damage');
      const cm = getWeaponModPair(mods, u, w, 'cooldown_duration');
      const eff = (w.baseDps * w.count * Math.max(0.2, 1 + dm.scalar)) / Math.max(0.45, 1 + cm.scalar);
      gunDps += w.isPD ? eff * 0.45 : eff;
    }
    const itemMult = eqSet ? (1 + eqSet.size * 0.08) : 1;
    const dps = (gunDps + u.squadCap * 32 + (u.abilities.length + (u.passiveAbilities?.length || 0)) * 10) * itemMult;
    str += Math.sqrt(Math.max(1, hp * itemMult) * Math.max(5, dps));
  }
  return str;
}

function fleetTransitTime(fleet, factionData, mods, isEnemy) {
  let slowestHyp = 220000;
  let maxCharge = 6;
  const hSpeedMult = Math.max(0.3, 1 + getUnitModPair(mods, { id: '', tags: [], targetType: '' }, 'hyperspace_speed').scalar);
  const hChgMult = Math.max(0.25, 1 + getUnitModPair(mods, { id: '', tags: [], targetType: '' }, 'hyperspace_charge_time').scalar);
  for (const sh of fleet) {
    const u = factionData.units[sh.uid];
    if (!u) continue;
    if (u.hyperSpeed > 0 && u.hyperSpeed < slowestHyp) slowestHyp = u.hyperSpeed;
    if (u.hyperCharge > maxCharge) maxCharge = u.hyperCharge;
  }
  const jumpTime = (155000 / Math.max(60000, slowestHyp)) * (isEnemy ? 20 : 18) / hSpeedMult;
  const chargeTime = maxCharge * hChgMult;
  const wellCross = isEnemy ? 22 : 19;
  return Math.max(12, Math.min(95, wellCross + chargeTime + jumpTime));
}

function scoreUnitForBuild(unitDef, pState, dw, timeSec, rng) {
  if (!['corvette', 'frigate', 'cruiser', 'superheavy', 'capital', 'titan'].includes(unitDef.role)) return -1;
  if (unitDef.isScout || unitDef.isColonyShip) return -1;
  if (unitDef.totalBaseDps + unitDef.squadCap * 25 + unitDef.abilities.length * 10 <= 0) return -1;
  if (!hasPrereqs(unitDef.prereqs, pState.techs)) return -1;
  if (!canBuildLimitedUnit(pState, unitDef)) return -1;

  if (unitDef.role === 'titan' && !pState.hasTitanFactory) return -1;
  if (unitDef.role === 'capital' && !pState.hasCapFactory) return -1;
  if (!['titan', 'capital'].includes(unitDef.role) && !pState.hasFrigFactory) return -1;

  const lv0 = unitDef.levels[0];
  const ehp = lv0.hull + lv0.armor + lv0.shield;
  const estDps = activeDps(unitDef, pState.techs) + unitDef.squadCap * 32 + (unitDef.abilities.length + (unitDef.passiveAbilities?.length || 0)) * 12;
  const sup = Math.max(1, unitDef.supply);
  const eqCost = unitDef.price.credits + unitDef.price.metal * 2.5 + unitDef.price.crystal * 3.5 + 1;

  let score = (estDps / sup) * 1.4 + (ehp / sup) * 0.004 + (estDps / (eqCost / 1000)) * 0.15;

  if (unitDef.role === 'titan') score *= (timeSec >= dw.titanMinTime ? 4.5 : 0.1);
  else if (unitDef.role === 'capital') {
    const capSup = getAllFleetShips(pState).filter(s => s.role === 'capital').reduce((a, b) => a + b.supply, 0);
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
  if (unitDef.totalBombDps > 0 && timeSec > 300) {
    let curBomb = 0;
    for (const sh of getAllFleetShips(pState)) curBomb += (pState.faction.units[sh.uid].totalBombDps || 0);
    if (curBomb < 60) score *= 1.55;
  }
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

function pickNextResearch(pState, dw, timeSec, wantedColonyTechs, rng) {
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

    let priority = 8 + rs.tier * 1.6;
    if (wantedColonyTechs && wantedColonyTechs.has(rs.id)) priority += 22;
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
    if (rs.weaponMods.length > 0 || rs.unitMods.length > 0 || (rs.specialBuffs && rs.specialBuffs.length > 0)) priority += 4.5 * dw.shipAggro;
    if (rs.planetMods.length > 0 || rs.empireMods.length > 0) priority += 4 * dw.ecoShare * 2;
    priority += rng() * 3.0;
    candidates.push({ rs, priority });
  }
  candidates.sort((a, b) => b.priority - a.priority);
  for (let i = 0; i < Math.min(24, candidates.length); i++) {
    const c = candidates[i].rs;
    if (canAfford(pState, c.price, c.exotics)) return c;
  }
  return null;
}

// Recomputes live labs & factory booleans from actual surviving planet structures (labs are now destructible!)
function syncPlayerStructures(pState, myPlanets) {
  let civ = 0, mil = 0, ef = 0, ff = false, cf = false, tf = false;
  for (const pl of myPlanets) {
    for (const s of pl.structures) {
      const u = pState.faction.units[s.uid];
      if (s.role === 'civ_lab') civ += (u?.researchPoints?.civilian || 1);
      else if (s.role === 'mil_lab') mil += (u?.researchPoints?.military || 1);
      else if (s.role === 'exotic_factory') ef++;
      else if (s.role === 'frigate_factory') ff = true;
      else if (s.role === 'capital_factory') cf = true;
      else if (s.role === 'titan_factory') tf = true;
    }
  }
  pState.civLabs = civ;
  pState.milLabs = mil;
  pState.exoticFactories = ef;
  pState.hasFrigFactory = ff;
  pState.hasCapFactory = cf;
  pState.hasTitanFactory = tf;
}

// Equip real ship/titan/starbase components paying real price & exotics
function tryEquipRealComponent(pState, targetUnitObj, unitDef, level = 1) {
  const slotsArr = unitDef.itemSlotsByLevel || [unitDef.itemSlots || 0];
  const maxSlots = slotsArr[Math.min(Math.max(0, level - 1), slotsArr.length - 1)] || unitDef.itemSlots || 0;
  if (maxSlots <= 0) return false;
  const cur = (targetUnitObj.items ??= []);
  if (cur.length >= maxSlots) return false;
  const bestList = selectBestShipItems(pState.faction, unitDef, pState.techs, maxSlots + 4);
  for (const it of bestList) {
    const existingCount = cur.filter(id => id === it.id).length;
    if (existingCount >= (it.maxCount || 1)) continue;
    if (!canAfford(pState, it.price, it.exotics)) continue;
    spend(pState, it.price, it.exotics);
    cur.push(it.id);
    return true;
  }
  return false;
}

function applyPostBattleFleetUpdate(pState, fleetRef, unitInstances, res, side, enemyInstances) {
  pState.totalDamageDealt += res.stats.gunDmg[side];
  pState.totalScDamage += res.stats.scDmg[side];
  pState.totalAbDamage += res.stats.abDmg[side];
  pState.totalAbHeal += res.stats.abHeal[side];
  pState.supplyKilled += res.stats.supplyLost[1 - side];
  pState.supplyLost += res.stats.supplyLost[side];

  // Exact XP from real experience_given_on_death of dead enemies * (1 + xp_gain_scalar)
  let totalXp = 0;
  for (const e of (enemyInstances || [])) {
    if (!e.alive) totalXp += (e.xpGiven || Math.max(15, e.supply * 14));
  }
  totalXp *= (1 + (pState.mods.emp?.xp_gain_scalar || 0));
  const survivingCaps = unitInstances.filter(u => u.alive && !u.isStructure && (u.role === 'capital' || u.role === 'titan'));
  const xpShare = survivingCaps.length > 0 ? totalXp / survivingCaps.length : 0;

  const newFleet = [];
  for (let i = 0; i < unitInstances.length; i++) {
    const inst = unitInstances[i];
    if (!inst.alive || inst.isStructure) continue;
    const orig = fleetRef[i] || { uid: inst.uid, role: inst.role, supply: inst.supply, level: inst.level, xp: 0, items: [] };
    const uDef = pState.faction.units[orig.uid];
    let xp = (orig.xp || 0) + ((inst.role === 'capital' || inst.role === 'titan') ? xpShare : 0);
    let lv = orig.level || 1;
    while (lv < 10) {
      const amLv = uDef && uDef.amLevels[Math.min(lv - 1, uDef.amLevels.length - 1)];
      const need = (amLv && amLv.xpNext > 0) ? amLv.xpNext : lv * 350;
      if (xp < need) break;
      xp -= need;
      lv++;
    }
    newFleet.push({ uid: orig.uid, role: orig.role, supply: orig.supply, level: lv, xp, items: orig.items || [] });
  }
  return newFleet;
}

/**
 * Simulates a complete match from t=0 to maxTimeSec (supports 1v1 or 2..8 player FFA).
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
  const startMode = ['normal', 'quick', 'advanced', 'basic'].includes(opts.startMode) ? opts.startMode : 'normal';
  const mapSize = normalizeMapSize(opts.mapSize || MAP_SIZES[Math.floor(rng() * MAP_SIZES.length)]);
  const maxTimeSec = opts.maxTimeSec || (['100p', '150p', '200p'].includes(mapSize) ? 7200 : 5400);
  const ecoBiases = ['balanced', 'metal_rich', 'crystal_rich', 'commerce_rich'];
  const ecoBias = opts.ecoBias || ecoBiases[Math.floor(rng() * ecoBiases.length)];
  const militiaMult = opts.militiaMult ?? (0.8 + rng() * 0.45);
  const marketsEnabled = opts.marketsEnabled !== false;
  const raidsEnabled = opts.raidsEnabled !== false;
  const multiFleet = opts.multiFleet !== false;
  const useItems = opts.useItems !== false;
  const combatOptsBase = {
    useAbilities: opts.useAbilities !== false,
    useStrikecraft: opts.useStrikecraft !== false,
    useFiringArcs: opts.useFiringArcs !== false
  };
  const recordTimeline = !!opts.recordTimeline;

  const planets = factionIds.length === 2
    ? generateSymmetric1v1Map(mapSize, rng, ecoBias, militiaMult)
    : generateFfaMap(factionIds.length, rng, ecoBias, militiaMult, mapSize);

  const players = factionIds.map((fId, idx) => {
    const faction = gameData.factions[fId];
    const smCfg = (faction.startModes && faction.startModes[startMode]) || faction;
    const doctrine = (opts.doctrines && opts.doctrines[idx]) || DOCTRINES[Math.floor(rng() * DOCTRINES.length)];
    const homePl = planets.find(p => p.homeOf === idx);
    if (smCfg.initial) {
      Object.assign(homePl, smCfg.initial);
      homePl.popCap = Math.max(homePl.popCap, homePl.pop);
    }
    const pState = {
      idx,
      factionId: fId,
      faction,
      planetItemById: new Map((faction.planetItems || []).map(x => [x.id, x])),
      doctrine,
      alive: true,
      homePlanetId: homePl.id,
      credits: smCfg.startAssets.credits,
      metal: smCfg.startAssets.metal,
      crystal: smCfg.startAssets.crystal,
      exotics: smCfg.initExo
        ? { defense: 0, offense: 0, utility: 0, economic: 0, ultimate: 0, ...smCfg.initExo }
        : { defense: 1, offense: 1, utility: 1, economic: 1, ultimate: 0 },
      extraSupply: smCfg.extraSupply || 0,
      techs: new Set(smCfg.starterTech || []),
      mods: null,
      researchQueue: [],
      exoticQueue: [],
      shipQueue: [],
      fleet: [],        // main offensive fleet: [{ uid, role, supply, level, xp, items: [] }]
      defFleet: [],     // optional defense reserve fleet (when multiFleet enabled)
      fleetPlanetId: homePl.id,
      defPlanetId: homePl.id,
      siegePlanetId: -1,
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
    syncPlanetTrackCaps(pState, homePl);
    pState.maxSupply = computeMaxSupply(pState, planets);
    pState.peakMaxSupply = pState.maxSupply;

    for (const st of (smCfg.startStructures || [])) {
      homePl.structures.push({ uid: st.uid, role: st.role, items: [] });
    }
    syncPlayerStructures(pState, [homePl]);

    for (const suId of (smCfg.startCapUnits || [])) {
      const u = faction.units[suId];
      if (u) pState.fleet.push({ uid: suId, role: u.role, supply: u.supply, level: 1, xp: 0, items: [] });
    }
    for (const arr of (smCfg.arrivals || [])) {
      const u = faction.units[arr.uid];
      if (u) pState.shipQueue.push({ uid: u.id, role: u.role, supply: u.supply, rem: arr.rem, initial: true });
    }
    return pState;
  });

  const timeline = recordTimeline ? [] : null;
  const battleLog = recordTimeline ? [] : null;

  let winnerIdx = -1;
  let winReason = 'timeout_score';
  let endTime = maxTimeSec;

  const DT = 10;

  for (let t = DT; t <= maxTimeSec; t += DT) {
    const alivePlayers = players.filter(p => p.alive);
    if (alivePlayers.length <= 1) {
      winnerIdx = alivePlayers.length === 1 ? alivePlayers[0].idx : -1;
      winReason = 'elimination';
      endTime = t;
      break;
    }
    shuffleOrder(alivePlayers);

    for (const p of alivePlayers) {
      const f = p.faction;
      const emp = p.mods.emp;
      const dw = getDoctrineWeights(p.doctrine);
      const myPlanets = planets.filter(pl => pl.owner === p.idx);
      const homeOff = myPlanets.findIndex(q => q.id >= p.homePlanetId);
      if (homeOff > 0) myPlanets.push(...myPlanets.splice(0, homeOff));
      if (myPlanets.length === 0 || !planets[p.homePlanetId] || planets[p.homePlanetId].owner !== p.idx) {
        p.alive = false;
        p.eliminatedAt = t;
        continue;
      }
      if (myPlanets.length > p.peakPlanets) p.peakPlanets = myPlanets.length;
      syncPlayerStructures(p, myPlanets);

      // Income, population growth & planet repair
      const popRate = 0.35 * Math.max(0.2, 1 + emp.pop_growth_rate);
      const hpRegen = 4 + emp.planet_hp_restore_rate;
      let crInc = 0, mInc = 0, cInc = 0;
      for (const pl of myPlanets) {
        syncPlanetTrackCaps(p, pl);
        if (pl.pop < pl.effPopCap) pl.pop = Math.min(pl.effPopCap, pl.pop + popRate * DT);
        if (pl.hp < pl.maxHp) pl.hp = Math.min(pl.maxHp, pl.hp + hpRegen * DT);
        if (pl.shield < pl.maxShield) pl.shield = Math.min(pl.maxShield, pl.shield + 6 * DT);
        const inc = computePlanetIncome(p, pl);
        crInc += inc.cr; mInc += inc.m; cInc += inc.c;
      }
      p.credits += crInc * DT;
      p.metal += mInc * DT;
      p.crystal += cInc * DT;

      // NPC Market rebalancing
      if (marketsEnabled && t % 40 === 0) {
        if (p.metal > 1200 && p.credits < 800) { p.metal -= 300; p.credits += 450; }
        if (p.crystal > 1200 && p.credits < 800) { p.crystal -= 300; p.credits += 450; }
        if (p.credits > 2400 && p.metal < 350) { p.credits -= 900; p.metal += 300; }
        if (p.credits > 2400 && p.crystal < 350) { p.credits -= 900; p.crystal += 300; }
      }

      // Advance Research Queue
      for (let i = p.researchQueue.length - 1; i >= 0; i--) {
        const q = p.researchQueue[i];
        const rate = Math.max(0.25, 1 + (q.domain === 'civilian' ? emp.civilian_research_rate : emp.military_research_rate));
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

      // Advance Exotic Queue (with real exotic_factory_modifiers build_time!)
      const exoSpeedMult = 1 / Math.max(0.35, 1 + p.mods.emp.exotic_build_time);
      for (let i = p.exoticQueue.length - 1; i >= 0; i--) {
        const q = p.exoticQueue[i];
        q.rem -= DT * Math.max(1, p.exoticFactories) * exoSpeedMult;
        if (q.rem <= 0) {
          p.exotics[q.type] = (p.exotics[q.type] || 0) + 1;
          p.exoticQueue.splice(i, 1);
        }
      }

      // Advance Ship Production Queue (with real factory_unit_build_time!)
      const facTimeMult = 1 / Math.max(0.35, 1 + p.mods.emp.factory_build_time);
      const shipBuildSpeed = Math.min(5, 1 + 0.35 * Math.max(0, myPlanets.length - 1)) * facTimeMult;
      for (let i = p.shipQueue.length - 1; i >= 0; i--) {
        const q = p.shipQueue[i];
        q.rem -= DT * (q.initial ? 1 : shipBuildSpeed);
        if (q.rem <= 0) {
          const newShip = { uid: q.uid, role: q.role, supply: q.supply, level: 1, xp: 0, items: [] };
          // Multi-fleet allocation: when defense reserve is active & under 28% supply, reinforce defense fleet
          const mainSup = p.fleet.reduce((a, b) => a + b.supply, 0);
          const defSup = p.defFleet.reduce((a, b) => a + b.supply, 0);
          if (multiFleet && myPlanets.length >= 4 && (mainSup + defSup) >= 650 && defSup < (mainSup + defSup) * 0.28 && q.role !== 'titan') {
            p.defFleet.push(newShip);
          } else {
            p.fleet.push(newShip);
          }
          if (q.role === 'titan' && p.titanBuiltAt < 0) p.titanBuiltAt = t;
          p.shipQueue.splice(i, 1);
        }
      }

      // === AI MACRO SPENDING ===
      const homePl = planets[p.homePlanetId];
      // (a) Core factories (placed on homeworld or an interior planet with free military/civilian slots)
      const placeStruct = (unitDef, role, preferPl = homePl) => {
        const list = preferPl ? [preferPl, ...myPlanets.filter(x => x !== preferPl)] : myPlanets;
        for (const pl of list) {
          if (!canBuildLimitedUnit(p, unitDef, pl)) continue;
          const sl = getPlanetSlots(p, pl);
          const isMil = unitDef.slotsRequired ? unitDef.slotsRequired.type === 'military' : ['defense', 'starbase', 'inhibitor', 'repair_bay', 'titan_factory'].includes(role);
          const need = unitDef.slotsRequired ? unitDef.slotsRequired.count : 1;
          if (isMil ? (sl.usedMil + need <= sl.maxMil) : (sl.usedCiv + need <= sl.maxCiv)) {
            pl.structures.push({ uid: unitDef.id, role, items: [] });
            return pl;
          }
        }
        return null;
      };

      if (!p.hasFrigFactory) {
        const ff = getStructureByRole(f, 'frigate_factory');
        if (ff && canAfford(p, ff.price) && placeStruct(ff, 'frigate_factory')) {
          spend(p, ff.price); p.hasFrigFactory = true;
        }
      }
      if (!p.hasCapFactory && t >= 60) {
        const cf = getStructureByRole(f, 'capital_factory');
        if (cf && canAfford(p, cf.price) && placeStruct(cf, 'capital_factory')) {
          spend(p, cf.price); p.hasCapFactory = true;
        }
      }
      if (p.exoticFactories < (t > 1200 ? 2 : 1) && t >= 240) {
        const ef = getStructureByRole(f, 'exotic_factory');
        if (ef && hasPrereqs(ef.prereqs, p.techs) && canAfford(p, ef.price) && placeStruct(ef, 'exotic_factory')) {
          spend(p, ef.price); p.exoticFactories++;
        }
      }
      if (!p.hasTitanFactory && t >= dw.titanMinTime - 300) {
        const tf = getStructureByRole(f, 'titan_factory');
        if (tf && hasPrereqs(tf.prereqs, p.techs) && canAfford(p, tf.price, tf.exotics) && placeStruct(tf, 'titan_factory')) {
          spend(p, tf.price, tf.exotics); p.hasTitanFactory = true;
        }
      }

      // (b) Orbital extractors & real planet track upgrades (using real JSON track prices & extractor prices!)
      const mExtDef = getStructureByRole(f, 'metal_extractor');
      const cExtDef = getStructureByRole(f, 'crystal_extractor');
      const mExtPrice = (mExtDef && mExtDef.price.credits > 0) ? mExtDef.price : { credits: 200, metal: 0, crystal: 0 };
      const cExtPrice = (cExtDef && cExtDef.price.credits > 0) ? cExtDef.price : { credits: 200, metal: 0, crystal: 0 };

      const fleetFillRatio = getUsedSupply(p) / Math.max(1, p.maxSupply);
      const ecoBudgetScale = fleetFillRatio < 0.55 ? 0.35 : 1.0;
      let ecoActions = 0;
      const maxEcoActions = fleetFillRatio < 0.55 ? 1 : Math.min(8, 2 + Math.floor(myPlanets.length / 4));
      for (const pl of myPlanets) {
        if (ecoActions >= maxEcoActions) break;
        if (pl.metalExt < pl.metalAst && canAfford(p, mExtPrice)) {
          spend(p, mExtPrice); pl.metalExt++; ecoActions++; continue;
        }
        if (pl.crysExt < pl.crysAst && canAfford(p, cExtPrice)) {
          spend(p, cExtPrice); pl.crysExt++; ecoActions++; continue;
        }
        const ptEarly = getPlanetTypeDef(f, pl.type);
        const slEarly = getPlanetSlots(p, pl);
        if (ptEarly && pl.logLv + 1 < ptEarly.logistics.length && slEarly.usedCiv >= slEarly.maxCiv - 1) {
          const lp = ptEarly.logistics[pl.logLv + 1]?.price || { credits: 350 + pl.logLv * 250, metal: 80, crystal: 60 };
          if (canAfford(p, lp)) { spend(p, lp); pl.logLv++; ecoActions++; continue; }
        }
        if (rng() < dw.ecoShare * 0.25 * ecoBudgetScale) {
          const pt = getPlanetTypeDef(f, pl.type);
          const sl = getPlanetSlots(p, pl);
          // Upgrade logistics if running out of civilian/item slots
          if (pt && pl.logLv + 1 < pt.logistics.length && (sl.usedCiv >= sl.maxCiv - 1 || pl.logLv < 2)) {
            const lp = pt.logistics[pl.logLv + 1]?.price || { credits: 350 + pl.logLv * 250, metal: 80, crystal: 60 };
            if (canAfford(p, lp)) { spend(p, lp); pl.logLv++; ecoActions++; continue; }
          }
          if (pt && pl.commLv + 1 < Math.min(5, pt.commerce.length)) {
            const cp = pt.commerce[pl.commLv + 1]?.price || { credits: 350 + pl.commLv * 250, metal: 80, crystal: 40 };
            if (canAfford(p, cp)) { spend(p, cp); pl.commLv++; ecoActions++; continue; }
          }
          if (pt && pl.mineLv + 1 < Math.min(4, pt.mining.length)) {
            const mp = pt.mining[pl.mineLv + 1]?.price || { credits: 300 + pl.mineLv * 220, metal: 60, crystal: 60 };
            if (canAfford(p, mp)) { spend(p, mp); pl.mineLv++; ecoActions++; continue; }
          }
          if (useItems && pl.planetItems.length < sl.maxItems && t > 420 && f.planetItems.length > 0) {
            const availPi = f.planetItems.filter(pi =>
              hasPrereqs(pi.prereqs, p.techs)
              && !pl.planetItems.includes(pi.id)
              && (!pi.planetTypes.length || pi.planetTypes.includes(pl.type))
              && canAfford(p, pi.price, pi.exotics)
            );
            if (availPi.length) {
              const chosen = availPi[Math.floor(rng() * availPi.length)];
              spend(p, chosen.price, chosen.exotics);
              pl.planetItems.push(chosen.id);
              ecoActions++;
            }
          }
        }
      }

      // (c) Build Civilian & Military Labs on planets (boost civ labs if adjacent biomes need higher civilian tier!)
      let minCivForColony = 0;
      for (const pl of myPlanets) {
        for (const nid of pl.neighbors) {
          const np = planets[nid];
          if (np.owner !== -1) continue;
          const pt = getPlanetTypeDef(f, np.type);
          if (pt && pt.colonizePrereqs.length && !hasPrereqs(pt.colonizePrereqs, p.techs)) {
            for (const g of pt.colonizePrereqs) for (const rid of g) {
              const rs = f.research[rid];
              if (rs && rs.domain === 'civilian') {
                const needPts = f.researchTiers.civilian[Math.min(rs.tier, f.researchTiers.civilian.length - 1)] || 1;
                if (needPts > minCivForColony) minCivForColony = needPts;
              }
            }
          }
        }
      }
      const milMaxNeeded = f.researchTiers.military[f.researchTiers.military.length - 1] || 25;
      const civMaxNeeded = f.researchTiers.civilian[f.researchTiers.civilian.length - 1] || 25;
      const empireLabCap = Math.max(4, Math.floor(myPlanets.length * 3.5));
      const timeLabTarget = Math.max(1, Math.floor((t / 130) * dw.labRamp));
      const desiredMil = Math.min(milMaxNeeded, empireLabCap, timeLabTarget);
      const desiredCiv = Math.min(civMaxNeeded, Math.max(empireLabCap, minCivForColony), Math.max(Math.ceil(timeLabTarget * 0.9), minCivForColony));

      const milLabDef = getStructureByRole(f, 'mil_lab');
      const civLabDef = getStructureByRole(f, 'civ_lab');
      if (p.milLabs < desiredMil && milLabDef && canAfford(p, milLabDef.price)) {
        if (placeStruct(milLabDef, 'mil_lab', null)) {
          spend(p, milLabDef.price);
          p.milLabs += (milLabDef.researchPoints?.military || 1);
        }
      }
      if (p.civLabs < desiredCiv && civLabDef && canAfford(p, civLabDef.price)) {
        if (placeStruct(civLabDef, 'civ_lab', null)) {
          spend(p, civLabDef.price);
          p.civLabs += (civLabDef.researchPoints?.civilian || 1);
        }
      }

      // (d) Queue Trade Ports on interior planets
      if (t > 360 && rng() < 0.15 * dw.ecoShare) {
        const tp = getStructureByRole(f, 'trade_port');
        if (tp && hasPrereqs(tp.prereqs, p.techs) && canAfford(p, tp.price)) {
          const pl = myPlanets[Math.floor(rng() * myPlanets.length)];
          if (pl.structures.filter(s => s.role === 'trade_port').length < 1 && placeStruct(tp, 'trade_port', pl)) {
            spend(p, tp.price);
          }
        }
      }

      // Identify full prerequisite chain of colonization techs needed for adjacent neutral biomes
      const wantedColonyTechs = new Set();
      const addTechChain = (rId) => {
        if (!rId || wantedColonyTechs.has(rId) || p.techs.has(rId)) return;
        const rs = f.research[rId];
        if (!rs) return;
        wantedColonyTechs.add(rId);
        if (rs.prereqs && rs.prereqs.length) {
          for (const pre of rs.prereqs[0]) addTechChain(pre);
        }
      };
      for (const pl of myPlanets) {
        for (const nid of pl.neighbors) {
          const np = planets[nid];
          if (np.owner !== -1) continue;
          const pt = getPlanetTypeDef(f, np.type);
          if (pt && pt.colonizePrereqs.length && !hasPrereqs(pt.colonizePrereqs, p.techs)) {
            for (const g of pt.colonizePrereqs) for (const rid of g) addTechChain(rid);
          }
        }
      }

      // (e) Queue Research (up to 2 concurrent)
      if (p.researchQueue.length < 2) {
        const nextRs = pickNextResearch(p, dw, t, wantedColonyTechs, rng);
        if (nextRs && canAfford(p, nextRs.price, nextRs.exotics)) {
          spend(p, nextRs.price, nextRs.exotics);
          p.researchQueue.push({ id: nextRs.id, domain: nextRs.domain, tier: nextRs.tier, rem: nextRs.time });
        }
      }

      // (f) Queue Exotics
      const allShipsNow = getAllFleetShips(p);
      const hasHiveship = allShipsNow.some(s =>
        s.uid === 'wraith_capital_hiveship' || s.uid === 'wraith_cruiser_todd_hive' || s.uid === 'wraith_capital_hiveship_kamikaze'
      );
      if (f.isWraithSupply && p.techs.has('wraith_research_unlock_item_mobile_exotic_factory') && !p.mobileOrdered && hasHiveship && canAfford(p, { credits: 1200, metal: 375, crystal: 250 })) {
        spend(p, { credits: 1200, metal: 375, crystal: 250 });
        p.mobileOrdered = t + 40;
      }
      if (p.mobileOrdered && p.mobileOrdered <= t) p.mobileInstalled = true;
      const hasExoCap = p.exoticFactories > 0 || (f.isWraithSupply && p.mobileInstalled && hasHiveship);
      if (hasExoCap && p.exoticQueue.length < 2) {
        const titDef = Object.values(f.units).find(u => u.role === 'titan');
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

      // (g) Equip REAL ship / Titan / Starbase components (paying actual item prices & exotics!)
      if (useItems && t > 360 && rng() < 0.22) {
        const upgradables = allShipsNow.filter(s => s.role === 'titan' || s.role === 'capital');
        if (upgradables.length) {
          // Prioritize Titan weapon unlocks first, then capitals
          upgradables.sort((a, b) => (b.role === 'titan' ? 1 : 0) - (a.role === 'titan' ? 1 : 0) || (a.items?.length || 0) - (b.items?.length || 0));
          const targetSh = upgradables[0];
          tryEquipRealComponent(p, targetSh, f.units[targetSh.uid], targetSh.level);
        }
      }

      // (h) Fortify frontier planets (Defense track upgrades + Starbase with real components + Turrets + Repair Bay + Inhibitor)
      const frontierPlanets = myPlanets.filter(pl => pl.neighbors.some(nid => planets[nid].owner !== p.idx && planets[nid].owner !== -1));
      if (frontierPlanets.length > 0 && rng() < 0.25 * dw.fortressBias) {
        const fpl = frontierPlanets[Math.floor(rng() * frontierPlanets.length)];
        const pt = getPlanetTypeDef(f, fpl.type);
        if (pt && fpl.defLv + 1 < Math.min(4, pt.defense.length)) {
          const dp = pt.defense[fpl.defLv + 1]?.price || { credits: 350, metal: 120, crystal: 80 };
          if (canAfford(p, dp)) { spend(p, dp); fpl.defLv++; syncPlanetTrackCaps(p, fpl); }
        }
        if (!fpl.starbase && t > 720) {
          const sb = getStructureByRole(f, 'starbase');
          if (sb && hasPrereqs(sb.prereqs, p.techs) && canAfford(p, sb.price, sb.exotics) && canBuildLimitedUnit(p, sb, fpl)) {
            spend(p, sb.price, sb.exotics);
            fpl.structures.push({ uid: sb.id, role: 'starbase', items: [] });
            fpl.starbase = true;
            p.starbasesBuilt++;
          }
        } else if (useItems && fpl.starbase) {
          const sbObj = fpl.structures.find(s => s.role === 'starbase');
          if (sbObj && f.units[sbObj.uid]) tryEquipRealComponent(p, sbObj, f.units[sbObj.uid], 1);
        }
        const defCount = fpl.structures.filter(s => s.role === 'defense').length;
        if (defCount < Math.round(4 * dw.fortressBias)) {
          const defs = Object.values(f.units).filter(u => u.role === 'defense' && hasPrereqs(u.prereqs, p.techs));
          if (defs.length) {
            const dUnit = defs[Math.floor(rng() * defs.length)];
            if (canAfford(p, dUnit.price, dUnit.exotics) && placeStruct(dUnit, 'defense', fpl)) {
              spend(p, dUnit.price, dUnit.exotics);
            }
          }
        }
        if (!fpl.structures.some(s => s.role === 'repair_bay')) {
          const rb = getStructureByRole(f, 'repair_bay');
          if (rb && hasPrereqs(rb.prereqs, p.techs) && canAfford(p, rb.price) && placeStruct(rb, 'repair_bay', fpl)) spend(p, rb.price);
        }
        if (t > 1200 && !fpl.structures.some(s => s.role === 'inhibitor')) {
          const inh = getStructureByRole(f, 'inhibitor');
          if (inh && hasPrereqs(inh.prereqs, p.techs) && canAfford(p, inh.price) && placeStruct(inh, 'inhibitor', fpl)) spend(p, inh.price);
        }
      }

      // (i) Build Ships (using real factory_unit_build_price modifier!)
      const priceMult = Math.max(0.5, 1 + p.mods.emp.factory_build_price);
      const titDefReady = p.hasTitanFactory && p.titanBuiltAt < 0
        ? Object.values(f.units).find(u => u.role === 'titan' && hasPrereqs(u.prereqs, p.techs) && canBuildLimitedUnit(p, u))
        : null;
      const titanReserveSup = (titDefReady && p.maxSupply >= titDefReady.supply + 200) ? titDefReady.supply : 0;

      let buildsThisTick = 0;
      while (buildsThisTick < 3 && p.shipQueue.length < 6) {
        const usedSup = getUsedSupply(p);
        const freeSup = p.maxSupply - usedSup;
        if (freeSup < 6) break;

        if (titDefReady && titDefReady.supply <= freeSup) {
          const tPrice = scalePrice(titDefReady.price, priceMult);
          if (canAfford(p, tPrice, titDefReady.exotics)) {
            spend(p, tPrice, titDefReady.exotics);
            p.shipQueue.push({ uid: titDefReady.id, role: 'titan', supply: titDefReady.supply, rem: titDefReady.buildTime });
            buildsThisTick++;
            break;
          }
        }
        if (titanReserveSup > 0 && freeSup <= titanReserveSup + 30 && usedSup > 400) break;

        let bestUnit = null, bestScore = -1, bestPrice = null;
        for (const u of Object.values(f.units)) {
          if (u.supply > freeSup) continue;
          const uPrice = scalePrice(u.price, priceMult);
          if (!canAfford(p, uPrice, u.exotics)) continue;
          const sc = scoreUnitForBuild(u, p, dw, t, rng);
          if (sc > bestScore) { bestScore = sc; bestUnit = u; bestPrice = uPrice; }
        }
        if (!bestUnit) break;
        spend(p, bestPrice, bestUnit.exotics);
        p.shipQueue.push({ uid: bestUnit.id, role: bestUnit.role, supply: bestUnit.supply, rem: bestUnit.buildTime });
        buildsThisTick++;
      }

      // Keep defense reserve positioned on most threatened frontier or homeworld
      if (multiFleet && p.defFleet.length > 0) {
        const threatPl = frontierPlanets[0] || homePl;
        p.defPlanetId = threatPl.id;
      }

      // (j) Fleet movement, continuous siege, homeworld defense, neutral expansion & enemy attacks
      const homeUnderThreat = players.some(ep =>
        ep.alive && ep.idx !== p.idx && (
          ep.travelTarget === p.homePlanetId ||
          ep.siegePlanetId === p.homePlanetId ||
          planets[p.homePlanetId].neighbors.some(nid => planets[nid].owner === ep.idx)
        )
      );
      if (homeUnderThreat && p.fleetPlanetId !== p.homePlanetId) {
        if (p.siegePlanetId >= 0) p.siegePlanetId = -1;
        if (p.travelEta > 0 && p.travelTarget !== p.homePlanetId) {
          p.travelTarget = p.homePlanetId;
          p.travelEta = Math.min(p.travelEta, 20);
        }
      }

      // Helper to resolve orbital bombardment over one tick (or initial capture burst)
      const bombardPlanet = (targetPl, secs) => {
        const bMult = Math.max(0.2, 1 + p.mods.emp.bomb_dmg_scalar) / Math.max(0.45, 1 + p.mods.emp.bomb_cd_scalar);
        let bombDps = 0;
        for (const sh of p.fleet) bombDps += (f.units[sh.uid].totalBombDps || 0) * bMult;
        if (bombDps <= 0) return false;
        const defP = targetPl.owner >= 0 ? players[targetPl.owner] : null;
        const defScale = defP ? Math.max(0.3, 1 + (defP.mods.emp.bombing_taken_scalar || 0)) : 1;
        let dmg = bombDps * secs * defScale;
        if (targetPl.shield > 0) {
          const abs = Math.min(targetPl.shield, dmg);
          targetPl.shield -= abs;
          dmg -= abs;
        }
        targetPl.hp -= dmg;
        if (targetPl.hp <= 0) {
          targetPl.owner = p.idx;
          targetPl.hp = targetPl.maxHp * 0.4;
          targetPl.shield = 0;
          targetPl.structures = [];
          targetPl.starbase = false;
          targetPl.planetItems = [];
          targetPl.commLv = Math.max(0, targetPl.commLv - 1);
          targetPl.mineLv = Math.max(0, targetPl.mineLv - 1);
          p.siegePlanetId = -1;
          return true;
        }
        return false;
      };

      // Active ongoing siege from previous tick
      if (p.siegePlanetId >= 0 && p.travelEta <= 0) {
        const sPl = planets[p.siegePlanetId];
        if (!sPl || sPl.owner === p.idx || p.fleet.length === 0) {
          p.siegePlanetId = -1;
        } else {
          // If enemy reinforced or has defenses remaining, fight; else continue bombarding!
          const defPlayer = sPl.owner >= 0 ? players[sPl.owner] : null;
          const defMainHere = defPlayer && defPlayer.alive && defPlayer.fleetPlanetId === sPl.id && defPlayer.travelEta <= 0 && defPlayer.fleet.length > 0;
          const defResHere = defPlayer && defPlayer.alive && defPlayer.defPlanetId === sPl.id && defPlayer.defFleet.length > 0;
          if (!defMainHere && !defResHere) {
            bombardPlanet(sPl, DT * 3); // 30s effective siege progress per strategic tick
          } else {
            p.siegePlanetId = -1;
          }
        }
      } else if (p.travelEta > 0) {
        p.travelEta -= DT;
        if (p.travelEta <= 0) {
          p.travelCarry = Math.min(DT, Math.max(0, -p.travelEta));
          p.travelEta = 0;
          p.fleetPlanetId = p.travelTarget;
          p.travelTarget = -1;
          const targetPl = planets[p.fleetPlanetId];

          if (targetPl.owner === -1) {
            // Check colonization prerequisites!
            const pt = getPlanetTypeDef(f, targetPl.type);
            const canCol = !pt || (pt.canColonize && hasPrereqs(pt.colonizePrereqs, p.techs));
            const mil = buildMilitiaUnits(targetPl.militiaSup, rng);
            if (mil.length > 0 && p.fleet.length > 0) {
              const attInst = p.fleet.map(sh => buildCombatUnitInstance(f.units[sh.uid], f, p.mods, sh.level, useItems ? sh.items : null, 0, 500, 0, combatOptsBase));
              const res = resolveTacticalBattle(attInst, mil, { ...combatOptsBase, rng, allowRetreatB: false });
              p.fleet = applyPostBattleFleetUpdate(p, p.fleet, attInst, res, 0, mil);
              if (res.winner === 0) {
                targetPl.militiaSup = 0;
                if (canCol) targetPl.owner = p.idx;
              } else {
                p.fleetPlanetId = p.homePlanetId;
              }
            } else {
              targetPl.militiaSup = 0;
              if (canCol) targetPl.owner = p.idx;
            }
          } else if (targetPl.owner !== p.idx) {
            const defPlayer = players[targetPl.owner];
            const attInst = p.fleet.map(sh => buildCombatUnitInstance(f.units[sh.uid], f, p.mods, sh.level, useItems ? sh.items : null, 0, 500, 0, combatOptsBase));
            const defInst = [];
            const defFleetHere = defPlayer && defPlayer.alive && (
              (defPlayer.fleetPlanetId === targetPl.id && defPlayer.travelEta <= 0) ||
              (targetPl.isHome && defPlayer.travelTarget === targetPl.id && defPlayer.travelEta <= 30)
            );
            const defReserveHere = defPlayer && defPlayer.alive && defPlayer.defFleet.length > 0 && (
              defPlayer.defPlanetId === targetPl.id || targetPl.isHome
            );
            if (defFleetHere && defPlayer.travelEta > 0) {
              defPlayer.fleetPlanetId = targetPl.id;
              defPlayer.travelTarget = -1;
              defPlayer.travelEta = 0;
            }
            let defMainCount = 0, defResCount = 0;
            if (defFleetHere) {
              for (const sh of defPlayer.fleet) {
                const uDef = defPlayer.faction.units[sh.uid];
                defInst.push(buildCombatUnitInstance(uDef, defPlayer.faction, defPlayer.mods, sh.level, useItems ? sh.items : null, 1, 10500, 0, combatOptsBase));
                defMainCount++;
              }
            }
            if (defReserveHere) {
              for (const sh of defPlayer.defFleet) {
                const uDef = defPlayer.faction.units[sh.uid];
                defInst.push(buildCombatUnitInstance(uDef, defPlayer.faction, defPlayer.mods, sh.level, useItems ? sh.items : null, 1, 10700, 0, combatOptsBase));
                defResCount++;
              }
            }
            for (const st of targetPl.structures) {
              if (['starbase', 'defense', 'inhibitor', 'repair_bay'].includes(st.role)) {
                const sDef = defPlayer.faction.units[st.uid];
                if (sDef) defInst.push(buildCombatUnitInstance(sDef, defPlayer.faction, defPlayer.mods, 1, useItems ? st.items : null, 1, 11300, 0, combatOptsBase));
              }
            }

            let attackerHolds = true;
            if (defInst.length > 0 && attInst.length > 0) {
              const isDefHome = targetPl.isHome;
              const res = resolveTacticalBattle(attInst, defInst, { ...combatOptsBase, rng, allowRetreatA: true, allowRetreatB: !isDefHome });
              p.fleet = applyPostBattleFleetUpdate(p, p.fleet, attInst, res, 0, defInst);
              if (defFleetHere) {
                defPlayer.fleet = applyPostBattleFleetUpdate(defPlayer, defPlayer.fleet, defInst.slice(0, defMainCount), res, 1, attInst);
              }
              if (defReserveHere) {
                defPlayer.defFleet = applyPostBattleFleetUpdate(defPlayer, defPlayer.defFleet, defInst.slice(defMainCount, defMainCount + defResCount), res, 1, attInst);
              }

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

              if (recordTimeline && (res.stats.supplyLost[0] + res.stats.supplyLost[1] >= 80 || targetPl.isHome)) {
                battleLog.push({
                  t,
                  planetId: targetPl.id,
                  isHome: targetPl.isHome,
                  att: p.factionId,
                  def: defPlayer.factionId,
                  winner: attackerHolds ? p.factionId : (res.winner === 1 ? defPlayer.factionId : 'draw'),
                  lostAtt: Math.round(res.stats.supplyLost[0]),
                  lostDef: Math.round(res.stats.supplyLost[1]),
                  dur: res.stats.duration
                });
              }
            }

            if (attackerHolds && p.fleet.length > 0) {
              // Initial 60s bombardment; if planet survives and we have bombDps, stay in siege!
              const captured = bombardPlanet(targetPl, 60);
              if (!captured) {
                const hasBomb = p.fleet.some(sh => (f.units[sh.uid].totalBombDps || 0) > 0);
                if (hasBomb) p.siegePlanetId = targetPl.id;
                else p.fleetPlanetId = p.homePlanetId;
              }
            } else {
              p.fleetPlanetId = p.homePlanetId;
            }
          }
        }
      } else if (p.fleet.length > 0) {
        const myStr = estimateFleetStrength(p.fleet, f, p.mods);
        const adjNeutral = [];
        const adjEnemy = [];
        for (const pl of myPlanets) {
          for (const nid of pl.neighbors) {
            const np = planets[nid];
            if (np.owner === -1 && !adjNeutral.includes(np)) {
              const pt = getPlanetTypeDef(f, np.type);
              if (!pt || (pt.canColonize && hasPrereqs(pt.colonizePrereqs, p.techs))) adjNeutral.push(np);
            } else if (np.owner !== p.idx && np.owner !== -1 && !adjEnemy.includes(np)) {
              adjEnemy.push(np);
            }
          }
        }

        adjNeutral.sort((a, b) => a.militiaSup - b.militiaSup);
        const enemyInboundHome = players.some(ep => ep.alive && ep.idx !== p.idx && (ep.travelTarget === p.homePlanetId || ep.siegePlanetId === p.homePlanetId));
        if (enemyInboundHome) {
          if (p.fleetPlanetId !== p.homePlanetId) {
            p.travelTarget = p.homePlanetId;
            p.travelEta = 20;
          }
        } else if (adjNeutral.length > 0 && myStr > adjNeutral[0].militiaSup * 17.5) {
          p.travelTarget = adjNeutral[0].id;
          p.travelEta = Math.max(12, fleetTransitTime(p.fleet, f, p.mods, false) - (p.travelCarry || 0));
          p.travelCarry = 0;
        } else if (adjEnemy.length > 0 && t > (p.doctrine === 'rush' ? 300 : 600)) {
          let bestTarget = null, bestRatio = 0;
          for (const ep of adjEnemy) {
            const enemyP = players[ep.owner];
            let defStr = ep.structures.filter(s => s.role === 'defense').length * 140 + (ep.starbase ? 1100 : 0) + 80;
            if (enemyP && enemyP.alive) {
              if (enemyP.fleetPlanetId === ep.id || ep.isHome) {
                defStr += estimateFleetStrength(enemyP.fleet, enemyP.faction, enemyP.mods) * (enemyP.fleetPlanetId === ep.id ? 1.0 : 0.65);
              }
              if (enemyP.defFleet.length > 0 && (enemyP.defPlanetId === ep.id || ep.isHome)) {
                defStr += estimateFleetStrength(enemyP.defFleet, enemyP.faction, enemyP.mods);
              }
            }
            const ratio = myStr / Math.max(1, defStr);
            if (ratio > bestRatio) { bestRatio = ratio; bestTarget = ep; }
          }
          if (bestTarget && bestRatio >= dw.attackThresh) {
            p.travelTarget = bestTarget.id;
            p.travelEta = Math.max(12, fleetTransitTime(p.fleet, f, p.mods, true) - (p.travelCarry || 0));
            p.travelCarry = 0;
          } else if (frontierPlanets.length > 0 && p.fleetPlanetId !== frontierPlanets[0].id) {
            p.travelTarget = frontierPlanets[0].id;
            p.travelEta = 25;
          }
        }
      }
    }

    // Periodic Pirate / Hostile NPC Raid event
    if (raidsEnabled && t >= 900 && t % 720 === 0) {
      const raidSup = Math.min(280, Math.round(40 + (t / 60) * 3.5));
      for (const p of alivePlayers) {
        const myPls = planets.filter(pl => pl.owner === p.idx);
        if (!myPls.length) continue;
        const targetPl = myPls[Math.floor(rng() * myPls.length)];
        const raidUnits = buildMilitiaUnits(raidSup, rng);
        const defInst = [];
        const fleetHere = p.fleetPlanetId === targetPl.id && p.travelEta <= 0;
        const resHere = p.defPlanetId === targetPl.id && p.defFleet.length > 0;
        let mc = 0, rc = 0;
        if (fleetHere) {
          for (const sh of p.fleet) {
            const uDef = p.faction.units[sh.uid];
            defInst.push(buildCombatUnitInstance(uDef, p.faction, p.mods, sh.level, useItems ? sh.items : null, 1, 10500, 0, combatOptsBase));
            mc++;
          }
        }
        if (resHere) {
          for (const sh of p.defFleet) {
            const uDef = p.faction.units[sh.uid];
            defInst.push(buildCombatUnitInstance(uDef, p.faction, p.mods, sh.level, useItems ? sh.items : null, 1, 10700, 0, combatOptsBase));
            rc++;
          }
        }
        for (const st of targetPl.structures) {
          if (['starbase', 'defense', 'inhibitor', 'repair_bay'].includes(st.role)) {
            const sDef = p.faction.units[st.uid];
            if (sDef) defInst.push(buildCombatUnitInstance(sDef, p.faction, p.mods, 1, useItems ? st.items : null, 1, 11200, 0, combatOptsBase));
          }
        }
        if (defInst.length > 0) {
          const res = resolveTacticalBattle(raidUnits, defInst, { ...combatOptsBase, rng, allowRetreatA: false, allowRetreatB: false, maxSeconds: 90 });
          if (fleetHere) p.fleet = applyPostBattleFleetUpdate(p, p.fleet, defInst.slice(0, mc), res, 1, raidUnits);
          if (resHere) p.defFleet = applyPostBattleFleetUpdate(p, p.defFleet, defInst.slice(mc, mc + rc), res, 1, raidUnits);
        } else {
          if (targetPl.metalExt > 0) targetPl.metalExt--;
          else if (targetPl.crysExt > 0) targetPl.crysExt--;
        }
      }
    }

    // Record minute-by-minute timeline snapshot for UI match viewer
    if (recordTimeline && t % 120 === 0) {
      timeline.push({
        t,
        players: players.map(p => ({
          factionId: p.factionId,
          alive: p.alive,
          planets: planets.filter(pl => pl.owner === p.idx).length,
          supply: getUsedSupply(p),
          maxSupply: p.maxSupply,
          techs: p.techs.size,
          power: Math.round(estimateFleetStrength(getAllFleetShips(p), p.faction, p.mods))
        }))
      });
    }
  }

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
    startMode,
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
    })),
    timeline,
    battleLog
  };
}

/**
 * Pure Equal-Supply or Equal-Cost Tactical Fleet Arena Duel at a given Tech Tier (0..4)
 */
export function simulateArenaDuel(gameData, fIdA, fIdB, tier, supplyBudget, seed, opts = {}) {
  const rng = createRng(seed);
  const useItems = opts.useItems !== false;
  const useTitans = opts.useTitans !== false;
  const budgetMode = opts.budgetMode === 'cost' ? 'cost' : 'supply';
  const combatOpts = {
    useAbilities: opts.useAbilities !== false,
    useStrikecraft: opts.useStrikecraft !== false,
    useFiringArcs: opts.useFiringArcs !== false,
    allowRetreatA: false,
    allowRetreatB: false,
    maxSeconds: opts.maxSeconds || 480,
    recordTimeline: !!opts.recordTimeline,
    rng
  };

  const unitCostVal = u => (u.price.credits || 0) + (u.price.metal || 0) * 2.5 + (u.price.crystal || 0) * 3.5;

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

    const ships = [];
    let rem = budgetMode === 'cost' ? supplyBudget * 125 : supplyBudget;
    const usedTags = {};
    const addUnit = u => {
      const cost = budgetMode === 'cost' ? Math.max(50, unitCostVal(u)) : Math.max(1, u.supply);
      if (cost > rem) return false;
      for (const tag of u.tags) {
        if (f.globalLimits[tag] !== undefined && (usedTags[tag] || 0) >= f.globalLimits[tag]) return false;
      }
      for (const tag of u.tags) usedTags[tag] = (usedTags[tag] || 0) + 1;
      const lv = (u.role === 'capital' || u.role === 'titan') ? Math.min(10, 1 + tier * 2) : 1;
      const maxSlots = (u.itemSlotsByLevel && u.itemSlotsByLevel[Math.min(lv - 1, u.itemSlotsByLevel.length - 1)]) || u.itemSlots || 0;
      const eqSlots = useItems && (u.role === 'capital' || u.role === 'titan') ? Math.min(maxSlots, Math.max(1, tier)) : 0;
      const eqItems = eqSlots > 0 ? selectBestShipItems(f, u, techSet, eqSlots) : null;
      ships.push(buildCombatUnitInstance(u, f, mods, lv, eqItems, side, side === 0 ? 500 : 10500, 0, combatOpts));
      rem -= cost;
      return true;
    };

    if (tier >= 4 && useTitans) {
      const titans = eligible.filter(u => u.role === 'titan');
      if (titans.length) addUnit(titans[Math.floor(rng() * titans.length)]);
    }
    const caps = eligible.filter(u => u.role === 'capital');
    let capTarget = rem * (tier >= 3 ? 0.36 : 0.28);
    let tries = 0;
    while (capTarget > 40 && caps.length && tries++ < 25) {
      const u = caps[Math.floor(rng() * caps.length)];
      const c = budgetMode === 'cost' ? unitCostVal(u) : u.supply;
      if (addUnit(u)) capTarget -= c;
    }
    const lineUnits = eligible.filter(u => ['superheavy', 'cruiser', 'frigate', 'corvette'].includes(u.role));
    tries = 0;
    const minRem = budgetMode === 'cost' ? 400 : 10;
    while (rem >= minRem && lineUnits.length && tries++ < 200) {
      const pool = tier >= 2 ? lineUnits.filter(u => u.role !== 'corvette' || rng() < 0.25) : lineUnits;
      const u = (pool.length ? pool : lineUnits)[Math.floor(rng() * (pool.length ? pool.length : lineUnits.length))];
      addUnit(u);
    }
    return ships;
  };

  const fleetA = buildFleet(fIdA, 0);
  const fleetB = buildFleet(fIdB, 1);
  const res = resolveTacticalBattle(fleetA, fleetB, combatOpts);
  return {
    winner: res.winner,
    duration: res.stats.duration,
    supplyLostA: res.stats.supplyLost[0],
    supplyLostB: res.stats.supplyLost[1],
    gunDmgA: res.stats.gunDmg[0], gunDmgB: res.stats.gunDmg[1],
    scDmgA: res.stats.scDmg[0], scDmgB: res.stats.scDmg[1],
    abDmgA: res.stats.abDmg[0], abDmgB: res.stats.abDmg[1],
    abHealA: res.stats.abHeal[0], abHealB: res.stats.abHeal[1],
    byUnitA: res.byUnitA,
    byUnitB: res.byUnitB,
    timeline: res.timeline
  };
}

/**
 * Custom Fleet-vs-Fleet / Ship-vs-Ship Duel Simulator (powers the Encyclopédie Duel tab!)
 * sideCfg: { factionId, tier (0..4 or -1 none), techs?: string[], autoItems?: boolean, units: [{ uid, count, level, items?: string[] }] }
 */
export function simulateCustomDuel(gameData, sideA, sideB, opts = {}) {
  const reps = Math.max(1, Math.min(500, opts.repetitions || 20));
  const baseSeed = opts.seed || 20260401;
  const combatOpts = {
    startDistance: opts.startDistance || 10000,
    maxSeconds: opts.maxSeconds || 480,
    allowRetreatA: !!opts.allowRetreatA,
    allowRetreatB: !!opts.allowRetreatB,
    useFiringArcs: opts.useFiringArcs !== false,
    useAbilities: opts.useAbilities !== false,
    useStrikecraft: opts.useStrikecraft !== false
  };

  const prepSide = (cfg, sideIdx) => {
    const f = gameData.factions[cfg.factionId];
    if (!f) throw new Error(`Unknown faction: ${cfg.factionId}`);
    const techSet = new Set();
    if (Array.isArray(cfg.techs)) {
      for (const tid of cfg.techs) if (f.research[tid]) techSet.add(tid);
    } else if (typeof cfg.tier === 'number' && cfg.tier >= 0) {
      for (const rs of Object.values(f.research)) if (rs.tier <= cfg.tier) techSet.add(rs.id);
    }
    const mods = computeFactionModifiers(f, techSet);
    const roster = [];
    let totalSupply = 0, totalCredits = 0, totalMetal = 0, totalCrystal = 0;
    for (const entry of (cfg.units || [])) {
      const u = f.units[entry.uid];
      if (!u) continue;
      const cnt = Math.max(1, Math.min(200, Math.round(entry.count || 1)));
      const lv = Math.max(1, Math.min(u.levels.length || 1, Math.round(entry.level || 1)));
      let items = Array.isArray(entry.items) && entry.items.length ? entry.items : null;
      if (!items && cfg.autoItems) {
        const maxSlots = (u.itemSlotsByLevel && u.itemSlotsByLevel[Math.min(lv - 1, u.itemSlotsByLevel.length - 1)]) || u.itemSlots || 0;
        if (maxSlots > 0) items = selectBestShipItems(f, u, techSet, maxSlots);
      }
      totalSupply += (u.supply || 0) * cnt;
      totalCredits += (u.price.credits || 0) * cnt;
      totalMetal += (u.price.metal || 0) * cnt;
      totalCrystal += (u.price.crystal || 0) * cnt;
      roster.push({ u, cnt, lv, items });
    }
    return {
      f, mods, roster, sideIdx,
      summary: { supply: totalSupply, credits: totalCredits, metal: totalMetal, crystal: totalCrystal, eqCost: Math.round(totalCredits + totalMetal * 2.5 + totalCrystal * 3.5), techsCount: techSet.size }
    };
  };

  const pA = prepSide(sideA, 0);
  const pB = prepSide(sideB, 1);

  let winsA = 0, winsB = 0, draws = 0;
  let sumDur = 0, sumSupLostA = 0, sumSupLostB = 0;
  let sumGunA = 0, sumGunB = 0, sumScA = 0, sumScB = 0, sumAbA = 0, sumAbB = 0, sumHealA = 0, sumHealB = 0;
  let sumIntA = 0, sumIntB = 0;
  const aggUnits = [new Map(), new Map()];
  let sampleTimeline = null;

  const mergeByUnit = (list, map) => {
    for (const r of list) {
      let cur = map.get(r.uid);
      if (!cur) {
        cur = { uid: r.uid, role: r.role, supply: r.supply, count: r.count, survived: 0, escaped: 0, lost: 0, kills: 0, dmgGun: 0, dmgSc: 0, dmgAb: 0, healAb: 0, dmgTaken: 0 };
        map.set(r.uid, cur);
      }
      cur.survived += r.survived;
      cur.escaped += r.escaped;
      cur.lost += r.lost;
      cur.kills += r.kills;
      cur.dmgGun += r.dmgGun;
      cur.dmgSc += r.dmgSc;
      cur.dmgAb += r.dmgAb;
      cur.healAb += r.healAb;
      cur.dmgTaken += r.dmgTaken;
    }
  };

  for (let k = 0; k < reps; k++) {
    const rng = createRng(baseSeed + k * 9973);
    const buildInst = (p) => {
      const arr = [];
      for (const { u, cnt, lv, items } of p.roster) {
        for (let i = 0; i < cnt; i++) {
          arr.push(buildCombatUnitInstance(u, p.f, p.mods, lv, items, p.sideIdx, 0, 0, combatOpts));
        }
      }
      return arr;
    };
    const instA = buildInst(pA);
    const instB = buildInst(pB);
    const res = resolveTacticalBattle(instA, instB, { ...combatOpts, rng, recordTimeline: k === 0 });
    if (k === 0) sampleTimeline = res.timeline;

    if (res.winner === 0) winsA++;
    else if (res.winner === 1) winsB++;
    else draws++;

    sumDur += res.stats.duration;
    sumSupLostA += res.stats.supplyLost[0];
    sumSupLostB += res.stats.supplyLost[1];
    sumGunA += res.stats.gunDmg[0]; sumGunB += res.stats.gunDmg[1];
    sumScA += res.stats.scDmg[0]; sumScB += res.stats.scDmg[1];
    sumAbA += res.stats.abDmg[0]; sumAbB += res.stats.abDmg[1];
    sumHealA += res.stats.abHeal[0]; sumHealB += res.stats.abHeal[1];
    sumIntA += res.stats.missileIntercepted[0]; sumIntB += res.stats.missileIntercepted[1];
    mergeByUnit(res.byUnitA, aggUnits[0]);
    mergeByUnit(res.byUnitB, aggUnits[1]);
  }

  const finalizeUnits = map => [...map.values()].map(u => ({
    ...u,
    survived: +(u.survived / reps).toFixed(2),
    escaped: +(u.escaped / reps).toFixed(2),
    lost: +(u.lost / reps).toFixed(2),
    kills: +(u.kills / reps).toFixed(2),
    dmgGun: Math.round(u.dmgGun / reps),
    dmgSc: Math.round(u.dmgSc / reps),
    dmgAb: Math.round(u.dmgAb / reps),
    healAb: Math.round(u.healAb / reps),
    dmgTaken: Math.round(u.dmgTaken / reps)
  })).sort((a, b) => (b.dmgGun + b.dmgSc + b.dmgAb) - (a.dmgGun + a.dmgSc + a.dmgAb));

  return {
    repetitions: reps,
    winsA, winsB, draws,
    winRateA: +((winsA / reps) * 100).toFixed(1),
    winRateB: +((winsB / reps) * 100).toFixed(1),
    drawRate: +((draws / reps) * 100).toFixed(1),
    avgDuration: +(sumDur / reps).toFixed(1),
    sideA: {
      factionId: sideA.factionId,
      ...pA.summary,
      avgSupplyLost: +(sumSupLostA / reps).toFixed(1),
      avgGunDmg: Math.round(sumGunA / reps),
      avgScDmg: Math.round(sumScA / reps),
      avgAbDmg: Math.round(sumAbA / reps),
      avgAbHeal: Math.round(sumHealA / reps),
      avgIntercepted: Math.round(sumIntA / reps),
      byUnit: finalizeUnits(aggUnits[0])
    },
    sideB: {
      factionId: sideB.factionId,
      ...pB.summary,
      avgSupplyLost: +(sumSupLostB / reps).toFixed(1),
      avgGunDmg: Math.round(sumGunB / reps),
      avgScDmg: Math.round(sumScB / reps),
      avgAbDmg: Math.round(sumAbB / reps),
      avgAbHeal: Math.round(sumHealB / reps),
      avgIntercepted: Math.round(sumIntB / reps),
      byUnit: finalizeUnits(aggUnits[1])
    },
    timeline: sampleTimeline
  };
}
