/**
 * Unified polish & integration pass:
 *   A. Ori Main Cannon -> Stargate SG-1 / EAW blazing pulse bolt (NO continuous static laser, NO dotted orange line,
 *      thunderous boosted EAW Ori_Superlaser audio!).
 *   B. High-Visibility Tau'ri Missiles -> 3 dedicated Tau'ri torpedo units (Mark VIII, Mark IX, Siege Nuke) with
 *      bright glowing engine flares, thick luminous trails, and fiery/nuclear EAW detonations wired to ALL Tau'ri missile weapons.
 *   C. 100% Authentic EAW Weapon Audio across ALL 55 Tau'ri unit_skins (Railguns, Missiles, Nukes, Asgard Plasma Beam, Bombing).
 *   D. Transform Super-cuirasse SOL into the Tau'ri Endgame Boss (32k cr / 420 sup / 18 exotics, 32k-62k hull, 44k-86k shield,
 *      16-24 squadrons, ~2590 weapon DPS, 2 signature Boss abilities, T4 capstone research).
 */
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'C:\\Users\\baptiste\\Mod-Stargate';
const MOD = path.join(REPO, 'mod', 'SGR2_Lore_Overhaul');
const ENTITIES = path.join(MOD, 'entities');
const EFFECTS = path.join(MOD, 'effects');
const DEATHS = path.join(MOD, 'death_sequences');
const SOUNDS = path.join(MOD, 'sounds');
const LOC = path.join(MOD, 'localized_text');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const writeJson = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2), 'utf8');

function addToManifest(manifestFile, ids) {
  const p = path.join(ENTITIES, manifestFile);
  const m = readJson(p);
  const set = new Set(m.ids || []);
  let added = 0;
  for (const id of ids) {
    if (!set.has(id)) {
      m.ids.push(id);
      set.add(id);
      added++;
    }
  }
  if (added > 0) writeJson(p, m);
  return added;
}

function upsertAlias(bindings, aliasName, aliasBinding) {
  const idx = bindings.findIndex((b) => b.alias_name === aliasName);
  const entry = { alias_name: aliasName, alias_binding: aliasBinding };
  if (idx >= 0) bindings[idx] = entry;
  else bindings.push(entry);
}

// ============================================================================
// PART A: ORI SUPERLASER PULSE BOLT (NO CONTINUOUS LASER, NO DOTTED LINE, LOUD!)
// ============================================================================
console.log('=== [A] Overhauling Ori Main Cannon to Stargate SG-1 / EAW Pulse Bolt ===');

// 1. Strip dotted-line particle_effects from all 3 Ori .beam_effect files (safety cleanup!)
for (const bf of ['ori_super_beam.beam_effect', 'ori_adria_beam.beam_effect', 'sgr893_ori_twin.beam_effect']) {
  const p = path.join(EFFECTS, bf);
  if (fs.existsSync(p)) {
    const obj = readJson(p);
    delete obj.particle_effects;
    writeJson(p, obj);
  }
}

// 2. Build Ori Superlaser Pulse Bolt travel effects (massive blazing golden-white lance + solar head + crackling tail)
function buildOriBoltTravelEffect(isTitan) {
  const coreW = isTitan ? [105, 122] : [66, 78];
  const coreH = isTitan ? [1080, 1220] : [700, 820];
  const glowW = isTitan ? [225, 260] : [145, 175];
  const glowH = isTitan ? [1280, 1450] : [860, 980];
  const headW = isTitan ? [285, 335] : [185, 225];
  const flareW = isTitan ? [560, 620] : [380, 440];
  const flareH = isTitan ? [75, 95] : [50, 65];
  const lightInt = isTitan ? 4200 : 2600;
  const tailZ = isTitan ? -260 : -170;

  return {
    version: 2,
    nodes: [
      { id: 1, name: 'Head', x: [0, 0], y: [0, 0], z: [45, 45], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] },
      { id: 2, name: 'Core', x: [0, 0], y: [0, 0], z: [35, 35], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] },
      { id: 3, name: 'Sheath', x: [0, 0], y: [0, 0], z: [20, 20], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] },
      { id: 4, name: 'ArcTail', x: [0, 0], y: [0, 0], z: [tailZ, tailZ], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] },
    ],
    emitters: [
      // Solid blinding white-gold elongated solar lance (1 persistent particle attached to projectile!)
      {
        id: 10,
        name: 'SolarCoreLance',
        type: 'point',
        emit_max_particle_count: [1, 1],
        emit_rate: { primary_emit_rate: [1, 1] },
        particle: {
          type: 'billboard',
          render_layer: 1,
          color: 'ffffffff',
          fade_in_time: [0.02, 0.02],
          fade_out_time: [0.08, 0.08],
          billboard: {
            render_with_additive_blending: true,
            facing_type: 'face_camera_by_rotating_on_particle_direction',
            anchor: 'top',
            width: coreW,
            height: coreH,
            texture_0: 'sgr_eaw_ori_beam_core',
            initial_erosion_noise_offset_u: [0, 0],
            initial_erosion_noise_offset_v: [0, 0],
            uber_constants: {
              basic_constants: {
                emissive_factor: 2.9,
                depth_fade_opacity: 0.4,
              },
            },
          },
          mesh: {},
        },
        forward_velocity: [0, 0],
      },
      // Turbulent golden-amber plasma sheath wrapping the lance
      {
        id: 11,
        name: 'GoldenPlasmaSheath',
        type: 'point',
        emit_max_particle_count: [1, 1],
        emit_rate: { primary_emit_rate: [1, 1] },
        particle: {
          type: 'billboard',
          render_layer: 0,
          color: 'ffffc848',
          fade_in_time: [0.03, 0.03],
          fade_out_time: [0.1, 0.1],
          billboard: {
            render_with_additive_blending: true,
            facing_type: 'face_camera_by_rotating_on_particle_direction',
            anchor: 'top',
            width: glowW,
            height: glowH,
            texture_0: 'sgr_eaw_ori_beam_glow',
            erosion_texture: 'fire_pillar',
            initial_erosion_noise_offset_u: [0, 0],
            initial_erosion_noise_offset_v: [0, 0],
            uber_constants: {
              basic_constants: {
                emissive_factor: 2.3,
                depth_fade_opacity: 0.4,
              },
              erosion_constants: {
                noise_constants_0: { v_pan_speed: -1.6 },
                noise_constants_1: { v_pan_speed: -2.8 },
                erosion_softness: 1.5,
              },
            },
          },
          mesh: {},
        },
        forward_velocity: [0, 0],
      },
      // Blinding solar head fireball (EAW Weapon_Texture_Yellow!) + bright dynamic light
      {
        id: 12,
        name: 'SolarHeadFlash',
        type: 'point',
        emit_max_particle_count: [1, 1],
        emit_rate: { primary_emit_rate: [1, 1] },
        particle: {
          type: 'billboard',
          render_layer: 2,
          color: 'fffff0b8',
          fade_in_time: [0.01, 0.01],
          fade_out_time: [0.08, 0.08],
          billboard: {
            render_with_additive_blending: true,
            width: headW,
            rotation: [0, 6.283185],
            texture_0: 'sgr_eaw_ori_flash',
            initial_erosion_noise_offset_u: [0, 0],
            initial_erosion_noise_offset_v: [0, 0],
            uber_constants: {
              basic_constants: {
                emissive_factor: 3.0,
                depth_fade_opacity: 0.25,
              },
            },
          },
          mesh: {},
          light: {
            type: 'point_finite',
            color: 'ffffd258',
            intensity: lightInt,
            surface_radius: 10,
          },
        },
        forward_velocity: [0, 0],
      },
      // Horizontal anamorphic solar flare right at the head
      {
        id: 13,
        name: 'SolarAnamorphicFlare',
        type: 'point',
        emit_max_particle_count: [1, 1],
        emit_rate: { primary_emit_rate: [1, 1] },
        particle: {
          type: 'billboard',
          render_layer: 2,
          color: 'ffffdf80',
          fade_in_time: [0.01, 0.01],
          fade_out_time: [0.08, 0.08],
          billboard: {
            render_with_additive_blending: true,
            width: flareW,
            height: flareH,
            texture_0: 't_lenseflare',
            uber_constants: {
              basic_constants: {
                emissive_factor: 2.4,
                depth_fade_opacity: 0.4,
              },
            },
          },
          mesh: {},
        },
        forward_velocity: [0, 0],
      },
      // Crackling golden lightning arcs streaming cleanly off the bolt tail (fast 0.2s life -> ZERO dotted line!)
      {
        id: 14,
        name: 'BoltCracklingArcs',
        type: 'ring',
        emit_rate: { primary_emit_rate: [12, 18] },
        particle: {
          type: 'billboard',
          render_layer: 1,
          max_duration: [0.12, 0.22],
          color: 'ffffe488',
          fade_in_time: [0.01, 0.02],
          fade_out_time: [0.75, 1.0],
          billboard: {
            render_with_additive_blending: true,
            facing_type: 'face_camera_by_rotating_on_particle_direction',
            width: isTitan ? [36, 58] : [22, 38],
            height: isTitan ? [120, 220] : [75, 140],
            texture_0: 'sgr_eaw_ori_lightning',
            initial_erosion_noise_offset_u: [0, 0],
            initial_erosion_noise_offset_v: [0, 0],
            uber_constants: {
              basic_constants: {
                emissive_factor: 2.5,
                depth_fade_opacity: 0.3,
              },
            },
          },
          mesh: {},
        },
        use_edge: false,
        radius_x: [isTitan ? 24 : 14, isTitan ? 48 : 28],
        radius_y: [isTitan ? 24 : 14, isTitan ? 48 : 28],
        normal_offset: [0, 0],
        normal_velocity: [-650, -320],
        radial_velocity: [15, 45],
        tangential_velocity: [0, 0],
        angle_range: [0, 6.283185],
        angle_range_behavior: 'random',
      },
    ],
    modifiers: [
      {
        id: 20,
        name: 'ShrinkArcs',
        type: 'size',
        width_change_rate: [-85, -55],
      },
    ],
    emitter_to_node_attachments: [
      { attacher_id: 10, attachee_id: 2 },
      { attacher_id: 11, attachee_id: 3 },
      { attacher_id: 12, attachee_id: 1 },
      { attacher_id: 13, attachee_id: 1 },
      { attacher_id: 14, attachee_id: 4 },
    ],
    modifier_to_emitter_attachments: [
      { attacher_id: 20, attachee_id: 14 },
    ],
    max_effect_radius_scalar: 2.5,
  };
}

