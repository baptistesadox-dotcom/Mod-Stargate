import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOD_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const BACKUP_DIR = path.join(__dirname, 'backup_pre_rep_ori');
fs.mkdirSync(BACKUP_DIR, { recursive: true });

function backupOnce(rel) {
  const src = path.join(MOD_DIR, rel);
  const dst = path.join(BACKUP_DIR, rel);
  if (fs.existsSync(src) && !fs.existsSync(dst)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

function readModJson(rel) {
  const p = path.join(MOD_DIR, rel);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
}

function writeModJson(rel, obj) {
  backupOnce(rel);
  const p = path.join(MOD_DIR, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 4) + '\n', 'utf8');
}

// =============================================================================
// PART 1: OPTION A — BESPOKE REPLICATOR BLOCK SALVO CANNON & ASURAN WEAPON IDENTITY
// =============================================================================
console.log('=== PARTIE 1 : ARME PROPRE RÉPLICATEURS & IDENTITÉ ARMES ASURANS ===');

// 1A. Create bespoke Replicator Block Salvo visual particle effects (metallic silver-steel + cold electric blue!)
function recolorParticleEffect(srcRel, dstRel, colorMap) {
  const p = path.join(MOD_DIR, srcRel);
  let txt = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
  const obj = JSON.parse(txt);
  const walk = node => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    for (const [k, v] of Object.entries(node)) {
      if ((k === 'color' || k === 'start_color' || k === 'end_color') && typeof v === 'string' && /^[0-9a-f]{8}$/i.test(v)) {
        // Keep alpha byte, shift teal/cyan into metallic steel-silver / electric cobalt-blue
        const alpha = v.slice(0, 2);
        const low = v.toLowerCase();
        if (colorMap[low]) node[k] = colorMap[low];
        else if (low.endsWith('fff8') || low.endsWith('ffffff')) node[k] = alpha + 'e8f4ff';
        else node[k] = alpha + '96c8f0';
      } else if (typeof v === 'object') {
        walk(v);
      }
    }
  };
  walk(obj);
  // Make the block salvo bolt chunkier/wider and shorter (compact metallic block cluster instead of long laser!)
  if (dstRel.includes('_bolt') && Array.isArray(obj.emitters)) {
    for (const em of obj.emitters) {
      if (em.particle && em.particle.billboard) {
        if (Array.isArray(em.particle.billboard.width)) {
          em.particle.billboard.width = em.particle.billboard.width.map(x => +(x * 1.35).toFixed(1));
        }
        if (Array.isArray(em.particle.billboard.height)) {
          em.particle.billboard.height = em.particle.billboard.height.map(x => +(x * 0.55).toFixed(1));
        }
      }
    }
  }
  writeModJson(dstRel, obj);
}

recolorParticleEffect('effects/asurans_disruptor_bolt.particle_effect',   'effects/asurans_replicator_blocks_bolt.particle_effect',   { ff00d8c0: 'ffa8d0f0', ff00d8a8: 'ff70a8e0' });
recolorParticleEffect('effects/asurans_disruptor_muzzle.particle_effect', 'effects/asurans_replicator_blocks_muzzle.particle_effect', { ff00d8c0: 'ffb8dcf8', ff00d8a8: 'ff689cd8' });
recolorParticleEffect('effects/asurans_disruptor_impact.particle_effect', 'effects/asurans_replicator_blocks_impact.particle_effect', { ff00d8c0: 'ffc8e4ff', ff00d8a8: 'ff78b0e8' });

// 1B. Refine Asuran Gate/Nanite beam visual (sleeker Pegasus satellite beam, distinct from wide Asgard plasma beam!)
{
  const bm = readModJson('effects/asurans_nanite_beam.beam_effect');
  if (bm) {
    bm.width = 26;
    bm.glow_color = 'ff10e8b8';
    bm.core_color = 'fff2fffc';
    bm.glow_tiling_animation_rate = 11;
    bm.core_tiling_animation_rate = 20;
    if (bm.light) bm.light.color = 'ff10e8b8';
    writeModJson('effects/asurans_nanite_beam.beam_effect', bm);
  }
}

