import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOD_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const SGR2_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987';
const BACKUP_DIR = path.join(__dirname, 'backup_pre_counter_audit');
fs.mkdirSync(BACKUP_DIR, { recursive: true });

function readEff(rel) {
  for (const dir of [MOD_DIR, SGR2_DIR]) {
    const p = path.join(dir, rel);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
  }
  return null;
}

function writeMod(rel, obj) {
  const dst = path.join(MOD_DIR, rel);
  const bkp = path.join(BACKUP_DIR, rel);
  if (fs.existsSync(dst) && !fs.existsSync(bkp)) {
    fs.mkdirSync(path.dirname(bkp), { recursive: true });
    fs.copyFileSync(dst, bkp);
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, JSON.stringify(obj, null, 4) + '\n', 'utf8');
}

const STD_EXOTICS = [
  { exotic_type: 'offense', count: 1 },
  { exotic_type: 'defense', count: 1 },
  { exotic_type: 'utility', count: 1 },
  { exotic_type: 'economic', count: 1 }
];
const WRAITH_EXOTICS = [
  { exotic_type: 'offense', count: 2 },
  { exotic_type: 'defense', count: 2 },
  { exotic_type: 'utility', count: 2 },
  { exotic_type: 'economic', count: 2 }
];

// =============================================================================
// 1. UNIFY ALL 4 START MODES (.start_mode) ACROSS ALL 8 PLAYABLE FACTIONS
// =============================================================================
console.log('=== 1. UNIFICATION DES 4 MODES DE DÉPART (.start_mode) POUR LES 8 FACTIONS ===');

const START_MODE_PRESETS = {
  'normal_start_mode.start_mode': {
    assets: { credits: 4500.0, metal: 950.0, crystal: 850.0 },
    addPlanets: 0
  },
  'quick_start_mode.start_mode': {
    assets: { credits: 10000.0, metal: 2250.0, crystal: 1600.0 },
    addPlanets: 0
  },
  'advanced_start_mode.start_mode': {
    assets: { credits: 15000.0, metal: 4500.0, crystal: 3500.0 },
    addPlanets: 3
  },
  'basic_start_mode.start_mode': {
    assets: { credits: 1200.0, metal: 400.0, crystal: 250.0 },
    addPlanets: 0
  }
};

function makeExtraFactionConfigs(baseGoauld, baseAncients, baseAsgard, assets, addPlanetsObj) {
  // Ba'al mirrors Goa'uld (Anubis) starting formation & planet tracks symmetrically!
  const baal = JSON.parse(JSON.stringify(baseGoauld));
  baal.player_definition_id = 'sgr_goauld_baal';
  baal.starting_assets = { ...assets };
  baal.starting_exotics = STD_EXOTICS;
  baal.additional_starting_planets = JSON.parse(JSON.stringify(addPlanetsObj));

  // Tau'ri: Prometheus + Capital/Frigate factories + 2 scouts (matching sgr_tauri.player!)
  const tauri = JSON.parse(JSON.stringify(baseAsgard));
  tauri.player_definition_id = 'sgr_tauri';
  tauri.starting_assets = { ...assets };
  tauri.starting_exotics = STD_EXOTICS;
  tauri.free_starting_capital_ship = false;
  tauri.home_planet = {
    starting_units_in_gravity_well: {},
    starting_units_in_formations: [
      {
        required_units: [
          { unit: 'tauri_orbital_factory_capital', count: [1, 1] },
          { unit: 'tauri_orbital_factory_frigate', count: [1, 1] },
          { unit: 'tauri_x303_prometheus', count: [1, 1] },
          { unit: 'tauri_scout', count: [2, 2] }
        ]
      }
    ],
    starting_units_in_hyperspace: {},
    home_planet_starting_population: [240, 240]
  };
  tauri.additional_starting_planets = JSON.parse(JSON.stringify(addPlanetsObj));

  // Asurans: Colony Capital in hyperspace (matching sgr_asurans.player!)
  const asurans = JSON.parse(JSON.stringify(baseAncients));
  asurans.player_definition_id = 'sgr_asurans';
  asurans.starting_assets = { ...assets };
  asurans.starting_exotics = STD_EXOTICS;
  asurans.free_starting_capital_ship = false;
  asurans.home_planet = {
    starting_units_in_gravity_well: {},
    starting_units_in_hyperspace: {
      required_units: [
        {
          unit: 'asurans_capital_colony',
          options: {
            is_temporary_ruler_ship: true,
            forced_leveled_up_ability: 'ancients_capital_colonize'
          }
        }
      ]
    },
    starting_units_in_hyperspace_duration: 6.0,
    home_planet_starting_population: [240, 240]
  };
  asurans.additional_starting_planets = JSON.parse(JSON.stringify(addPlanetsObj));

  // Ori: Prior Ship + scout in hyperspace (matching sgr_ori.player!)
  const ori = JSON.parse(JSON.stringify(baseAncients));
  ori.player_definition_id = 'sgr_ori';
  ori.starting_assets = { ...assets };
  ori.starting_exotics = STD_EXOTICS;
  ori.free_starting_capital_ship = false;
  ori.home_planet = {
    starting_units_in_gravity_well: {},
    starting_units_in_hyperspace: {
      required_units: [
        {
          unit: 'ori_prior_ship',
          options: {
            is_temporary_ruler_ship: true,
            forced_leveled_up_ability: 'ancients_capital_colonize'
          }
        },
        {
          unit: 'ori_scout',
          options: {}
        }
      ]
    },
    starting_units_in_hyperspace_duration: 6.0,
    home_planet_starting_population: [240, 240]
  };
  ori.additional_starting_planets = JSON.parse(JSON.stringify(addPlanetsObj));

  return [baal, tauri, asurans, ori];
}

