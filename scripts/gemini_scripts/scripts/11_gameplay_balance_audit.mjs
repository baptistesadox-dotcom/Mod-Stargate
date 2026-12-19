import fs from 'node:fs';
import path from 'node:path';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};
const LAYER_ORDER = ['main', 'sgr2', 'mem', 'base'];
const OUT_DIR = 'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch';

function walk(dir, baseDir = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, baseDir, out);
    else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      out.push({ rel, relLower: rel.toLowerCase(), full, size: fs.statSync(full).size });
    }
  }
  return out;
}
function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

const layerFiles = {};
const vfs = new Map();
for (const layer of LAYER_ORDER) {
  const list = walk(ROOTS[layer]);
  layerFiles[layer] = new Map(list.map(f => [f.relLower, f]));
}
for (const layer of [...LAYER_ORDER].reverse()) {
  for (const [k, f] of layerFiles[layer]) vfs.set(k, { ...f, layer });
}
function getEnt(type, id) {
  const f = vfs.get(`entities/${id.toLowerCase()}.${type}`);
  if (!f) return null;
  try { return { layer: f.layer, rel: f.rel, data: readJson(f.full) }; } catch { return null; }
}

const locEn = {};
const locFr = {};
for (const layer of [...LAYER_ORDER].reverse()) {
  const fe = layerFiles[layer].get('localized_text/en.localized_text');
  if (fe) Object.assign(locEn, readJson(fe.full));
  const ff = layerFiles[layer].get('localized_text/fr.localized_text');
  if (ff) Object.assign(locFr, readJson(ff.full));
}
const tr = (k) => locFr[k] || locEn[k] || k || '';

const playerUniforms = readJson(vfs.get('uniforms/player.uniforms').full);
const PLAYABLE = playerUniforms.pickable_players || [];
const NPCS = [...(playerUniforms.npc_players_with_reputation || []), 'pirate_npc'];
const BASE_BENCHMARKS = ['trader_loyalist', 'advent_loyalist', 'vasari_loyalist'];

function computeWeaponDps(wData) {
  if (!wData) return { dps: 0, bombDps: 0, pen: 0, range: 0, bypass: 0 };
  const dmg = wData.damage || 0;
  const cd = wData.cooldown_duration || 1;
  // In Sins 2, top-level burst_pattern multiplies shots per cycle; effects.burst_pattern is visual only UNLESS weapon has top-level burst_pattern?
  // Wait: let's check both! Actually in Sins 2, top-level burst_pattern fires multiple shots, while effects.burst_pattern is visual salvo timing (damage is per attack cycle or per burst shot? Let's report raw damage/cd AND note burst_pattern separately!)
  const topBurst = Array.isArray(wData.burst_pattern) && wData.burst_pattern.length > 0 ? wData.burst_pattern.length : 1;
  const dps = (dmg * topBurst) / Math.max(cd, 0.05);
  const isBomb = wData.weapon_type === 'planet_bombing' || (wData.attack_target_type_groups || []).includes('planet');
  const pen = wData.penetration || 0;
  const range = wData.range || 0;
  const bypass = wData.firing?.bypass_shields_chance ?? wData.firing?.torpedo_firing_definition?.bypass_shields_chance ?? 0;
  return { dps: isBomb ? 0 : dps, bombDps: isBomb ? dps : 0, pen, range, bypass, topBurst, rawDmg: dmg, cd };
}