// 1C. Create bespoke Replicator Block Cannon weapon (exact Option B DPS parity: 178.6 / 4.8s = 37.2 DPS!)
const repBlockCannon = {
  version: 0,
  name: 'weapon_name.asurans_replicator_blocks',
  pitch_speed: 0,
  yaw_speed: 0,
  range: 8400,
  cooldown_duration: 4.8,
  uniforms_target_filter_id: 'common_weapon_no_corvette_weapon',
  attack_target_type_groups: ['capital_supercapital_heavy', 'defense'],
  weapon_type: 'normal',
  damage_affect_type: 'hull_and_armor_and_shields',
  damage: 178.6,
  penetration: 620,
  tags: ['pulse', 'physical'],
  always_check_is_dead_soon: false,
  acquire_target_logic: 'order_target_or_best_target_in_range',
  firing: {
    firing_type: 'projectile',
    travel_speed: 3600
  },
  effects: {
    burst_pattern: [0, 0.14, 0.28, 0.42],
    muzzle_picking_behavior: 'sequential',
    muzzle_effect: 'asurans_replicator_blocks_muzzle',
    projectile_travel_effect: 'asurans_replicator_blocks_travel',
    hit_hull_effect: 'asurans_replicator_blocks_hit_hull',
    hit_shield_effect: 'asurans_replicator_blocks_hit_shield',
    hit_shield_impact_radius_t: 0.35
  }
};
writeModJson('entities/asurans_replicator_block_cannon.weapon', repBlockCannon);

// Register in entities/weapon.entity_manifest
{
  const wm = readModJson('entities/weapon.entity_manifest');
  if (wm && Array.isArray(wm.ids) && !wm.ids.includes('asurans_replicator_block_cannon')) {
    wm.ids.push('asurans_replicator_block_cannon');
    writeModJson('entities/weapon.entity_manifest', wm);
  }
}

// 1D. Mount asurans_replicator_block_cannon on Milky Way Replicator vessels & station!
const REPLICATOR_BEAM_UNITS = [
  'asurans_replicator_battlecruiser',
  'asurans_replicator_battleship',
  'asurans_replicator_beliskner',
  'asurans_replicator_station'
];
let replacedMounts = 0;
for (const uid of REPLICATOR_BEAM_UNITS) {
  const rel = `entities/${uid}.unit`;
  const u = readModJson(rel);
  if (!u || !u.weapons || !Array.isArray(u.weapons.weapons)) continue;
  for (const w of u.weapons.weapons) {
    if (w.weapon === 'asurans_gate_satellite_beam') {
      w.weapon = 'asurans_replicator_block_cannon';
      replacedMounts++;
    }
  }
  writeModJson(rel, u);
}
console.log(`Montures Rayon Asgard remplacées par Canon à blocs réplicateurs : ${replacedMounts} sur ${REPLICATOR_BEAM_UNITS.length} unités Réplicateurs.`);

// 1E. Rename ALL Asuran/Replicator weapon display names (0 leftover "weapon_name.asgard_beam" or "ancients_*")!
const asuranWeaponFiles = fs.readdirSync(path.join(MOD_DIR, 'entities'))
  .filter(f => f.startsWith('asurans_') && f.endsWith('.weapon'));
let renamedWeapons = 0;
for (const f of asuranWeaponFiles) {
  if (f === 'asurans_replicator_block_cannon.weapon') continue;
  const rel = `entities/${f}`;
  const w = readModJson(rel);
  if (!w) continue;
  let newName = w.name;
  if (/gate_satellite_beam/.test(f)) newName = 'weapon_name.asurans_gate_beam';
  else if (/epheus_beam|starbase_gaia_beam/.test(f)) newName = 'weapon_name.asurans_heavy_nanite_beam';
  else if (/beam/.test(f)) newName = 'weapon_name.asurans_nanite_beam';
  else if (/laser/.test(f)) newName = 'weapon_name.asurans_disruptor_laser';
  else if (/replicator_pulse/.test(f)) newName = 'weapon_name.asurans_replicator_pulse';
  else if (/pulse/.test(f)) newName = 'weapon_name.asurans_pulse_pd';
  else if (/drone_siege/.test(f)) newName = 'weapon_name.asurans_drone_siege';
  else if (/drone/.test(f)) newName = 'weapon_name.asurans_drone';
  if (newName !== w.name) {
    w.name = newName;
    writeModJson(rel, w);
    renamedWeapons++;
  }
}
console.log(`Armes Asurans/Réplicateurs renommées proprement : ${renamedWeapons}.`);