for (const [fname, preset] of Object.entries(START_MODE_PRESETS)) {
  const rel = `entities/${fname}`;
  const sm = JSON.parse(fs.readFileSync(path.join(SGR2_DIR, rel), 'utf8').replace(/^\uFEFF/, ''));
  const fcs = sm.faction_configurations || [];
  // Normalize the 4 base SGR2 entries to unified assets + starting_exotics
  for (const fc of fcs) {
    fc.starting_assets = { ...preset.assets };
    if (!fc.starting_exotics || !fc.starting_exotics.length) {
      fc.starting_exotics = fc.player_definition_id === 'sgr_wraith' ? WRAITH_EXOTICS : STD_EXOTICS;
    }
  }
  const baseAncients = fcs.find(x => x.player_definition_id === 'sgr_ancients');
  const baseAsgard   = fcs.find(x => x.player_definition_id === 'sgr_asgard');
  const baseGoauld   = fcs.find(x => x.player_definition_id === 'sgr_goauld');
  const addPlTemplate = (baseAncients && baseAncients.additional_starting_planets) || {
    count: preset.addPlanets,
    allowed_planet_types: [],
    max_jumps: preset.addPlanets > 0 ? 2 : 0,
    include_star_phase_lanes: false,
    include_wormhole_phase_lanes: false
  };
  const extras = makeExtraFactionConfigs(baseGoauld, baseAncients, baseAsgard, preset.assets, addPlTemplate);
  // Remove any old copies of those 4 if re-running, then append cleanly
  const extraIds = new Set(extras.map(e => e.player_definition_id));
  sm.faction_configurations = [
    ...fcs.filter(x => !extraIds.has(x.player_definition_id)),
    ...extras
  ];
  writeMod(rel, sm);
  console.log(`  OK ${fname}: ${sm.faction_configurations.length} factions unifiées (${preset.assets.credits}/${preset.assets.metal}/${preset.assets.crystal})`);
}

// =============================================================================
// 2. ATLANTIS UNLOCK TIER (T2 -> T3 [7,0]) + ANCIENT CAPITALS AI + LABS_MAX
// =============================================================================
console.log('\n=== 2. PALIER ATLANTIS (T3) + CAPITAUX ANCIENS + LABS_MAX IA ===');

