import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

const enP = path.join(MAIN, 'localized_text', 'en.localized_text');
const frP = path.join(MAIN, 'localized_text', 'fr.localized_text');
const en = rj(enP);
const fr = rj(frP);

// 1. Activate goauld_cruiser_horkesh + goauld_research_v7_osiris_horkesh exclusively for sgr_goauld_baal!
{
  // Update goauld_research_v7_osiris_horkesh.research_subject (tier 1, free coord [3,1] in military_development, valid tier 0 prereq, proper price)
  const rp = path.join(MAIN, 'entities', 'goauld_research_v7_osiris_horkesh.research_subject');
  const rs = rj(rp);
  rs.price = { credits: 750, metal: 150, crystal: 125 };
  rs.prerequisites = [['goauld_research_upgrade_hull_points_0']];
  wj(rp, rs);

  // Update goauld_cruiser_horkesh.unit prerequisite to goauld_research_v7_osiris_horkesh
  const up = path.join(MAIN, 'entities', 'goauld_cruiser_horkesh.unit');
  const u = rj(up);
  u.build.prerequisites = [['goauld_research_v7_osiris_horkesh']];
  wj(up, u);

  // Wire both into sgr_goauld_baal.player
  const bp = path.join(MAIN, 'entities', 'sgr_goauld_baal.player');
  const baal = rj(bp);
  if (!baal.buildable_units.includes('goauld_cruiser_horkesh')) {
    baal.buildable_units.push('goauld_cruiser_horkesh');
  }
  if (!baal.research.research_subjects.includes('goauld_research_v7_osiris_horkesh')) {
    baal.research.research_subjects.push('goauld_research_v7_osiris_horkesh');
  }
  wj(bp, baal);
  console.log('[P2] Activated goauld_cruiser_horkesh & goauld_research_v7_osiris_horkesh exclusively for sgr_goauld_baal');
}