writeJson(path.join(EFFECTS, 'ori_super_bolt_travel.particle_effect'), buildOriBoltTravelEffect(false));
writeJson(path.join(EFFECTS, 'ori_adria_bolt_travel.particle_effect'), buildOriBoltTravelEffect(true));

// 3. Tighten ori_super_beam_muzzle.particle_effect to a crisp explosive ring-cannon blast (0.55s instead of 2.2s continuous!)
writeJson(path.join(EFFECTS, 'ori_super_beam_muzzle.particle_effect'), {
  version: 2,
  nodes: [{ id: 1, name: 'Root', x: [0, 0], y: [0, 0], z: [0, 0], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] }],
  emitters: [
    {
      id: 2,
      name: 'SolarDischargeCore',
      type: 'point',
      emit_max_particle_count: [2, 3],
      emit_rate: { primary_emit_rate: [80, 100] },
      particle: {
        type: 'billboard',
        render_layer: 2,
        max_duration: [0.35, 0.55],
        color: 'fffff4cc',
        fade_in_time: [0.01, 0.02],
        fade_out_time: [0.85, 1.0],
        billboard: {
          render_with_additive_blending: true,
          width: [210, 280],
          rotation: [0, 6.283185],
          texture_0: 'sgr_eaw_ori_flash',
          uber_constants: { basic_constants: { emissive_factor: 3.0, depth_fade_opacity: 0.25 } },
        },
        mesh: {},
        light: { type: 'point_finite', color: 'ffffd45a', intensity: 2800, surface_radius: 6 },
      },
      forward_velocity: [0, 0],
    },
    {
      id: 3,
      name: 'GoldenCoronaBurst',
      type: 'point',
      emit_max_particle_count: [3, 4],
      emit_rate: { primary_emit_rate: [80, 100] },
      particle: {
        type: 'billboard',
        render_layer: 1,
        max_duration: [0.42, 0.62],
        color: 'ffffbc36',
        fade_in_time: [0.01, 0.03],
        fade_out_time: [0.85, 1.0],
        billboard: {
          render_with_additive_blending: true,
          width: [260, 340],
          rotation: [0, 6.283185],
          texture_0: 'sgr_eaw_ori_corona',
          uber_constants: { basic_constants: { emissive_factor: 2.3, depth_fade_opacity: 0.25 } },
        },
        mesh: {},
      },
      forward_velocity: [0, 0],
    },
    {
      id: 4,
      name: 'ForwardPlasmaSparks',
      type: 'point',
      emit_max_particle_count: [12, 16],
      emit_rate: { primary_emit_rate: [200, 260] },
      particle: {
        type: 'billboard',
        render_layer: 1,
        max_duration: [0.25, 0.45],
        color: 'ffffdc68',
        fade_in_time: [0, 0.02],
        fade_out_time: [0.8, 1.0],
        billboard: {
          render_with_additive_blending: true,
          facing_type: 'face_camera_by_rotating_on_particle_direction',
          width: [14, 24],
          height: [48, 86],
          texture_0: 'sgr_eaw_ori_lightning',
          uber_constants: { basic_constants: { emissive_factor: 2.5, depth_fade_opacity: 0.3 } },
        },
        mesh: {},
      },
      forward_velocity: [280, 680],
      angle_variance: [0, 0.55],
    },
  ],
  modifiers: [],
  emitter_to_node_attachments: [
    { attacher_id: 2, attachee_id: 1 },
    { attacher_id: 3, attachee_id: 1 },
    { attacher_id: 4, attachee_id: 1 },
  ],
  modifier_to_emitter_attachments: [],
  max_effect_radius_scalar: 2.0,
});

// 4. Convert all 4 Ori main cannon weapons from continuous beam -> Stargate SG-1 / EAW pulse bolt!
const oriMainWeapons = [
  { file: 'ori_beam_main.weapon', speed: 5200, travel: 'ori_super_bolt_travel' },
  { file: 'ori_starbase_beam_main.weapon', speed: 5200, travel: 'ori_super_bolt_travel' },
  { file: 'ori_beam_medium.weapon', speed: 5600, travel: 'ori_super_bolt_travel' },
  { file: 'ori_beam_adria.weapon', speed: 4800, travel: 'ori_adria_bolt_travel' },
];
for (const cfg of oriMainWeapons) {
  const p = path.join(ENTITIES, cfg.file);
  const w = readJson(p);
  w.firing = { firing_type: 'projectile', travel_speed: cfg.speed };
  delete w.effects.beam_effect;
  w.effects.muzzle_effect = 'ori_super_beam_muzzle';
  w.effects.projectile_travel_effect = cfg.travel;
  w.effects.hit_hull_effect = 'ori_super_beam_hit_hull';
  w.effects.hit_shield_effect = 'ori_super_beam_hit_shield';
  writeJson(p, w);
}

// 5. Wire Ori bolt travel aliases + THUNDEROUS EAW Ori_Superlaser audio on ALL Ori unit_skins!
let oriSkinsUpdated = 0;
for (const fn of fs.readdirSync(ENTITIES).filter((f) => f.startsWith('ori_') && f.endsWith('.unit_skin'))) {
  const p = path.join(ENTITIES, fn);
  const s = readJson(p);
  const st = s.skin_stages?.[0];
  if (!st?.effects?.effect_alias_bindings) continue;
  const bindings = st.effects.effect_alias_bindings;

  // Bind travel bolts
  upsertAlias(bindings, 'ori_super_bolt_travel', { particle_effect: 'ori_super_bolt_travel' });
  upsertAlias(bindings, 'ori_adria_bolt_travel', { particle_effect: 'ori_adria_bolt_travel' });

  // Strip ALL old quiet muzzle sounds -> ONLY booming boosted EAW Ori_Superlaser!
  upsertAlias(bindings, 'ori_super_beam_muzzle', {
    particle_effect: 'ori_super_beam_muzzle',
    sounds: ['sgr_eaw_sfx_weapon_ori_superlaser', 'sgr_eaw_sfx_weapon_ori_superlaser_2'],
  });
  // Clean legacy beam bindings (no quiet Weapon_AncientsBeamHeavy_Travel)
  upsertAlias(bindings, 'ori_super_beam', { beam: 'ori_super_beam' });
  upsertAlias(bindings, 'ori_adria_beam', { beam: 'ori_adria_beam' });

  // Punchy impact sounds
  upsertAlias(bindings, 'ori_super_beam_hit_hull', {
    particle_effect: 'ori_super_beam_impact',
    sounds: ['sgr_eaw_sfx_effects_missile_death_1', 'weapon_impact_energy_heavy_hithull', 'weapon_impact_energy_heavy_hithull_01'],
  });
  upsertAlias(bindings, 'ori_super_beam_hit_shield', {
    particle_effect: 'ori_super_beam_impact',
    sounds: ['weapon_impact_generic_heavy_hitshields', 'weapon_impact_generic_heavy_hitshields_01'],
  });

  writeJson(p, s);
  oriSkinsUpdated++;
}
console.log(`   Updated 4 Ori main weapons (pulse bolts) + ${oriSkinsUpdated} Ori unit_skins (loud EAW superlaser!).`);

