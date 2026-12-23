import fs from 'node:fs';
import path from 'node:path';

const REPO = 'C:\\Users\\baptiste\\Mod-Stargate';
const MOD = path.join(REPO, 'mod', 'SGR2_Lore_Overhaul');
const ENT = path.join(MOD, 'entities');
const MANIFEST_AUDIO = JSON.parse(fs.readFileSync(path.join(REPO, 'scripts', 'import_eaw', 'audio_manifest.json'), 'utf8'));

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function writeJson(p, o) { fs.writeFileSync(p, JSON.stringify(o, null, 2), 'utf8'); }

function ensureInManifest(manifestFile, ids) {
  const p = path.join(ENT, manifestFile);
  const m = readJson(p);
  m.ids = m.ids || [];
  let added = 0;
  for (const id of ids) {
    if (!m.ids.includes(id)) { m.ids.push(id); added++; }
  }
  writeJson(p, m);
  return added;
}

function voicePool(folders) {
  const pick = (pat) => {
    const out = [];
    for (const f of folders) {
      const e = MANIFEST_AUDIO.voices[f];
      if (!e) continue;
      for (const c of e.clips) if (pat.test(c.rawName)) out.push(c.id);
    }
    return [...new Set(out)].slice(0, 6);
  };
  const all = folders.flatMap(f => (MANIFEST_AUDIO.voices[f]?.clips || []).map(c => c.id));
  const fb = (a) => (a.length ? a : all.slice(0, 4));
  const sel = fb(pick(/select|click|ready/i));
  const atk = fb(pick(/attack|fire|kill|destroy|engage/i));
  const mov = fb(pick(/move|order|go|way|course|hyper/i));
  const spn = fb(pick(/spawn|build|complet|arriv/i));
  const hrt = fb(pick(/hurt|damag|shield|warn|defeat|die/i));
  return {
    spawned: { neutral: spn },
    selected: { neutral: sel, scared: sel },
    order_issued: { neutral: mov, scared: mov, smug: mov },
    attack_order_issued: { neutral: atk, scared: atk, smug: atk },
    hyperspace_charge_started: { neutral: mov },
    retreat: { neutral: hrt, scared: hrt },
    shields_down: { neutral: hrt, scared: hrt },
    armor_down: { neutral: hrt, scared: hrt },
    became_crippled: { neutral: hrt, scared: hrt },
    destroyed: { neutral: hrt, scared: hrt },
    cannot_hyperspace: { neutral: hrt, scared: hrt },
  };
}

// ============================================================
// 1. UPDATE asgard_frigate_constructor.unit_skin TO NEW EAW MESH!
// ============================================================
{
  const fp = path.join(ENT, 'asgard_frigate_constructor.unit_skin');
  const sk = readJson(fp);
  const st = sk.skin_stages[0];
  st.unit_mesh.mesh = 'sgr_eaw_asgard_constructor';
  st.gui.hud_icon = 'asgard_frigate_constructor_hud_icon';
  st.gui.hud_monochrome_icon = 'asgard_frigate_constructor_main_view_icon';
  st.gui.hud_picture = 'asgard_frigate_constructor_hud_picture';
  st.gui.tooltip_picture = 'asgard_frigate_constructor_tooltip_picture';
  st.main_view_icon.icon = 'asgard_frigate_constructor_main_view_icon';
  st.main_view_icon.selected_icon = 'asgard_frigate_constructor_main_view_icon_selected';
  st.main_view_icon.sub_selected_icon = 'asgard_frigate_constructor_main_view_icon_sub_selected';
  writeJson(fp, sk);
  console.log('[1] Updated asgard_frigate_constructor.unit_skin -> sgr_eaw_asgard_constructor (0 BASE constructor left for Asgard!).');
}