// 2. Add 4 authentic Wraith planetary components (expanding Wraith planet items from 4 -> 8 and mitigating ANO-24)
{
  const uiManPath = path.join(MAIN, 'entities', 'unit_item.entity_manifest');
  const uiMan = rj(uiManPath);

  const wraithItems = [
    {
      id: 'wraith_item_planet_culling_pit',
      nameFr: 'Fosse de récolte',
      descFr: 'Organise des prélèvements méthodiques sur les populations locales, générant un flux constant de crédits et de métal.',
      nameEn: 'Culling Pit',
      descEn: 'Organizes systematic harvests across local populations, generating a steady flow of credits and metal.',
      data: {
        version: 0,
        item_type: 'planet_component',
        build_group_id: 'economy',
        hud_icon: 'sgr_sgf_sgr89_wraith_civil_3_hud_icon',
        tooltip_icon: 'sgr_sgf_sgr89_wraith_civil_3_hud_icon',
        tooltip_picture: 'sgr_sgf_sgr89_wraith_civil_3_tooltip_picture',
        name: 'wraith_item_planet_culling_pit_name',
        description: 'wraith_item_planet_culling_pit_description',
        build_time: 55,
        price: { credits: 750, metal: 125, crystal: 100 },
        max_count_on_unit: 1,
        planet_type_groups: [{ planet_types: ['city', 'desert', 'oceanic', 'swamp', 'terran'] }],
        player_modifiers: {
          empire_modifiers: [
            { modifier_type: 'credit_income_rate', value_behavior: 'additive', value: 8 },
            { modifier_type: 'metal_income_rate', value_behavior: 'additive', value: 0.35 },
          ],
        },
      },
    },
    {
      id: 'wraith_item_planet_stasis_chambers',
      nameFr: 'Chambres de stase de couvée',
      descFr: 'Conserve des guerriers et équipages Wraith en hibernation, augmentant directement la capacité de flotte (+80 Supply) — précieux sur les petits secteurs.',
      nameEn: 'Brood Stasis Chambers',
      descEn: 'Preserves hibernating Wraith warriors and crews, directly increasing fleet capacity (+80 Supply) — vital on compact maps.',
      data: {
        version: 0,
        item_type: 'planet_component',
        build_group_id: 'utility',
        hud_icon: 'sgr_sgf_sgr89_wraith_civil_4_hud_icon',
        tooltip_icon: 'sgr_sgf_sgr89_wraith_civil_4_hud_icon',
        tooltip_picture: 'sgr_sgf_sgr89_wraith_civil_4_tooltip_picture',
        name: 'wraith_item_planet_stasis_chambers_name',
        description: 'wraith_item_planet_stasis_chambers_description',
        build_time: 70,
        price: { credits: 1100, metal: 225, crystal: 200 },
        max_count_on_unit: 1,
        planet_type_groups: [{ planet_types: ['barren', 'city', 'desert', 'ferrous', 'ice', 'oceanic', 'swamp', 'terran', 'volcanic'] }],
        player_modifiers: {
          empire_modifiers: [
            { modifier_type: 'max_supply', value_behavior: 'additive', value: 80 },
          ],
        },
      },
    },
    {
      id: 'wraith_item_planet_hive_relay',
      nameFr: 'Relais télépathique de Ruche',
      descFr: 'Amplifie le réseau psychique de la Reine : renforce l’intégrité planétaire et accélère la production orbitale.',
      nameEn: 'Hive Telepathic Relay',
      descEn: 'Amplifies the Queen’s telepathic network: reinforces planetary durability and accelerates orbital ship cultivation.',
      data: {
        version: 0,
        item_type: 'planet_component',
        build_group_id: 'defense',
        hud_icon: 'sgr_sgf_wraith_research_unlock_item_ambassador_hud_icon',
        tooltip_icon: 'sgr_sgf_wraith_research_unlock_item_ambassador_hud_icon',
        tooltip_picture: 'sgr_sgf_wraith_research_unlock_item_ambassador_tooltip_picture',
        name: 'wraith_item_planet_hive_relay_name',
        description: 'wraith_item_planet_hive_relay_description',
        build_time: 65,
        price: { credits: 950, metal: 200, crystal: 225 },
        max_count_on_unit: 1,
        planet_type_groups: [{ planet_types: ['asteroid', 'barren', 'city', 'crystalline', 'desert', 'ferrous', 'ice', 'oceanic', 'swamp', 'terran', 'volcanic'] }],
        planet_modifiers: [
          { modifier_type: 'max_health_points', value_behavior: 'scalar', values: [0.25] },
          { modifier_type: 'factory_unit_build_time', value_behavior: 'scalar', values: [-0.12] },
        ],
      },
    },
    {
      id: 'wraith_item_planet_biomass_conduit',
      nameFr: 'Conduit de biomasse minérale',
      descFr: 'Digère la croûte minérale des mondes hostiles pour en extraire métal et cristal destinés à la croissance des coques organiques.',
      nameEn: 'Mineral Biomass Conduit',
      descEn: 'Digests mineral crusts on harsh worlds to extract metal and crystal for organic hull growth.',
      data: {
        version: 0,
        item_type: 'planet_component',
        build_group_id: 'economy',
        hud_icon: 'sgr_sgf_wraith_research_unlock_item_growth_stimulator_hud_icon',
        tooltip_icon: 'sgr_sgf_wraith_research_unlock_item_growth_stimulator_hud_icon',
        tooltip_picture: 'sgr_sgf_wraith_research_unlock_item_growth_stimulator_tooltip_picture',
        name: 'wraith_item_planet_biomass_conduit_name',
        description: 'wraith_item_planet_biomass_conduit_description',
        build_time: 60,
        price: { credits: 850, metal: 150, crystal: 150 },
        max_count_on_unit: 1,
        planet_type_groups: [{ planet_types: ['asteroid', 'barren', 'crystalline', 'ferrous', 'ice', 'volcanic'] }],
        player_modifiers: {
          empire_modifiers: [
            { modifier_type: 'metal_income_rate', value_behavior: 'additive', value: 0.45 },
            { modifier_type: 'crystal_income_rate', value_behavior: 'additive', value: 0.45 },
          ],
        },
      },
    },
  ];

  const wp = path.join(MAIN, 'entities', 'sgr_wraith.player');
  const wPl = rj(wp);

  for (const item of wraithItems) {
    wj(path.join(MAIN, 'entities', `${item.id}.unit_item`), item.data);
    if (!uiMan.ids.includes(item.id)) uiMan.ids.push(item.id);
    if (!wPl.planet_components.includes(item.id)) wPl.planet_components.push(item.id);
    fr[`${item.id}_name`] = item.nameFr;
    fr[`${item.id}_description`] = item.descFr;
    en[`${item.id}_name`] = item.nameEn;
    en[`${item.id}_description`] = item.descEn;
  }

  // Also add them to Wraith AI economy_planet_items so AI uses them!
  const econEntry = (wPl.ai?.priority_scheduler_overrides?.entries || []).find(e => e.id === 'economy_planet_items');
  if (econEntry?.doctrine?.items) {
    for (const item of wraithItems) {
      if (!econEntry.doctrine.items.includes(item.id)) econEntry.doctrine.items.push(item.id);
    }
  }
  wj(wp, wPl);
  wj(uiManPath, uiMan);
  console.log('[P2] Added 4 Wraith planetary components (Wraith planet_components: 4 -> 8) & wired to AI');
}

// 3. Clean up 9 confirmed dead orphan weapons & manifest entries (ANO-09)
{
  const deadWeapons = [
    'asgard_oneill_mk2_plasma_beam',
    'asurans_core_adamas_beam',
    'asurans_core_capital_battleship_beam_side',
    'asurans_core_capital_battleship_laser',
    'asurans_core_cruiser_mirus_laser',
    'asurans_core_destiny_pulse_main',
    'asurans_core_destiny_pulse_small',
    'asurans_core_frigate_light_laser',
    'asurans_spider_disruptor',
  ];
  const wmPath = path.join(MAIN, 'entities', 'weapon.entity_manifest');
  const wm = rj(wmPath);
  let removed = 0;
  for (const wid of deadWeapons) {
    const wp = path.join(MAIN, 'entities', `${wid}.weapon`);
    if (fs.existsSync(wp)) { fs.unlinkSync(wp); removed++; }
  }
  wm.ids = wm.ids.filter(id => !deadWeapons.includes(id));
  wj(wmPath, wm);
  console.log(`[P2] Purged ${removed} confirmed dead orphan weapons from entities/ and weapon.entity_manifest`);
}

wj(enP, en);
wj(frP, fr);
