// Researches whose bonus was too small to matter, reached nothing, or did not match their promise.
//
// Every row names the value before and after. Either one is accepted in the files, so the tool can run
// again safely; anything else stops it, because somebody else changed the balance in the meantime.
'use strict';

// research | kind.modifier | before | after | tags or planets when the research has several rows of that type
const TUNE=[
  // Tau'ri ------------------------------------------------------------------------------------------
  ['tauri_research_hull_1','unit.hull_point_restore_rate',.18,.4],
  ['tauri_research_hull_2','unit.hull_point_restore_rate',.22,.5],
  ['tauri_research_damage_control','unit.hull_point_restore_scalar_after_damage_taken',.12,.5],
  ['tauri_research_damage_control','unit.armor_point_restore_rate',.25,.4],
  ['tauri_research_hull_3','unit.hull_point_restore_scalar_after_damage_taken',.14,.7],
  ['tauri_research_prometheus_bulkhead','unit.armor_point_restore_rate',.12,.5],
  ['tauri_research_x301_controls','unit.max_linear_speed',.04,.15],
  ['tauri_research_pilot_lock','unit.max_linear_acceleration',.08,.25],
  ['tauri_research_iris_collar','unit.max_armor_points',.06,.2],
  ['tauri_research_carrier_storage','unit.max_antimatter',.08,.2],
  ['tauri_research_capacitor_banks','unit.antimatter_restore_rate',.1,.3],
  ['tauri_research_interceptor_link','weapon.tracking_speed',.1,.25],
  ['tauri_research_human_interface','unit.ability_cooldown_duration',-.07,-.2],
  ['tauri_research_circuit_forge','unit_factory.build_time',-.08,-.2],
  ['tauri_research_long_transit','unit.hyperspace_speed',.1,.25],
  ['tauri_research_cis_grants','empire.trade_credits_income_rate',.08,.12],
  ['tauri_research_salish_charter','empire.trade_metal_income_rate',.1,.15],
  ['tauri_research_midway_quay','empire.trade_crystal_income_rate',.1,.15],
  ['tauri_research_defcon_grid','planet.max_military_structure_slots',1,2],
  ['tauri_research_ata_roster','planet.max_civilian_structure_slots',1,2],
  ['tauri_research_alpha_relay','planet.population_growth_rate',.08,.35],
  ['tauri_research_cis_habitat','planet.max_population_points',.08,.2],
  ['tauri_research_gdo_clearance','planet.culture_rate',.03,.05],
  ['tauri_research_field_mandate','empire.influence_points_recharge_rate',.07,.15],
  ['tauri_research_air_sampling','empire.surveying_bonus_exotic_chance',.05,.1],
  ['tauri_research_malp_survey','planet.surveying_track_build_price',-.1,-.25],
  ['tauri_research_no_trace','planet.planet_corruption_debuff_strength',-.1,-.25],
  ['sgr89_tauri_civil_2','planet.surveying_track_build_time',-.12,-.3],
  ['sgr89_tauri_civil_3','empire.civilian_research_rate',.06,.12],
  ['sgr89_tauri_civil_4','empire.max_influence_points',2,4],
  // Ancients ----------------------------------------------------------------------------------------
  ['sgr89_ancients_civil_2','planet.surveying_track_build_time',-.1,-.3],
  ['sgr89_ancients_civil_3','empire.trade_credits_income_rate',.06,.12],
  ['sgr89_ancients_civil_4','empire.civilian_research_rate',.07,.2],
  ['ancients_research_upgrade_destiny_ftl','unit.hyperspace_speed',.12,.25],
  ['ancients_research_upgrade_destiny_ftl','unit.hyperspace_charge_time',-.1,-.2],
  ['ancients_research_upgrade_orion_hangars','unit.strikecraft_build_time',-.2,-.35],
  // Asgard ------------------------------------------------------------------------------------------
  ['sgr89_asgard_civil_2','planet.surveying_track_build_time',-.12,-.25],
  ['sgr89_asgard_civil_3','empire.civilian_research_rate',.06,.2],
  ['sgr89_asgard_civil_4','empire.max_influence_points',2,4],
  ['asgard_research_upgrade_vanir_raid_doctrine','unit.ability_cooldown_duration',-.1,-.15],
  // Goa'uld -----------------------------------------------------------------------------------------
  ['sgr89_goauld_civil_2','planet.commerce_track_credit_income_rate',.05,.1],
  ['sgr89_goauld_civil_3','planet.mining_track_metal_income_rate',.07,.1],
  ['sgr89_goauld_civil_4','empire.influence_points_recharge_rate',.08,.2],
  // Wraith ------------------------------------------------------------------------------------------
  ['sgr89_wraith_civil_2','planet.population_growth_rate',.045,.3],
  ['sgr89_wraith_civil_3','planet.neutral_population_assimilation_rate',.08,.2],
  ['sgr89_wraith_civil_4','empire.military_research_rate',.06,.2],
  ['wraith_research_upgrade_kamikaze_swarms','unit.strikecraft_build_time',-.15,-.25],
  ['wraith_research_upgrade_hull_regen_0','unit.hull_point_restore_rate',1,2,'titan'],
  ['wraith_research_upgrade_hull_regen_0','unit.hull_point_restore_rate',.75,1.5,'cruiser'],
  ['wraith_research_upgrade_hull_regen_0','unit.hull_point_restore_rate',.5,1,'frigate'],
  ['wraith_research_upgrade_hull_regen_0','unit.hull_point_restore_rate',.25,.5,'corvette'],
  ['wraith_research_upgrade_hull_regen_1','unit.hull_point_restore_rate',1,3,'titan'],
  ['wraith_research_upgrade_hull_regen_1','unit.hull_point_restore_rate',.75,2,'cruiser'],
  ['wraith_research_upgrade_hull_regen_1','unit.hull_point_restore_rate',.5,1.5,'frigate'],
  ['wraith_research_upgrade_hull_regen_1','unit.hull_point_restore_rate',.25,.5,'corvette'],
  ['wraith_research_upgrade_hull_regen_2','unit.hull_point_restore_rate',2,4,'titan'],
  ['wraith_research_upgrade_hull_regen_2','unit.hull_point_restore_rate',1.5,3,'cruiser'],
  ['wraith_research_upgrade_hull_regen_2','unit.hull_point_restore_rate',1,2,'frigate'],
  ['wraith_research_upgrade_hull_regen_2','unit.hull_point_restore_rate',.25,.75,'corvette'],
  ['wraith_research_upgrade_hull_regen_3','unit.hull_point_restore_rate',3,6,'titan'],
  ['wraith_research_upgrade_hull_regen_3','unit.hull_point_restore_rate',2,4,'cruiser'],
  ['wraith_research_upgrade_hull_regen_3','unit.hull_point_restore_rate',1,2.5,'frigate'],
  ['wraith_research_upgrade_hull_regen_3','unit.hull_point_restore_rate',.25,1,'corvette'],
  ['wraith_research_upgrade_armor_regen_0','unit.armor_point_restore_rate',2,4,'titan'],
  ['wraith_research_upgrade_armor_regen_0','unit.armor_point_restore_rate',1,2.5,'cruiser'],
  ['wraith_research_upgrade_armor_regen_0','unit.armor_point_restore_rate',.25,.75,'corvette'],
  ['wraith_research_upgrade_armor_regen_1','unit.armor_point_restore_rate',3,6,'titan'],
  ['wraith_research_upgrade_armor_regen_1','unit.armor_point_restore_rate',2,4,'cruiser'],
  ['wraith_research_upgrade_armor_regen_1','unit.armor_point_restore_rate',1,2.5,'frigate'],
  ['wraith_research_upgrade_armor_regen_1','unit.armor_point_restore_rate',.25,1,'corvette'],
  // Asurans -----------------------------------------------------------------------------------------
  ['asurans_research_nanite_hull_1','unit.hull_point_restore_scalar_after_damage_taken',.12,.4],
  ['asurans_research_nanite_self_repair','unit.hull_point_restore_scalar_after_damage_taken',.2,.6],
  ['asurans_research_nanite_self_repair','unit.armor_point_restore_scalar_after_damage_taken',.2,.6],
  ['asurans_research_directive_infinite_replication','unit.hull_point_restore_scalar_after_damage_taken',.18,.5],
  ['asurans_research_maintenance_blocks','unit.hull_point_restore_rate',.08,.4],
  ['asurans_research_synthetic_cadre','unit.ability_cooldown_duration',-.05,-.15],
  ['asurans_research_wraith_patch','unit.ability_cooldown_duration',-.06,-.12],
  ['asurans_research_niam_bodies','unit_factory.build_time',-.06,-.15],
  ['asurans_research_drone_priority','weapon.cooldown_duration',-.02,-.06],
  ['asurans_research_microdrone','weapon.range',.06,.12],
  ['asurans_research_plating_ledger','unit.armor_point_restore_rate',.1,.5],
  ['asurans_research_optical_bypass','unit.shield_point_restore_rate',.1,.5],
  ['asurans_research_pursuit_sensors','unit.max_angular_speed',.08,.25],
  ['asurans_research_motor_graft','unit.max_linear_acceleration',.08,.25],
  ['asurans_research_subducts','unit.max_antimatter',.08,.25],
  ['asurans_research_power_ducts','planet.mining_track_crystal_income_rate',.02,.06],
  ['asurans_research_virtual_freight','planet.orbital_extraction_metal_income_rate',.06,.15],
  ['asurans_research_core_checkpoint','planet.planet_corruption_debuff_strength',-.12,-.35],
  ['asurans_research_data_allotments','planet.max_population_points',.08,.2],
  ['asurans_research_weir_refuge','planet.population_growth_rate',.09,.35],
  ['asurans_research_foundry_shelter','planet.max_military_structure_slots',2,3],
  ['asurans_research_source_arbitration','empire.military_research_rate',.07,.15],
  ['asurans_research_nanite_templates','empire.civilian_research_rate',.05,.1],
  ['asurans_research_aurora_vanish','unit.hyperspace_charge_time',-.1,-.3],
  ['asurans_research_ore_fingerprint','empire.surveying_bonus_exotic_chance',.05,.1],
  ['asurans_research_multi_zpm','empire.trade_crystal_income_rate',.08,.12],
  ['asurans_research_support_channel','empire.trade_metal_income_rate',.08,.12],
  ['asurans_research_probe_returns','planet.surveying_track_build_time',-.1,-.25],
  ['asurans_research_niam_treaty','planet.neutral_population_assimilation_rate',.1,.2],
  ['sgr89_asurans_civil_2','planet.mining_track_metal_income_rate',.02,.06],
  ['sgr89_asurans_civil_3','planet.mining_track_crystal_income_rate',.02,.1],
  ['sgr89_asurans_civil_4','empire.civilian_research_rate',.07,.15],
  ['sgr89_asurans_fleet_2','unit.max_linear_acceleration',.1,.3],
  ['sgr89_asurans_fleet_3','unit.hull_point_restore_rate',.1,.6],
  ['sgr89_asurans_fleet_4','unit.max_armor_points',.065,.12],
  // Ori ---------------------------------------------------------------------------------------------
  ['sgr89_ori_civil_3','planet.commerce_track_credit_income_rate',.02,.08],
  ['sgr89_ori_civil_4','empire.influence_points_recharge_rate',.09,.25],
  ['ori_research_isca_census','planet.commerce_track_credit_income_rate',.02,.1],
  ['ori_research_road_preachers','empire.max_influence_points',1,2],
  ['ori_research_celestis_rubrics','empire.civilian_research_rate',.05,.1],
  ['ori_research_lay_guild','planet.mining_track_metal_income_rate',.02,.12],
  ['ori_research_crystal_cut','planet.mining_track_crystal_income_rate',.02,.12],
  ['ori_research_staff_watches','weapon.range',.05,.15],
  ['ori_research_ring_conduit','unit.max_antimatter',.08,.2],
  ['ori_research_resistance_tithe','planet.planet_corruption_debuff_strength',-.12,-.25],
  ['ori_research_pilgrim_housing','planet.max_population_points',10,30],
  ['ori_research_sacred_port','planet.orbital_extraction_metal_income_rate',.06,.15],
  ['ori_research_high_turn','unit.max_linear_acceleration',.08,.25],
  ['ori_research_steward_guard','unit.armor_point_restore_rate',.1,.5],
  ['ori_research_isca_cranes','planet.factory_unit_build_price',-.04,-.08],
  ['ori_research_kallana_seal','planet.bombing_population_damage_taken',-.12,-.4],
  ['ori_research_rand_tracking','weapon.tracking_speed',.12,.25],
  ['ori_research_isca_converts','planet.population_growth_rate',.07,.35],
  ['ori_research_testimony','planet.enemy_population_assimilation_rate',.1,.3],
  ['ori_research_doci_ledger','empire.trade_credits_income_rate',.08,.12],
  ['ori_research_first_reading','planet.neutral_population_assimilation_rate',.12,.2],
  ['ori_research_escort_reserve','unit.strikecraft_build_time',-.1,-.25],
  ['ori_research_kallana_fragments','planet.orbital_extraction_crystal_income_rate',.08,.2],
  ['ori_research_kallana_works','planet.max_military_structure_slots',2,3],
  ['ori_research_celestis_mandate','empire.influence_points_recharge_rate',.08,.15],
  ['ori_research_celestis_mandate','empire.max_influence_points',1,2],
  ['ori_research_isca_security','unit.max_armor_points',.08,.2],
  ['ori_research_celestis_hospice','planet.max_population_points',.1,.3],
  ['ori_research_altar_guard','unit.spell_power',10,30],
  ['ori_research_upgrade_supergate_transit','unit.hyperspace_charge_time',-.15,-.2]
];