function analyzeUnit(uid) {
  const u = getEnt('unit', uid);
  if (!u?.data) return null;
  const d = u.data;
  const skinId = d.skins?.[0];
  const skin = skinId ? getEnt('unit_skin', skinId) : null;
  const nameKey = skin?.data?.skin_stages?.[0]?.gui?.name;
  const name = tr(nameKey) || uid;

  const hull = d.health?.levels?.[0]?.max_hull_points || 0;
  const armor = d.health?.levels?.[0]?.max_armor_points || 0;
  const armorStr = d.health?.levels?.[0]?.armor_strength || 0;
  const shield = d.health?.levels?.[0]?.max_shield_points || 0;
  const shieldRegen = d.health?.levels?.[0]?.shield_point_restore_rate || 0;
  const shieldBurst = d.health?.levels?.[0]?.shield_burst_restore?.restore_percentage || 0;
  const hullRegen = d.health?.levels?.[0]?.hull_point_restore_rate || 0;

  // Sins 2 armor damage reduction formula: damage_taken = dmg * (100 / (100 + max(0, armor_strength - pen)))
  // Wait: Sins 2 durability/armor_strength formula: multiplier = 1 + max(0, armor_strength - pen) / 100
  const ehpAtPen = (pen) => {
    const mult = 1 + Math.max(0, armorStr - pen) / 100;
    return hull + shield + armor * mult;
  };

  let totalDps = 0;
  let bombDps = 0;
  let maxRange = 0;
  let weightedPen = 0;
  let bypassDps = 0;
  let weaponCount = 0;
  const weaponDetails = [];
  for (const wRef of (d.weapons?.weapons || [])) {
    const w = getEnt('weapon', wRef.weapon);
    if (!w?.data) continue;
    const stats = computeWeaponDps(w.data);
    weaponCount++;
    totalDps += stats.dps;
    bombDps += stats.bombDps;
    if (stats.dps > 0) {
      maxRange = Math.max(maxRange, stats.range);
      weightedPen += stats.pen * stats.dps;
      bypassDps += stats.dps * stats.bypass;
    }
    weaponDetails.push({ id: wRef.weapon, dps: +stats.dps.toFixed(1), bombDps: +stats.bombDps.toFixed(1), pen: stats.pen, range: stats.range, bypass: stats.bypass, topBurst: stats.topBurst });
  }
  const avgPen = totalDps > 0 ? weightedPen / totalDps : 0;

  const price = d.build?.price || {};
  const credits = price.credits || 0;
  const metal = price.metal || 0;
  const crystal = price.crystal || 0;
  const exotics = (d.build?.exotic_price || []).reduce((s, e) => s + (e.count || 0), 0);
  const supply = d.build?.supply_cost || 0;
  const buildTime = d.build?.build_time || 0;
  // Normalized economic resource equivalent (credits + 3*metal + 4*crystal + 1200*exotics)
  const econCost = credits + 3 * metal + 4 * crystal + 1200 * exotics;

  const speed = d.physics?.max_linear_speed || 0;
  const squads = d.carrier?.base_max_squadron_capacity || 0;
  const tags = d.tags || [];
  const buildKind = d.build?.build_kind || '';
  const unitType = d.spatial?.radius ? (tags.find(t => ['titan', 'mem_supercapital', 'capital_ship', 'mem_superheavy_cruiser', 'cruiser', 'frigate', 'corvette', 'strikecraft', 'starbase', 'structure'].includes(t)) || buildKind || 'other') : 'other';

  const ehp0 = ehpAtPen(0);
  const ehp400 = ehpAtPen(400);

  return {
    id: uid,
    name,
    layer: u.layer,
    unitType,
    buildKind,
    tags,
    supply,
    buildTime,
    credits, metal, crystal, exotics, econCost,
    hull, armor, armorStr, shield, shieldRegen, shieldBurst, hullRegen,
    ehp0: Math.round(ehp0),
    ehp400: Math.round(ehp400),
    dps: +totalDps.toFixed(1),
    bombDps: +bombDps.toFixed(1),
    avgPen: Math.round(avgPen),
    bypassShare: totalDps > 0 ? +(bypassDps / totalDps).toFixed(2) : 0,
    maxRange,
    weaponCount,
    speed,
    squads,
    dpsPerSupply: supply > 0 ? +(totalDps / supply).toFixed(2) : 0,
    ehp400PerSupply: supply > 0 ? +(ehp400 / supply).toFixed(1) : 0,
    dpsPer1kCost: econCost > 0 ? +((totalDps * 1000) / econCost).toFixed(2) : 0,
    ehp400Per1kCost: econCost > 0 ? +((ehp400 * 1000) / econCost).toFixed(1) : 0,
    prereqs: d.build?.prerequisites || [],
    abilities: (d.abilities || []).flatMap(a => a.abilities || (a.ability ? [a.ability] : [])),
    weaponDetails,
  };
}