// 2A. Atlantis unlock: Tier 2 [5,0] -> Tier 3 [7,0] (15 military points, matching Asgard Thor & preserving T3 dependents!)
{
  const rel = 'entities/ancients_research_unlock_titan.research_subject';
  const r = readEff(rel);
  if (r) {
    r.tier = 3;
    r.field_coord = [7, 0];
    r.price = { credits: 2600, metal: 550, crystal: 750 };
    r.research_time = 420;
    writeMod(rel, r);
    console.log('  OK ancients_research_unlock_titan: T2 [5,0] -> T3 [7,0] (2600/550/750, 420s)');
  }
}

// 2B. Unlock Ancient AI capital ship building (sane exotic costs & AI ratios)
const ANC_CAP_FIXES = {
  ancients_capital_carrier: {
    exo: [{ exotic_type: 'offense', count: 2 }, { exotic_type: 'defense', count: 1 }, { exotic_type: 'utility', count: 1 }],
    ai:  { max_count_to_fleet_supply_ratio: 400, attack_ship_weight_scalar: 2.1 }
  },
  ancients_capital_support: {
    exo: [{ exotic_type: 'defense', count: 2 }, { exotic_type: 'utility', count: 2 }],
    ai:  { max_count_to_fleet_supply_ratio: 400, attack_ship_weight_scalar: 1.9 }
  },
  ancients_capital_siege: {
    exo: [{ exotic_type: 'offense', count: 3 }, { exotic_type: 'defense', count: 1 }, { exotic_type: 'utility', count: 1 }],
    ai:  { max_count_to_fleet_supply_ratio: 450, attack_ship_weight_scalar: 2.2 }
  },
  ancients_capital_battleship: {
    exo: [{ exotic_type: 'offense', count: 3 }, { exotic_type: 'defense', count: 2 }, { exotic_type: 'utility', count: 1 }, { exotic_type: 'ultimate', count: 1 }],
    ai:  { max_count_to_fleet_supply_ratio: 500, attack_ship_weight_scalar: 2.5 }
  }
};
for (const [uid, cfg] of Object.entries(ANC_CAP_FIXES)) {
  const rel = `entities/${uid}.unit`;
  const u = readEff(rel);
  if (!u) continue;
  if (u.build) u.build.exotic_price = cfg.exo;
  u.player_ai = cfg.ai;
  writeMod(rel, u);
}
// Raise Ancient AI fleet_capital_floor & capital_growth priority & density
{
  const rel = 'entities/sgr_ancients.player';
  const pl = readEff(rel);
  if (pl && pl.ai && pl.ai.priority_scheduler_overrides && Array.isArray(pl.ai.priority_scheduler_overrides.entries)) {
    for (const e of pl.ai.priority_scheduler_overrides.entries) {
      if (e.id === 'fleet_capital_floor') {
        e.priority = 2;
        e.doctrine.supply_per_capital = 125;
        e.doctrine.full_rate_capitals = 6;
        e.doctrine.supply_per_capital_beyond = 180;
      } else if (e.id === 'capital_growth') {
        e.priority = 2;
        e.doctrine.capital_growth_supply_per_capital = 125;
        e.doctrine.full_rate_capitals = 6;
        e.doctrine.supply_per_capital_beyond = 180;
      }
    }
    writeMod(rel, pl);
  }
}
console.log('  OK capitaux Anciens (carrier/support/siege/battleship) + scheduler sgr_ancients débloqués.');

// 2C. Raise global AI labs_max from 18 -> 34 in uniforms/player_ai.uniforms so AI can reach 15-25 mil points!
{
  const rel = 'uniforms/player_ai.uniforms';
  const pai = readEff(rel);
  if (pai && pai.research_labs) {
    pai.research_labs.labs_max = 34;
    pai.research_labs.labs_per_planet = 2.0;
    pai.research_labs.labs_per_planet_cap = 4;
    writeMod(rel, pai);
    console.log('  OK uniforms/player_ai.uniforms: labs_max 18->34, labs_per_planet 1.5->2.0, cap 3->4');
  }
}