// ============================================================================
// PART B: HIGH-VISIBILITY TAU'RI MISSILES (MARK VIII, MARK IX, SIEGE NUKE)
// ============================================================================
console.log("=== [B] Building High-Visibility Tau'ri Missiles (Mark VIII, Mark IX, Siege Nuke) ===");

// 1. Custom glowing exhaust trails
const trails = [
  {
    file: 'tauri_missile_trail_mark8.exhaust_trail_effect',
    texture: 'sgr_tauri_missile_trail',
    start_width: 2.0,
    middle_width: 3.2,
    max_width_scalar: 3.0,
    segment_duration: 0.9,
    max_trail_length: 650.0,
    alpha_max: 0.65,
  },
  {
    file: 'tauri_missile_trail_mark9.exhaust_trail_effect',
    texture: 'sgr_tauri_nuke_trail',
    start_width: 3.2,
    middle_width: 5.0,
    max_width_scalar: 3.2,
    segment_duration: 1.15,
    max_trail_length: 850.0,
    alpha_max: 0.72,
  },
  {
    file: 'tauri_missile_trail_nuke.exhaust_trail_effect',
    texture: 'sgr_tauri_nuke_trail',
    start_width: 4.8,
    middle_width: 7.5,
    max_width_scalar: 3.5,
    segment_duration: 1.45,
    max_trail_length: 1150.0,
    alpha_max: 0.80,
  },
];
for (const tr of trails) {
  writeJson(path.join(EFFECTS, tr.file), {
    texture: tr.texture,
    start_width: tr.start_width,
    middle_width: tr.middle_width,
    middle_offset: 1,
    max_width_scalar: tr.max_width_scalar,
    segment_duration: tr.segment_duration,
    max_trail_length: tr.max_trail_length,
    render_with_player_color: false,
    basic_constants: {
      alpha_ramp_curvature: 1.1,
      alpha_ramp_steepness: 0.32,
      alpha_ramp_growth_delay: 1.2,
      alpha_ramp_max_alpha_scalar: tr.alpha_max,
    },
  });
}

// 2. Custom glowing flair particle effects (visible even from maximum gravity-well zoom, like ancients_drone_glow!)
function buildMissileGlowEffect({ coreColor, jetColor, flareW, jetW, jetH, lightInt, lightColor }) {
  return {
    version: 2,
    nodes: [
      { id: 1, name: 'Center', x: [0, 0], y: [0, 0], z: [0, 0], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] },
      { id: 2, name: 'Nozzle', x: [0, 0], y: [0, 0], z: [-6, -6], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] },
    ],
    emitters: [
      {
        id: 10,
        name: 'MissileBeaconFlare',
        type: 'point',
        emit_max_particle_count: [1, 1],
        emit_rate: { primary_emit_rate: [1, 1] },
        particle: {
          type: 'billboard',
          render_layer: 1,
          color: coreColor,
          fade_out_time: [0.1, 0.1],
          billboard: {
            render_with_additive_blending: true,
            width: flareW,
            texture_0: 'sgr_tauri_missile_flare',
            uber_constants: {
              basic_constants: {
                emissive_factor: 2.8,
                depth_fade_opacity: 0.3,
              },
            },
          },
          mesh: {},
          light: {
            type: 'point_finite',
            color: lightColor,
            intensity: lightInt,
            surface_radius: 1.0,
          },
        },
        forward_velocity: [0, 0],
      },
      {
        id: 11,
        name: 'ThrusterPlume',
        type: 'point',
        emit_max_particle_count: [1, 1],
        emit_rate: { primary_emit_rate: [1, 1] },
        particle: {
          type: 'billboard',
          render_layer: 0,
          color: jetColor,
          fade_out_time: [0.1, 0.1],
          billboard: {
            render_with_additive_blending: true,
            facing_type: 'face_camera_by_rotating_on_particle_direction',
            anchor: 'top',
            width: jetW,
            height: jetH,
            texture_0: 'aclight_clr',
            uber_constants: {
              basic_constants: {
                emissive_factor: 2.5,
                depth_fade_opacity: 0.3,
              },
            },
          },
          mesh: {},
        },
        forward_velocity: [0, 0],
      },
    ],
    modifiers: [],
    emitter_to_node_attachments: [
      { attacher_id: 10, attachee_id: 1 },
      { attacher_id: 11, attachee_id: 2 },
    ],
    modifier_to_emitter_attachments: [],
    max_effect_radius_scalar: 2.0,
  };
}

writeJson(path.join(EFFECTS, 'tauri_missile_glow_mark8.particle_effect'), buildMissileGlowEffect({
  coreColor: 'ffffcc66',
  jetColor: 'ffff8828',
  flareW: [30, 38],
  jetW: [20, 26],
  jetH: [65, 82],
  lightInt: 1200,
  lightColor: 'ffff9933',
}));

writeJson(path.join(EFFECTS, 'tauri_missile_glow_mark9.particle_effect'), buildMissileGlowEffect({
  coreColor: 'ff98f4ff',
  jetColor: 'ffffcc55',
  flareW: [46, 56],
  jetW: [28, 36],
  jetH: [95, 120],
  lightInt: 2000,
  lightColor: 'ff66e0ff',
}));

writeJson(path.join(EFFECTS, 'tauri_missile_glow_nuke.particle_effect'), buildMissileGlowEffect({
  coreColor: 'fffff099',
  jetColor: 'ff66eeff',
  flareW: [74, 92],
  jetW: [44, 56],
  jetH: [155, 190],
  lightInt: 3400,
  lightColor: 'ff88f2ff',
}));

// 3. Dedicated Tau'ri missile death sequences (impact explosions with authentic EAW audio!)
const deathConfigs = [
  {
    group: 'tauri_missile_hit_mark8',
    seq: 'tauri_missile_hit_mark8_0',
    vfx: ['torpedo_missile_hit'],
    sounds: ['sgr_eaw_sfx_effects_missile_death_1', 'sgr_eaw_sfx_effects_missile_death_2', 'sgr_eaw_sfx_effects_missile_death_3'],
  },
  {
    group: 'tauri_missile_hit_mark9',
    seq: 'tauri_missile_hit_mark9_0',
    vfx: ['tauri_nuke_impact'],
    sounds: ['sgr_eaw_sfx_effects_missile_death_1', 'sgr_eaw_sfx_effects_missile_death_2', 'sgr_eaw_sfx_effects_missile_death_3'],
  },
  {
    group: 'tauri_missile_hit_nuke',
    seq: 'tauri_missile_hit_nuke_0',
    vfx: ['vfx_tauri_nuke_detonation'],
    sounds: ['sgr_eaw_sfx_explosions_explosion_vbig'],
  },
];
for (const dc of deathConfigs) {
  writeJson(path.join(DEATHS, `${dc.group}.death_sequence_group`), { death_sequences: [dc.seq] });
  writeJson(path.join(DEATHS, `${dc.seq}.death_sequence`), {
    mesh_not_visible_time: 0.0,
    events: [
      {
        attached_to_unit: false,
        time: 0.0,
        particle_effects: dc.vfx,
        sounds: dc.sounds,
      },
    ],
  });
}

// 4. Create the 3 dedicated Tau'ri Torpedo .unit & .unit_skin files (using trader_medium_torpedo = 16x larger!)
const torpSpecs = [
  {
    id: 'tauri_torpedo_mark8',
    speed: 1650.0,
    turn: 75.0,
    hull: 1.0,
    glow: 'tauri_missile_glow_mark8',
    trail: 'tauri_missile_trail_mark8',
    death: 'tauri_missile_hit_mark8',
    hudIcon: 'trader_medium_torpedo_hud_icon',
    mainIcon: 'trader_medium_torpedo_main_view_icon',
  },
  {
    id: 'tauri_torpedo_mark9',
    speed: 1580.0,
    turn: 68.0,
    hull: 1.5,
    glow: 'tauri_missile_glow_mark9',
    trail: 'tauri_missile_trail_mark9',
    death: 'tauri_missile_hit_mark9',
    hudIcon: 'trader_large_torpedo_hud_icon',
    mainIcon: 'trader_large_torpedo_main_view_icon',
  },
  {
    id: 'tauri_torpedo_siege_nuke',
    speed: 1450.0,
    turn: 55.0,
    hull: 3.0,
    glow: 'tauri_missile_glow_nuke',
    trail: 'tauri_missile_trail_nuke',
    death: 'tauri_missile_hit_nuke',
    hudIcon: 'trader_large_torpedo_hud_icon',
    mainIcon: 'trader_large_torpedo_main_view_icon',
  },
];

