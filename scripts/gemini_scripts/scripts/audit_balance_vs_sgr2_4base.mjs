import fs from 'fs';
import path from 'path';

const LAYERS_ALL = [
  'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul',
  'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987',
  'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4527333',
  'C:/Program Files (x86)/Steam/steamapps/common/Sins2'
];

const LAYERS_SGR2 = LAYERS_ALL.slice(1); // SGR2 + MEM + Base (without Lore Overhaul)

function readJson(rel, layers = LAYERS_ALL) {
  for (const l of layers) {
    const p = path.join(l, rel);
    if (fs.existsSync(p)) {
      try { return { data: JSON.parse(fs.readFileSync(p, 'utf8')), layer: path.basename(l) }; }
      catch { return null; }
    }
  }
  return null;
}

const FACTIONS = [
  'sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_wraith', // 4 SGR2 base races
  'sgr_goauld_baal', 'sgr_tauri', 'sgr_asurans', 'sgr_ori'  // subfaction + 3 added races
];
const BASE4 = new Set(['sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_wraith']);

// Helper: compute weapon DPS (excluding planet bombing & point_defense unless requested)
function calcWeaponStats(u, layers = LAYERS_ALL) {
  let combatDps = 0, pdDps = 0, bombDps = 0;
  let penWeighted = 0, bypWeighted = 0, maxRange = 0, rngWeighted = 0;
  const weapons = (u.weapons && u.weapons.weapons) || [];
  for (const wRef of weapons) {
    const wObj = readJson(`entities/${wRef.weapon}.weapon`, layers);
    if (!wObj) continue;
    const w = wObj.data;
    const cd = w.cooldown_duration || 1;
    let dmg = 0;
    if (w.damage) dmg = w.damage;
    else if (w.beam_duration && w.dps) dmg = w.dps * w.beam_duration;
    // Check bursts
    let bursts = 1;
    if (w.burst_pattern && Array.isArray(w.burst_pattern)) bursts = w.burst_pattern.length;
    else if (w.weapon_type === 'beam' && w.dps) {
      // Sins2 beam weapon: dps * beam_duration / (cooldown_duration + beam_duration) or dps * beam_duration / cooldown_duration
      const dur = w.beam_duration || 1;
      const effDps = (w.dps * dur) / Math.max(cd, dur);
      dmg = effDps * cd;
    }
    const rawDps = (dmg * bursts) / cd;
    const tags = new Set(w.tags || []);
    const rng = w.range || 0;
    const pen = w.penetration || 0;
    const byp = w.bypass_shields_chance || 0;
    if (w.weapon_type === 'planet_bombing' || tags.has('planet_bombing')) {
      bombDps += rawDps;
    } else if (tags.has('point_defense')) {
      pdDps += rawDps;
      // PD also contributes partial anti-small DPS, track separately
    } else {
      combatDps += rawDps;
      penWeighted += rawDps * pen;
      bypWeighted += rawDps * byp;
      rngWeighted += rawDps * rng;
      if (rng > maxRange) maxRange = rng;
    }
  }
  return {
    combatDps,
    pdDps,
    bombDps,
    avgPen: combatDps > 0 ? penWeighted / combatDps : 0,
    avgBypass: combatDps > 0 ? bypWeighted / combatDps : 0,
    avgRange: combatDps > 0 ? rngWeighted / combatDps : 0,
    maxRange
  };
}

// Compute unit EHP against standard 400 pen hit & 200 pen hit
function calcHealth(u) {
  const lv = (u.health && u.health.levels && u.health.levels[0]) || {};
  const hull = lv.max_hull_points || 0;
  const armor = lv.max_armor_points || 0;
  const shield = lv.max_shield_points || 0;
  const armorStr = lv.armor_strength || 0;
  const hullReg = lv.hull_point_restore_rate || 0;
  const armorReg = lv.armor_point_restore_rate || 0;
  const shieldReg = lv.shield_point_restore_rate || 0;
  const shieldBurst = lv.shield_burst_restore ? (lv.shield_burst_restore.restore_percentage || 0) * shield : 0;
  // Standard Sins2 armor damage reduction: dmg_taken = 100 / (100 + max(0, armorStr - pen))
  // Evaluate effective armor multiplier against 200 pen (mid-tier) and 0 pen (raw)
  const armorMult200 = (100 + Math.max(0, armorStr - 200)) / 100;
  const rawHP = hull + armor + shield;
  const ehp200 = hull + armor * armorMult200 + shield;
  const totalRegen = hullReg + armorReg + shieldReg;
  return { hull, armor, shield, armorStr, rawHP, ehp200, hullReg, armorReg, shieldReg, totalRegen, shieldBurst };
}