// =============================================================================
// 3. FIX THE 3 DUPLICATE-KEY L2 BUFFS (CLEAN L1 OVERRIDES)
// =============================================================================
console.log('\n=== 3. CORRECTION DES 3 BUFFS À CLÉS DUPLIQUÉES (L2 -> SURCHARGE L1) ===');

// 3A. ancients_cruiser_mirus_bolster_shields.buff (split on_try_prevent_damage & on_buff_started!)
writeMod('entities/ancients_cruiser_mirus_bolster_shields.buff', {
  version: 0,
  active_duration: 'damage_reduction_duration',
  stacking_limit: {
    stacking_limit: 'fixed_one',
    stacking_limit_met_behavior: 'restart_existing_buff'
  },
  stacking_ownership_type: 'for_all_players',
  restart_other_stacked_buffs_when_started: true,
  trigger_event_actions: [
    {
      trigger_event_type: 'on_try_prevent_damage',
      action_group: {
        constraint: {
          constraint_type: 'value_comparison',
          value_a: 'uniforms_current_spawner_current_shields',
          comparison_type: 'greater_than_equal_to',
          value_b: 'fixed_one'
        },
        actions: [
          {
            action_type: 'prevent_damage',
            damage_prevented_value: 'damage_reduction_amount'
          }
        ]
      }
    },
    {
      trigger_event_type: 'on_buff_started',
      action_group: {
        actions: [
          {
            action_type: 'start_buff_effect',
            effect_definition: {
              binding: 'unit_skin',
              mesh_point: 'center',
              effect_by_size: {
                small_unit: 'advent_colony_capital_ship_shield_regeneration_buff_on_target_small',
                medium_unit: 'advent_colony_capital_ship_shield_regeneration_buff_on_target_medium',
                large_unit: 'advent_colony_capital_ship_shield_regeneration_buff_on_target_large'
              }
            }
          }
        ]
      }
    }
  ],
  gui: {
    hud_icon: 'advent_carrier_capital_ship_shield_blessing_ability_hud_icon',
    name: 'ancients_cruiser_mirus_bolster_shields_name',
    is_visible_within_unit_tooltip: true,
    visibility_scope: 'positive',
    tooltip_line_groups: [
      {
        lines: [
          {
            rendering_type: 'single_value',
            label_text: 'ancients_cruiser_mirus_bolster_shields_damage_reduction_label',
            value_id: 'damage_reduction_amount',
            value_float_format: 'percentage',
            value_color: 'positive'
          }
        ]
      }
    ]
  }
});

// 3B. wraith_cruiser_battlecruiser_dart_kamikaze_on_target.buff (merge both trigger_event_actions!)
writeMod('entities/wraith_cruiser_battlecruiser_dart_kamikaze_on_target.buff', {
  version: 0,
  make_dead_on_all_finite_time_actions_done: true,
  stacking_ownership_type: 'for_all_players',
  restart_other_stacked_buffs_when_started: true,
  trigger_event_actions: [
    {
      trigger_event_type: 'on_buff_started',
      action_group: {
        actions: [
          {
            action_type: 'change_buff_memory_float_value',
            float_variable: 'direct_damage',
            math_operators: [
              { operator_type: 'assign', operand_value: 'dart_kamikaze_damage_value' },
              { operator_type: 'add', operand_value: 'direct_damage_per_level_increase' }
            ]
          },
          {
            action_type: 'change_buff_memory_float_value',
            float_variable: 'dart_number',
            math_operators: [
              { operator_type: 'assign', operand_value: 'dart_kamikaze_execution_count_value' },
              { operator_type: 'add', operand_value: 'dart_number_per_level_increase' }
            ]
          }
        ]
      }
    },
    {
      trigger_event_type: 'on_current_spawner_current_gravity_well_changed',
      action_group: {
        actions: [{ action_type: 'make_buff_dead' }]
      }
    }
  ],
  time_actions: [
    {
      execution_interval_value: 'dart_kamikaze_execution_interval_value',
      execution_interval_count_value: 'final_dart_number',
      action_group: {
        actions: [
          {
            action_type: 'use_position_operators_on_single_position',
            position: {
              position_type: 'ability_position',
              ability: { ability_type: 'source_ability' },
              ability_position_picking_type: 'next_sequential'
            },
            position_operators: [
              {
                operator_type: 'create_torpedo',
                torpedo_to_create: 'wraith_strikecraft_dart_kamikaze',
                torpedo_forward: { direction_type: 'operand_position_forward' },
                torpedo_source_unit: { unit_type: 'first_spawner' },
                torpedo_enable_steering_distance_as_radius_scalar_value: 'dart_kamikaze_torpedo_steering_distance_radius_scalar_value',
                torpedo_target_unit: { unit_type: 'current_spawner' },
                damage_affect_type: 'hull_and_armor_and_shields',
                damage_value: 'final_direct_damage',
                penetration_value: 'dart_kamikaze_penetration_value',
                bypass_shields_chance_value: 'dart_kamikaze_bypass_shields_chance_value',
                duration_value: 'dart_kamikaze_torpedo_lifetime_value'
              }
            ]
          }
        ]
      }
    }
  ]
});