// Second effect for a bonus that stays modest, or that only matters in some games.
const ADD=[
  // Speed alone does nothing for a pilot who cannot turn.
  ['tauri_research_pilot_lock','unit',{modifier_type:'max_angular_speed',value_behavior:'scalar',value:.15,tags:['strikecraft']}],
  ['tauri_research_long_transit','empire',{modifier_type:'trade_credits_income_rate',value_behavior:'scalar',value:.1}],
  ['tauri_research_long_transit','empire',{modifier_type:'trade_metal_income_rate',value_behavior:'scalar',value:.1}],
  ['tauri_research_long_transit','empire',{modifier_type:'trade_crystal_income_rate',value_behavior:'scalar',value:.1}],
  ['tauri_research_orbital_cartridge','planet',{modifier_type:'structure_build_time',value_behavior:'scalar',value:-.2}],
  // Only the repair platform holds antimatter among the orbital structures.
  ['tauri_research_capacitor_banks','unit',{modifier_type:'shield_point_restore_rate',value_behavior:'scalar',value:.25,tags:['structure']}],
  ['asurans_research_subducts','unit',{modifier_type:'shield_point_restore_rate',value_behavior:'scalar',value:.25,tags:['structure']}],
  ['ancients_research_culture_ascension','planet',{modifier_type:'culture_rate',value_behavior:'scalar',value:.3}],
  ['asurans_research_planetary_spares','planet',{modifier_type:'structure_build_time',value_behavior:'scalar',value:-.2}],
  ['asurans_research_virtual_freight','planet',{modifier_type:'orbital_extraction_crystal_income_rate',value_behavior:'scalar',value:.1}],
  ['ori_research_monastery_forges','planet',{modifier_type:'structure_build_time',value_behavior:'scalar',value:-.2}],
  // Planetary corruption only exists against the Eidolon: these three were empty in every other game.
  ['tauri_research_no_trace','planet',{modifier_type:'culture_resistance_rate',value_behavior:'additive',value:.01}],
  ['asurans_research_core_checkpoint','planet',{modifier_type:'health_points_restore_rate',value_behavior:'scalar',value:.5}],
  ['ori_research_resistance_tithe','planet',{modifier_type:'culture_resistance_rate',value_behavior:'additive',value:.01}],
  // These two sold ships that a hero mission unlocks since version 8.9.
  ['asgard_research_unlock_ship_capital_oneill','planet',{modifier_type:'factory_unit_build_time',value_behavior:'scalar',value:-.12}],
  ['asgard_research_unlock_ship_capital_danieljackson','unit',{modifier_type:'max_antimatter',value_behavior:'scalar',value:.15,tags:['capital_ship']}],
  ['asgard_research_unlock_ship_capital_danieljackson','unit',{modifier_type:'antimatter_restore_rate',value_behavior:'scalar',value:.15,tags:['capital_ship']}]
];

