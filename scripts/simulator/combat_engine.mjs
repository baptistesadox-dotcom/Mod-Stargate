// High-resolution 1-second Tactical Gravity-Well Combat Simulator for Sins II / SGR2
// Models: exact Sins II durability/penetration (100/(100+max(0,durability-pen))) + armor mitigation (100/(100+armorStr)),
// shield bypass, shield burst restore, in-combat regen, max_range_weapon_index stand-off & closing speed,
// weapon target filters with retargeting, PD interception vs missiles & strikecraft,
// per-level carrier hangar capacity & rebuild timers, level/tech-gated active abilities, Capital/Titan XP, and hyperspace retreat.

export function computeFactionModifiers(factionData, completedTechsSet) {
  const wpnByTag = {}; // tag -> { damage, cooldown_duration, range, penetration }
  const unitByTag = {}; // tag -> { max_hull_points, max_armor_points, armor_strength, max_shield_points, ... }
  const fleetByShip = {};
  const burstTypes = new Set();
  const emp = {
    max_supply_add: 0,
    max_supply_scalar: 0,
    civilian_research_rate: 0,
    military_research_rate: 0,
    trade_credits_income_rate: 0,
    trade_metal_income_rate: 0,
    trade_crystal_income_rate: 0,
    credits_income_rate: 0,
    metal_income_rate: 0,
    crystal_income_rate: 0
  };

  for (const rId of completedTechsSet) {
    const rs = factionData.research[rId];
    if (!rs) continue;
    for (const type of rs.burstTypes || []) burstTypes.add(type);

    for (const m of rs.weaponMods) {
      if (m.weapon_type === 'planet_bombing') continue;
      const tags = (m.tags && m.tags.length) ? m.tags : ['ALL'];
      for (const t of tags) {
        if (!wpnByTag[t]) wpnByTag[t] = {};
        wpnByTag[t][m.modifier_type] = (wpnByTag[t][m.modifier_type] || 0) + (m.value || 0);
      }
    }

    for (const m of rs.fleetMods || []) for (const ship of m.ships) {
      const row = fleetByShip[ship] ??= {};
      row[m.modifier_type] = (row[m.modifier_type] || 0) + m.value;
    }
    for (const m of rs.unitMods) {
      // Wraith research adds points per second independently of percentage bonuses.
      const key = m.value_behavior === 'additive' && /_point_restore_rate$/.test(m.modifier_type)
        ? m.modifier_type + '_flat' : m.modifier_type;
      const tags = (m.tags && m.tags.length) ? m.tags : ['ALL'];
      for (const t of tags) {
        if (!unitByTag[t]) unitByTag[t] = {};
        unitByTag[t][key] = (unitByTag[t][key] || 0) + (m.value || 0);
      }
    }

    for (const m of rs.empireMods) {
      if (m.modifier_type === 'max_supply') {
        if (m.value_behavior === 'scalar') emp.max_supply_scalar += (m.value || 0);
        else emp.max_supply_add += (m.value || 0);
      } else if (m.modifier_type in emp) {
        emp[m.modifier_type] += (m.value || 0);
      }
    }

    for (const m of rs.planetMods) {
      if (/credit.*income/i.test(m.modifier_type) && m.value_behavior === 'scalar') emp.credits_income_rate += (m.value || 0);
      if (/metal.*income/i.test(m.modifier_type) && m.value_behavior === 'scalar') emp.metal_income_rate += (m.value || 0);
      if (/crystal.*income/i.test(m.modifier_type) && m.value_behavior === 'scalar') emp.crystal_income_rate += (m.value || 0);
    }
  }

  return { wpnByTag, unitByTag, fleetByShip, burstTypes, emp, unlocked: new Set(completedTechsSet) };
}

function sumTagMod(modMap, entityTags, key) {
  let total = (modMap.ALL && modMap.ALL[key]) || 0;
  // Avoid double-counting when a tech applies to multiple tags present on the same weapon/unit:
  // take max across specific tags for weapon_modifiers, sum distinct role tags carefully
  let bestSpecific = 0;
  let negSpecific = 0;
  for (const t of entityTags) {
    const v = modMap[t] && modMap[t][key];
    if (!v) continue;
    if (v > bestSpecific) bestSpecific = v;
    if (v < negSpecific) negSpecific = v;
  }
  return total + bestSpecific + negSpecific;
}