for (const ts of torpSpecs) {
  writeJson(path.join(ENTITIES, `${ts.id}.unit`), {
    version: 0,
    spatial: {
      radius: 8.274259,
      box: { center: [0.0, 0.0, 0.0], extents: [1.468057, 1.468057, 8.255378] },
      collision_rank: 0,
      can_displace_target_on_collision: false,
    },
    physics: {
      can_move_linear: true,
      max_linear_speed: ts.speed,
      time_to_max_linear_speed: 3.5,
      arrival_tolerance_spatial_radius_scalar: 2.0,
      death_linear_speed_range: [1.0, 2.0],
      can_move_angular: true,
      max_angular_speed: ts.turn,
      time_to_max_angular_speed: 1.8,
      max_bank_angle: 89.0,
      death_angular_speed_range: [5.0, 10.0],
      linear_acceleration_angle: 180.0,
      linear_speed_floor_to_brake_for_turn: 500.0,
      can_strafe_linear: true,
      strafe_max_linear_speed: 250.0,
      time_to_strafe_max_linear_speed: 1.5,
      strafe_max_linear_distance_spatial_radius_scalar: 3.0,
      strafe_start_angle: 0.0,
      strafe_stop_angle: 180.0,
      strafe_speed_start_angle: 10.0,
      strafe_max_start_turning_angle: 170.0,
      disable_goal_tracking_on_death: false,
    },
    move: { follow_distance: 35.015949 },
    ai: {
      attack_target_type_groups: ['heavy_capital', 'defense'],
      attack_target_type_groups_to_ignore: ['torpedo_strikecraft'],
    },
    ai_attack_target: {
      attack_priority: 50.0,
      is_always_a_threat: true,
      attack_target_type: 'torpedo',
    },
    user_interface: {
      can_be_controlled: false,
      can_ever_be_selected: true,
      has_sub_selection_grouping: true,
      selection_group_unit_type: 'torpedo',
      can_move: true,
      can_attack: true,
      can_show_mesh_overlays: false,
      can_show_distance_to_plane_line: true,
      under_cursor_type: 'sphere_box',
      skip_as_zoom_target_when_zooming_in_from_far: true,
      can_rotate: true,
    },
    formation: {
      leader_priority: 0,
      offsets_per_formation_type: { ships_and_structures: { rank: 1, group: 1 } },
    },
    health: {
      release_time_after_death: 5.0,
      round_max_points_up_to_5: false,
      levels: [{ max_hull_points: ts.hull }],
    },
    torpedo: {},
    target_filter_unit_type: 'torpedo',
    tags: ['torpedo'],
    skin_groups: [{ skins: [ts.id] }],
    can_add_to_kill_statistics: false,
    action_effect_size: 'small_unit',
  });

  writeJson(path.join(ENTITIES, `${ts.id}.unit_skin`), {
    version: 0,
    skin_stages: [
      {
        is_main_view_icon_visible_camera_distance: 93119.665977,
        min_camera_distance: 41.272892,
        gui: {
          hud_icon: ts.hudIcon,
          hud_monochrome_icon: ts.mainIcon,
          name: `${ts.id}_name`,
          description: `${ts.id}_description`,
        },
        unit_mesh: {
          mesh: 'trader_medium_torpedo',
          shader: 'ship',
          is_shadow_blocker: true,
        },
        main_view_icon: {
          group: 'strikecraft',
          icon: ts.mainIcon,
          selected_icon: `${ts.mainIcon}_selected`,
          sub_selected_icon: `${ts.mainIcon}_sub_selected`,
        },
        effects: {
          flair_effects: [
            {
              mesh_point_name: 'center',
              particle_effect: ts.glow,
            },
          ],
          exhaust_effects: {
            trail_effects: [
              {
                trail_effect: ts.trail,
              },
            ],
          },
        },
        sounds: {
          move_sounds: {
            engine: 'sgr_eaw_sfx_engine_tauri_f302_engine',
          },
        },
        death_sequence_group: ts.death,
      },
    ],
  });
}

addToManifest('unit.entity_manifest', torpSpecs.map((t) => t.id));
addToManifest('unit_skin.entity_manifest', torpSpecs.map((t) => t.id));

// 5. Rewire ALL existing Tau'ri missile weapons off microscopic trader_small_torpedo!
const missileRewire = {
  'tauri_bomber_missile.weapon': { unit: 'tauri_torpedo_mark8', muzzle: 'tauri_missile_light_muzzle' },
  'tauri_mine_detonator.weapon': { unit: 'tauri_torpedo_mark8', muzzle: 'tauri_nuke_muzzle' },
  'tauri_missile_mark8.weapon': { unit: 'tauri_torpedo_mark8', muzzle: 'tauri_nuke_muzzle' },
  'tauri_missile_mark9.weapon': { unit: 'tauri_torpedo_mark9', muzzle: 'tauri_nuke_muzzle' },
  'tauri_bc305_missile_mark9.weapon': { unit: 'tauri_torpedo_mark9', muzzle: 'tauri_nuke_muzzle' },
  'tauri_starbase_hades_missile_mark9.weapon': { unit: 'tauri_torpedo_mark9', muzzle: 'tauri_nuke_muzzle' },
  'tauri_siege_nuke.weapon': { unit: 'tauri_torpedo_siege_nuke', muzzle: 'tauri_nuke_heavy_muzzle' },
  'tauri_siege_nuke__tauri_frigate_zephyr.weapon': { unit: 'tauri_torpedo_siege_nuke', muzzle: 'tauri_nuke_heavy_muzzle' },
};
for (const [wf, cfg] of Object.entries(missileRewire)) {
  const p = path.join(ENTITIES, wf);
  if (!fs.existsSync(p)) continue;
  const w = readJson(p);
  if (w.firing?.torpedo_firing_definition) {
    w.firing.torpedo_firing_definition.spawned_unit = cfg.unit;
  }
  w.effects = w.effects || {};
  w.effects.muzzle_effect = cfg.muzzle;
  writeJson(p, w);
}
console.log(`   Created 3 high-visibility Tau'ri torpedoes & rewired ${Object.keys(missileRewire).length} Tau'ri missile weapons.`);

// ============================================================================
// PART C: 100% AUTHENTIC EAW AUDIO ON ALL TAU'RI WEAPONS (NO OLD SOUNDS!)
// ============================================================================
console.log("=== [C] Wiring 100% EAW Weapon Audio Across All Tau'ri Skins & Redirecting Legacy Sounds ===");

const EAW_RAILGUN_HEAVY = [
  'sgr_eaw_sfx_weapon_railgun',
  'sgr_eaw_sfx_weapon_railgun_v2_1',
  'sgr_eaw_sfx_weapon_railgun_v2_2',
  'sgr_eaw_sfx_weapon_railgun_v3_1',
  'sgr_eaw_sfx_weapon_railgun_v3_2',
  'sgr_eaw_sfx_weapon_railgun_v3_3',
];
const EAW_RAILGUN_PD = [
  'sgr_eaw_sfx_weapon_railgun_v2_1',
  'sgr_eaw_sfx_weapon_railgun_v2_2',
  'sgr_eaw_sfx_weapon_railgun_v3_1',
  'sgr_eaw_sfx_weapon_railgun_v3_2',
  'sgr_eaw_sfx_weapon_railgun_v3_3',
  'sgr_eaw_sfx_weapon_railgun_min',
];
const EAW_MISSILE_MED = [
  'sgr_eaw_sfx_weapon_tauri_missile_medium',
  'sgr_eaw_sfx_weapon_tauri_missile_heavy',
  'sgr_eaw_sfx_weapon_tauri_rocketlauncher',
];
const EAW_MISSILE_HEAVY = [
  'sgr_eaw_sfx_weapon_tauri_missile_heavy',
  'sgr_eaw_sfx_weapon_tauri_rocketlauncher',
];
const EAW_MISSILE_LIGHT = [
  'sgr_eaw_sfx_weapon_tauri_missile_small',
  'sgr_eaw_sfx_weapon_tauri_b302_bomb_drop',
];
const EAW_PLASMA_BEAM = [
  'sgr_eaw_sfx_weapon_asgard_plasma_beam',
  'sgr_eaw_sfx_weapon_daedalus_plasma_heavy',
];