// 1F. Update ALL Asuran .unit_skin files:
//   - Replace Asgard beam sound ("sgr_asgard_beam_travel_attenue") with "weapon_loop_phase_heavy_beam"
//   - Add bespoke effect_alias_bindings for asurans_replicator_blocks_*
const REPLICATOR_BLOCK_ALIASES = [
  {
    alias_name: 'asurans_replicator_blocks_muzzle',
    alias_binding: {
      particle_effect: 'asurans_replicator_blocks_muzzle',
      sounds: [
        'weapon_muzzle_phase_capship_missile',
        'weapon_muzzle_phase_capship_missile_01',
        'weapon_muzzle_phase_capship_missile_02',
        'weapon_muzzle_phase_capship_missile_03'
      ]
    }
  },
  {
    alias_name: 'asurans_replicator_blocks_travel',
    alias_binding: {
      particle_effect: 'asurans_replicator_blocks_bolt'
    }
  },
  {
    alias_name: 'asurans_replicator_blocks_hit_hull',
    alias_binding: {
      particle_effect: 'asurans_replicator_blocks_impact',
      sounds: [
        'weapon_impact_physical_heavy_hithull',
        'weapon_impact_physical_heavy_hithull_01',
        'weapon_impact_physical_heavy_hithull_02',
        'weapon_impact_physical_heavy_hithull_03'
      ]
    }
  },
  {
    alias_name: 'asurans_replicator_blocks_hit_shield',
    alias_binding: {
      particle_effect: 'asurans_replicator_blocks_impact',
      sounds: [
        'weapon_impact_phase_medium_missile_hitgeneric',
        'weapon_impact_phase_medium_missile_hitgeneric_01',
        'weapon_impact_phase_medium_missile_hitgeneric_02'
      ]
    }
  }
];

const asuranSkins = fs.readdirSync(path.join(MOD_DIR, 'entities'))
  .filter(f => f.startsWith('asurans_') && f.endsWith('.unit_skin'));
let updatedSkins = 0;
for (const f of asuranSkins) {
  const rel = `entities/${f}`;
  const sk = readModJson(rel);
  if (!sk || !Array.isArray(sk.skin_stages)) continue;
  let dirty = false;
  for (const st of sk.skin_stages) {
    if (!st.effects || !Array.isArray(st.effects.effect_alias_bindings)) continue;
    const bindings = st.effects.effect_alias_bindings;
    // 1. Replace any Asgard beam sound with Vasari/Phase heavy energy beam loop
    for (const b of bindings) {
      if (b.alias_binding && Array.isArray(b.alias_binding.sounds) && b.alias_binding.sounds.includes('sgr_asgard_beam_travel_attenue')) {
        b.alias_binding.sounds = ['weapon_loop_phase_heavy_beam'];
        dirty = true;
      }
    }
    // 2. Add Replicator Block Cannon aliases if missing
    const existing = new Set(bindings.map(b => b.alias_name));
    for (const rba of REPLICATOR_BLOCK_ALIASES) {
      if (!existing.has(rba.alias_name)) {
        bindings.push(rba);
        dirty = true;
      }
    }
  }
  if (dirty) {
    writeModJson(rel, sk);
    updatedSkins++;
  }
}
console.log(`Unit skins Asurans/Réplicateurs mis à jour (son rayon + effets blocs réplicateurs) : ${updatedSkins}.`);

// 1G. Add clean FR + EN localized weapon names
const NEW_STRINGS_FR = {
  'weapon_name.asurans_replicator_blocks': 'Canon à blocs réplicateurs',
  'weapon_name.asurans_gate_beam': 'Rayon de la Porte asuran',
  'weapon_name.asurans_heavy_nanite_beam': 'Rayon nanitique lourd',
  'weapon_name.asurans_nanite_beam': 'Rayon nanitique',
  'weapon_name.asurans_disruptor_laser': 'Laser disrupteur asuran',
  'weapon_name.asurans_replicator_pulse': 'Canon à impulsions réplicateur',
  'weapon_name.asurans_pulse_pd': 'Tourelle nanitique DP',
  'weapon_name.asurans_drone': 'Drone asuran',
  'weapon_name.asurans_drone_siege': 'Drone de siège asuran'
};
const NEW_STRINGS_EN = {
  'weapon_name.asurans_replicator_blocks': 'Replicator Block Cannon',
  'weapon_name.asurans_gate_beam': 'Asuran Gate Beam',
  'weapon_name.asurans_heavy_nanite_beam': 'Heavy Nanite Beam',
  'weapon_name.asurans_nanite_beam': 'Nanite Beam',
  'weapon_name.asurans_disruptor_laser': 'Asuran Disruptor Laser',
  'weapon_name.asurans_replicator_pulse': 'Replicator Pulse Cannon',
  'weapon_name.asurans_pulse_pd': 'Nanite Point-Defense Turret',
  'weapon_name.asurans_drone': 'Asuran Drone',
  'weapon_name.asurans_drone_siege': 'Asuran Siege Drone'
};
for (const [rel, map] of [['localized_text/fr.localized_text', NEW_STRINGS_FR], ['localized_text/en.localized_text', NEW_STRINGS_EN]]) {
  const loc = readModJson(rel);
  if (!loc) continue;
  Object.assign(loc, map);
  writeModJson(rel, loc);
}
console.log('Traductions FR + EN ajoutées pour les 9 nouvelles clés d\'armes Asurans/Réplicateurs.');