export function buildCombatUnitInstance(unitDef, factionData, mods, level = 1, itemBonus = null, side = 0, startX = 0) {
  const lvIdx = Math.max(0, Math.min(level - 1, unitDef.levels.length - 1));
  const lv = unitDef.levels[lvIdx];
  const tags = unitDef.tags;
  const fleet = mods.fleetByShip?.[unitDef.id];
  const bonus = key => sumTagMod(mods.unitByTag, tags, key) + (fleet?.[key] || 0);

  const hullMult   = 1 + bonus('max_hull_points') + ((itemBonus && itemBonus.hullMult) || 0);
  const armorMult  = 1 + bonus('max_armor_points') + ((itemBonus && itemBonus.armorMult) || 0);
  const shieldMult = 1 + bonus('max_shield_points') + ((itemBonus && itemBonus.shieldMult) || 0);
  const armStrAdd  = bonus('armor_strength') + ((itemBonus && itemBonus.armorStr) || 0);

  const regeneration = (pool, rate, scalar, floor) =>
    (rate + bonus(pool + '_point_restore_rate_flat')) * (1 + bonus(pool + '_point_restore_rate')) *
    Math.max(floor, scalar + bonus(pool + '_point_restore_scalar_after_damage_taken'));
  const speedMult     = 1 + bonus('max_linear_speed');
  const abCdMult      = Math.max(0.5, 1 + bonus('ability_cooldown_duration'));
  const scBtMult      = Math.max(0.45, 1 + bonus('strikecraft_build_time'));

  const maxHull = Math.max(1, lv.hull * hullMult);
  const maxArmor = lv.armor * armorMult;
  const maxShield = lv.shield * shieldMult;
  const armorStr = lv.armorStr + armStrAdd;

  // Antimatter & level weapon scaling
  const amLv = unitDef.amLevels[Math.min(lvIdx, unitDef.amLevels.length - 1)] || { max: 0, regen: 0, wpnDmgBonus: 0, wpnCdBonus: 0 };

  const maxAm = amLv.max * (1 + bonus('max_antimatter'));

  // Compute effective weapons
  const weapons = [];
  let maxRange = 0;
  let pdDps = 0;
  let bombDps = 0;
  let totalEstDps = 0;

  for (const w of unitDef.weapons) {
    if (w.gate && !w.gate.some(g => g.every(k => mods.unlocked?.has(k)))) continue;
    if (w.isBombing) { bombDps += w.bombDps * w.count; continue; }
    const dmgMult = Math.max(0.2, 1 + sumTagMod(mods.wpnByTag, w.tags, 'damage') + (amLv.wpnDmgBonus || 0) + ((itemBonus && itemBonus.dmgMult) || 0));
    const cdMult  = Math.max(0.45, 1 + sumTagMod(mods.wpnByTag, w.tags, 'cooldown_duration') + (amLv.wpnCdBonus || 0));
    const rngMult = 1 + sumTagMod(mods.wpnByTag, w.tags, 'range');
    const effDps = (w.baseDps * w.count * dmgMult) / cdMult;
    const effRange = w.range * rngMult;
    if (w.isPD) {
      pdDps += effDps;
      // In Sins II, point_defense turrets ALSO engage enemy ships in range when not busy intercepting!
      weapons.push({
        dps: effDps,
        pen: w.penetration,
        range: effRange,
        bypass: w.bypassShields,
        isMissile: false,
        isDrone: false,
        isPD: true,
        validTargets: w.validTargets || null
      });
      totalEstDps += effDps * 0.65;
      if (effRange > maxRange) maxRange = effRange;
    } else {
      weapons.push({
        dps: effDps,
        pen: w.penetration,
        range: effRange,
        bypass: Math.min(1, w.bypassShields + sumTagMod(mods.wpnByTag, w.tags, 'bypass_shields_chance')),
        isMissile: w.isMissile,
        isDrone: !!w.isDrone,
        isPD: false,
        validTargets: w.validTargets || null
      });
      totalEstDps += effDps;
      if (effRange > maxRange) maxRange = effRange;
    }
  }

  // Carrier squadrons (using per-level squadron capacity when available)
  const squadrons = [];
  const effSquadCap = (unitDef.squads && unitDef.squads.length > 0)
    ? (unitDef.squads[Math.min(lvIdx, unitDef.squads.length - 1)] ?? unitDef.squadCap)
    : unitDef.squadCap;
  if (effSquadCap > 0 && factionData.strikecraft.length > 0) {
    const bombers = factionData.strikecraft.filter(s => s.strikecraft && s.strikecraft.kind === 'bomber');
    const fighters = factionData.strikecraft.filter(s => !s.strikecraft || s.strikecraft.kind !== 'bomber');
    const primaryBomber = bombers[0] || fighters[0];
    const primaryFighter = fighters[0] || bombers[0];

    for (let i = 0; i < effSquadCap; i++) {
      // Standard mix: ~60% bomber (anti-ship) + ~40% fighter (air superiority) when both exist
      const scDef = (bombers.length && fighters.length) ? (i % 5 < 3 ? primaryBomber : primaryFighter) : (primaryBomber || primaryFighter);
      const sz = scDef.strikecraft ? scDef.strikecraft.squadronSize : 1;
      const scLv = scDef.levels[0];
      const scMaxHp = (scLv.hull + scLv.armor + scLv.shield) * sz;
      let scDps = 0, scPen = 0, scBypass = 0;
      for (const sw of scDef.weapons) {
        if (sw.isBombing) continue;
        const dm = 1 + sumTagMod(mods.wpnByTag, sw.tags, 'damage');
        const cm = Math.max(0.5, 1 + sumTagMod(mods.wpnByTag, sw.tags, 'cooldown_duration'));
        const d = (sw.baseDps * sw.count * sz * dm) / cm;
        scDps += d;
        scPen += d * sw.penetration;
        scBypass += d * sw.bypassShields;
      }
      if (scDps > 0) { scPen /= scDps; scBypass /= scDps; }
      squadrons.push({
        kind: (scDef.strikecraft && scDef.strikecraft.kind) || 'interceptor',
        hp: scMaxHp,
        maxHp: scMaxHp,
        rebuildTime: (scDef.strikecraft ? scDef.strikecraft.buildTime : 35) * scBtMult,
        rebuildTimer: 0,
        dps: scDps,
        pen: scPen,
        bypass: scBypass
      });
      totalEstDps += scDps * 0.85;
    }
  }

  // Abilities (gated by unit level & unlocked tech prerequisites)
  const unlockedSet = mods.unlocked || new Set();
  // Ability power: +0.5 % per point on what abilities deal or restore (see scripts/ship_abilities/build.cjs)
  const abPower = 1 + 0.005 * bonus('spell_power');
  const abilities = unitDef.abilities
    .filter(a => {
      if (level < (a.minimum || 1)) return false;
      if (a.levelPrereqs && a.levelPrereqs.length > 0) {
        return a.levelPrereqs.some(grp => grp.every(k => unlockedSet.has(k)));
      }
      return true;
    })
    .map(a => ({
      ...a,
      power: ['aoe_damage', 'single_damage', 'shield_restore', 'hull_repair'].includes(a.kind) ? a.power * abPower : a.power,
      renewal: a.renewal && { ...a.renewal, hull: a.renewal.hull * abPower, armor: a.renewal.armor * abPower, shield: a.renewal.shield * abPower,
        initial: a.renewal.initial.map(op => ({ ...op, points: op.points * abPower })) },
      effCd: a.cooldown * abCdMult,
      cdLeft: Math.min(6, a.cooldown * 0.15) // brief initial lock before first cast
    }));

  return {
    uid: unitDef.id,
    targetType: unitDef.targetType,
    role: unitDef.role,
    kind: unitDef.kind || null,
    durability: unitDef.durability || 0,
    isStructure: unitDef.role === 'starbase' || unitDef.role === 'defense' || unitDef.role === 'inhibitor' || unitDef.role === 'repair_bay',
    isInhibitor: unitDef.role === 'inhibitor',
    isRepairBay: unitDef.role === 'repair_bay',
    supply: unitDef.supply,
    level,
    side,
    x: startX,
    speed: unitDef.speed * speedMult,
    hyperCharge: (unitDef.hyperCharge || 8) * Math.max(0, 1 + bonus('hyperspace_charge_time')),
    hull: maxHull, maxHull,
    armor: maxArmor, maxArmor, armorStr,
    shield: maxShield, maxShield,
    hullRegen: regeneration('hull', lv.hullRegen, lv.hullCombatScalar, 0.08),
    armorRegen: regeneration('armor', lv.armorRegen, lv.armorCombatScalar, 0.08),
    shieldRegen: regeneration('shield', lv.shieldRegen, lv.shieldCombatScalar, 0.12),
    // The health table gives the size of a burst, not permission to use one.
    // Only permanent research unlocks are modelled here.
    burstPct: mods.burstTypes?.has(unitDef.targetType) ? Math.min(1, lv.burstPct * (1 + bonus('shield_burst_restore_points'))) : 0,
    burstCd: (lv.burstCd || 30) * (1 + bonus('shield_burst_restore_cooldown_duration')),
    burstCdLeft: 0,
    weapons,
    maxRange: maxRange || 5000,
    rangeIndex: unitDef.rangeIndex || null,
    pdDps,
    bombDps,
    totalEstDps,
    squadrons,
    am: maxAm, maxAm, amRegen: amLv.regen * (1 + bonus('antimatter_restore_rate')),
    abilities,
    dpsBuffMult: 1, dpsBuffTimer: 0,
    jamDebuffMult: 1, jamDebuffTimer: 0,
    retreating: false,
    retreatTimer: 0,
    alive: true,
    escaped: false,
    dmgDealt: 0,
    scDmgDealt: 0,
    abDmgDealt: 0,
    abHealDone: 0
  };
}