let tauriSkinsUpdated = 0;
for (const fn of fs.readdirSync(ENTITIES).filter((f) => f.startsWith('tauri_') && f.endsWith('.unit_skin'))) {
  if (fn.startsWith('tauri_torpedo_')) continue;
  const p = path.join(ENTITIES, fn);
  const s = readJson(p);
  const st = s.skin_stages?.[0];
  if (!st?.effects?.effect_alias_bindings) continue;
  const bindings = st.effects.effect_alias_bindings;

  // Replace ALL Tau'ri weapon muzzle/beam/bombing sounds with 100% EAW Stargate sounds!
  upsertAlias(bindings, 'tauri_railgun_muzzle', {
    particle_effect: 'tauri_railgun_muzzle',
    sounds: EAW_RAILGUN_HEAVY,
  });
  upsertAlias(bindings, 'tauri_railgun_pd_muzzle', {
    particle_effect: 'tauri_railgun_muzzle',
    sounds: EAW_RAILGUN_PD,
  });
  upsertAlias(bindings, 'tauri_nuke_muzzle', {
    particle_effect: 'tauri_nuke_muzzle',
    sounds: EAW_MISSILE_MED,
  });
  upsertAlias(bindings, 'tauri_nuke_heavy_muzzle', {
    particle_effect: 'tauri_nuke_muzzle',
    sounds: EAW_MISSILE_HEAVY,
  });
  upsertAlias(bindings, 'tauri_missile_light_muzzle', {
    particle_effect: 'tauri_nuke_muzzle',
    sounds: EAW_MISSILE_LIGHT,
  });
  upsertAlias(bindings, 'tauri_nuke_hit_hull', {
    particle_effect: 'tauri_nuke_impact',
    sounds: ['sgr_eaw_sfx_explosions_explosion_vbig', 'sgr_eaw_sfx_effects_missile_death_1'],
  });
  upsertAlias(bindings, 'tauri_nuke_hit_shield', {
    particle_effect: 'tauri_nuke_impact',
    sounds: ['sgr_eaw_sfx_effects_missile_death_2', 'weapon_impact_generic_heavy_hitshields'],
  });
  upsertAlias(bindings, 'tauri_plasma_beam_muzzle', {
    particle_effect: 'tauri_plasma_beam_muzzle',
    sounds: EAW_PLASMA_BEAM,
  });
  upsertAlias(bindings, 'tauri_plasma_beam', {
    beam: 'tauri_plasma_beam',
  });
  upsertAlias(bindings, 'tauri_planet_bombing_muzzle', {
    particle_effect: 'tec_battle_capital_bombing_muzzle',
    sounds: ['sgr_eaw_sfx_weapon_tauri_b302_bomb_drop', 'sgr_eaw_sfx_weapon_tauri_missile_heavy'],
  });
  upsertAlias(bindings, 'tauri_planet_bombing_hit_hull', {
    particle_effect: 'nuke',
    sounds: ['sgr_eaw_sfx_explosions_explosion_vbig'],
  });
  upsertAlias(bindings, 'tauri_planet_bombing_hit_shield', {
    particle_effect: 'nuke',
    sounds: ['sgr_eaw_sfx_explosions_explosion_vbig'],
  });

  // Also strip vanilla sounds from any inherited trader_* aliases inside Tau'ri skins!
  for (const b of bindings) {
    if (b.alias_name === 'trader_battle_capital_ship_heavy_gauss_weapon_muzzle') {
      b.alias_binding.sounds = ['sgr_eaw_sfx_weapon_tauri_ag3', ...EAW_RAILGUN_HEAVY];
    } else if (b.alias_name === 'trader_antifighter_frigate_point_defense_autocannon_weapon_muzzle') {
      b.alias_binding.sounds = EAW_RAILGUN_PD;
    } else if (b.alias_name === 'trader_bomber_strikecraft_heavy_missile_weapon_muzzle') {
      b.alias_binding.sounds = EAW_MISSILE_LIGHT;
    }
  }

  // Upgrade SOL camera distance for new Boss scale (2250!)
  if (fn === 'tauri_titan_sol.unit_skin') {
    st.min_camera_distance = 1750;
  }

  writeJson(p, s);
  tauriSkinsUpdated++;
}

// Belt-and-suspenders: redirect legacy sgr_tauri_railgun_*.sound aliases from vanilla autocannons -> EAW railguns!
const legacyRedirects = [
  ['sgr_tauri_railgun_heavy_fire.sound', 'sgr_eaw_sfx_weapon_railgun', 1400, 'weapon_muzzle_heavy'],
  ['sgr_tauri_railgun_heavy_fire_alt1.sound', 'sgr_eaw_sfx_weapon_railgun_v2_1', 1300, 'weapon_muzzle_medium'],
  ['sgr_tauri_railgun_heavy_fire_alt2.sound', 'sgr_eaw_sfx_weapon_railgun_v2_2', 1300, 'weapon_muzzle_medium'],
  ['sgr_tauri_railgun_heavy_fire_alt3.sound', 'sgr_eaw_sfx_weapon_railgun_v3_1', 1200, 'weapon_muzzle_medium'],
  ['sgr_tauri_railgun_heavy_fire_alt4.sound', 'sgr_eaw_sfx_weapon_railgun_v3_2', 1200, 'weapon_muzzle_medium'],
  ['sgr_tauri_railgun_heavy_fire_alt5.sound', 'sgr_eaw_sfx_weapon_railgun_v3_3', 1200, 'weapon_muzzle_medium'],
  ['sgr_tauri_railgun_pd_fire.sound', 'sgr_eaw_sfx_weapon_railgun_v3_1', 1000, 'weapon_muzzle_light'],
  ['sgr_tauri_railgun_pd_fire_alt1.sound', 'sgr_eaw_sfx_weapon_railgun_v3_2', 1000, 'weapon_muzzle_light'],
  ['sgr_tauri_railgun_pd_fire_alt2.sound', 'sgr_eaw_sfx_weapon_railgun_v3_3', 1000, 'weapon_muzzle_light'],
  ['sgr_tauri_railgun_pd_fire_alt3.sound', 'sgr_eaw_sfx_weapon_railgun_min', 950, 'weapon_muzzle_light'],
];
for (const [sf, target, dist, grp] of legacyRedirects) {
  const p = path.join(SOUNDS, sf);
  if (fs.existsSync(p)) {
    writeJson(p, {
      is_positionable: true,
      is_looping: false,
      is_streaming: false,
      min_attenuation_distance: dist,
      sound_group: grp,
      data: target,
    });
  }
}

// Upgrade Horizon Strike & Mark9 Salvo ability explosion sounds to EAW Explosion_VBig!
for (const af of ['tauri_ability_horizon_strike.action_data_source', 'tauri_ability_mark9_salvo.action_data_source']) {
  const p = path.join(ENTITIES, af);
  if (fs.existsSync(p)) {
    const a = readJson(p);
    for (const b of a.effect_alias_bindings || []) {
      if (b.alias_binding?.sounds) b.alias_binding.sounds = ['sgr_eaw_sfx_explosions_explosion_vbig'];
    }
    writeJson(p, a);
  }
}
console.log(`   Updated ${tauriSkinsUpdated} Tau'ri unit_skins + redirected ${legacyRedirects.length} legacy railgun .sound aliases.`);

// ============================================================================
// PART D: TRANSFORM SUPER-CUIRASSE SOL INTO TAU'RI ENDGAME BOSS!
// ============================================================================
console.log("=== [D] Transforming Super-cuirasse SOL into the Tau'ri Endgame Boss ===");

// 1. Dedicated SOL Boss Weapons
writeJson(path.join(ENTITIES, 'tauri_sol_mirv_mark9.weapon'), {
  version: 0,
  name: 'weapon_name.heavy_missile',
  pitch_speed: 0,
  yaw_speed: 0,
  range: 10500,
  cooldown_duration: 5.5,
  uniforms_target_filter_id: 'common_weapon',
  attack_target_type_groups: ['heavy_capital', 'defense'],
  weapon_type: 'normal',
  damage_affect_type: 'hull_and_armor_and_shields',
  damage: 280,
  penetration: 850,
  tags: ['missile', 'physical'],
  acquire_target_logic: 'order_target_or_best_target_in_range',
  firing: {
    firing_type: 'spawn_torpedo',
    torpedo_firing_definition: {
      spawned_unit: 'tauri_torpedo_mark9',
      duration: 30,
      bypass_shields_chance: 0.15,
    },
  },
  effects: {
    muzzle_effect: 'tauri_nuke_muzzle',
    hit_shield_impact_radius_t: 0.85,
  },
  burst_pattern: [0, 0.25, 0.5],
});