function calcCost(u) {
  const p = (u.build && u.build.price) || {};
  const cr = p.credits || 0;
  const m = p.metal || 0;
  const c = p.crystal || 0;
  // Sins2 standard resource equivalence: 1 credit = 1, 1 metal ~ 2.5 credits, 1 crystal ~ 3.5 credits
  const exotics = (u.build && u.build.exotic_price) || [];
  let exoCount = 0;
  for (const e of exotics) exoCount += (e.count || 0);
  const eqCost = cr + m * 2.5 + c * 3.5 + exoCount * 1000;
  return { cr, m, c, exoCount, eqCost, buildTime: (u.build && u.build.build_time) || 0 };
}

function getStrikecraftDpsMap(pl, layers = LAYERS_ALL) {
  const scList = pl.buildable_strikecraft || [];
  const res = [];
  for (const scId of scList) {
    const uObj = readJson(`entities/${scId}.unit`, layers);
    if (!uObj) continue;
    const u = uObj.data;
    const w = calcWeaponStats(u, layers);
    const h = calcHealth(u);
    const sz = (u.strikecraft && u.strikecraft.squadron_size) || 1;
    const bt = (u.strikecraft && u.strikecraft.build_time) || 30;
    const kind = (u.strikecraft && u.strikecraft.kind) || 'fighter';
    res.push({ id: scId, kind, sz, bt, unitDps: w.combatDps, sqDps: w.combatDps * sz, sqEhp: h.rawHP * sz, pen: w.avgPen, byp: w.avgBypass });
  }
  return res;
}

function getUnlockTier(u, rsMap) {
  const prereqs = (u.build && u.build.prerequisites) || [];
  if (!prereqs.length) return 0;
  let maxT = 0;
  for (const group of prereqs) {
    const arr = Array.isArray(group) ? group : [group];
    for (const rId of arr) {
      const rs = rsMap[rId];
      if (rs && typeof rs.tier === 'number' && rs.tier > maxT) maxT = rs.tier;
    }
  }
  return maxT;
}