// Bonus replaced because it could not work: [research, kind, old modifier, new modifier].
const SWAP=[
  // Corvettes are gone in seconds: 8 % of their repair never showed.
  ['tauri_research_black_box','unit',{modifier_type:'hull_point_restore_rate',value_behavior:'scalar',value:.08,tags:['corvette']},
    {modifier_type:'experience_gained_from_unit_death',value_behavior:'scalar',value:.15}],
  // A percentage of a resistance that no planet of these factions has.
  ['ancients_research_attero_device','planet',{modifier_type:'culture_resistance_rate',value_behavior:'scalar',value:.25},
    {modifier_type:'culture_resistance_rate',value_behavior:'additive',value:.02}],
  ['asurans_research_phase_refuge','planet',{modifier_type:'culture_resistance_rate',value_behavior:'scalar',value:.1},
    {modifier_type:'culture_resistance_rate',value_behavior:'additive',value:.03}],
  ['ori_research_ori_vigil','planet',{modifier_type:'culture_resistance_rate',value_behavior:'scalar',value:.1},
    {modifier_type:'culture_resistance_rate',value_behavior:'additive',value:.03}]
];
// Wider audience: [research, kind, modifier, field, before, after].
const WIDEN=[
  ['tauri_research_circuit_forge','unit_factory','build_time','build_kinds',['frigate'],['corvette','frigate']],
  ['asurans_research_niam_bodies','unit_factory','build_time','build_kinds',['frigate'],['corvette','frigate']],
  ['asurans_research_maintenance_blocks','unit','hull_point_restore_rate','tags',['corvette'],['corvette','frigate']]
];