// 3C. goauld_item_emergency_shield_storage.buff (remove duplicate execution_interval_count_value!)
{
  const rel = 'entities/goauld_item_emergency_shield_storage.buff';
  const b = readEff(rel);
  if (b && Array.isArray(b.time_actions) && b.time_actions[0]) {
    b.time_actions[0].execution_interval_count_value = 'duration';
    writeMod(rel, b);
  }
}
console.log('  OK 3 buffs corrigés sans aucune clé dupliquée.');

// =============================================================================
// 4. MOVE burst_pattern TO ROOT ON THE 8 TAU'RI TORPEDO WEAPONS (VANILLA STANDARD)
// =============================================================================
console.log('\n=== 4. NORMALISATION burst_pattern DES 8 TORPILLES TAU\'RI ===');

const TAURI_TORPEDOES = [
  'tauri_bc305_missile_mark9',
  'tauri_bomber_missile',
  'tauri_mine_detonator',
  'tauri_missile_mark8',
  'tauri_missile_mark9',
  'tauri_siege_nuke',
  'tauri_siege_nuke__tauri_frigate_zephyr',
  'tauri_starbase_hades_missile_mark9'
];
let torpFixed = 0;
for (const wid of TAURI_TORPEDOES) {
  const rel = `entities/${wid}.weapon`;
  const w = readEff(rel);
  if (!w || !w.effects || !w.effects.burst_pattern) continue;
  const bp = w.effects.burst_pattern;
  delete w.effects.burst_pattern;
  if (Array.isArray(bp) && bp.length >= 2) {
    w.burst_pattern = bp;
  }
  writeMod(rel, w);
  torpFixed++;
}
console.log(`  OK ${torpFixed} armes à torpilles Tau'ri normalisées au standard Sins II.`);

// =============================================================================
// 5. SYNCHRONIZE ALL FR & EN TEXTS (SUPPLY CEILINGS, COUNTS, THOR/RAGNAROK, "Supply" -> "ravitaillement")
// =============================================================================
console.log('\n=== 5. SYNCHRONISATION COMPLÈTE DES TEXTES FR & EN ===');

const fr = readEff('localized_text/fr.localized_text');
const en = readEff('localized_text/en.localized_text');