export function applyDamageToUnit(target, rawDmg, pen, bypass, pdMissileMitigation = 0, isMissile = false) {
  if (!target.alive || rawDmg <= 0) return 0;
  let dmg = isMissile ? rawDmg * (1 - pdMissileMitigation) : rawDmg;
  if (dmg <= 0) return 0;

  // Exact Sins II durability vs penetration multiplier (applied before shields/armor/hull)
  dmg *= 100 / (100 + Math.max(0, (target.durability || 0) - pen));

  let dealt = 0;
  const bypassDmg = dmg * bypass;
  let normalDmg = dmg - bypassDmg;

  // 1. Shield absorption
  if (normalDmg > 0 && target.shield > 0) {
    const absorbed = Math.min(target.shield, normalDmg);
    target.shield -= absorbed;
    normalDmg -= absorbed;
    dealt += absorbed;

    // Trigger shield burst restore when shields break
    if (target.shield <= 0 && target.burstPct > 0 && target.burstCdLeft <= 0) {
      target.shield = target.maxShield * target.burstPct;
      target.burstCdLeft = target.burstCd;
    }
  }

  // 2. Armor (exact Sins II armor strength reduction, distinct from durability/penetration)
  let toArmorHull = normalDmg + bypassDmg;
  if (toArmorHull > 0 && target.armor > 0) {
    const armMult = 100 / (100 + Math.max(0, target.armorStr));
    const effDmg = toArmorHull * armMult;
    if (effDmg <= target.armor) {
      target.armor -= effDmg;
      dealt += effDmg;
      toArmorHull = 0;
    } else {
      const usedFraction = target.armor / effDmg;
      dealt += target.armor;
      target.armor = 0;
      toArmorHull *= (1 - usedFraction);
    }
  }

  // 3. Hull
  if (toArmorHull > 0) {
    const h = Math.min(target.hull, toArmorHull);
    target.hull -= h;
    dealt += h;
    if (target.hull <= 0.01) {
      target.hull = 0;
      target.alive = false;
    }
  }
  return dealt;
}