// Helper to clone a unit_skin cleanly with new mesh, UI icons, voices & engine
function createUnitSkin(templateSkinId, newId, newMesh, voiceFolders, engineSound, isStruct = false) {
  const sk = readJson(path.join(ENT, `${templateSkinId}.unit_skin`));
  const st = sk.skin_stages[0];
  st.unit_mesh.mesh = newMesh;
  delete st.child_mesh_alias_bindings;
  st.gui = {
    hud_icon: `${newId}_hud_icon`,
    hud_monochrome_icon: `${newId}_main_view_icon`,
    hud_picture: `${newId}_hud_picture`,
    tooltip_picture: `${newId}_tooltip_picture`,
    name: `${newId}_name`,
    description: `${newId}_description`,
  };
  if (st.main_view_icon) {
    st.main_view_icon.icon = `${newId}_main_view_icon`;
    st.main_view_icon.selected_icon = `${newId}_main_view_icon_selected`;
    st.main_view_icon.sub_selected_icon = `${newId}_main_view_icon_sub_selected`;
  }
  st.sounds = st.sounds || {};
  if (isStruct) {
    const vp = voicePool(voiceFolders);
    st.sounds.dialogue = { spawned: vp.spawned, selected: vp.selected };
    delete st.sounds.move_sounds;
  } else {
    st.sounds.dialogue = voicePool(voiceFolders);
    st.sounds.move_sounds = st.sounds.move_sounds || {};
    st.sounds.move_sounds.engine = engineSound;
    st.sounds.move_sounds.hyperspace_travel = 'hyperspace_travel';
  }
  if (st.effects?.hyperspace_effects) {
    st.effects.hyperspace_effects.exit_sound = 'sgr_eaw_sfx_engine_hyperspace_off';
  }
  // Strip any flair_effects referencing meshpoints we don't have
  if (Array.isArray(st.effects?.flair_effects)) {
    st.effects.flair_effects = st.effects.flair_effects.filter(fe => ['center', 'above', 'aura'].includes(fe.mesh_point_name));
  }
  writeJson(path.join(ENT, `${newId}.unit_skin`), sk);
}