// 5A. Exact supply ceilings for all 15 supply research titles & descriptions
const SUPPLY_SYNC = [
  // Asurans: 300 / 600 / 1020 / 1450 / 1850
  ['asurans_research_max_supply_0', 'I',   300,  'Bande Passante d\'Essaim',     'Swarm Bandwidth'],
  ['asurans_research_max_supply_1', 'II',  600,  'Bande Passante d\'Essaim',     'Swarm Bandwidth'],
  ['asurans_research_max_supply_2', 'III', 1020, 'Bande Passante d\'Essaim',     'Swarm Bandwidth'],
  ['asurans_research_max_supply_3', 'IV',  1450, 'Bande Passante d\'Essaim',     'Swarm Bandwidth'],
  ['asurans_research_max_supply_4', 'V',   1850, 'Bande Passante d\'Essaim',     'Swarm Bandwidth'],
  // Ori: 330 / 480 / 840 / 1280 / 1750
  ['ori_research_max_supply_0',     'I',   330,  'Mobilisation de la Croisade',  'Crusade Mobilization'],
  ['ori_research_max_supply_1',     'II',  480,  'Mobilisation de la Croisade',  'Crusade Mobilization'],
  ['ori_research_max_supply_2',     'III', 840,  'Mobilisation de la Croisade',  'Crusade Mobilization'],
  ['ori_research_max_supply_3',     'IV',  1280, 'Mobilisation de la Croisade',  'Crusade Mobilization'],
  ['ori_research_max_supply_4',     'V',   1750, 'Mobilisation de la Croisade',  'Crusade Mobilization'],
  // Tau'ri: 290 / 560 / 950 / 1400 / 1800
  ['tauri_research_max_supply_0',   'I',   290,  'Flotte Homeworld Command',     'Homeworld Command Fleet'],
  ['tauri_research_max_supply_1',   'II',  560,  'Flotte Homeworld Command',     'Homeworld Command Fleet'],
  ['tauri_research_max_supply_2',   'III', 950,  'Flotte Homeworld Command',     'Homeworld Command Fleet'],
  ['tauri_research_max_supply_3',   'IV',  1400, 'Flotte Homeworld Command',     'Homeworld Command Fleet'],
  ['tauri_research_max_supply_4',   'V',   1800, 'Flotte Homeworld Command',     'Homeworld Command Fleet']
];

for (const [baseKey, rom, val, frTitle, enTitle] of SUPPLY_SYNC) {
  const valFr = String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const valEn = String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  fr[`${baseKey}_name`] = `${frTitle} ${rom} (${valFr} ravitaillement)`;
  en[`${baseKey}_name`] = `${enTitle} ${rom} (${valEn} Supply)`;
  if (fr[`${baseKey}_description`]) {
    fr[`${baseKey}_description`] = fr[`${baseKey}_description`].replace(/\b\d[\d\s]*\s*(de\s+)?Supply\b/gi, `${valFr} de ravitaillement`).replace(/\b\d{3,4}\b/, valFr);
  }
  if (en[`${baseKey}_description`]) {
    en[`${baseKey}_description`] = en[`${baseKey}_description`].replace(/\b\d[\d,]*\b/, valEn);
  }
}

// 5B. Exact faction picker descriptions (exact ceilings, exact tech counts, Ragnarok harmonized, FR "ravitaillement"!)
fr['PlayerFactionDescription.ancients'] = "Après des éons de stase et d'errance, les Bâtisseurs des Portes se réveillent pour reconquérir les étoiles. Flotte d'élite peu nombreuse (2 200 ravitaillement, 186 recherches), drones perce-boucliers, avant-postes E2PZ, Destinée et Cité-Vaisseau Atlantis.";
en['PlayerFactionDescription.ancients'] = "After eons of stasis and exile, the Gate Builders awaken to reclaim the stars. Elite low-number fleet (2,200 Supply, 186 technologies), shield-piercing drones, ZPM outposts, Destiny and the City-Ship Atlantis.";

fr['PlayerFactionDescription.asgard'] = "Savoir. Valeur. Puissance. Flotte hyper-technologique sans chasseurs (2 000 ravitaillement, 178 recherches), boucliers supérieurs, rayons à plasma et ions de haute précision, mobilité tactique et Colosse Ragnarok.";
en['PlayerFactionDescription.asgard'] = "Knowledge. Valor. Might. High-tech fighterless fleet (2,000 Supply, 178 technologies), superior shields, precision plasma and ion beams, unmatched tactical mobility and the Ragnarok Colossus.";