// 1. Analyze ALL 8 Playable Factions + 3 Base Game Benchmarks
const factionSummaries = {};
const allUnitsByClass = {};
const aiAuditIssues = [];

for (const pid of [...PLAYABLE, ...BASE_BENCHMARKS]) {
  const pl = getEnt('player', pid);
  if (!pl?.data) continue;
  const d = pl.data;
  const isBase = BASE_BENCHMARKS.includes(pid);

  // Economy & Macro
  const startAssets = d.default_starting_assets || {};
  const maxSupply = d.max_supply?.levels?.map(l => l.max_supply) || [];
  const startUnits = (d.starting_units_in_hyperspace?.required_units || []).map(r => r.unit);
  const startGravUnits = (d.starting_units_in_gravity_well?.required_units || []).map(r => r.unit);

  // Research summary
  const resIds = d.research?.research_subjects || [];
  const resByDomain = { military: { count: 0, byTier: [0,0,0,0,0,0], totalTime: 0, totalCred: 0, totalMet: 0, totalCry: 0, totalEx: 0 }, civilian: { count: 0, byTier: [0,0,0,0,0,0], totalTime: 0, totalCred: 0, totalMet: 0, totalCry: 0, totalEx: 0 } };
  for (const rid of resIds) {
    const r = getEnt('research_subject', rid);
    if (!r?.data) continue;
    const rd = r.data;
    const dom = resByDomain[rd.domain];
    if (!dom) continue;
    dom.count++;
    const t = rd.tier || 0;
    if (t < dom.byTier.length) dom.byTier[t]++;
    dom.totalTime += rd.research_time || 0;
    dom.totalCred += rd.price?.credits || 0;
    dom.totalMet += rd.price?.metal || 0;
    dom.totalCry += rd.price?.crystal || 0;
    dom.totalEx += (rd.exotic_price || []).reduce((s, e) => s + (e.count || 0), 0);
  }

  // Tier unlock requirements (tier_points / price / lab counts)
  const milTiers = (d.research?.research_domains?.military?.research_tiers || []).map((t, i) => ({
    tier: i,
    reqPoints: t.required_research_points ?? t.acquire_time ?? null,
    price: t.price || null,
    mods: (t.player_modifiers?.unit_modifiers || []).length + (t.player_modifiers?.empire_modifiers || []).length + (t.player_modifiers?.weapon_modifiers || []).length,
  }));
  const civTiers = (d.research?.research_domains?.civilian?.research_tiers || []).map((t, i) => ({
    tier: i,
    reqPoints: t.required_research_points ?? t.acquire_time ?? null,
    price: t.price || null,
    mods: (t.player_modifiers?.unit_modifiers || []).length + (t.player_modifiers?.empire_modifiers || []).length + (t.player_modifiers?.weapon_modifiers || []).length,
  }));

  // Collect all combat/buildable units & structures
  const unitSet = new Set([...(d.buildable_units || []), ...(d.faction_buildable_units || []), ...(d.buildable_strikecraft || []), ...(d.structures || [])]);
  const units = [];
  for (const uid of unitSet) {
    const stats = analyzeUnit(uid);
    if (!stats) continue;
    units.push(stats);
    if (!isBase && stats.supply > 0) {
      const cls = stats.unitType;
      if (!allUnitsByClass[cls]) allUnitsByClass[cls] = [];
      allUnitsByClass[cls].push({ faction: pid, ...stats });
    }
  }

  // Validate AI references inside player.ai!
  if (!isBase && d.ai) {
    const allPlayerUnits = new Set([...unitSet, ...startUnits, ...startGravUnits]);
    const allPlayerItems = new Set([...(d.ship_components || []), ...(d.planet_components || [])]);
    const resSet = new Set(resIds);
    // Check ai.research_priorities
    for (const rp of (d.ai.research_priorities || [])) {
      const rid = typeof rp === 'string' ? rp : rp.research_subject;
      if (rid && !resSet.has(rid)) {
        aiAuditIssues.push({ player: pid, area: 'ai.research_priorities', id: rid, issue: 'not_in_player_research_subjects' });
      }
    }
    // Check ai.priority_scheduler_overrides entries
    for (const ent of (d.ai.priority_scheduler_overrides?.entries || [])) {
      const doc = ent.doctrine || {};
      for (const it of (doc.items || [])) {
        if (!allPlayerItems.has(it)) {
          aiAuditIssues.push({ player: pid, area: `ai.priority_scheduler.${ent.id}.items`, id: it, issue: 'not_in_player_items' });
        }
      }
      for (const st of (doc.structures || [])) {
        if (!allPlayerUnits.has(st)) {
          aiAuditIssues.push({ player: pid, area: `ai.priority_scheduler.${ent.id}.structures`, id: st, issue: 'not_in_player_units_or_structures' });
        }
      }
      for (const rq of (doc.requires_in_well || [])) {
        if (!allPlayerUnits.has(rq)) {
          aiAuditIssues.push({ player: pid, area: `ai.priority_scheduler.${ent.id}.requires_in_well`, id: rq, issue: 'not_in_player_units_or_structures' });
        }
      }
    }
  }

  // Class counts
  const countsByClass = {};
  for (const u of units) countsByClass[u.unitType] = (countsByClass[u.unitType] || 0) + 1;

  factionSummaries[pid] = {
    isBase,
    layer: pl.layer,
    race: d.race,
    diplomaticTag: d.diplomatic_tag || null,
    homePlanet: d.home_planet?.unit || null,
    startingAssets: startAssets,
    startUnits,
    startGravUnits,
    asteroidRates: d.asteroid_extraction_rates || null,
    maxSupplyStart: maxSupply[0] || null,
    maxSupplyEnd: maxSupply[maxSupply.length - 1] || null,
    maxSupplyCurve: maxSupply,
    unitLimits: d.unit_limits || null,
    factionalVictory: Boolean(d.factional_victory),
    factionalVictoryDetail: d.factional_victory || null,
    shipComponentsCount: (d.ship_components || []).length,
    planetComponentsCount: (d.planet_components || []).length,
    structuresCount: (d.structures || []).length,
    buildableUnitsCount: (d.buildable_units || []).length,
    strikecraftCount: (d.buildable_strikecraft || []).length,
    countsByClass,
    researchTotal: resIds.length,
    resByDomain,
    milTiers,
    civTiers,
    aiConfig: {
      hasForceDesign: Boolean(d.ai?.force_design),
      forceDesign: d.ai?.force_design?.template || null,
      fleetMix: d.ai?.fleet_mix?.build_kind_quotas || null,
      schedOverridesCount: (d.ai?.priority_scheduler_overrides?.entries || []).length,
      researchPrioritiesCount: (d.ai?.research_priorities || []).length,
    },
    units,
  };
}