function pickTarget(attacker, enemies, rng) {
  let best = null;
  let bestScore = -1e9;
  // Sample up to 10 alive enemies for O(1) speed in huge late-game battles
  const n = enemies.length;
  const step = n > 12 ? Math.max(1, Math.floor(n / 10)) : 1;
  const offset = n > 12 ? Math.floor(rng() * step) : 0;

  for (let i = offset; i < n; i += step) {
    const e = enemies[i];
    if (!e.alive || e.escaped) continue;
    const dist = Math.abs(e.x - attacker.x);
    let score = -dist * 0.0006;

    // Focus-fire preference on damaged units (Lanchester square law realism)
    const hpFrac = (e.hull + e.armor + e.shield) / Math.max(1, e.maxHull + e.maxArmor + e.maxShield);
    score += (1 - hpFrac) * 2.4;

    // Class-match weighting
    const heavyAttacker = attacker.role === 'titan' || attacker.role === 'capital' || attacker.role === 'superheavy' || attacker.role === 'starbase';
    const heavyTarget = e.role === 'titan' || e.role === 'capital' || e.role === 'superheavy' || e.role === 'starbase';
    if (heavyAttacker && heavyTarget) score += 1.2;
    if (!heavyAttacker && !heavyTarget) score += 0.8;
    if (e.isInhibitor) score += 0.6;
    if (dist <= attacker.maxRange) score += 3.0;

    if (score > bestScore) { bestScore = score; best = e; }
  }
  return best;
}