fr['PlayerFactionDescription.goauld'] = "Prosternez-vous devant vos dieux. Empire massif à forte extraction de Naquadah (2 000 ravitaillement, 165 recherches), flottes de Ha'tak, guerriers Kull, boucliers d'Anubis et Vaisseau-Mère d'Anubis.";
en['PlayerFactionDescription.goauld'] = "Kneel before your gods. Massive Naquadah-fueled empire (2,000 Supply, 165 technologies), Ha'tak armadas, Kull warriors, Anubis's advanced shields, and Anubis's Mothership.";

fr['PlayerFactionDescription.ori'] = "Béni soit le chemin de l'Origine. Croisade théocratique ultra-élitiste (1 750 ravitaillement, 143 recherches), Vaisseaux-Mères colossaux et Arche, cathédrales dorées, Super-Portes et Titan Adria.";
en['PlayerFactionDescription.ori'] = "Hallowed are the Ori. Ultra-elite theocratic crusade (1,750 Supply, 143 technologies), colossal Motherships and Ark flagships, golden cathedrals, Supergates and Adria's Titan.";

fr['PlayerFactionDescription.tauri'] = "L'humanité défie les dieux par l'ingéniosité et ses alliances. Progression en 3 Ères SGC (1 800 ravitaillement, 151 recherches) : railguns Trinium et X-303 Prométhée -> BC-304 et téléportation d'ogives Mark IX -> Rayons Plasma Asgard, Odyssée et Titans BC-305 / Héphaïstos.";
en['PlayerFactionDescription.tauri'] = "Humanity defies false gods through ingenuity and alliances. 3-Era SGC ascent (1,800 Supply, 151 technologies): Trinium railguns & X-303 Prometheus -> BC-304 & Mark IX nuke teleport -> Asgard Plasma Beams, Odyssey and BC-305 / Hephestus Titans.";

fr['sgr_asurans_faction_description'] = "Collectif machine froid et auto-réplicateur alliant flotte Asuran de Pégase et essaims Réplicateurs (1 850 ravitaillement, 143 recherches) : auto-réparation en combat, canons à blocs réplicateurs, Satellite Porte, Oberoth et Titan Epheus.";
en['sgr_asurans_faction_description'] = "Cold, self-replicating machine collective combining Pegasus Asuran warships and Replicator swarms (1,850 Supply, 143 technologies): in-combat self-repair, Replicator block cannons, Gate Satellite, Oberoth and Epheus Titan.";

// 5C. Exact Lv1 shield numbers in Thor/Ragnarok & Adria Titan descriptions
if (fr['asgard_titan_thor_description']) {
  fr['asgard_titan_thor_description'] = fr['asgard_titan_thor_description'].replace(/23[\s\u00a0]?400/, '19 200');
}
if (en['asgard_titan_thor_description']) {
  en['asgard_titan_thor_description'] = en['asgard_titan_thor_description'].replace(/23,?400/, '19,200');
}
if (fr['ori_adria_titan_description']) {
  fr['ori_adria_titan_description'] = fr['ori_adria_titan_description'].replace(/21[\s\u00a0]?500/, '19 460');
}
if (en['ori_adria_titan_description']) {
  en['ori_adria_titan_description'] = en['ori_adria_titan_description'].replace(/21,?500/, '19,460');
}

// 5D. Replace ALL remaining "Supply" in FR strings with "ravitaillement"
let supplyReplaced = 0;
for (const [k, v] of Object.entries(fr)) {
  if (typeof v !== 'string' || !/\bsupply\b/i.test(v)) continue;
  const fixed = v
    .replace(/\bde\s+Supply\b/gi, 'de ravitaillement')
    .replace(/\bdu\s+Supply\b/gi, 'du ravitaillement')
    .replace(/\bSupply\b/gi, 'ravitaillement');
  if (fixed !== v) {
    fr[k] = fixed;
    supplyReplaced++;
  }
}

writeMod('localized_text/fr.localized_text', fr);
writeMod('localized_text/en.localized_text', en);
console.log(`  OK 15 titres de ravitaillement + 6 fiches de sélection + Thor/Adria synchronisés, ${supplyReplaced} occurrences FR de "Supply" remplacées.`);