// 2. Compute Class Medians & Flag Outliers across the 8 Stargate factions!
const classBenchmarks = {};
const balanceOutliers = [];
for (const [cls, list] of Object.entries(allUnitsByClass)) {
  if (list.length < 3) continue;
  const combatList = list.filter(u => u.dps > 0 || u.squads > 0);
  if (combatList.length === 0) continue;
  const med = (arr) => {
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)] || 0;
  };
  const medDpsSup = med(combatList.map(u => u.dpsPerSupply));
  const medEhpSup = med(combatList.map(u => u.ehp400PerSupply));
  const medDpsCost = med(combatList.map(u => u.dpsPer1kCost));
  const medEhpCost = med(combatList.map(u => u.ehp400Per1kCost));
  const medPen = med(combatList.map(u => u.avgPen));
  const medSpeed = med(combatList.map(u => u.speed));
  classBenchmarks[cls] = {
    count: combatList.length,
    medDpsPerSupply: +medDpsSup.toFixed(2),
    medEhp400PerSupply: +medEhpSup.toFixed(1),
    medDpsPer1kCost: +medDpsCost.toFixed(2),
    medEhp400Per1kCost: +medEhpCost.toFixed(1),
    medPen: Math.round(medPen),
    medSpeed: Math.round(medSpeed),
  };
  for (const u of combatList) {
    const flags = [];
    if (medDpsSup > 0 && u.dpsPerSupply > medDpsSup * 2.2) flags.push(`HIGH_DPS/SUP (${u.dpsPerSupply} vs med ${medDpsSup.toFixed(2)})`);
    if (medDpsSup > 0 && u.dps > 0 && u.squads === 0 && u.dpsPerSupply < medDpsSup * 0.35) flags.push(`LOW_DPS/SUP (${u.dpsPerSupply} vs med ${medDpsSup.toFixed(2)})`);
    if (medEhpSup > 0 && u.ehp400PerSupply > medEhpSup * 2.2) flags.push(`HIGH_EHP/SUP (${u.ehp400PerSupply} vs med ${medEhpSup.toFixed(1)})`);
    if (medEhpSup > 0 && u.ehp400PerSupply < medEhpSup * 0.35) flags.push(`LOW_EHP/SUP (${u.ehp400PerSupply} vs med ${medEhpSup.toFixed(1)})`);
    if (medDpsCost > 0 && u.dpsPer1kCost > medDpsCost * 2.3) flags.push(`HIGH_DPS/COST (${u.dpsPer1kCost} vs med ${medDpsCost.toFixed(2)})`);
    if (u.buildTime <= 0) flags.push('ZERO_BUILD_TIME');
    if (u.econCost <= 0) flags.push('ZERO_COST');
    if (flags.length > 0) {
      balanceOutliers.push({ faction: u.faction, cls, id: u.id, name: u.name, supply: u.supply, econCost: u.econCost, dps: u.dps, ehp400: u.ehp400, pen: u.avgPen, bypass: u.bypassShare, flags });
    }
  }
}