// Bonuses given to named ships: value of "amount" in <id>_effect, then further modifiers.
const FLEETS={
  sgr89_tauri_fleet_2:[.07,.15],
  sgr89_tauri_fleet_3:[.1,.6,{armor_point_restore_rate:['scalar',.6],hull_point_restore_scalar_after_damage_taken:['additive',.5],armor_point_restore_scalar_after_damage_taken:['additive',.5]}],
  sgr89_tauri_fleet_4:[.12,.5,{max_antimatter:['scalar',.25]}],
  sgr89_ancients_fleet_2:[-.05,-.15],
  sgr89_ancients_fleet_3:[.1,.45],
  sgr89_ancients_fleet_4:[.09,.3],
  sgr89_asgard_fleet_2:[-.08,-.25],
  sgr89_asgard_fleet_3:[.09,.3],
  sgr89_asgard_fleet_4:[.055,.1],
  sgr89_goauld_fleet_2:[.1,.3,{max_linear_speed:['scalar',.12]}],
  sgr89_goauld_fleet_3:[.09,.45],
  sgr89_goauld_fleet_anubis:[.075,.15],
  sgr89_goauld_fleet_baal:[-.09,-.35],
  sgr89_wraith_fleet_2:[.1,.6],
  sgr89_wraith_fleet_3:[-.06,-.18],
  sgr89_wraith_fleet_4:[-.09,-.3],
  sgr89_ori_fleet_2:[.1,.35],
  sgr89_ori_fleet_3:[-.085,-.3],
  sgr89_ori_fleet_4:[.09,.3]
};