writeJson(path.join(ENTITIES, 'tauri_sol_siege_nuke.weapon'), {
  version: 0,
  name: 'weapon_name.heavy_missile',
  pitch_speed: 0,
  yaw_speed: 0,
  range: 11500,
  cooldown_duration: 9.0,
  uniforms_target_filter_id: 'common_weapon',
  attack_target_type_groups: ['heavy_capital', 'defense'],
  weapon_type: 'normal',
  damage_affect_type: 'hull_and_armor_and_shields',
  damage: 680,
  penetration: 1100,
  tags: ['missile', 'physical'],
  acquire_target_logic: 'order_target_or_best_target_in_range',
  firing: {
    firing_type: 'spawn_torpedo',
    torpedo_firing_definition: {
      spawned_unit: 'tauri_torpedo_siege_nuke',
      duration: 34,
      bypass_shields_chance: 0.20,
    },
  },
  effects: {
    muzzle_effect: 'tauri_nuke_heavy_muzzle',
    hit_shield_impact_radius_t: 1.0,
  },
  burst_pattern: [0, 0.45],
});

writeJson(path.join(ENTITIES, 'tauri_sol_asgard_superbeam.weapon'), {
  version: 0,
  name: 'weapon_name.asgard_beam',
  pitch_speed: 0,
  yaw_speed: 0,
  range: 9800,
  cooldown_duration: 5.5,
  uniforms_target_filter_id: 'common_weapon_no_corvette_weapon',
  attack_target_type_groups: ['capital_supercapital_heavy', 'defense'],
  weapon_type: 'normal',
  damage_affect_type: 'hull_and_armor_and_shields',
  damage: 950,
  penetration: 950,
  tags: ['beam', 'energy'],
  acquire_target_logic: 'order_target_or_best_target_in_range',
  target_acquired_duration_required_to_fire: 0.5,
  firing: {
    firing_type: 'beam',
    beam_duration: 2.2,
  },
  effects: {
    muzzle_effect: 'tauri_plasma_beam_muzzle',
    beam_effect: 'tauri_plasma_beam',
    hit_hull_effect: 'tauri_plasma_beam_hit_hull',
    hit_shield_effect: 'tauri_plasma_beam_hit_shield',
    hit_shield_impact_radius_t: 0.65,
  },
});

addToManifest('weapon.entity_manifest', ['tauri_sol_mirv_mark9', 'tauri_sol_siege_nuke', 'tauri_sol_asgard_superbeam']);

// 2. Signature SOL Boss Ability #1: Protocole Apocalypse Naquadria (Ultimate Lv 5 / Lv 9)
writeJson(path.join(ENTITIES, 'tauri_ability_sol_apocalypse_nuke.ability'), {
  version: 0,
  action_data_source: 'tauri_ability_sol_apocalypse_nuke',
  is_ultimate_ability: true,
  level_source: 'internal_level',
  min_required_unit_levels: [5, 9],
  active_actions: {
    cooldown_time: 'apoc_cd',
    antimatter_cost: 'apoc_am',
    targeting_type: 'unit_targeted',
    target_filters: ['apoc_enemy_filter'],
    range: 'apoc_range',
    actions: {
      actions: [
        {
          action_type: 'use_unit_operators_on_single_unit',
          destination_unit: { unit_type: 'target' },
          operators: [
            {
              operator_type: 'play_point_effect',
              effect_definition: {
                binding: 'action_data_source',
                mesh_point: 'center',
                effect: 'apoc_blast_vfx',
              },
            },
          ],
        },
        {
          action_type: 'use_unit_operators_on_units_in_radius_of_unit',
          radius_origin_unit: { unit_type: 'target' },
          radius_value: 'apoc_radius',
          operators: [
            {
              constraint: {
                constraint_type: 'unit_passes_target_filter',
                unit: { unit_type: 'operand_destination' },
                target_filter_id: 'apoc_enemy_filter',
              },
              operator_type: 'apply_damage',
              damage_source: 'ability',
              damage_affect_type: 'hull_and_armor_and_shields',
              damage_value: 'apoc_dmg',
              penetration_value: 'apoc_pen',
            },
          ],
        },
      ],
    },
    auto_cast: {
      enabled_by_default_behavior: 'always',
      target_definitions: [{ target_filter: 'apoc_enemy_filter' }],
    },
  },
  gui: {
    hud_icon: 'tauri_titan_sol_hud_icon',
    tooltip_picture: 'tauri_titan_sol_tooltip_picture',
    name: 'tauri_ability_sol_apocalypse_nuke_name',
    description: 'tauri_ability_sol_apocalypse_nuke_description',
    targeting: { targeting_type: 'range', values: { range: 'apoc_range' } },
    tooltip_line_groups: [
      {
        lines: [
          { rendering_type: 'single_value', label_text: 'tooltip.ability.damage', value_id: 'apoc_dmg', value_color: 'negative' },
          { rendering_type: 'single_value', label_text: 'tooltip.ability.armor_penetration', value_id: 'apoc_pen', value_color: 'negative' },
          { rendering_type: 'single_value', label_text: 'tooltip.ability.radius', value_id: 'apoc_radius' },
        ],
      },
      {
        lines: [
          { rendering_type: 'single_value', label_text: 'tooltip.ability.range', value_id: 'apoc_range' },
          { rendering_type: 'single_value', label_text: 'tooltip.ability.antimatter_cost', value_id: 'apoc_am' },
          { rendering_type: 'single_value', label_text: 'tooltip.ability.cooldown', value_id: 'apoc_cd', value_suffix: 'seconds' },
        ],
      },
    ],
  },
});

writeJson(path.join(ENTITIES, 'tauri_ability_sol_apocalypse_nuke.action_data_source'), {
  version: 0,
  target_filters: [
    {
      target_filter_id: 'apoc_enemy_filter',
      target_filter: {
        unit_types: ['corvette', 'frigate', 'cruiser', 'capital_ship', 'super_capital_ship', 'titan', 'starbase'],
        ownerships: ['enemy'],
      },
    },
  ],
  action_values: [
    { action_value_id: 'apoc_am', action_value: { values: [180, 210] } },
    { action_value_id: 'apoc_cd', action_value: { values: [78, 64] } },
    { action_value_id: 'apoc_range', action_value: { values: [10800, 11800] } },
    { action_value_id: 'apoc_radius', action_value: { values: [6500, 7800] } },
    { action_value_id: 'apoc_dmg', action_value: { values: [2400, 3800] } },
    { action_value_id: 'apoc_pen', action_value: { values: [1600, 1850] } },
  ],
  effect_alias_bindings: [
    {
      alias_name: 'apoc_blast_vfx',
      alias_binding: {
        particle_effect: 'vfx_tauri_nuke_detonation',
        sounds: ['sgr_eaw_sfx_explosions_explosion_vbig'],
      },
    },
  ],
  level_count: 2,
});

// 3. Signature SOL Boss Ability #2: Deploiement Total des Escadrilles (Lv 1 / 4 / 7)
writeJson(path.join(ENTITIES, 'tauri_ability_sol_scramble_armada.ability'), {
  version: 0,
  action_data_source: 'tauri_ability_sol_scramble_armada',
  level_source: 'internal_level',
  min_required_unit_levels: [0, 3, 6],
  active_actions: {
    cooldown_time: 'cd',
    antimatter_cost: 'am',
    actions: {
      actions: [
        {
          action_type: 'use_unit_operators_on_single_unit',
          destination_unit: { unit_type: 'current_spawner' },
          operators: [
            { operator_type: 'apply_buff', buff: 'tauri_buff_sol_scramble_armada' },
            {
              operator_type: 'play_point_effect',
              effect_definition: { binding: 'action_data_source', mesh_point: 'center', effect: 'cast_vfx' },
            },
          ],
        },
      ],
    },
    auto_cast: {
      enabled_by_default_behavior: 'always',
      caster_constraint: {
        constraint_type: 'unit_passes_unit_constraint',
        unit: { unit_type: 'current_spawner' },
        unit_constraint: { constraint_type: 'weapon_has_target' },
      },
    },
  },
  gui: {
    hud_icon: 'tauri_f302_hud_icon',
    tooltip_picture: 'tauri_titan_sol_tooltip_picture',
    name: 'tauri_ability_sol_scramble_armada_name',
    description: 'tauri_ability_sol_scramble_armada_description',
    tooltip_line_groups: [
      {
        lines: [
          { rendering_type: 'buff_unit_modifier', unit_modifier_id: 'sol_sq' },
          { rendering_type: 'buff_unit_modifier', unit_modifier_id: 'sol_bt' },
          { rendering_type: 'buff_weapon_modifier', weapon_modifier_id: 'sol_wd' },
          { rendering_type: 'single_value', label_text: 'tooltip.ability.duration', value_id: 'dur', value_suffix: 'seconds' },
        ],
      },
    ],
  },
});