// =============================================================================
// PART 2: FIX ORI AI CAPITAL SHIP DEADLOCK (+ GOA'ULD AI STALL FIX)
// =============================================================================
console.log('\n=== PARTIE 2 : DÉBLOCAGE IA ORI (CAPITAUX & EXOTIQUES) + IA GOA\'ULD ===');

const STD_STARTING_EXOTICS = [
  { exotic_type: 'offense', count: 1 },
  { exotic_type: 'utility', count: 1 },
  { exotic_type: 'defense', count: 1 },
  { exotic_type: 'economic', count: 1 }
];

// 2A. Give all factions without starting exotics the same 1/1/1/1 starter pool as Asgard & Tau'ri
for (const fid of ['sgr_ori', 'sgr_goauld', 'sgr_goauld_baal', 'sgr_ancients', 'sgr_asurans']) {
  const rel = `entities/${fid}.player`;
  const pl = readModJson(rel);
  if (!pl) continue;
  if (!pl.default_starting_exotics || !pl.default_starting_exotics.length) {
    pl.default_starting_exotics = STD_STARTING_EXOTICS;
  }

  // Ori-specific AI unblocking
  if (fid === 'sgr_ori' && pl.ai) {
    // 1. Prioritize exotic factory & mothership unlock early
    pl.ai.research_priorities = [
      'ori_research_unlock_exotic_factory',
      'ori_research_max_supply_0',
      'ori_research_orbital_extraction',
      'ori_research_tithe_0',
      'ori_research_unlock_inquisitor',
      'ori_research_unlock_mothership',
      'ori_research_unlock_templar',
      'ori_research_unlock_culture',
      'sgr89_ori_civil_2',
      'sgr89_ori_fleet_2',
      'ori_research_fighters_ori',
      'ori_research_shields_0',
      'ori_research_pulse_0',
      'ori_research_unlock_expurgation',
      'ori_research_unlock_champion',
      'sgr89_ori_civil_3',
      'sgr89_ori_fleet_3',
      'ori_research_unlock_starbase',
      'ori_research_hallowed_beams',
      'ori_research_unlock_ark',
      'ori_research_doctrine_orici',
      'ori_research_unlock_supergate',
      'ori_research_unlock_adria_titan',
      'sgr89_ori_civil_4',
      'sgr89_ori_fleet_4'
    ];
    // 2. Complete force_design with heavy/lrm/flak/light/support/siege
    pl.ai.force_design = {
      template: [
        { role: 'heavy', share: 20 },
        { role: 'lrm', share: 12 },
        { role: 'light', share: 10 },
        { role: 'support', share: 10 },
        { role: 'flak', share: 8 },
        { role: 'siege', share: 8 }
      ]
    };
    // 3. Raise capital floor, capital growth, and exotic throughput to priority 2!
    if (pl.ai.priority_scheduler_overrides && Array.isArray(pl.ai.priority_scheduler_overrides.entries)) {
      for (const e of pl.ai.priority_scheduler_overrides.entries) {
        if (e.id === 'fleet_capital_floor') {
          e.priority = 2;
          e.doctrine.supply_per_capital = 110;
          e.doctrine.full_rate_capitals = 6;
          e.doctrine.supply_per_capital_beyond = 160;
        } else if (e.id === 'capital_growth') {
          e.priority = 2;
          e.doctrine.capital_growth_supply_per_capital = 110;
          e.doctrine.full_rate_capitals = 6;
          e.doctrine.supply_per_capital_beyond = 160;
        } else if (e.id === 'exotic_throughput') {
          e.priority = 2;
          e.doctrine.min_factories = 3;
        } else if (e.id === 'military_labs_floor') {
          e.priority = 2;
          e.not_before_seconds = 360;
        }
      }
    }
  }

  // Goa'uld & Ba'al AI fix (prevent corvette supply saturation & missing exotic_throughput!)
  if ((fid === 'sgr_goauld' || fid === 'sgr_goauld_baal') && pl.ai) {
    if (pl.ai.fleet_mix && Array.isArray(pl.ai.fleet_mix.build_kind_quotas)) {
      for (const q of pl.ai.fleet_mix.build_kind_quotas) {
        if (q.build_kind === 'corvette') q.count = 3;
        if (q.build_kind === 'frigate') q.count = 5;
      }
    }
    if (pl.ai.force_design && Array.isArray(pl.ai.force_design.template)) {
      for (const t of pl.ai.force_design.template) {
        if (t.role === 'corvette') t.share = 6;
      }
    }
    if (pl.ai.priority_scheduler_overrides && Array.isArray(pl.ai.priority_scheduler_overrides.entries)) {
      const entries = pl.ai.priority_scheduler_overrides.entries;
      for (const e of entries) {
        if (e.id === 'fleet_capital_floor' || e.id === 'capital_growth') e.priority = 2;
        if (e.id === 'military_labs_floor') {
          e.priority = 2;
          e.doctrine.max_total = 15;
          e.doctrine.max_per_world = 3;
        }
      }
      if (!entries.some(e => e.id === 'exotic_throughput')) {
        entries.push({
          id: 'exotic_throughput',
          priority: 2,
          doctrine: { type: 'exotic_throughput', min_factories: 3 }
        });
      }
    }
  }

  writeModJson(rel, pl);
}

