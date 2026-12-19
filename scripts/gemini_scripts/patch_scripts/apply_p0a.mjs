import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';

const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

// 1. ANO-01: Fix sgr_npc_asuran_base_code_command.npc_reward -> valid "spawn_units" schema
{
  const p = path.join(MAIN, 'entities', 'sgr_npc_asuran_base_code_command.npc_reward');
  const old = rj(p);
  const fixed = {
    version: 0,
    gui: old.gui,
    gravity_well_fixture_target_filter_id: old.gravity_well_fixture_target_filter_id || 'uniforms_npc_raid_targets',
    uses_range: false,
    type: 'spawn_units',
    spawn_units: {
      player_ai_usage: 'raid_enemy_planet',
      special_operation_unit_kind: 'sgr_npc_asuran_attack_ships',
      spawn_units: old.raid.units,
      supply: old.raid.supply || 1000,
      spawn_units_ownership_type: 'npc_player',
      arrival_delay_duration: 60,
    },
  };
  wj(p, fixed);
  console.log('[ANO-01] Fixed sgr_npc_asuran_base_code_command.npc_reward (type=spawn_units)');
}

// 2. ANO-02: Fix min_unit_level in wraith_cruiser_battlecruiser.unit & wraith_cruiser_destroyer.unit
for (const [fname, baseSlots] of [
  ['wraith_cruiser_battlecruiser.unit', [1, 2, 3]],
  ['wraith_cruiser_destroyer.unit', [2, 3, 4]],
]) {
  const p = path.join(MAIN, 'entities', fname);
  const d = rj(p);
  d.items = {
    levels: [
      { max_ship_component_count: baseSlots[0] },
      {
        prerequisites: [['wraith_research_upgrade_hull_points_1']],
        max_ship_component_count: baseSlots[1],
      },
      {
        prerequisites: [['wraith_research_upgrade_hull_points_3']],
        max_ship_component_count: baseSlots[2],
      },
    ],
  };
  wj(p, d);
  console.log(`[ANO-02] Fixed items.levels in ${fname} (replaced min_unit_level with Wraith hull prerequisites)`);
}

// 3. ANO-03: Create missing player_color_groups (tollan, free_jaffa, travelers)
const colorDefs = {
  sgr_npc_tollan: {
    user_interface_color: '#dce8f5',
    main_view_planet_background_color: '#dce8f5',
    mesh_colors: [{ primary: '#dce8f5', secondary: '#7fa4c8', primary_emissive: '#a8d8ff', secondary_emissive: '#e6f2ff' }],
  },
  sgr_npc_free_jaffa: {
    user_interface_color: '#c9a14a',
    main_view_planet_background_color: '#c9a14a',
    mesh_colors: [{ primary: '#c9a14a', secondary: '#5c4b37', primary_emissive: '#ffbe3b', secondary_emissive: '#ffe08a' }],
  },
  sgr_npc_travelers: {
    user_interface_color: '#4cc9f0',
    main_view_planet_background_color: '#4cc9f0',
    mesh_colors: [{ primary: '#4cc9f0', secondary: '#3a506b', primary_emissive: '#72efdd', secondary_emissive: '#b8f2e6' }],
  },
};
for (const [id, def] of Object.entries(colorDefs)) {
  wj(path.join(MAIN, 'player_colors', `${id}.player_color_group`), def);
  console.log(`[ANO-03] Created player_colors/${id}.player_color_group`);
}