function analyzeStack(layers, label) {
  const factionReports = {};
  const allUnits = [];

  for (const f of FACTIONS) {
    const plObj = readJson(`entities/${f}.player`, layers);
    if (!plObj) continue;
    const pl = plObj.data;

    // Load all research subjects for this faction
    const rsIds = (pl.research && pl.research.research_subjects) || [];
    const rsMap = {};
    const researchModTotals = {};
    let supplyAddTotal = 0, supplyScalarTotal = 0;
    let totalTechCount = 0;
    const tierCounts = [0,0,0,0,0,0];

    for (const rId of rsIds) {
      const rObj = readJson(`entities/${rId}.research_subject`, layers);
      if (!rObj) continue;
      const rs = rObj.data;
      rsMap[rId] = rs;
      totalTechCount++;
      if (rs.tier >= 0 && rs.tier <= 5) tierCounts[rs.tier]++;

      const collectMods = (arr, prefix) => {
        if (!Array.isArray(arr)) return;
        for (const m of arr) {
          const k = `${prefix}:${m.modifier_type}:${m.value_behavior || 'additive'}`;
          researchModTotals[k] = (researchModTotals[k] || 0) + (m.value || 0);
          if (m.modifier_type === 'max_supply') {
            if (m.value_behavior === 'scalar') supplyScalarTotal += (m.value || 0);
            else supplyAddTotal += (m.value || 0);
          }
        }
      };
      collectMods(rs.empire_modifiers, 'emp');
      collectMods(rs.weapon_modifiers, 'wpn');
      collectMods(rs.unit_modifiers, 'unit');
      collectMods(rs.planet_modifiers, 'pln');
    }

    // Max supply progression
    const supLevels = (pl.max_supply && pl.max_supply.levels) || [];
    const baseSupStart = supLevels.length ? (supLevels[0].max_supply || 0) : 0;
    const baseSupEnd = supLevels.length ? (supLevels[supLevels.length - 1].max_supply || 0) : 0;

    // Strikecraft
    const scList = getStrikecraftDpsMap(pl, layers);
    const avgScSqDps = scList.length ? scList.reduce((a, b) => a + b.sqDps, 0) / scList.length : 0;
    const bestScSqDps = scList.length ? Math.max(...scList.map(x => x.sqDps)) : 0;

    // Units (ships + structures)
    const unitIds = new Set([
      ...(pl.buildable_units || []),
      ...(pl.faction_buildable_units || []),
      ...(pl.structures || [])
    ]);
    if (pl.titan) unitIds.add(pl.titan);

    const units = [];
    for (const uid of unitIds) {
      const uObj = readJson(`entities/${uid}.unit`, layers);
      if (!uObj) continue;
      const u = uObj.data;
      const w = calcWeaponStats(u, layers);
      const h = calcHealth(u);
      const c = calcCost(u);
      const sup = (u.build && u.build.supply_cost) || 0;
      const sqCap = (u.carrier && u.carrier.base_max_squadron_capacity) || 0;
      const scDpsEst = sqCap * bestScSqDps;
      const totalCombatDps = w.combatDps + scDpsEst;
      const tier = getUnlockTier(u, rsMap);
      const tags = u.tags || [];
      let cat = 'other';
      if (tags.includes('titan')) cat = 'titan';
      else if (tags.includes('starbase')) cat = 'starbase';
      else if (tags.includes('structure')) cat = w.combatDps > 0 || sqCap > 0 ? 'defense_structure' : 'eco_structure';
      else if (tags.includes('capital_ship') || tags.includes('mem_supercapital') || tags.includes('mem_limited_capital')) cat = 'capital_ship';
      else if (tags.includes('mem_superheavy_cruiser')) cat = 'superheavy_cruiser';
      else if (tags.includes('cruiser')) cat = 'cruiser';
      else if (tags.includes('frigate')) cat = 'frigate';
      else if (tags.includes('corvette')) cat = 'corvette';

      const abCount = (u.abilities || []).reduce((acc, g) => acc + ((g.abilities && g.abilities.length) || 0), 0);
      const speed = (u.move && u.move.max_linear_speed) || 0;
      const isHero = tags.some(t => /^mem_hero|^super_capital_ship/.test(t));

      const rec = {
        faction: f, uid, layer: uObj.layer, cat, tier, isHero,
        sup, ...c, ...h, ...w, sqCap, scDpsEst, totalCombatDps, speed, abCount,
        dpsPerSup: sup > 0 ? w.combatDps / sup : 0,
        totDpsPerSup: sup > 0 ? totalCombatDps / sup : 0,
        ehpPerSup: sup > 0 ? h.ehp200 / sup : 0,
        dpsPer1kCost: c.eqCost > 0 ? (w.combatDps / c.eqCost) * 1000 : 0,
        totDpsPer1kCost: c.eqCost > 0 ? (totalCombatDps / c.eqCost) * 1000 : 0,
        ehpPer1kCost: c.eqCost > 0 ? (h.ehp200 / c.eqCost) * 1000 : 0
      };
      units.push(rec);
      allUnits.push(rec);
    }

    // Summarize key combat research buffs
    const keyMods = {};
    for (const [k, v] of Object.entries(researchModTotals)) {
      if (/(damage|cooldown|hull|armor|shield|supply|income|speed|build_time|range|weapon)/i.test(k)) {
        keyMods[k] = Number(v.toFixed(3));
      }
    }

    factionReports[f] = {
      faction: f,
      isBase4: BASE4.has(f),
      startAssets: pl.default_starting_assets,
      supply: { baseSupStart, baseSupEnd, levelsCount: supLevels.length, supplyAddTotal, supplyScalarTotal, effMaxSup: Math.round((baseSupEnd + supplyAddTotal) * (1 + supplyScalarTotal)) },
      techCount: totalTechCount,
      tierCounts,
      shipItems: (pl.ship_components || []).length,
      planetItems: (pl.planet_components || []).length,
      strikecraft: scList,
      keyMods,
      unitCount: units.length
    };
  }

  return { label, factionReports, allUnits };
}