writeJson(path.join(ENTITIES, 'tauri_ability_sol_scramble_armada.action_data_source'), {
  version: 0,
  action_values: [
    { action_value_id: 'am', action_value: { values: [110, 125, 140] } },
    { action_value_id: 'cd', action_value: { values: [70, 62, 54] } },
    { action_value_id: 'dur', action_value: { values: [30, 36, 42] } },
    { action_value_id: 'v_sq', action_value: { values: [4, 6, 8] } },
    { action_value_id: 'v_bt', action_value: { values: [-0.55, -0.65, -0.75] } },
    { action_value_id: 'v_wd', action_value: { values: [0.25, 0.35, 0.50] } },
  ],
  effect_alias_bindings: [
    {
      alias_name: 'cast_vfx',
      alias_binding: {
        particle_effect: 'vfx_tauri_ecm_pulse',
        sounds: ['sgr_eaw_sfx_effects_engine_boost_tauri'],
      },
    },
  ],
  buff_weapon_modifiers: [
    {
      buff_weapon_modifier_id: 'sol_wd',
      buff_weapon_modifier: { modifier_type: 'damage', value_behavior: 'scalar', value_id: 'v_wd' },
    },
  ],
  buff_unit_modifiers: [
    {
      buff_unit_modifier_id: 'sol_sq',
      buff_unit_modifier: { modifier_type: 'max_squadron_capacity', value_behavior: 'additive', value_id: 'v_sq' },
    },
    {
      buff_unit_modifier_id: 'sol_bt',
      buff_unit_modifier: { modifier_type: 'strikecraft_build_time', value_behavior: 'scalar', value_id: 'v_bt' },
    },
  ],
  level_count: 3,
});

// Read poseidon buff as exact template for tauri_buff_sol_scramble_armada.buff
const poseidonBuff = readJson(path.join(ENTITIES, 'tauri_buff_poseidon_scramble_wing.buff'));
poseidonBuff.stacking_limit = { stacking_limit: 'fixed_one', stacking_limit_met_behavior: 'replace_existing_buff' };
poseidonBuff.unit_modifiers = [{ buff_unit_modifier_id: 'sol_sq' }, { buff_unit_modifier_id: 'sol_bt' }];
poseidonBuff.weapon_modifiers = [{ buff_weapon_modifier_id: 'sol_wd' }];
poseidonBuff.active_duration = 'dur';
if (poseidonBuff.gui) {
  poseidonBuff.gui.hud_icon = 'tauri_f302_hud_icon';
  poseidonBuff.gui.name = 'tauri_ability_sol_scramble_armada_name';
  poseidonBuff.gui.tooltip_line_groups = [
    {
      lines: [
        { rendering_type: 'buff_unit_modifier', unit_modifier_id: 'sol_sq' },
        { rendering_type: 'buff_unit_modifier', unit_modifier_id: 'sol_bt' },
        { rendering_type: 'buff_weapon_modifier', weapon_modifier_id: 'sol_wd' },
      ],
    },
  ];
}
writeJson(path.join(ENTITIES, 'tauri_buff_sol_scramble_armada.buff'), poseidonBuff);

addToManifest('ability.entity_manifest', ['tauri_ability_sol_apocalypse_nuke', 'tauri_ability_sol_scramble_armada']);
addToManifest('action_data_source.entity_manifest', ['tauri_ability_sol_apocalypse_nuke', 'tauri_ability_sol_scramble_armada']);
addToManifest('buff.entity_manifest', ['tauri_buff_sol_scramble_armada']);

// 4. Upgrade tauri_titan_sol.unit to true Tau'ri Endgame Boss!
const solPath = path.join(ENTITIES, 'tauri_titan_sol.unit');
const sol = readJson(solPath);

sol.spatial = {
  radius: 1160.0,
  box: { center: [0, 0, 0], extents: [348.0, 215.0, 1125.0] },
  collision_rank: 3,
};
sol.physics.max_linear_speed = 440;
sol.physics.time_to_max_linear_speed = 9.0;
sol.physics.max_angular_speed = 45;
sol.physics.time_to_max_angular_speed = 11.0;
sol.physics.strafe_max_linear_speed = 260;

sol.ai.attack_target_type_groups = ['heavy_capital', 'defense'];
sol.ai.attack_target_type_groups_matching_weapon = 'tauri_sol_mirv_mark9';

const mkW = (weapon, mp, fwd, yawMin, yawMax, pitchMin = -65, pitchMax = 75) => ({
  weapon,
  mesh_point: mp,
  weapon_position: [0, 0, 0],
  forward: fwd,
  up: [0, 1, 0],
  yaw_arc: { min_angle: yawMin, max_angle: yawMax },
  pitch_arc: { min_angle: pitchMin, max_angle: pitchMax },
});

sol.weapons = {
  weapons: [
    // 4x Quad-Burst MIRV Mark IX Naquadah Missile Batteries (611 DPS!)
    mkW('tauri_sol_mirv_mark9', 'weapon.0.front', [0, 0, 1], -95, 95),
    mkW('tauri_sol_mirv_mark9', 'weapon.0.left', [-1, 0, 0], -110, 110),
    mkW('tauri_sol_mirv_mark9', 'weapon.0.right', [1, 0, 0], -110, 110),
    mkW('tauri_sol_mirv_mark9', 'weapon.1.front', [0, 0, 1], -95, 95),
    // 4x Strategic Naquadria Thermonuclear Silos (604 DPS!)
    mkW('tauri_sol_siege_nuke', 'weapon.2.front', [0, 0, 1], -100, 100),
    mkW('tauri_sol_siege_nuke', 'weapon.3.front', [0, 0, 1], -100, 100),
    mkW('tauri_sol_siege_nuke', 'weapon.2.left', [-1, 0, 0], -110, 110),
    mkW('tauri_sol_siege_nuke', 'weapon.2.right', [1, 0, 0], -110, 110),
    // 4x Overcharged Asgard Legacy Plasma Super-Beams (691 DPS!)
    mkW('tauri_sol_asgard_superbeam', 'weapon.0.front', [0, 0, 1], -85, 85),
    mkW('tauri_sol_asgard_superbeam', 'weapon.1.left', [-1, 0, 0], -90, 90),
    mkW('tauri_sol_asgard_superbeam', 'weapon.1.right', [1, 0, 0], -90, 90),
    mkW('tauri_sol_asgard_superbeam', 'weapon.4.front', [0, 0, 1], -180, 180),
    // 4x Heavy Railgun Broadsides (320 DPS!)
    mkW('tauri_railgun_heavy_3x', 'weapon.3.left', [-1, 0, 0], -95, 95),
    mkW('tauri_railgun_heavy_3x', 'weapon.3.right', [1, 0, 0], -95, 95),
    mkW('tauri_railgun_heavy_3x', 'weapon.4.left', [-1, 0, 0], -95, 95),
    mkW('tauri_railgun_heavy_3x', 'weapon.4.right', [1, 0, 0], -95, 95),
    // 6x 360-degree Point-Defense Railgun Flak Curtain (~360 DPS PD!)
    mkW('tauri_railgun_pd_3x', 'weapon.0.left', [-1, 0, 0], -140, 140, -85, 85),
    mkW('tauri_railgun_pd_3x', 'weapon.0.right', [1, 0, 0], -140, 140, -85, 85),
    mkW('tauri_railgun_pd_3x', 'weapon.2.left', [-1, 0, 0], -140, 140, -85, 85),
    mkW('tauri_railgun_pd_3x', 'weapon.2.right', [1, 0, 0], -140, 140, -85, 85),
    mkW('tauri_railgun_pd_3x', 'weapon.4.left', [-1, 0, 0], -140, 140, -85, 85),
    mkW('tauri_railgun_pd_3x', 'weapon.4.right', [1, 0, 0], -140, 140, -85, 85),
    // 2x Strategic Mark IX Planetary Glassing Bays
    mkW('tauri_planet_bombing_mark9', 'bomb', [0, 0, 1], -180, 180, -85, 85),
    mkW('tauri_planet_bombing_mark9', 'bomb', [0, 0, 1], -180, 180, -85, 85),
  ],
  max_range_weapon_index: 4, // 11500 strategic nuke range!
};

// Endgame Boss Health Scaling (Lv 1: 32k/22k/44k -> Lv 10: 62k/42k/86k, durability 1650!)
sol.health.durability = 1650;
sol.health.levels = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9;
  const lerp = (a, b) => Math.round(a + (b - a) * t);
  const lerpf = (a, b) => Number((a + (b - a) * t).toFixed(2));
  return {
    max_hull_points: lerp(32000, 62000),
    hull_point_restore_rate: lerpf(8.5, 18.0),
    hull_point_restore_cooldown_duration_after_damage_taken: 55,
    hull_crippled_percentage: lerpf(0.55, 1.0),
    max_armor_points: lerp(22000, 42000),
    armor_point_restore_rate: lerpf(10.0, 24.0),
    armor_point_restore_cooldown_duration_after_damage_taken: 55,
    armor_strength: lerpf(380, 490),
    max_shield_points: lerp(44000, 86000),
    shield_point_restore_rate: lerpf(55.0, 125.0),
    shield_point_restore_cooldown_duration_after_damage_taken: 18,
    shield_point_restore_scalar_after_damage_taken: 0.30,
    shield_burst_restore: {
      cooldown_duration: Math.round(48 - i * 2),
      restore_percentage: lerpf(0.35, 0.52),
    },
    experience_given_on_death: Math.round(1400 + i * 650),
  };
});