// 4. ANO-04: Create proper .player_portrait & .player_icon for the 5 NPCs + wire them + color_groups
const npcVisualFix = [
  { player: 'sgr_npc_free_jaffa', portraitTex: 'sgr_sgf_tauri_research_jaffa_alliance_tooltip_picture', iconTex: 'sgr_sgf_tauri_research_jaffa_alliance_hud_icon', colorGroup: 'sgr_npc_free_jaffa' },
  { player: 'sgr_npc_nakai', portraitTex: 'npc_nakai_mothership_tooltip_picture', iconTex: 'npc_nakai_mothership_hud_icon', colorGroup: null },
  { player: 'sgr_npc_tollan', portraitTex: 'tollan_ion_cannon_tooltip_picture', iconTex: 'tollan_ion_cannon_hud_icon', colorGroup: 'sgr_npc_tollan' },
  { player: 'sgr_npc_travelers', portraitTex: 'npc_traveler_flagship_tooltip_picture', iconTex: 'npc_traveler_flagship_hud_icon', colorGroup: 'sgr_npc_travelers' },
  { player: 'sgr_npc_ursini', portraitTex: 'npc_ursini_cruiser_tooltip_picture', iconTex: 'npc_ursini_cruiser_hud_icon', colorGroup: null },
];
for (const cfg of npcVisualFix) {
  const portId = `${cfg.player}_0`;
  const iconId = cfg.player;
  wj(path.join(MAIN, 'player_portraits', `${portId}.player_portrait`), {
    sizes: {
      tiny: cfg.portraitTex,
      medium: cfg.portraitTex,
      large: cfg.portraitTex,
    },
  });
  wj(path.join(MAIN, 'player_icons', `${iconId}.player_icon`), {
    sizes: {
      tiny: cfg.iconTex,
      medium: cfg.iconTex,
      large: cfg.iconTex,
    },
  });
  const pp = path.join(MAIN, 'entities', `${cfg.player}.player`);
  const pl = rj(pp);
  if (pl.npc?.visuals?.[0]) {
    pl.npc.visuals[0].portrait = portId;
    pl.npc.visuals[0].icon = iconId;
    if (cfg.colorGroup) pl.npc.visuals[0].color_group = cfg.colorGroup;
  }
  wj(pp, pl);
  console.log(`[ANO-04] Wired ${portId}.player_portrait & ${iconId}.player_icon in ${cfg.player}.player`);
}

// 5. ANO-05: Copy logos into SGR2_Lore_Overhaul root & update .mod_meta_data NPC count
for (const logo of ['SGR2LogoSmall.png', 'SGR2LogoLarge.png']) {
  fs.copyFileSync(path.join(SGR2, logo), path.join(MAIN, logo));
}
{
  const mp = path.join(MAIN, '.mod_meta_data');
  const meta = rj(mp);
  meta.short_description = meta.short_description.replace('six puissances mineures Stargate', 'neuf puissances mineures Stargate');
  wj(mp, meta);
  console.log('[ANO-05] Copied logos to mod root and updated .mod_meta_data NPC count');
}

// 6. ANO-07: Remove redundant top-level bypass_shields_chance on 5 asurans_drone*.weapon
for (const wf of [
  'asurans_drone.weapon',
  'asurans_drone__asurans_capital_battleship.weapon',
  'asurans_drone__asurans_cruiser_tantillus.weapon',
  'asurans_drone__asurans_frigate_light.weapon',
  'asurans_drone__asurans_orbital_heavy_defense.weapon',
]) {
  const wp = path.join(MAIN, 'entities', wf);
  const w = rj(wp);
  if ('bypass_shields_chance' in w) {
    delete w.bypass_shields_chance;
    wj(wp, w);
    console.log(`[ANO-07] Removed top-level bypass_shields_chance from ${wf}`);
  }
}

// 7. ANO-08: Add diplomatic_tag to sgr_goauld & sgr_goauld_baal + force_design to sgr_goauld_baal
{
  const gp = path.join(MAIN, 'entities', 'sgr_goauld.player');
  const gd = rj(gp);
  gd.diplomatic_tag = 'imperialist';
  wj(gp, gd);

  const bp = path.join(MAIN, 'entities', 'sgr_goauld_baal.player');
  const bd = rj(bp);
  bd.diplomatic_tag = 'opportunist';
  bd.ai.force_design = {
    template: [
      { role: 'heavy', share: 20 },
      { role: 'corvette', share: 16 },
      { role: 'antiarmor', share: 12 },
      { role: 'flak', share: 8 },
      { role: 'support', share: 6 },
    ],
  };
  wj(bp, bd);
  console.log('[ANO-08] Added diplomatic_tag to Goauld & Baal + force_design to Baal');
}