const current = analyzeStack(LAYERS_ALL, 'CURRENT (with Lore Overhaul)');
const origSgr2 = analyzeStack(LAYERS_SGR2, 'ORIGINAL SGR2 (4 base races)');

function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

console.log('=== 1. MACRO & RESEARCH SUMMARY (CURRENT vs ORIGINAL SGR2 BASE4) ===');
for (const f of FACTIONS) {
  const r = current.factionReports[f];
  const o = origSgr2.factionReports[f];
  console.log(`\n[${r.isBase4 ? 'BASE4' : 'ADDED'}] ${f}`);
  console.log(`  Supply: start=${r.supply.baseSupStart} -> endLv=${r.supply.baseSupEnd} | techAdd=${r.supply.supplyAddTotal} techScalar=${r.supply.supplyScalarTotal.toFixed(2)} => effMax=${r.supply.effMaxSup}` + (o ? ` (origSGR2: ${o.supply.baseSupStart}->${o.supply.baseSupEnd}, add=${o.supply.supplyAddTotal}, sc=${o.supply.supplyScalarTotal.toFixed(2)}, eff=${o.supply.effMaxSup})` : ''));
  console.log(`  Techs: ${r.techCount} (tiers: ${r.tierCounts.join('/')}) | ShipItems=${r.shipItems} PlanetItems=${r.planetItems}`);
  const scStr = r.strikecraft.map(s => `${s.id}(sz${s.sz},dps${s.sqDps.toFixed(1)},ehp${s.sqEhp},bt${s.bt}s)`).join(', ');
  console.log(`  Strikecraft: ${scStr || 'NONE'}`);
  // Print top combat modifiers from research
  const dmgWpn = (r.keyMods['wpn:damage:scalar'] || 0) + (r.keyMods['emp:weapon_damage:scalar'] || 0);
  const cdWpn = (r.keyMods['wpn:cooldown_duration:scalar'] || 0);
  const hullM = (r.keyMods['unit:max_hull_points:scalar'] || 0);
  const armM = (r.keyMods['unit:max_armor_points:scalar'] || 0);
  const shdM = (r.keyMods['unit:max_shield_points:scalar'] || 0);
  const armStrM = (r.keyMods['unit:armor_strength:additive'] || 0);
  console.log(`  Research Combat Buffs: wpnDmg=${(dmgWpn*100).toFixed(0)}% wpnCD=${(cdWpn*100).toFixed(0)}% hull=${(hullM*100).toFixed(0)}% armor=${(armM*100).toFixed(0)}% (+${armStrM} str) shield=${(shdM*100).toFixed(0)}%`);
}