// 3. Analyze ALL 9 NPCs
const npcSummaries = {};
for (const nid of NPCS) {
  const pl = getEnt('player', nid);
  if (!pl?.data) continue;
  const d = pl.data;
  const repLevels = (d.npc?.reputation?.levels || []).map((lv, i) => ({
    level: i,
    repReq: lv.required_reputation_points,
    rewards: (lv.rewards || []).map(r => {
      const rw = getEnt('npc_reward', r.reward);
      return {
        id: r.reward,
        type: rw?.data?.type || 'MISSING',
        cost: r.price || r.influence_points_cost || null,
        cooldown: r.cooldown_duration || null,
      };
    }),
  }));
  npcSummaries[nid] = {
    layer: pl.layer,
    name: tr(d.npc?.visuals?.[0]?.name),
    description: tr(d.npc?.visuals?.[0]?.description),
    units: (d.buildable_units || []),
    unitStats: (d.buildable_units || []).map(analyzeUnit).filter(Boolean).map(u => ({ id: u.id, name: u.name, supply: u.supply, dps: u.dps, ehp400: u.ehp400, pen: u.avgPen })),
    hasSimpleRaid: Boolean(d.npc?.simple_raid),
    simpleRaid: d.npc?.simple_raid || null,
    aiParams: d.npc?.ai_params || null,
    repLevels,
  };
}

// 4. Compare MAIN uniforms/player_ai.uniforms vs BASE uniforms/player_ai.uniforms (numeric diffs)
const mainAiU = readJson(path.join(ROOTS.main, 'uniforms', 'player_ai.uniforms'));
const baseAiU = readJson(path.join(ROOTS.base, 'uniforms', 'player_ai.uniforms'));
const aiUniformDiffs = [];
function diffObj(a, b, p = '') {
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const k of keys) {
    const np = p ? `${p}.${k}` : k;
    const va = a?.[k];
    const vb = b?.[k];
    if (JSON.stringify(va) === JSON.stringify(vb)) continue;
    if (va && vb && typeof va === 'object' && typeof vb === 'object' && !Array.isArray(va) && !Array.isArray(vb)) {
      diffObj(va, vb, np);
    } else {
      aiUniformDiffs.push({ path: np, base: vb, main: va });
    }
  }
}
diffObj(mainAiU, baseAiU);

// 5. Check if sgr87_* / sgr86_* entities are referenced in the 3 unzipped scenarios
const scenDir = path.join(OUT_DIR, 'scenarios_unzipped');
const scenText = ['sgr87_routes_2', 'sgr87_routes_4', 'sgr87_routes_6']
  .map(s => fs.readFileSync(path.join(scenDir, s, 'galaxy_chart.json'), 'utf8') + fs.readFileSync(path.join(scenDir, s, 'galaxy_chart_fillings.json'), 'utf8'))
  .join('\n');