// 8. ANO-12: Add valid auctions + lv1 & lv3 rewards to sgr_npc_ori_crusade.player + register in npc_reward.entity_manifest & localized_text
{
  const lv1Id = 'sgr_npc_ori_crusade_tithe_grant';
  const lv3Id = 'sgr_npc_ori_crusade_sanctified_escort';

  wj(path.join(MAIN, 'entities', `${lv1Id}.npc_reward`), {
    version: 0,
    gui: {
      hud_icon: 'ori_planet_tithe_treasury_hud_icon',
      name: `npc_reward.${lv1Id}.name`,
      description: `npc_reward.${lv1Id}.description`,
    },
    type: 'assets',
    assets: {
      credits: 1800,
      metal: 450,
      crystal: 450,
    },
  });

  wj(path.join(MAIN, 'entities', `${lv3Id}.npc_reward`), {
    version: 0,
    gui: {
      hud_icon: 'ori_cruiser_templar_hud_icon',
      name: `npc_reward.${lv3Id}.name`,
      description: `npc_reward.${lv3Id}.description`,
      gravity_well_fixture_target_filter_description: 'npc_reward.gravity_well_target_filter_description.owned_planets',
    },
    gravity_well_fixture_target_filter_id: 'uniforms_owned_planets',
    uses_range: true,
    type: 'spawn_units',
    spawn_units: {
      player_ai_usage: 'defend_planet',
      special_operation_unit_kind: 'sgr_npc_ori_crusade_attack_ships',
      spawn_units: {
        required_units: [
          { unit: 'sgr87_aux_ori_cruiser_templar', count: [2, 2] },
          { unit: 'sgr87_aux_ori_inquisitor', count: [1, 1] },
        ],
        random_units: [
          { unit: 'sgr87_aux_ori_frigate_knight', weight: 0.6 },
          { unit: 'sgr87_aux_ori_corvette_interceptor', weight: 0.4 },
        ],
      },
      supply: 220,
      arrival_delay_duration: 15,
    },
  });

  // Register in npc_reward.entity_manifest
  const mp = path.join(MAIN, 'entities', 'npc_reward.entity_manifest');
  const man = rj(mp);
  for (const id of [lv1Id, lv3Id]) {
    if (!man.ids.includes(id)) man.ids.push(id);
  }
  wj(mp, man);

  // Add EN & FR localized text
  const enP = path.join(MAIN, 'localized_text', 'en.localized_text');
  const frP = path.join(MAIN, 'localized_text', 'fr.localized_text');
  const en = rj(enP);
  const fr = rj(frP);
  en[`npc_reward.${lv1Id}.name`] = 'Origin Tithe Grant';
  en[`npc_reward.${lv1Id}.description`] = 'Receive a shipment of credits, metal, and crystal levied from worlds faithful to Origin.';
  fr[`npc_reward.${lv1Id}.name`] = 'Dîme de l’Origine';
  fr[`npc_reward.${lv1Id}.description`] = 'Reçoit une cargaison de crédits, de métal et de cristal prélevée sur les mondes fidèles à l’Origine.';
  en[`npc_reward.${lv3Id}.name`] = 'Sanctified Escort';
  en[`npc_reward.${lv3Id}.description`] = 'Summons a defensive Ori Crusade detachment to protect one of your gravity wells.';
  fr[`npc_reward.${lv3Id}.name`] = 'Escorte sanctifiée';
  fr[`npc_reward.${lv3Id}.description`] = 'Déploie un détachement défensif de la Croisade ori pour protéger l’un de vos puits gravitationnels.';
  wj(enP, en);
  wj(frP, fr);

  // Wire auctions + lv1 & lv3 rewards into sgr_npc_ori_crusade.player
  const op = path.join(MAIN, 'entities', 'sgr_npc_ori_crusade.player');
  const od = rj(op);
  od.npc.auctions = [
    {
      weight: 1.0,
      bid_duration: 75,
      rewards: [
        'ultimate_exotic_stockpile_0',
        'ultimate_exotic_stockpile_1',
        'ultimate_exotic_stockpile_2',
        'ultimate_exotic_stockpile_3',
      ],
    },
    {
      weight: 0.9,
      bid_duration: 75,
      rewards: [
        'credits_stockpile_auction_0',
        'credits_stockpile_auction_1',
        'credits_stockpile_auction_2',
        'credits_stockpile_auction_3',
      ],
    },
    {
      weight: 0.9,
      bid_duration: 75,
      rewards: [
        'crystal_stockpile_auction_0',
        'crystal_stockpile_auction_1',
        'crystal_stockpile_auction_2',
        'crystal_stockpile_auction_3',
      ],
    },
  ];
  od.npc.reputation.rewards = [
    od.npc.reputation.rewards[0],
    {
      reward: lv1Id,
      required_reputation_level: 1,
      influence_point_cost: 5,
      cooldown_duration: 900,
    },
    od.npc.reputation.rewards[1],
    {
      reward: lv3Id,
      required_reputation_level: 3,
      influence_point_cost: 9,
      cooldown_duration: 1500,
    },
  ];
  wj(op, od);
  console.log('[ANO-12] Added auctions & lv1/lv3 rewards to sgr_npc_ori_crusade.player');
}