// Start a repeated repair on those who need it: the caster, the worst-hit ally or everyone in range. Never stacks.
function startRenewal(ab, u, friends, stats, side) {
  const r = ab.renewal, scope = ab.renewalScope;
  const lack = f => (r.shield ? 1 - f.shield / Math.max(1, f.maxShield) : 0) * (f.maxShield > 0 ? 1 : 0)
    + (r.hull ? 1 - f.hull / f.maxHull : 0) + (r.armor && f.maxArmor > 0 ? 1 - f.armor / f.maxArmor : 0);
  const eligible = f => f.alive && !f.escaped && lack(f) > 0.12 &&
    (!scope.types.length || scope.types.includes(f.targetType));
  let targets = scope.area ? friends.filter(f => Math.abs(f.x - u.x) <= (ab.radius || 5000))
    : scope.targeted ? friends.filter(f => f !== u && (!scope.range || Math.abs(f.x - u.x) <= scope.range)) : [u];
  targets = targets.filter(eligible);
  if (scope.targeted && !scope.area && targets.length > 1) targets = [targets.reduce((a, b) => lack(b) > lack(a) ? b : a)];
  for (const f of targets) {
    for (const { type, points } of r.initial) {
      const pools = type === 'shields_only' ? ['shield'] : type === 'hull_and_armor_only' ? ['hull','armor'] : [];
      for (const pool of pools) {
        const max = pool === 'shield' ? f.maxShield : pool === 'hull' ? f.maxHull : f.maxArmor;
        const add = Math.min(points, max - f[pool]);
        f[pool] += add;
        u.abHealDone += add;
        stats.abHeal[side] += add;
      }
    }
    (f.renewals ??= new Map()).set(ab.id, { ...r, left: r.seconds, by: u });
  }
  return targets.length > 0;
}

/**
 * Resolves a tactical battle between sideA (attackers) and sideB (defenders) in a gravity well.
 * Returns detailed outcome: winner (0 or 1 or -1 draw), durationSec, surviving units per side,
 * supply killed, damage breakdown (guns vs strikecraft vs abilities).
 */