// 2B. Make ori_orbital_factory_exotic easier to place (2 civilian slots instead of 3) & unlock at Tier 0!
{
  const ef = readModJson('entities/ori_orbital_factory_exotic.unit');
  if (ef && ef.structure) {
    ef.structure.slots_required = 2;
    writeModJson('entities/ori_orbital_factory_exotic.unit', ef);
  }
  const efRs = readModJson('entities/ori_research_unlock_exotic_factory.research_subject');
  if (efRs) {
    efRs.tier = 0;
    efRs.field_coord = [1, 2];
    efRs.research_time = 90;
    writeModJson('entities/ori_research_unlock_exotic_factory.research_subject', efRs);
  }
}

// 2C. Move ori_research_unlock_mothership to Tier 1 ([3, 2] free slot) so Ori AI unlocks real combat capitals early!
{
  const msRs = readModJson('entities/ori_research_unlock_mothership.research_subject');
  if (msRs) {
    msRs.tier = 1;
    msRs.field_coord = [3, 2];
    msRs.research_time = 240;
    msRs.price = { credits: 1200, metal: 240, crystal: 360 };
    writeModJson('entities/ori_research_unlock_mothership.research_subject', msRs);
  }
}

// 2D. Fix Ori capital ship player_ai ratios (stop ori_prior_ship from hogging capital builds, lift 1000-supply cap on real Ori capitals!)
{
  const prior = readModJson('entities/ori_prior_ship.unit');
  if (prior) {
    prior.player_ai = { max_count_to_fleet_supply_ratio: 6000, attack_ship_weight_scalar: 0.05 };
    writeModJson('entities/ori_prior_ship.unit', prior);
  }
  const ORI_CAPS = {
    ori_capital_expurgation: { max_count_to_fleet_supply_ratio: 350, attack_ship_weight_scalar: 2.6 },
    ori_mothership:          { max_count_to_fleet_supply_ratio: 300, attack_ship_weight_scalar: 3.0 },
    ori_ark:                 { max_count_to_fleet_supply_ratio: 500, attack_ship_weight_scalar: 2.8 },
    ori_capital_deliverance: { max_count_to_fleet_supply_ratio: 500, attack_ship_weight_scalar: 2.4 }
  };
  for (const [uid, aiCfg] of Object.entries(ORI_CAPS)) {
    const u = readModJson(`entities/${uid}.unit`);
    if (u) {
      u.player_ai = aiCfg;
      writeModJson(`entities/${uid}.unit`, u);
    }
  }
}

console.log('Corrections IA Ori + Goa\'uld appliquées avec succès !');