// Lines missing from the research tooltip although the bonus exists. Header: null, a key of the game,
// or [French, English] for a new one; '*' names the ships of the filter.
const modifier=(kind,id)=>({rendering_type:`buff_${kind}_modifier`,[`${kind}_modifier_id`]:id});
const single=(label_text,value_id,more)=>({rendering_type:'single_value',label_text,value_id,value_color:'positive',...more});
const LINES=[
  ['ancients_research_unlock_corruption_conversion',1,'sgr.tooltip.on_drones_launched_tooltip_lines_sub_header_label',
    [single('tooltip.ability.corruption_purged','corruption_purged',{value_float_format:'one_decimal_place'}),single('tooltip.ability.damage','damage_increase',{value_float_format:'one_decimal_place_with_sign'})]],
  ['ancients_research_unlock_titan',0,'*',['atlantis_trade_import_points_modifier','atlantis_trade_export_credits_points_modifier','atlantis_trade_export_metal_points_modifier','atlantis_trade_export_crystal_points_modifier'].map(m=>modifier('unit',m))],
  ['ancients_research_upgrade_starbase_item_on_board_population',0,['Bases stellaires|Starbases'],[single('mem.tooltip.on_board_pop_max_bonus','bonus_population',{value_float_format:'no_decimal_place'})]],
  ['asgard_research_unlock_cloning_crew_persistence',0,['Vaisseaux capitaux|Capital ships'],[single('tooltip.ability.experience_given','experience_rate_per_minute',{value_suffix:'per_minute'}),single('tooltip.ability.experience_given_level_cap','training_max_level')]],
  ['asgard_research_upgrade_shield_mitigation_0',0,null,[single('sgr.tooltip.ability.shield_mitigation','shield_mitigation_damage_prevented_value',{value_float_format:'percentage_one_decimal_place'})]],
  ['goauld_research_upgrade_plasma_bomb_demolition_0',0,'*',[single('sgr.tooltip.ability.additional_damage_on_plasma_bomb_to_starbase_titan','additional_damage',{value_float_format:'percentage'})]],
  ['goauld_research_anubis_shields',0,null,[single('sgr.tooltip.ability.energy_resistance','anubis_shield_mitigation_value',{value_float_format:'percentage_one_decimal_place'})]],
  ['goauld_research_anubis_weapons',0,null,[single('sgr.tooltip.ability.additional_damage_to_shields','anubis_plasma_shield_shred_value',{value_float_format:'percentage_one_decimal_place'})]],
  ['goauld_research_sarcophagus_cult',0,['Vaisseaux capitaux et Titans|Capital ships and titans'],[modifier('unit','sarcophagus_xp_mod')]],
  ['wraith_research_unlock_ability_combat_bonus_from_max_population',0,['Vaisseaux-Ruches à population maximale|Hive ships at maximum population'],[modifier('weapon','damage_bonus_modifier')]],
  ['wraith_research_unlock_ability_xp_bonus_from_low_population',0,['Vaisseaux-Ruches à population faible|Hive ships at low population'],[modifier('unit','xp_bonus_kills_modifier'),modifier('unit','xp_bonus_bombing_modifier')]],
  ['wraith_research_zpm_bio_evolution',0,null,[single('sgr.tooltip.ability.energy_resistance','wraith_energy_resistance_value',{value_float_format:'percentage_one_decimal_place'})]]
];

// Starting experience of new capital ships and titans: the first academy left almost all of them at level 1.
const VETERANS={
  sgr_tauri:[[250,480],[800,1500]],
  sgr_asgard:[[250,480],[800,1500]],
  sgr_ancients:[[400,960],[1000,2800]],
  sgr_asurans:[[400,960],[1000,3360]],
  sgr_ori:[[400,960],[1000,3360]]
};

module.exports={TUNE,ADD,SWAP,WIDEN,FLEETS,LINES,VETERANS};