console.log('\n=== 2. BASE-4 BENCHMARKS BY CLASS (CURRENT) ===');
const cats = ['corvette', 'frigate', 'cruiser', 'superheavy_cruiser', 'capital_ship', 'titan', 'starbase', 'defense_structure'];
const base4Bench = {};
for (const cat of cats) {
  const b4 = current.allUnits.filter(u => BASE4.has(u.faction) && u.cat === cat && (u.totalCombatDps > 0 || cat === 'starbase'));
  base4Bench[cat] = {
    n: b4.length,
    medSup: median(b4.map(u => u.sup)),
    medCost: median(b4.map(u => u.eqCost)),
    medEhp: median(b4.map(u => u.ehp200)),
    medTotDps: median(b4.map(u => u.totalCombatDps)),
    medTotDpsSup: median(b4.map(u => u.totDpsPerSup)),
    medEhpSup: median(b4.map(u => u.ehpPerSup)),
    medTotDps1k: median(b4.map(u => u.totDpsPer1kCost)),
    medEhp1k: median(b4.map(u => u.ehpPer1kCost)),
    medPen: median(b4.map(u => u.avgPen)),
    medSpd: median(b4.map(u => u.speed))
  };
  const b = base4Bench[cat];
  console.log(`  ${cat.padEnd(19)} (n=${String(b.n).padStart(2)}) | Sup=${b.medSup.toFixed(0).padStart(3)} Cost=${b.medCost.toFixed(0).padStart(5)} | EHP=${b.medEhp.toFixed(0).padStart(5)} TotDPS=${b.medTotDps.toFixed(1).padStart(6)} | DPS/Sup=${b.medTotDpsSup.toFixed(2)} EHP/Sup=${b.medEhpSup.toFixed(0)} | DPS/1k=${b.medTotDps1k.toFixed(1)} EHP/1k=${b.medEhp1k.toFixed(0)} | Pen=${b.medPen.toFixed(0)}`);
}

console.log('\n=== 3. PER-FACTION AVERAGES vs BASE-4 MEDIAN BY CLASS ===');
for (const cat of cats) {
  const b = base4Bench[cat];
  if (!b.n) continue;
  console.log(`\n--- ${cat.toUpperCase()} (Base4 med: TotDPS/Sup=${b.medTotDpsSup.toFixed(2)}, EHP/Sup=${b.medEhpSup.toFixed(0)}, TotDPS/1k=${b.medTotDps1k.toFixed(1)}, EHP/1k=${b.medEhp1k.toFixed(0)}, TotDPS=${b.medTotDps.toFixed(1)}, EHP=${b.medEhp.toFixed(0)}) ---`);
  for (const f of FACTIONS) {
    const us = current.allUnits.filter(u => u.faction === f && u.cat === cat && (u.totalCombatDps > 0 || cat === 'starbase'));
    if (!us.length) { console.log(`  ${f.padEnd(16)}: (none)`); continue; }
    const mDpsSup = median(us.map(u => u.totDpsPerSup));
    const mEhpSup = median(us.map(u => u.ehpPerSup));
    const mDps1k = median(us.map(u => u.totDpsPer1kCost));
    const mEhp1k = median(us.map(u => u.ehpPer1kCost));
    const mDps = median(us.map(u => u.totalCombatDps));
    const mEhp = median(us.map(u => u.ehp200));
    const mCost = median(us.map(u => u.eqCost));
    const mPen = median(us.map(u => u.avgPen));
    const rDpsSup = b.medTotDpsSup ? (mDpsSup / b.medTotDpsSup).toFixed(2) + 'x' : '-';
    const rEhpSup = b.medEhpSup ? (mEhpSup / b.medEhpSup).toFixed(2) + 'x' : '-';
    const rDps1k = b.medTotDps1k ? (mDps1k / b.medTotDps1k).toFixed(2) + 'x' : '-';
    const rEhp1k = b.medEhp1k ? (mEhp1k / b.medEhp1k).toFixed(2) + 'x' : '-';
    console.log(`  ${f.padEnd(16)} (n=${String(us.length).padStart(2)}) | DPS/Sup=${mDpsSup.toFixed(2).padStart(5)}(${rDpsSup.padStart(5)}) EHP/Sup=${mEhpSup.toFixed(0).padStart(4)}(${rEhpSup.padStart(5)}) | DPS/1k=${mDps1k.toFixed(1).padStart(5)}(${rDps1k.padStart(5)}) EHP/1k=${mEhp1k.toFixed(0).padStart(4)}(${rEhp1k.padStart(5)}) | TotDPS=${mDps.toFixed(0).padStart(4)} EHP=${mEhp.toFixed(0).padStart(5)} Cost=${mCost.toFixed(0).padStart(5)} Pen=${mPen.toFixed(0)}`);
  }
}

// Save detailed JSON for follow-up unit-level inspection
fs.writeFileSync('balance_vs_base4.json', JSON.stringify({ current, origSgr2, base4Bench }, null, 2));