const scenRefs = ['sgr86_containment', 'sgr86_convoy', 'sgr87_open_front', 'sgr87_rebuild', 'sgr87_signal', 'sgr87_aux_asurans']
  .map(k => ({ key: k, inScenarios: scenText.includes(k) }));

// Save full JSONs for detailed analysis
fs.writeFileSync(path.join(OUT_DIR, '11_factions_full.json'), JSON.stringify(factionSummaries, null, 2));
fs.writeFileSync(path.join(OUT_DIR, '11_balance_and_npcs.json'), JSON.stringify({ classBenchmarks, balanceOutliers, aiAuditIssues, npcSummaries, aiUniformDiffs, scenRefs }, null, 2));

// Print concise executive tables to stdout
console.log('=== PLAYABLE FACTIONS MACRO COMPARISON ===');
for (const pid of [...PLAYABLE, ...BASE_BENCHMARKS]) {
  const f = factionSummaries[pid];
  const tag = f.isBase ? '[BASE]' : '[SGR] ';
  console.log(`${tag} ${pid.padEnd(18)} | Start C/M/Cr=${f.startingAssets.credits}/${f.startingAssets.metal}/${f.startingAssets.crystal} | Sup=${f.maxSupplyStart}->${f.maxSupplyEnd} | Units=${f.buildableUnitsCount} Str=${f.structuresCount} SC=${f.strikecraftCount} | Items S/P=${f.shipComponentsCount}/${f.planetComponentsCount} | Tech=${f.researchTotal} (M:${f.resByDomain.military.count} C:${f.resByDomain.civilian.count}) | Vic=${f.factionalVictory} | Dip=${f.diplomaticTag || 'NONE'}`);
}

console.log('\n=== CLASS BENCHMARKS (MEDIAN ACROSS 8 SGR FACTIONS) ===');
for (const [cls, b] of Object.entries(classBenchmarks)) {
  console.log(`  ${cls.padEnd(22)} (n=${String(b.count).padStart(2)}) | DPS/Sup=${b.medDpsPerSupply} | EHP400/Sup=${b.medEhp400PerSupply} | DPS/1kCost=${b.medDpsPer1kCost} | EHP400/1kCost=${b.medEhp400Per1kCost} | Pen=${b.medPen} | Spd=${b.medSpeed}`);
}

console.log(`\n=== BALANCE OUTLIERS (${balanceOutliers.length}) ===`);
for (const o of balanceOutliers) {
  console.log(`  [${o.faction}] ${o.cls} ${o.id} (${o.name}) sup=${o.supply} dps=${o.dps} ehp=${o.ehp400} pen=${o.pen} bypass=${o.bypass} -> ${o.flags.join('; ')}`);
}

console.log(`\n=== AI AUDIT ISSUES (${aiAuditIssues.length}) ===`);
for (const x of aiAuditIssues) console.log(' ', JSON.stringify(x));

console.log(`\n=== AI UNIFORM DIFFS vs BASE 2.20.0 (${aiUniformDiffs.length}) ===`);
for (const d of aiUniformDiffs.slice(0, 25)) {
  console.log(`  ${d.path}: base=${JSON.stringify(d.base)?.slice(0, 80)} -> main=${JSON.stringify(d.main)?.slice(0, 80)}`);
}

console.log('\n=== NPC FACTIONS SUMMARY ===');
for (const [nid, n] of Object.entries(npcSummaries)) {
  const rewCount = n.repLevels.reduce((s, l) => s + l.rewards.length, 0);
  console.log(`  ${nid.padEnd(22)} [${n.layer}] "${n.name}" | units=${n.units.length} | repLevels=${n.repLevels.length} | rewards=${rewCount} | colonize=${n.aiParams?.will_fleet_colonize}`);
}

console.log('\n=== SCENARIO REFS FOR sgr86/sgr87 ===');
console.log(JSON.stringify(scenRefs));