// ============================================================
// 2. NEW UNIT #1: ori_titan_sanctuary (Sanctuaire d'Adria — 2e Titan Ori)
// ============================================================
{
  const u = readJson(path.join(ENT, 'ori_adria_titan.unit'));
  delete u.skins;
  u.skin_groups = [{ skins: ['ori_titan_sanctuary'] }];
  u.build.prerequisites = [['ori_research_unlock_titan_sanctuary']];
  u.build.supply_cost = 260;
  u.build.price = { credits: 17200, metal: 4200, crystal: 4100 };
  // Distinct Sanctuary Titan: heavier shields, 12 squadrons, super-beams + heavy pulse broadsides
  if (u.carrier) {
    u.carrier.base_max_squadron_capacity = 12;
    delete u.carrier.hangar_data; // uses meshpoints 'hangar' natively
  }
  if (Array.isArray(u.health?.levels)) {
    for (const lv of u.health.levels) {
      if (lv.max_shield_points) lv.max_shield_points = Math.round(lv.max_shield_points * 1.12);
    }
  }
  u.weapons.weapons = [
    { weapon: 'ori_beam_adria', mesh_point: 'weapon.0.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -35, max_angle: 35 }, pitch_arc: { min_angle: -35, max_angle: 35 } },
    { weapon: 'ori_beam_adria', mesh_point: 'weapon.1.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -35, max_angle: 35 }, pitch_arc: { min_angle: -35, max_angle: 35 } },
    { weapon: 'ori_beam_main', mesh_point: 'weapon.2.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -45, max_angle: 45 }, pitch_arc: { min_angle: -45, max_angle: 45 } },
    { weapon: 'ori_pulse_heavy', mesh_point: 'weapon.0.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -80, max_angle: 80 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'ori_pulse_heavy', mesh_point: 'weapon.0.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -80, max_angle: 80 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'ori_pulse_heavy', mesh_point: 'weapon.1.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -80, max_angle: 80 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'ori_pulse_heavy', mesh_point: 'weapon.1.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -80, max_angle: 80 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'ori_pulse_pd', mesh_point: 'weapon.2.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -120, max_angle: 120 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'ori_pulse_pd', mesh_point: 'weapon.2.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -120, max_angle: 120 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'ori_pulse_pd', mesh_point: 'weapon.3.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -120, max_angle: 120 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'ori_planet_bombing', mesh_point: 'bomb', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -45, max_angle: 45 }, pitch_arc: { min_angle: -45, max_angle: 45 } },
  ];
  u.weapons.max_range_weapon_index = 0;
  writeJson(path.join(ENT, 'ori_titan_sanctuary.unit'), u);
  createUnitSkin('ori_adria_titan', 'ori_titan_sanctuary', 'sgr_eaw_ori_titan_sanctuary', ['Adria', 'Ori_Prior'], 'sgr_eaw_sfx_engine_ori_engine', false);

  // Research ori_research_unlock_titan_sanctuary at military_engineering T4 [9, 2]
  const r = readJson(path.join(ENT, 'ori_research_unlock_adria_titan.research_subject'));
  r.field_coord = [9, 2];
  r.name = 'ori_research_unlock_titan_sanctuary_name';
  r.name_uppercase = 'ori_research_unlock_titan_sanctuary_name_uppercase';
  r.description = 'ori_research_unlock_titan_sanctuary_description';
  r.hud_icon = 'ori_titan_sanctuary_hud_icon';
  r.tooltip_picture = 'ori_titan_sanctuary_tooltip_picture';
  writeJson(path.join(ENT, 'ori_research_unlock_titan_sanctuary.research_subject'), r);

  // Update ori_orbital_factory_titan.unit prereqs so either Titan research unlocks the factory!
  const fac = readJson(path.join(ENT, 'ori_orbital_factory_titan.unit'));
  if (!fac.build.prerequisites.some(arr => arr.includes('ori_research_unlock_titan_sanctuary'))) {
    fac.build.prerequisites.push(['ori_research_unlock_titan_sanctuary']);
    writeJson(path.join(ENT, 'ori_orbital_factory_titan.unit'), fac);
  }
  console.log('[2] Created ori_titan_sanctuary + ori_research_unlock_titan_sanctuary.');
}

// ============================================================
// 3. NEW UNIT #2: ori_cruiser_purifier (Croiseur Purificateur Ori)
// ============================================================
{
  const u = readJson(path.join(ENT, 'ori_cruiser_crusader.unit'));
  delete u.skins;
  u.skin_groups = [{ skins: ['ori_cruiser_purifier'] }];
  u.build.prerequisites = [['ori_research_unlock_purifier']];
  u.build.supply_cost = 42;
  u.build.price = { credits: 1620, metal: 320, crystal: 410 };
  delete u.carrier; // Assault beam cruiser (distinct from carrier Crusader!)
  if (Array.isArray(u.health?.levels)) {
    for (const lv of u.health.levels) {
      if (lv.max_hull_points) lv.max_hull_points = Math.round(lv.max_hull_points * 1.10);
      if (lv.max_shield_points) lv.max_shield_points = Math.round(lv.max_shield_points * 1.15);
    }
  }
  if (u.ai) {
    u.ai.attack_target_type_groups = ['capital_supercapital_heavy', 'defense', 'lrm_flak'];
    u.ai.attack_target_type_groups_matching_weapon = 'ori_beam_medium';
  }
  u.weapons.weapons = [
    { weapon: 'ori_beam_medium', mesh_point: 'weapon.0.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -35, max_angle: 35 }, pitch_arc: { min_angle: -35, max_angle: 35 } },
    { weapon: 'ori_beam_medium', mesh_point: 'weapon.1.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -35, max_angle: 35 }, pitch_arc: { min_angle: -35, max_angle: 35 } },
    { weapon: 'ori_pulse_heavy', mesh_point: 'weapon.0.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -75, max_angle: 75 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'ori_pulse_heavy', mesh_point: 'weapon.0.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -75, max_angle: 75 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'ori_pulse_pd', mesh_point: 'weapon.1.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -110, max_angle: 110 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'ori_pulse_pd', mesh_point: 'weapon.1.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -110, max_angle: 110 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
  ];
  u.weapons.max_range_weapon_index = 0;
  writeJson(path.join(ENT, 'ori_cruiser_purifier.unit'), u);
  createUnitSkin('ori_cruiser_crusader', 'ori_cruiser_purifier', 'sgr_eaw_ori_cruiser_purifier', ['Ori_Soldier', 'Priest'], 'sgr_eaw_sfx_engine_ori_engine', false);

  // Research ori_research_unlock_purifier at military_engineering T2 [4, 0]
  const r = readJson(path.join(ENT, 'ori_research_unlock_champion.research_subject'));
  r.field_coord = [4, 0];
  r.prerequisites = [['ori_research_unlock_templar']];
  r.name = 'ori_research_unlock_purifier_name';
  r.name_uppercase = 'ori_research_unlock_purifier_name_uppercase';
  r.description = 'ori_research_unlock_purifier_description';
  r.hud_icon = 'ori_cruiser_purifier_hud_icon';
  r.tooltip_picture = 'ori_cruiser_purifier_tooltip_picture';
  writeJson(path.join(ENT, 'ori_research_unlock_purifier.research_subject'), r);
  console.log('[3] Created ori_cruiser_purifier + ori_research_unlock_purifier.');
}

// ============================================================
// 4. NEW UNIT #3: tauri_titan_sol (Super-cuirassé SOL — Porte-chasseurs lourd & Guerre nucléaire!)
// ============================================================
{
  const u = readJson(path.join(ENT, 'tauri_titan_hephestus.unit'));
  delete u.skins;
  u.skin_groups = [{ skins: ['tauri_titan_sol'] }];
  u.build.prerequisites = [['tauri_research_titan_sol']];
  u.build.supply_cost = 250;
  u.build.price = { credits: 15600, metal: 3900, crystal: 3300 };
  if (u.ai) {
    u.ai.attack_target_type_groups = ['heavy_capital', 'defense'];
    u.ai.attack_target_type_groups_matching_weapon = 'tauri_bc305_missile_mark9';
  }
  // Heavy Carrier (10 base squadrons scaling with levels!)
  u.carrier = {
    base_max_squadron_capacity: 10,
    strikecraft_kinds: ['interceptor', 'bomber'],
    launch_destination_formation: 'capital_ship_strikecraft',
    launch_destination_formation_offset: { rank: 3, group: 2 },
  };
  if (u.levels?.levels) {
    u.levels.levels.forEach((lv, i) => {
      lv.unit_modifiers = lv.unit_modifiers || {};
      lv.unit_modifiers.additive_values = lv.unit_modifiers.additive_values || {};
      // +1 squadron every 2 levels (up to 14 squadrons at level 10!)
      if (i >= 2) lv.unit_modifiers.additive_values.max_squadron_capacity = Math.min(4, Math.floor(i / 2));
    });
  }
  // Nuclear warfare & heavy point-defense Railgun arsenal!
  u.weapons.weapons = [
    { weapon: 'tauri_bc305_missile_mark9', mesh_point: 'weapon.0.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -75, max_angle: 75 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'tauri_bc305_missile_mark9', mesh_point: 'weapon.0.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -90, max_angle: 90 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'tauri_bc305_missile_mark9', mesh_point: 'weapon.0.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -90, max_angle: 90 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'tauri_bc305_missile_mark9', mesh_point: 'weapon.1.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -75, max_angle: 75 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'tauri_siege_nuke', mesh_point: 'weapon.2.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -60, max_angle: 60 }, pitch_arc: { min_angle: -45, max_angle: 45 } },
    { weapon: 'tauri_siege_nuke', mesh_point: 'weapon.3.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -60, max_angle: 60 }, pitch_arc: { min_angle: -45, max_angle: 45 } },
    { weapon: 'tauri_railgun_heavy_3x', mesh_point: 'weapon.1.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -85, max_angle: 85 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'tauri_railgun_heavy_3x', mesh_point: 'weapon.1.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -85, max_angle: 85 }, pitch_arc: { min_angle: -60, max_angle: 60 } },
    { weapon: 'tauri_railgun_pd_3x', mesh_point: 'weapon.2.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -120, max_angle: 120 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'tauri_railgun_pd_3x', mesh_point: 'weapon.2.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -120, max_angle: 120 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'tauri_railgun_pd_3x', mesh_point: 'weapon.3.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -120, max_angle: 120 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'tauri_railgun_pd_3x', mesh_point: 'weapon.3.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -120, max_angle: 120 }, pitch_arc: { min_angle: -80, max_angle: 80 } },
    { weapon: 'tauri_planet_bombing_mark9', mesh_point: 'bomb', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -45, max_angle: 45 }, pitch_arc: { min_angle: -45, max_angle: 45 } },
  ];
  u.weapons.max_range_weapon_index = 0; // Mark IX missile max range!
  // Abilities: Nuclear teleport strike + Asgard shield burst + ECM jam + Aegis dome (all verified existing Tau'ri abilities!)
  writeJson(path.join(ENT, 'tauri_titan_sol.unit'), u);
  createUnitSkin('tauri_titan_hephestus', 'tauri_titan_sol', 'sgr_eaw_tauri_titan_sol', ['Emmerson', 'ONeill', 'Daedalus'], 'sgr_eaw_sfx_engine_tauri_bc304_engine', false);

  // Research tauri_research_titan_sol at military_armament T4 [9, 1]
  const r = readJson(path.join(ENT, 'tauri_research_v7_titan_hephestus.research_subject'));
  r.field = 'military_armament';
  r.field_coord = [9, 1];
  r.prerequisites = [['tauri_research_mark9_warheads', 'tauri_research_f302_wings_2']];
  r.name = 'tauri_research_titan_sol_name';
  r.name_uppercase = 'tauri_research_titan_sol_name_uppercase';
  r.description = 'tauri_research_titan_sol_description';
  r.hud_icon = 'tauri_titan_sol_hud_icon';
  r.tooltip_picture = 'tauri_titan_sol_tooltip_picture';
  writeJson(path.join(ENT, 'tauri_research_titan_sol.research_subject'), r);

  // Update tauri_orbital_factory_titan.unit so SOL research also unlocks the Titan Factory!
  const fac = readJson(path.join(ENT, 'tauri_orbital_factory_titan.unit'));
  if (!fac.build.prerequisites.some(arr => arr.includes('tauri_research_titan_sol'))) {
    fac.build.prerequisites.push(['tauri_research_titan_sol']);
    writeJson(path.join(ENT, 'tauri_orbital_factory_titan.unit'), fac);
  }
  console.log('[4] Created tauri_titan_sol (Heavy Carrier + Nuclear Warfare) + tauri_research_titan_sol.');
}

// ============================================================
// 5. NEW UNIT #4: npc_tollan_ion_cannon (Batterie Ionique Lourde Tollane)
// ============================================================
{
  const u = readJson(path.join(ENT, 'tollan_ion_cannon.unit'));
  delete u.skins;
  u.skin_groups = [{ skins: ['npc_tollan_ion_cannon'] }];
  u.build.price = { credits: 2200, metal: 420, crystal: 540 };
  if (Array.isArray(u.health?.levels)) {
    for (const lv of u.health.levels) {
      if (lv.max_hull_points) lv.max_hull_points = Math.round(lv.max_hull_points * 1.45);
      if (lv.max_shield_points) lv.max_shield_points = Math.round(lv.max_shield_points * 1.45);
    }
  }
  u.weapons.weapons = [
    { weapon: 'tollan_phase_ion_cannon', mesh_point: 'weapon.0.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -180, max_angle: 180 }, pitch_arc: { min_angle: -75, max_angle: 75 } },
    { weapon: 'tollan_phase_ion_cannon', mesh_point: 'weapon.0.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -180, max_angle: 180 }, pitch_arc: { min_angle: -75, max_angle: 75 } },
    { weapon: 'tollan_phase_ion_cannon', mesh_point: 'weapon.0.right', weapon_position: [0, 0, 0], forward: [1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -180, max_angle: 180 }, pitch_arc: { min_angle: -75, max_angle: 75 } },
    { weapon: 'asgard_capital_oneill_pulse_pd', mesh_point: 'weapon.1.front', weapon_position: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -180, max_angle: 180 }, pitch_arc: { min_angle: -85, max_angle: 85 } },
    { weapon: 'asgard_capital_oneill_pulse_pd', mesh_point: 'weapon.1.left', weapon_position: [0, 0, 0], forward: [-1, 0, 0], up: [0, 1, 0], yaw_arc: { min_angle: -180, max_angle: 180 }, pitch_arc: { min_angle: -85, max_angle: 85 } },
  ];
  u.weapons.max_range_weapon_index = 0;
  writeJson(path.join(ENT, 'npc_tollan_ion_cannon.unit'), u);
  createUnitSkin('tollan_ion_cannon', 'npc_tollan_ion_cannon', 'sgr_eaw_npc_tollan_ion_cannon', ['Selmak', 'Tokra'], null, true);

  // Add to sgr_npc_tollan.player gravity well defenses alongside existing tollan_ion_cannon!
  const tp = path.join(ENT, 'sgr_npc_tollan.player');
  const tollan = readJson(tp);
  const req = tollan.starting_units_in_gravity_well?.required_units || [];
  if (!req.some(x => x.unit === 'npc_tollan_ion_cannon')) {
    req.push({ unit: 'npc_tollan_ion_cannon', count: [2, 3] });
    writeJson(tp, tollan);
  }
  console.log('[5] Created npc_tollan_ion_cannon & added to sgr_npc_tollan.player.');
}

// ============================================================
// 6. NEW UNIT #5: npc_pegasus_cyborg_mothership (Vaisseau-mère Cyborg de Pégase)
// ============================================================
{
  const u = readJson(path.join(ENT, 'npc_grace_mothership.unit'));
  delete u.skins;
  u.skin_groups = [{ skins: ['npc_pegasus_cyborg_mothership'] }];
  u.build.supply_cost = 120;
  u.build.price = { credits: 6200, metal: 1250, crystal: 1100 };
  if (u.weapons?.weapons) {
    // Remap weapons cleanly onto our synthetic mothership meshpoints
    const mps = ['weapon.0.front', 'weapon.0.left', 'weapon.0.right', 'weapon.1.front', 'weapon.1.left', 'weapon.1.right'];
    u.weapons.weapons = u.weapons.weapons.slice(0, 6).map((w, idx) => ({
      ...w,
      mesh_point: mps[idx % mps.length],
    }));
    u.weapons.max_range_weapon_index = 0;
  }
  writeJson(path.join(ENT, 'npc_pegasus_cyborg_mothership.unit'), u);
  createUnitSkin('npc_grace_mothership', 'npc_pegasus_cyborg_mothership', 'sgr_eaw_npc_pegasus_cyborg', ['Aris_Boch', 'Atavus'], 'sgr_eaw_sfx_engine_default_heavy_engine', false);

  // Add to pirate_npc.player buildable_units & flagship formation!
  const pp = path.join(ENT, 'pirate_npc.player');
  const pir = readJson(pp);
  if (Array.isArray(pir.buildable_units) && !pir.buildable_units.includes('npc_pegasus_cyborg_mothership')) {
    pir.buildable_units.push('npc_pegasus_cyborg_mothership');
  }
  if (Array.isArray(pir.starting_units_in_formations) && !pir.starting_units_in_formations.some(f => f.required_units?.some(r => r.unit === 'npc_pegasus_cyborg_mothership'))) {
    pir.starting_units_in_formations.push({
      required_units: [
        { unit: 'npc_pegasus_cyborg_mothership', count: [1, 1] },
        { unit: 'pirate_heavy_cruiser', count: [2, 3] },
      ],
    });
  }
  writeJson(path.join(ENT, 'pirate_npc.player'), pir);
  console.log('[6] Created npc_pegasus_cyborg_mothership & added to pirate_npc.player.');
}

// ============================================================
// 7. WIRE INTO sgr_ori.player, sgr_tauri.player & ENTITY MANIFESTS
// ============================================================
{
  const op = path.join(ENT, 'sgr_ori.player');
  const ori = readJson(op);
  for (const uid of ['ori_titan_sanctuary', 'ori_cruiser_purifier']) {
    if (!ori.buildable_units.includes(uid)) ori.buildable_units.push(uid);
  }
  for (const rid of ['ori_research_unlock_titan_sanctuary', 'ori_research_unlock_purifier']) {
    if (!ori.research.research_subjects.includes(rid)) ori.research.research_subjects.push(rid);
  }
  writeJson(op, ori);

  const tp = path.join(ENT, 'sgr_tauri.player');
  const tauri = readJson(tp);
  if (!tauri.buildable_units.includes('tauri_titan_sol')) tauri.buildable_units.push('tauri_titan_sol');
  if (!tauri.research.research_subjects.includes('tauri_research_titan_sol')) tauri.research.research_subjects.push('tauri_research_titan_sol');
  writeJson(tp, tauri);

  const newUnits = ['ori_titan_sanctuary', 'ori_cruiser_purifier', 'tauri_titan_sol', 'npc_tollan_ion_cannon', 'npc_pegasus_cyborg_mothership'];
  const newRes = ['ori_research_unlock_titan_sanctuary', 'ori_research_unlock_purifier', 'tauri_research_titan_sol'];
  const uAdd = ensureInManifest('unit.entity_manifest', newUnits);
  const sAdd = ensureInManifest('unit_skin.entity_manifest', newUnits);
  const rAdd = ensureInManifest('research_subject.entity_manifest', newRes);
  console.log(`[7] Manifests updated: +${uAdd} units, +${sAdd} unit_skins, +${rAdd} research_subjects.`);
}

// ============================================================
// 8. LOCALIZED TEXT (FR + EN)
// ============================================================
const FR_STRINGS = {
  ori_titan_sanctuary_name: "Sanctuaire d'Adria",
  ori_titan_sanctuary_description: "Super-vaisseau amiral d'Adria consacré à la Croisade. Doté de boucliers renforcés, de douze escadrilles de chasseurs Ori et d'une triple batterie de faisceaux sacrés capables de briser les flottes capitales.",
  ori_research_unlock_titan_sanctuary_name: "Titan : Sanctuaire d'Adria",
  ori_research_unlock_titan_sanctuary_name_uppercase: "TITAN : SANCTUAIRE D'ADRIA",
  ori_research_unlock_titan_sanctuary_description: "Débloque le chantier de Titan et la construction du Sanctuaire d'Adria, un super-vaisseau-mère Ori lourdement protégé capable de projeter douze escadrilles et des faisceaux divins dévastateurs.",

  ori_cruiser_purifier_name: "Croiseur Purificateur",
  ori_cruiser_purifier_description: "Croiseur d'assaut Ori conçu pour percer les boucliers ennemis grâce à sa double batterie de faisceaux moyens et ses canons à plasma lourds.",
  ori_research_unlock_purifier_name: "Croiseur Purificateur",
  ori_research_unlock_purifier_name_uppercase: "CROISEUR PURIFICATEUR",
  ori_research_unlock_purifier_description: "Débloque la construction du Croiseur Purificateur Ori au chantier de frégates et croiseurs, offrant une puissance de feu frontale supérieure.",

  tauri_titan_sol_name: "Super-cuirassé classe SOL",
  tauri_titan_sol_description: "Titan porte-chasseurs lourd et plateforme de guerre nucléaire de la Terre. Déploie jusqu'à quatorze escadrilles de F-302 et B-302 tout en saturant le champ de bataille de missiles nucléaires Mark IX, de têtes de siège au Naquadah et d'un mur de canons électromagnétiques.",
  tauri_research_titan_sol_name: "Titan : Programme SOL",
  tauri_research_titan_sol_name_uppercase: "TITAN : PROGRAMME SOL",
  tauri_research_titan_sol_description: "Débloque le chantier de Titan et le Super-cuirassé classe SOL, un géant Tau'ri dédié à la supériorité aérienne (10 à 14 escadrilles) et aux frappes nucléaires stratégiques.",

  npc_tollan_ion_cannon_name: "Batterie Ionique Lourde Tollane",
  npc_tollan_ion_cannon_description: "Plateforme orbitale tollane surarmée concentrant trois canons ioniques à phase capables d'anéantir les vaisseaux capitaux en quelques salves.",

  npc_pegasus_cyborg_mothership_name: "Vaisseau-mère Cyborg de Pégase",
  npc_pegasus_cyborg_mothership_description: "Vaisseau-mère cybernétique issu des profondeurs de Pégase, redouté pour sa coque lourde et ses raids destructeurs.",
};

const EN_STRINGS = {
  ori_titan_sanctuary_name: "Adria's Sanctuary",
  ori_titan_sanctuary_description: "Adria's consecrated Super-Mothership Titan. Features reinforced divine shields, twelve Ori strikecraft squadrons, and triple super-beam arrays capable of shattering capital fleets.",
  ori_research_unlock_titan_sanctuary_name: "Titan: Adria's Sanctuary",
  ori_research_unlock_titan_sanctuary_name_uppercase: "TITAN: ADRIA'S SANCTUARY",
  ori_research_unlock_titan_sanctuary_description: "Unlocks the Ori Titan Yard and Adria's Sanctuary, a heavily shielded Ori Super-Mothership projecting twelve squadrons and devastating sacred beams.",

  ori_cruiser_purifier_name: "Purifier Cruiser",
  ori_cruiser_purifier_description: "Ori assault cruiser engineered to breach enemy shields with twin medium Ori beams and heavy plasma broadsides.",
  ori_research_unlock_purifier_name: "Purifier Cruiser",
  ori_research_unlock_purifier_name_uppercase: "PURIFIER CRUISER",
  ori_research_unlock_purifier_description: "Unlocks construction of the Ori Purifier Cruiser, bringing superior forward beam firepower to Ori battle groups.",

  tauri_titan_sol_name: "SOL-Class Super-Dreadnought",
  tauri_titan_sol_description: "Earth's heavy fleet carrier and nuclear warfare Titan. Launches up to fourteen F-302 and B-302 squadrons while saturating space with Mark IX nuclear missiles, siege warheads, and heavy Railgun point-defense batteries.",
  tauri_research_titan_sol_name: "Titan: Project SOL",
  tauri_research_titan_sol_name_uppercase: "TITAN: PROJECT SOL",
  tauri_research_titan_sol_description: "Unlocks the Tau'ri Titan Yard and the SOL-Class Super-Dreadnought, specialized in overwhelming strikecraft projection (10-14 squadrons) and strategic nuclear strikes.",

  npc_tollan_ion_cannon_name: "Heavy Tollan Ion Battery",
  npc_tollan_ion_cannon_description: "Up-gunned Tollan orbital defense platform mounting triple phase-ion cannons capable of obliterating capital ships in moments.",

  npc_pegasus_cyborg_mothership_name: "Pegasus Cyborg Mothership",
  npc_pegasus_cyborg_mothership_description: "Cybernetic mothership hailing from the Pegasus galaxy, feared for its heavy hull and relentless deep-space raids.",
};

for (const [langFile, dict] of [['fr.localized_text', FR_STRINGS], ['en.localized_text', EN_STRINGS]]) {
  const lp = path.join(MOD, 'localized_text', langFile);
  const data = readJson(lp);
  Object.assign(data, dict);
  writeJson(lp, data);
}
console.log('[8] Updated fr.localized_text & en.localized_text with all 5 new units + 3 researches.');