export function resolveTacticalBattle(unitsA, unitsB, opts = {}) {
  const maxSeconds = opts.maxSeconds || 240;
  const allowRetreatA = opts.allowRetreatA !== false;
  const allowRetreatB = opts.allowRetreatB !== false;
  const rng = opts.rng || Math.random;

  // Place attackers at x = 0..1000, defenders at x = 10500..11500
  for (const u of unitsA) u.x = 400 + rng() * 600;
  for (const u of unitsB) u.x = u.isStructure ? (11200 + rng() * 400) : (10200 + rng() * 800);

  const sides = [unitsA, unitsB];
  const stats = {
    duration: 0,
    gunDmg: [0, 0],
    scDmg: [0, 0],
    abDmg: [0, 0],
    abHeal: [0, 0],
    supplyLost: [0, 0],
    kills: [0, 0],
    retreated: [0, 0]
  };

  for (let sec = 1; sec <= maxSeconds; sec++) {
    stats.duration = sec;
    const alive0 = unitsA.filter(u => u.alive && !u.escaped);
    const alive1 = unitsB.filter(u => u.alive && !u.escaped);
    if (alive0.length === 0 || alive1.length === 0) break;

    const aliveSides = [alive0, alive1];

    // Check inhibitors & repair bays & total PD per side
    const hasInhibitor = [
      alive0.some(u => u.isInhibitor),
      alive1.some(u => u.isInhibitor)
    ];
    const hasRepairBay = [
      alive0.some(u => u.isRepairBay),
      alive1.some(u => u.isRepairBay)
    ];
    const totalPd = [
      alive0.reduce((s, u) => s + u.pdDps, 0),
      alive1.reduce((s, u) => s + u.pdDps, 0)
    ];
    const incomingMissileDps = [0, 0];
    for (let s = 0; s < 2; s++) {
      for (const u of aliveSides[s]) {
        for (const w of u.weapons) if (w.isMissile) incomingMissileDps[1 - s] += w.dps;
      }
    }
    const pdMissileMit = [
      Math.min(0.50, totalPd[0] / (incomingMissileDps[0] * 2.8 + 15)),
      Math.min(0.50, totalPd[1] / (incomingMissileDps[1] * 2.8 + 15))
    ];

    // Check tactical retreat trigger after 20s
    if (sec >= 20 && sec % 5 === 0) {
      const pwr = [
        alive0.reduce((s, u) => s + (u.hull + u.armor + u.shield) * (u.totalEstDps + 10), 0),
        alive1.reduce((s, u) => s + (u.hull + u.armor + u.shield) * (u.totalEstDps + 10), 0)
      ];
      if (allowRetreatA && !hasInhibitor[1] && pwr[0] < pwr[1] * 0.25) {
        for (const u of alive0) if (!u.isStructure && !u.retreating) { u.retreating = true; u.retreatTimer = u.hyperCharge; }
      }
      if (allowRetreatB && !hasInhibitor[0] && pwr[1] < pwr[0] * 0.22) {
        for (const u of alive1) if (!u.isStructure && !u.retreating) { u.retreating = true; u.retreatTimer = u.hyperCharge; }
      }
    }

    // Collect active squadrons per side for strikecraft combat
    const activeSq = [[], []];
    for (let s = 0; s < 2; s++) {
      for (const u of aliveSides[s]) {
        for (const sq of u.squadrons) {
          if (sq.hp > 0) activeSq[s].push({ sq, owner: u });
          else if (sq.rebuildTimer > 0) {
            sq.rebuildTimer -= 1;
            if (sq.rebuildTimer <= 0) sq.hp = sq.maxHp;
          }
        }
      }
    }

    // Process each side (alternate first-acting side each second to eliminate tick-order bias)
    const sideOrder = (sec & 1) ? [0, 1] : [1, 0];
    for (const s of sideOrder) {
      const friends = aliveSides[s];
      const enemies = aliveSides[1 - s];
      if (!enemies.length) break;

      // Enemy repair bay aura (+18 hull/s spread across damaged friendlies)
      if (hasRepairBay[s]) {
        const damaged = friends.filter(f => !f.isStructure && f.hull < f.maxHull);
        if (damaged.length) {
          const healEach = 60 / Math.min(3, damaged.length);
          for (let k = 0; k < Math.min(3, damaged.length); k++) {
            damaged[k].hull = Math.min(damaged[k].maxHull, damaged[k].hull + healEach);
          }
        }
      }

      for (const u of friends) {
        if (!u.alive || u.escaped) continue;

        // Timers & passive regen
        if (u.burstCdLeft > 0) u.burstCdLeft -= 1;
        if (u.dpsBuffTimer > 0) { u.dpsBuffTimer -= 1; if (u.dpsBuffTimer <= 0) u.dpsBuffMult = 1; }
        if (u.jamDebuffTimer > 0) { u.jamDebuffTimer -= 1; if (u.jamDebuffTimer <= 0) u.jamDebuffMult = 1; }
        if (u.am < u.maxAm) u.am = Math.min(u.maxAm, u.am + u.amRegen);
        if (u.shield < u.maxShield) u.shield = Math.min(u.maxShield, u.shield + u.shieldRegen);
        if (u.armor < u.maxArmor) u.armor = Math.min(u.maxArmor, u.armor + u.armorRegen);
        if (u.hull < u.maxHull) u.hull = Math.min(u.maxHull, u.hull + u.hullRegen);

        if (u.renewals) for (const [id, r] of u.renewals) {
          let done = 0;
          for (const [pool, max] of [['hull', u.maxHull], ['armor', u.maxArmor], ['shield', u.maxShield]]) {
            const add = Math.min(max - u[pool], r[pool] * max);
            if (add > 0) { u[pool] += add; done += add; }
          }
          r.by.abHealDone += done;
          stats.abHeal[s] += done;
          if (--r.left <= 0) u.renewals.delete(id);
        }

        // Retreating ship charges hyperspace instead of advancing
        if (u.retreating) {
          if (hasInhibitor[1 - s]) { u.retreating = false; }
          else {
            u.retreatTimer -= 1;
            if (u.retreatTimer <= 0) { u.escaped = true; stats.retreated[s]++; continue; }
          }
        }

        const target = pickTarget(u, enemies, rng);
        if (!target) continue;

        const dist = Math.abs(target.x - u.x);
        const desiredRange = (u.rangeIndex || u.maxRange) * 0.85;
        if (!u.isStructure && !u.retreating && dist > desiredRange && u.speed > 0) {
          const stepDist = Math.min(u.speed, dist - desiredRange);
          u.x += (target.x > u.x ? stepDist : -stepDist);
        }

        const newDist = Math.abs(target.x - u.x);
        const dpsMult = u.dpsBuffMult * u.jamDebuffMult;

        // 1. Ship weapons fire if in range (respecting target filters with retargeting; PD splits fire)
        const pdBusyFrac = Math.min(0.75, (incomingMissileDps[s] * 0.012 + activeSq[1 - s].length * 0.08));
        for (const w of u.weapons) {
          let victim = target;
          if (w.validTargets && w.validTargets.length > 0 && !w.validTargets.includes(target.kind || target.role)) {
            victim = null;
            let bestDist = Infinity;
            for (const h of enemies) {
              if (!h.alive || h.escaped) continue;
              if (!w.validTargets.includes(h.kind || h.role)) continue;
              const hd = Math.abs(h.x - u.x);
              if (hd <= w.range && hd < bestDist) {
                victim = h;
                bestDist = hd;
              }
            }
            if (!victim) continue;
          }
          const wDist = victim === target ? newDist : Math.abs(victim.x - u.x);
          if (wDist <= w.range) {
            const wasAlive = victim.alive;
            const effMult = w.isPD ? (1 - pdBusyFrac) : 1;
            const misMit = w.isMissile ? (w.isDrone ? Math.min(0.25, pdMissileMit[1 - s] * 0.5) : pdMissileMit[1 - s]) : 0;
            const d = applyDamageToUnit(victim, w.dps * dpsMult * effMult, w.pen, w.bypass, misMit, w.isMissile);
            u.dmgDealt += d;
            stats.gunDmg[s] += d;
            if (wasAlive && !victim.alive) {
              stats.kills[s]++;
              stats.supplyLost[1 - s] += victim.supply;
            }
          }
        }

        // 2. Active Combat Abilities
        for (const ab of u.abilities) {
          if (ab.cdLeft > 0) { ab.cdLeft -= 1; continue; }
          if (u.am < ab.antimatter || newDist > Math.max(7500, u.maxRange)) continue;

          let used = false;
          if (ab.kind === 'aoe_damage') {
            let hits = 0;
            for (const e of enemies) {
              if (!e.alive || e.escaped) continue;
              if (Math.abs(e.x - target.x) <= Math.max(1500, ab.radius)) {
                const wasAlive = e.alive;
                const d = applyDamageToUnit(e, ab.power, 450, 0.15, 0, false);
                u.abDmgDealt += d;
                stats.abDmg[s] += d;
                if (wasAlive && !e.alive) { stats.kills[s]++; stats.supplyLost[1 - s] += e.supply; }
                if (++hits >= 5) break;
              }
            }
            used = hits > 0;
          } else if (ab.kind === 'single_damage') {
            const wasAlive = target.alive;
            const d = applyDamageToUnit(target, ab.power, 500, 0.1, 0, false);
            u.abDmgDealt += d;
            stats.abDmg[s] += d;
            if (wasAlive && !target.alive) { stats.kills[s]++; stats.supplyLost[1 - s] += target.supply; }
            used = true;
          } else if (ab.kind === 'shield_restore') {
            const needy = friends.filter(f => f.alive && f.maxShield > 0 && f.shield < f.maxShield * 0.85);
            if (needy.length) {
              const share = ab.power / Math.min(3, needy.length);
              for (let k = 0; k < Math.min(3, needy.length); k++) {
                const add = Math.min(needy[k].maxShield - needy[k].shield, share);
                needy[k].shield += add;
                u.abHealDone += add;
                stats.abHeal[s] += add;
              }
              used = true;
            }
          } else if (ab.kind === 'hull_repair') {
            const needy = friends.filter(f => f.alive && (f.hull < f.maxHull * 0.9 || f.armor < f.maxArmor * 0.85));
            if (needy.length) {
              const share = ab.power / Math.min(3, needy.length);
              for (let k = 0; k < Math.min(3, needy.length); k++) {
                const f = needy[k];
                const addH = Math.min(f.maxHull - f.hull, share * 0.7);
                const addA = Math.min(f.maxArmor - f.armor, share * 0.3);
                f.hull += addH; f.armor += addA;
                u.abHealDone += addH + addA;
                stats.abHeal[s] += addH + addA;
              }
              used = true;
            }
          } else if (ab.kind === 'debuff_jam') {
            let hits = 0;
            for (const e of enemies) {
              if (!e.alive || e.escaped) continue;
              if (Math.abs(e.x - target.x) <= 2500) {
                e.jamDebuffMult = Math.min(e.jamDebuffMult, 1 - ab.power);
                e.jamDebuffTimer = Math.max(e.jamDebuffTimer, ab.duration);
                if (++hits >= 4) break;
              }
            }
            used = hits > 0;
          } else if (ab.kind === 'buff_dps') {
            u.dpsBuffMult = Math.max(u.dpsBuffMult, 1 + ab.power);
            u.dpsBuffTimer = Math.max(u.dpsBuffTimer, ab.duration);
            used = true;
          }

          if (ab.renewal && (used || ab.kind === 'renewal')) used = startRenewal(ab, u, friends, stats, s) || used;

          if (used) {
            u.am -= ab.antimatter;
            ab.cdLeft = ab.effCd;
          }
        }
      }

      // 3. Strikecraft engagement (dogfighting + bombing) & Enemy PD fire on strikecraft!
      const mySqs = activeSq[s];
      const enSqs = activeSq[1 - s];
      if (mySqs.length > 0) {
        // Enemy PD damages my active squadrons
        const pdAgainstSq = totalPd[1 - s] * 0.65; // 65% of PD available for anti-strikecraft
        if (pdAgainstSq > 0) {
          const targetSq = mySqs[Math.floor(rng() * mySqs.length)].sq;
          targetSq.hp -= pdAgainstSq;
          if (targetSq.hp <= 0) { targetSq.hp = 0; targetSq.rebuildTimer = targetSq.rebuildTime; }
        }

        for (const { sq, owner } of mySqs) {
          if (sq.hp <= 0) continue;
          // Interceptors/fighters prioritize enemy strikecraft first
          if (sq.kind !== 'bomber' && enSqs.length > 0) {
            const victim = enSqs[Math.floor(rng() * enSqs.length)].sq;
            if (victim.hp > 0) {
              victim.hp -= sq.dps;
              stats.scDmg[s] += sq.dps;
              if (victim.hp <= 0) { victim.hp = 0; victim.rebuildTimer = victim.rebuildTime; }
              continue;
            }
          }
          // Otherwise strike enemy ships!
          const shipTarget = pickTarget(owner, enemies, rng);
          if (shipTarget) {
            const wasAlive = shipTarget.alive;
            const d = applyDamageToUnit(shipTarget, sq.dps, sq.pen, sq.bypass, 0, false);
            owner.scDmgDealt += d;
            stats.scDmg[s] += d;
            if (wasAlive && !shipTarget.alive) {
              stats.kills[s]++;
              stats.supplyLost[1 - s] += shipTarget.supply;
            }
          }
        }
      }
    }
  }

  const rem0 = unitsA.filter(u => u.alive && !u.escaped);
  const rem1 = unitsB.filter(u => u.alive && !u.escaped);
  let winner = -1;
  if (rem0.length > 0 && rem1.length === 0) winner = 0;
  else if (rem1.length > 0 && rem0.length === 0) winner = 1;
  else {
    const hp0 = rem0.reduce((s, u) => s + u.hull + u.armor + u.shield, 0);
    const hp1 = rem1.reduce((s, u) => s + u.hull + u.armor + u.shield, 0);
    if (hp0 > hp1 * 1.15) winner = 0;
    else if (hp1 > hp0 * 1.15) winner = 1;
  }

  return {
    winner,
    stats,
    survivorsA: unitsA.filter(u => u.alive), // includes retreated units
    survivorsB: unitsB.filter(u => u.alive),
    holdingA: rem0,
    holdingB: rem1
  };
}