// Boss Level Progression (+1 squadron per level from Lv3->Lv10 = 16 -> 24 squadrons!)
const xpThresholds = [1200, 2900, 5200, 8400, 12600, 18000, 24800, 33200, 43500];
sol.levels.levels = Array.from({ length: 10 }, (_, i) => {
  const addUnit = {
    max_antimatter: 850 + i * 50,
    antimatter_restore_rate: Number((2.6 + i * 0.3).toFixed(2)),
  };
  if (i >= 2) addUnit.max_squadron_capacity = i - 1; // Lv3:+1 .. Lv10:+8 -> 16+8 = 24 squadrons!
  const lv = {
    unit_modifiers: { additive_values: addUnit, scalar_values: {} },
    weapon_modifiers: {
      additive_values: {},
      scalar_values: i === 0 ? {} : {
        damage: Number((i * 0.03).toFixed(3)),
        cooldown_duration: Number((-i * 0.02).toFixed(3)),
      },
    },
  };
  if (i < 9) lv.experience_to_next_level = xpThresholds[i];
  return lv;
});

// Endgame Boss Build Cost & Investment (2.1x-2.6x standard Titan!)
sol.build = {
  build_time: 720,
  price: {
    credits: 32000,
    metal: 9500,
    crystal: 8200,
  },
  exotic_price: [
    { exotic_type: 'ultimate', count: 6 },
    { exotic_type: 'offense', count: 5 },
    { exotic_type: 'defense', count: 4 },
    { exotic_type: 'utility', count: 3 },
  ],
  prerequisites: [['tauri_research_titan_sol']],
  build_kind: 'titan',
  supply_cost: 420,
  build_group_id: 'titan',
};

sol.carrier.base_max_squadron_capacity = 16;
sol.items = { levels: [{ max_ship_component_count: 8 }] };
sol.abilities = [
  {
    abilities: [
      'tauri_ability_sol_scramble_armada',
      'tauri_ability_nuke_teleport',
      'tauri_ability_asgard_shield_burst',
      'tauri_ability_sol_apocalypse_nuke',
    ],
  },
];
writeJson(solPath, sol);

// 5. Upgrade tauri_research_titan_sol.research_subject to true Endgame Boss Capstone!
const solResPath = path.join(ENTITIES, 'tauri_research_titan_sol.research_subject');
const solRes = readJson(solResPath);
solRes.tier = 4;
solRes.field = 'military_armament';
solRes.field_coord = [9, 1];
solRes.research_time = 420;
solRes.prerequisites = [['tauri_research_horizon_omega', 'tauri_research_flight_deck']];
solRes.price = { credits: 7500, metal: 2400, crystal: 2200 };
solRes.exotic_price = [
  { exotic_type: 'ultimate', count: 3 },
  { exotic_type: 'offense', count: 2 },
  { exotic_type: 'defense', count: 2 },
];
writeJson(solResPath, solRes);

// 6. Update FR & EN localized text
const frPath = path.join(LOC, 'fr.localized_text');
const enPath = path.join(LOC, 'en.localized_text');
const fr = readJson(frPath);
const en = readJson(enPath);

Object.assign(fr, {
  tauri_torpedo_mark8_name: 'Missile tactique Mark VIII',
  tauri_torpedo_mark8_description: 'Missile nucléaire tactique Tau\'ri à guidage haute visibilité et propulseur fusée.',
  tauri_torpedo_mark9_name: 'Missile au Naquadah Mark IX',
  tauri_torpedo_mark9_description: 'Ogive nucléaire enrichie au Naquadah conçue pour percer les boucliers lourds.',
  tauri_torpedo_siege_nuke_name: 'Ogive Thermonucléaire Stratégique au Naquadria',
  tauri_torpedo_siege_nuke_description: 'Missile stratégique lourd de destruction massive au Naquadria.',

  tauri_titan_sol_name: 'Super-cuirassé U.S.F. SOL (Boss Tau\'ri)',
  tauri_titan_sol_description: 'Boss de fin ultime de la Terre · Colosse porte-chasseurs (16 à 24 escadrilles F-302/B-302) et plateforme d\'annihilation nucléaire stratégique dotée de 4 batteries MIRV Mark IX, 4 silos thermonucléaires au Naquadria, 4 super-faisceaux plasma Asgard et 8 emplacements d\'équipement. Très coûteux mais conçu pour écraser des flottes entières.',
  tauri_research_titan_sol_name: 'Projet Ultime : Super-cuirassé U.S.F. SOL',
  tauri_research_titan_sol_name_uppercase: 'PROJET ULTIME : SUPER-CUIRASSÉ U.S.F. SOL',
  tauri_research_titan_sol_description: 'Débloque le Boss de fin Tau\'ri, le Super-cuirassé U.S.F. SOL : un géant hors norme coûtant plus du double d\'un Titan classique (32 000 crédits, 420 ravitaillement, 18 exotiques), combinant 16 à 24 escadrilles embarquées, une pluie de missiles nucléaires au Naquadria et des super-canons Asgard. Partage la limite de Titan.',

  tauri_ability_sol_apocalypse_nuke_name: 'Protocole Apocalypse Naquadria',
  tauri_ability_sol_apocalypse_nuke_description: 'Déclenche une frappe thermonucléaire stratégique MIRV au Naquadria sur la cible et toute la zone environnante, infligeant des dégâts dévastateurs à haute pénétration à la flotte ennemie.',
  tauri_ability_sol_scramble_armada_name: 'Déploiement Total des Escadrilles',
  tauri_ability_sol_scramble_armada_description: 'Ouvre les huit ponts d\'envol du SOL en régime d\'urgence : augmente massivement la capacité d\'escadrilles, accélère la production de F-302/B-302 et surcadence toutes les armes du vaisseau.',
});

Object.assign(en, {
  tauri_torpedo_mark8_name: 'Mark VIII Tactical Missile',
  tauri_torpedo_mark8_description: 'High-visibility Tau\'ri tactical nuclear missile.',
  tauri_torpedo_mark9_name: 'Mark IX Naquadah Missile',
  tauri_torpedo_mark9_description: 'Naquadah-enhanced nuclear warhead engineered to pierce heavy capital shields.',
  tauri_torpedo_siege_nuke_name: 'Naquadria Strategic Thermonuclear Warhead',
  tauri_torpedo_siege_nuke_description: 'Heavy strategic Naquadria thermonuclear siege missile.',

  tauri_titan_sol_name: 'U.S.F. SOL Super-Dreadnought (Tau\'ri Boss)',
  tauri_titan_sol_description: 'Earth\'s ultimate endgame juggernaut · Heavy super-carrier (16 to 24 F-302/B-302 squadrons) and strategic nuclear warfare platform armed with 4x MIRV Mark IX launchers, 4x Naquadria siege silos, 4x overcharged Asgard plasma beams, and 8 item slots. Monumentally expensive, built to annihilate entire fleets.',
  tauri_research_titan_sol_name: 'Ultimate Project: U.S.F. SOL Super-Dreadnought',
  tauri_research_titan_sol_name_uppercase: 'ULTIMATE PROJECT: U.S.F. SOL SUPER-DREADNOUGHT',
  tauri_research_titan_sol_description: 'Unlocks the Tau\'ri Endgame Boss, the U.S.F. SOL Super-Dreadnought (32,000 credits, 420 supply, 18 exotics), combining 16–24 strikecraft squadrons, overwhelming Naquadria nuclear barrages, and overcharged Asgard beams. Shares the Titan limit.',

  tauri_ability_sol_apocalypse_nuke_name: 'Naquadria Apocalypse Protocol',
  tauri_ability_sol_apocalypse_nuke_description: 'Unleashes a devastating strategic MIRV Naquadria thermonuclear bombardment on the target and all surrounding hostile ships and starbases.',
  tauri_ability_sol_scramble_armada_name: 'All-Wings Emergency Scramble',
  tauri_ability_sol_scramble_armada_description: 'Opens all eight SOL flight decks at maximum overdrive, dramatically boosting squadron capacity, strikecraft launch speed, and weapon damage.',
});

writeJson(frPath, fr);
writeJson(enPath, en);

console.log('=== ALL 4 POLISH PASSES APPLIED SUCCESSFULLY! ===');
