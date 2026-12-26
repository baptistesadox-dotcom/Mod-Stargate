// Vaisseau-mere d'Heru'ur : super capital Goa'uld a sphere centrale, d'apres un dessin de l'utilisateur (26/12/2026). Sans --write : essai a blanc. --write : ecrit dans le depot (sauvegarde dans %TEMP%).
// Deux modes. Offensif : boule doree, le rayon solaire tire. Defensif : boule bleue, le rayon se tait et la flotte proche est protegee.
// Le changement de couleur passe par un objet marqueur (planet_bonus, hors des emplacements du vaisseau) que regardent les pieces attachees, comme l'Oeil de Ra d'Anubis.
'use strict';
const o = require('../research_effects/overlay.cjs'), { fs, path, base, assert, entity, revise, create, translate } = o, X = require('../audit_complet/mesh.cjs');
const ID = 'sgr99_heruur', EXPORT = path.join(__dirname, '../modeles_3d/goa_sphere/export'), copy = structuredClone, brut = new Map(), R = (x, n = 1000) => Math.round(x * n) / n, id = s => ID + '_' + s;
const EGIDE = id('egide'), PIECES = ['soleil', 'azur', 'flux_or', 'flux_bleu'].map(id), RACES = ['sgr_goauld', 'sgr_goauld_baal'];

// ------------------------------------------------------------------ 1. Coque : hauteurs relevees dans goa_sphere/forme.py (fractions de la largeur), pour poser les tourelles
const W = 2800, K = .5, Z0 = 84, rad = Math.PI / 180;
function profil(P) { // meme courbe que outils.py (Profil)
  const x = P.map(p => p[0]), y = P.map(p => p[1]), n = x.length, h = [], d = [], m = []; for (let i = 0; i < n - 1; i++) { h.push(x[i + 1] - x[i]); d.push((y[i + 1] - y[i]) / h[i]); }
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { m[i] = 0; if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); } }
  return r => { if (r <= x[0]) return y[0] + m[0] * (r - x[0]); if (r >= x[n - 1]) return y[n - 1] + m[n - 1] * (r - x[n - 1]); let i = 0; while (r > x[i + 1]) i++; const t = (r - x[i]) / h[i]; return (2 * t ** 3 - 3 * t * t + 1) * y[i] + (t ** 3 - 2 * t * t + t) * h[i] * m[i] + (3 * t * t - 2 * t ** 3) * y[i + 1] + (t ** 3 - t * t) * h[i] * m[i + 1]; };
}
const DESSUS = profil([[.13, .190], [.147, .188], [.20, .176], [.25, .158], [.30, .1385], [.35, .1165], [.40, .0915], [.45, .067], [.49, .0475], [.515, .034]]), FOND = profil([[.12, -.076], [.17, -.066], [.25, -.044], [.33, -.024], [.42, -.006], [.48, .002], [.515, .006]]);
const uni = v => { const l = Math.hypot(...v); return v.map(c => c / l); }, vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// Les six (ou trois) emplacements d'un point du groupe avant : a = vers l'exterieur, l = ecart, haut = +1 dessus / -1 dessous, h = hauteur au-dessus de la tole.
function places(a, l, haut, h, angles = [0, 120, 240]) {
  const r = Math.hypot(a, l), f = haut > 0 ? DESSUS : FOND, p = (f(r + 1e-4) - f(r - 1e-4)) / 2e-4, out = [];
  for (const g of angles) for (const s of l ? [1, -1] : [1]) {
    const t = g * rad, x = l * s, z = a, X_ = x * Math.cos(t) + z * Math.sin(t), Z_ = -x * Math.sin(t) + z * Math.cos(t), up = uni([-p * X_ / r, 1, -p * Z_ / r].map(c => c * haut)), deh = uni([X_, 0, Z_]), av = uni(deh.map((c, i) => c - up[i] * sca(deh, up)));
    out.push({ p: [X_ * W * K, (f(r) * W - Z0) * K, Z_ * W * K].map((c, i) => R(c + up[i] * h * K)), up: up.map(c => R(c, 1e6)), av: av.map(c => R(c, 1e6)) });
  }
  return out;
}
const repere = (av, up) => [...vect(up, av), ...up, ...av];
const ouverture = (g, m, ...r) => places(g * .5 + m * .8660254, g * .8660254 - m * .5, ...r);

// ------------------------------------------------------------------ 2. Armes
const PTS = [], ARMES = [], AP = 'goauld_capital_apophis';
const TOURELLES = [
  // [arme, maillage du socle, emplacements, arc lateral, arc vertical (negatif = vers le haut)]
  ['plasma_heavy', id('tourelle_mount'), [...places(.359, .0775, 1, 31), ...places(.357, .082, -1, 27)], 130, [-80, 14]],
  ['plasma_medium', 'goauld_turret_plasma_medium_mount', [...places(.3465, .3170, 1, 19), ...places(.3465, .3170, -1, 13), ...places(.4480, 0, 1, 24), ...places(.4300, 0, -1, 17)], 120, [-75, 10]],
  ['plasma_light', 'goauld_turret_plasma_light_mount', [...places(.2120, .0560, 1, 27), ...places(.2450, .1200, 1, 31), ...places(.2100, .0900, -1, 13)], 140, [-85, 6]],
  ['plasma_pd', 'goauld_turret_plasma_pd_mount', [...places(.4050, .0980, 1, 21), ...ouverture(.2000, 0, 1, 40), ...places(.1500, 0, -1, 19)], 150, [-90, 10]]
];
for (const [arme, socle, L, lat, ver] of TOURELLES) L.forEach((e, i) => {
  const point = `child.${socle}_${String(i).padStart(2, '0')}`; PTS.push([point, e.p, repere(e.av, e.up)]);
  ARMES.push({ weapon: id(arme), mesh_point: point, weapon_position: e.p, forward: e.av, up: e.up, yaw_arc: { min_angle: -lat, max_angle: lat }, pitch_arc: { min_angle: ver[0], max_angle: ver[1] } });
});
const LENTILLE = [0, 311, 0], BOUCHE = [0, -222, 0], PROUE = [0, -6, 694]; // sommet de la sphere, dessous, bout du bras avant
ARMES.unshift({ weapon: id('rayon'), mesh_point: 'weapon.rayon', weapon_position: LENTILLE, non_turret_muzzle_positions: [LENTILLE], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -180, max_angle: 180 }, pitch_arc: { min_angle: -80, max_angle: 24 } });
ARMES.push({ weapon: id('planet_bombing'), mesh_point: 'bomb', weapon_position: PROUE, non_turret_muzzle_positions: [PROUE], forward: [0, 0, 1], up: [0, 1, 0], yaw_arc: { min_angle: -10, max_angle: 10 }, pitch_arc: { min_angle: -10, max_angle: 10 } });
PTS.push(['weapon.rayon', LENTILLE], ['bomb', PROUE], ['center', [0, 0, 0]], ['above', [0, 330, 0]], ['aura', [0, -240, 0]], ['ability.0', LENTILLE], ['ability.1', [0, 42, 0]], ['ability.2', BOUCHE], [`child.${PIECES[0]}`, [0, 42, 0]], [`child.${PIECES[1]}`, [0, 42, 0]], [`child.${PIECES[2]}`, [0, 0, 0]], [`child.${PIECES[3]}`, [0, 0, 0]]);
const HANGARS = [60, 180, 300].map(g => { const s = R(Math.sin(g * rad), 1e6), c = R(Math.cos(g * rad), 1e6); return { p: [R(420 * s), 20, R(420 * c)], d: [c, 0, R(-s, 1e6), 0, 1, 0, s, 0, c] }; }); HANGARS.forEach((h, i) => PTS.push(['hangar.' + i, h.p, h.d]));

const arme = (n, f) => { const w = copy(entity(`${AP}_${n}`, 'weapon')); f(w); create(id(n), 'weapon', w); };
const NOM_T = id('tourelle_mount'), NOM_C = id('tourelle_barrel');
arme('plasma_heavy', w => { Object.assign(w, { damage: 40, penetration: 760, attack_target_type_groups: ['capital_supercapital_heavy', 'defense'] }); w.effects.muzzle_picking_behavior = 'sequential'; w.turret = { type: 'biaxial', biaxial_base_mesh: NOM_T, biaxial_barrel_mesh: NOM_C, barrel_position: [0, 13.5, 3], muzzle_positions: [[4.75, 0, 57], [-4.75, 0, 57]] }; });
arme('plasma_medium', w => { Object.assign(w, { damage: 27, penetration: 430 }); }); arme('plasma_light', w => { Object.assign(w, { damage: 23, penetration: 280 }); }); arme('plasma_pd', w => { }); arme('planet_bombing', w => { });
// Rayon solaire : etiquette « beam » pour le mode defensif, « plasma » pour profiter des recherches Goa'uld.
translate('weapon_name.' + id('rayon'), 'Rayon solaire', 'Solar beam');
create(id('rayon'), 'weapon', { version: 0, name: 'weapon_name.' + id('rayon'), pitch_speed: 0, yaw_speed: 0, range: 9000, cooldown_duration: 6, uniforms_target_filter_id: 'common_weapon_no_corvette_weapon', attack_target_type_groups: ['capital_supercapital_heavy', 'defense'], weapon_type: 'normal', damage_affect_type: 'hull_and_armor_and_shields', damage: 720, penetration: 900, tags: ['beam', 'plasma', 'energy'],
  acquire_target_logic: 'order_target_or_best_target_in_range', target_acquired_duration_required_to_fire: .5, firing: { firing_type: 'beam', beam_duration: 1.8 }, effects: { muzzle_effect: id('rayon_muzzle'), beam_effect: id('rayon_beam'), hit_hull_effect: id('rayon_hit_hull'), hit_shield_effect: id('rayon_hit_shield'), hit_shield_impact_radius_t: .75, muzzle_picking_behavior: 'sequential' } });

// ------------------------------------------------------------------ 3. Effets visuels
const effet = (n, e) => brut.set(`effects/${id(n)}`, JSON.stringify(e, null, 2) + '\n'), col = (r, g, b, a = 255) => [a, r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
const OR = { vif: col(255, 170, 46), clair: col(255, 236, 190), sombre: col(255, 122, 16) }, BLEU = { vif: col(56, 142, 255), clair: col(196, 226, 255), sombre: col(20, 84, 255) };
// Largeurs calees sur les rayons Ori (46 et 58) : le halo deborde de deux a trois fois la largeur donnee.
effet('rayon.beam_effect', { version: 1, glow_texture: 'sgr_eaw_ori_beam_glow', core_texture: 'sgr_eaw_ori_beam_core', glow_color: OR.sombre, core_color: 'fffff2cc', width: 48, glow_tiling_animation_rate: 3.2, core_tiling_animation_rate: 6, core_fade_in_duration: .06, core_fade_out_duration: .22, light: { type: 'line', color: OR.vif, intensity: 1300, surface_radius: 12 }, basic_constants: { emissive_factor: 1.9, depth_fade_opacity: 4, depth_fade_distance: 3, alpha_ramp_curvature: 1.35, alpha_ramp_steepness: .85 } });
effet('lance.beam_effect', { version: 1, glow_texture: 'sgr_eaw_ori_beam_glow', core_texture: 'sgr_eaw_ori_beam_core', glow_color: OR.sombre, core_color: 'fffff6da', width: 78, glow_tiling_animation_rate: 4.2, core_tiling_animation_rate: 7.5, core_fade_in_duration: .05, core_fade_out_duration: .05, light: { type: 'line', color: OR.vif, intensity: 2100, surface_radius: 20 }, basic_constants: { emissive_factor: 2.2, depth_fade_opacity: 4, depth_fade_distance: 3, alpha_ramp_curvature: 1.35, alpha_ramp_steepness: .85 } });
const NOEUD = (n, y = 0, pitch = 0) => ({ id: n, name: 'N' + n, x: [0, 0], y: [y, y], z: [0, 0], yaw: [0, 0], pitch: [pitch, pitch], roll: [0, 0] });
// particule simple tournee vers la camera (ou a plat dans le plan du noeud)
const part = (n, nom, { nb, debit = 30, vie, coul, larg, tex, fin = [.8, 1], debut = [0, 0], tour = [0, 6.283185], force = 2, plat = false, retard, duree, lum }) => ({ id: n, name: nom, type: 'point', ...retard && { emit_start_delay: [retard, retard] }, ...duree && { emit_duration: [duree, duree] }, ...nb && { emit_max_particle_count: [nb, nb] }, emit_rate: { primary_emit_rate: [debit, debit] },
  particle: { type: 'billboard', render_layer: 0, max_duration: vie, color: coul, fade_in_time: debut, fade_out_time: fin, billboard: { render_with_additive_blending: true, ...plat && { facing_type: 'face_particle_direction' }, width: larg, rotation: tour, texture_0: tex, initial_erosion_noise_offset_u: [0, 0], initial_erosion_noise_offset_v: [0, 0], uber_constants: { basic_constants: { emissive_factor: force, depth_fade_opacity: .4 } } }, mesh: {}, ...lum && { light: { type: 'point_finite', color: coul, intensity: lum, surface_radius: 60 } } }, forward_velocity: plat ? [.1, .1] : [0, 0] });
const grandir = (n, a, b, f = 'out_quad') => ({ id: n, name: 'M' + n, type: 'float_property', property_type: 'width_and_height_scale', property_value: { type: 'ease', range: [0, 0], easing_function: f, easing_values: [a, b] } });
const assembler = (nodes, emitters, modifiers = [], liens = []) => ({ version: 2, nodes, emitters, modifiers, emitter_to_node_attachments: emitters.map(e => ({ attacher_id: e.id, attachee_id: e.noeud ?? nodes[0].id })), modifier_to_emitter_attachments: liens.map(([m, e]) => ({ attacher_id: m, attachee_id: e })), max_effect_radius_scalar: 1 });
const sur = (e, noeud) => { e.noeud = noeud; return e; }, propre = fx => { for (const e of fx.emitters) delete e.noeud; return fx; };
for (const [n, C] of [['or', OR], ['bleu', BLEU]]) // eclair du changement de mode : la boule s'embrase, une onde part a plat
  effet(`bascule_${n}.particle_effect`, propre(assembler([NOEUD(1), NOEUD(2, 0, 1.570796)], [part(10, 'Eclat', { nb: 3, vie: [.7, 1.1], coul: C.vif, larg: [900, 1200], tex: 'radial_glow', force: 2.4, lum: 2400 }), part(11, 'Coeur', { nb: 2, vie: [.45, .7], coul: C.clair, larg: [560, 700], tex: 'radial_glow', force: 3 }), sur(part(12, 'Onde', { nb: 2, debit: 4, vie: [1.1, 1.3], coul: C.vif, larg: [2600, 2600], tex: 'a_ring_clr', plat: true, force: 1.1 }), 2)], [grandir(20, .25, 1), grandir(21, .6, 1.1)], [[20, 12], [21, 10]])));
// Un seul voile 3D fixe sur la coque. La meme enveloppe sert aux impacts, avec un materiau distinct.
const dome = id('dome'), mat = dome + '_0';
const forme = X.open(path.join(base, 'meshes', 'sgr_bouclier_' + ID + '.mesh'));
const offset = forme.p1 + 16, len = forme.b.readUInt32LE(offset);
assert.equal(forme.b.readUInt32LE(forme.p1 + 8), 1, 'Un seul materiau attendu sur le bouclier');
const nom = Buffer.from(mat, 'ascii'), taille = Buffer.alloc(4);
taille.writeUInt32LE(nom.length);
brut.set('meshes/' + dome + '.mesh', Buffer.concat([forme.b.subarray(0, offset), taille, nom, forme.b.subarray(offset + 4 + len)]));
const matiere = { version: 1, has_transparency: true, base_color_texture: dome + '_clr', // voile.cjs
  occlusion_roughness_metallic_texture: 'sgr_proc_glow_blue_orm', normal_texture: 'sgr_proc_glow_blue_nrm', mask_texture: 'sgr_proc_glow_blue_msk',
  base_color_factor: [1, 1, 1, 1], roughness_factor: 1, metallic_factor: 1, emissive_factor: .86, emissive_hue_strength: 0 };
brut.set('mesh_materials/' + mat + '.mesh_material', JSON.stringify(matiere, null, 2) + '\n');
const voile = { id: 10, name: 'Egide', type: 'point', emit_max_particle_count: [1, 1], emit_rate: { primary_emit_rate: [1, 1] }, forward_velocity: [0, 0],
  particle: { type: 'mesh', render_layer: 0, color: 'ffffffff', fade_in_time: [.55, .55], fade_out_time: [.35, .35],
    billboard: { width: [1, 1], initial_erosion_noise_offset_u: [0, 0], initial_erosion_noise_offset_v: [0, 0] }, mesh: { shader: 'ship', mesh: dome } } };
effet('dome.particle_effect', assembler([NOEUD(1)], [voile]));
effet('rayon_depart.particle_effect', propre(assembler([NOEUD(1)], [part(10, 'Halo', { nb: 5, debit: 4, duree: 1.6, vie: [.5, .7], coul: OR.vif, larg: [190, 260], tex: 'radial_glow', force: 2.4, lum: 700 }), part(11, 'Coeur', { nb: 5, debit: 4, duree: 1.6, vie: [.3, .45], coul: OR.clair, larg: [90, 130], tex: 'radial_glow', force: 3 })])));
effet('lance_depart.particle_effect', propre(assembler([NOEUD(1)], [part(10, 'Charge', { nb: 14, debit: 5, vie: [.9, 1.2], coul: OR.vif, larg: [420, 620], tex: 'radial_glow', debut: [.3, .4], force: 2.6, lum: 1600 }), part(11, 'Coeur', { nb: 22, debit: 8, vie: [.4, .6], coul: OR.clair, larg: [180, 260], tex: 'radial_glow', force: 3.2 })])));
effet('rayon_impact.particle_effect', propre(assembler([NOEUD(1)], [part(10, 'Eclat', { nb: 6, debit: 5, duree: 1.6, vie: [.35, .6], coul: OR.vif, larg: [120, 210], tex: 'radial_glow', force: 2.2, lum: 500 }), part(11, 'Coeur', { nb: 6, debit: 5, duree: 1.6, vie: [.2, .35], coul: OR.clair, larg: [50, 90], tex: 'radial_glow', force: 3 })])));
effet('zenith_or.particle_effect', propre(assembler([NOEUD(1), NOEUD(2, 0, 1.570796)], [part(10, 'Soleil', { nb: 4, debit: 20, vie: [1.2, 1.6], coul: OR.vif, larg: [2600, 3400], tex: 'radial_glow', force: 2.6, lum: 5200 }), part(11, 'Coeur', { nb: 3, debit: 20, vie: [.8, 1.1], coul: OR.clair, larg: [1100, 1500], tex: 'radial_glow', force: 3.4 }), sur(part(12, 'Onde', { nb: 2, debit: 6, vie: [1.4, 1.6], coul: OR.vif, larg: [12000, 12000], tex: 'T_Ring', plat: true, fin: [.3, 1], force: .6 }), 2)], [grandir(20, .06, 1), grandir(21, .4, 1.15)], [[20, 12], [21, 10]])));
// Une seule onde horizontale marque la portee, sans disques superposes face a la camera.
effet('zenith_bleu.particle_effect', propre(assembler([NOEUD(1), NOEUD(2, 0, 1.570796)], [
  part(10, 'Aurore', { nb: 2, debit: 6, vie: [1.2, 1.5], coul: BLEU.vif, larg: [1900, 2100], tex: 'radial_glow', debut: [.12, .2], force: 1.5, lum: 1800 }),
  part(11, 'Coeur', { nb: 2, debit: 20, vie: [.65, .9], coul: BLEU.clair, larg: [760, 920], tex: 'radial_glow', force: 2 }),
  sur(part(12, 'Onde', { nb: 1, vie: [2, 2], coul: col(82, 189, 255), larg: [14000, 14000], tex: 'a_ring_clr', plat: true, fin: [.5, 1], force: 1.3 }), 2)
], [grandir(20, .06, 1)], [[20, 12]])));
// Rempart et Zenith : quelques reflets bleus glissent autour de chaque allie protege.
for (const [t, w] of [['small', 660], ['medium', 1060], ['large', 1850]]) {
  const reflets = part(11, 'Reflets', { debit: 13, vie: [1.1, 1.6], coul: col(80, 195, 255), larg: [w * .045, w * .095], tex: 'radial_glow', debut: [.25, .4], fin: [.55, .95], force: 1.25, lum: w * .25 });
  delete reflets.forward_velocity;
  reflets.particle.billboard.facing_type = 'face_camera_by_rotating_on_particle_direction';
  reflets.particle.billboard.height = [w * .14, w * .22];
  reflets.particle.billboard.rotation = [0, 0];
  Object.assign(reflets, { type: 'sphere', use_surface: true, radius_x: [w * .45, w * .55], radius_y: [w * .19, w * .26], radius_z: [w * .45, w * .55],
    radial_velocity: [0, 0], azimuthal_tangential_velocity: [w * .07, w * .13], polar_tangential_velocity: [0, 0], latitude_angle_range: [0, 6.283185], longitude_angle_range: [0, 6.283185] });
  effet('bulle_' + t + '.particle_effect', assembler([NOEUD(1)], [
    part(10, 'Impulsion', { nb: 1, vie: [.9, 1.1], coul: BLEU.vif, larg: [w * 1.3, w * 1.3], tex: 'radial_glow', debut: [.12, .18], fin: [.25, .9], force: 1.2, lum: w * .75 }), reflets
  ]));
}

// ------------------------------------------------------------------ 4. Capacites (quatre au plus : l'interface du jeu n'en montre pas davantage, constate en jeu le 26/12/2026)
const moi = { unit_type: 'current_spawner' }, cible = { unit_type: 'target' }, la = { unit_type: 'operand_destination' }, C_ = (constraint_type, x = {}) => ({ constraint_type, ...x }), et = (...constraints) => C_('composite_and', { constraints }), ou = (...constraints) => C_('composite_or', { constraints }), non = constraint => C_('composite_not', { constraint }), test = (unit, unit_constraint) => C_('unit_passes_unit_constraint', { unit, unit_constraint });
const enDefense = unit => test(unit, C_('has_buff', { buff: EGIDE, include_pending_buffs: true })), bleue = enDefense(moi), proche = (target_filter_id, radius_value) => C_('has_valid_targets_in_radius', { radius_origin_unit: moi, target_filter_id, radius_value, target_count_value: 'fixed_one' });
const op = (operator_type, x = {}) => ({ operator_type, ...x }), pose = (buff, x = {}) => op('apply_buff', { buff, ...x }), sur1 = (destination_unit, operators, x = {}) => ({ action_type: 'use_unit_operators_on_single_unit', destination_unit, operators: [].concat(operators), ...x }), autour = (radius_value, filtre, operators, x = {}) => ({ action_type: 'use_unit_operators_on_units_in_radius_of_unit', radius_origin_unit: moi, radius_value, operators_constraint: C_('unit_passes_target_filter', { unit: la, target_filter_id: filtre }), operators: [].concat(operators), ...x }), si = (constraint, a) => ({ constraint, ...a });
const fx = (effect, mesh_point = 'ability.1') => op('play_point_effect', { effect_definition: { binding: 'unit_skin', mesh_point, effect } }), fini = { action_type: 'make_buff_dead', buff: 'current_buff' }, quand = (trigger_event_type, actions, constraint) => ({ trigger_event_type, action_group: { ...constraint && { constraint }, actions: [].concat(actions) } }), chaque = (execution_interval_value, actions, constraint) => ({ execution_interval_value, action_group: { ...constraint && { constraint }, actions: [].concat(actions) } });
const UN = { stacking_limit: { stacking_limit: 'fixed_one', stacking_limit_met_behavior: 'preserve_existing_buff' }, stacking_ownership_type: 'for_all_players', restart_other_stacked_buffs_when_started: false }, RELANCE = { stacking_limit: { stacking_limit: 'fixed_one', stacking_limit_met_behavior: 'restart_existing_buff' }, stacking_ownership_type: 'for_all_players', restart_other_stacked_buffs_when_started: true };
const NAVIRES = ['corvette', 'frigate', 'cruiser', 'capital_ship', 'super_capital_ship', 'titan'], ALLIES = { unit_types: NAVIRES, ownerships: ['self', 'ally'] }, ENNEMIS = { unit_types: [...NAVIRES, 'starbase', 'structure'], ownerships: ['enemy'] }, GROS = { unit_types: ['cruiser', 'capital_ship', 'super_capital_ship', 'titan', 'starbase', 'structure'], ownerships: ['enemy'] };
const val = V => Object.entries(V).map(([action_value_id, v]) => ({ action_value_id, action_value: Array.isArray(v) ? { values: v } : typeof v === 'object' ? v : { values: [v] } })), filtres = F => Object.entries(F).map(([target_filter_id, target_filter]) => ({ target_filter_id, target_filter }));
const source = (n, niveaux, V, F = {}, x = {}) => create(id(n), 'action_data_source', { version: 0, level_count: niveaux, action_values: val(Object.fromEntries(Object.entries(V).map(([k, v]) => [k, niveaux < 2 ? v : typeof v === 'number' ? Array(niveaux).fill(v) : v.values?.length === 1 ? { ...v, values: Array(niveaux).fill(v.values[0]) } : v]))), ...Object.keys(F).length && { target_filters: filtres(F) }, ...x });
const ICONE = Object.fromEntries(['oeil', 'lance', 'rempart', 'zenith'].map(n => [n, id(n)]))   // images du vaisseau lui-meme : goa_sphere/images_capacites.py
 , NIVEAUX = { level_source: 'internal_level', min_required_unit_levels: [0, 2, 4, 6, 8] };
const nomme = (n, fr, en, dfr, den) => { translate(id(n) + '_name', fr, en); translate(id(n) + '_description', dfr, den); }, gui = (n, x = {}) => ({ hud_icon: ICONE[n] + '_hud_icon', tooltip_picture: ICONE[n] + '_tooltip_picture', name: id(n) + '_name', description: id(n) + '_description', ...x });
const L1 = (label_text, value_id, x = {}) => ({ rendering_type: 'single_value', label_text, value_id, ...x }), PCT = { value_float_format: 'percentage' }, SEC = { value_suffix: 'seconds' }, PS = { value_suffix: 'per_second' }, MU = unit_modifier_id => ({ rendering_type: 'buff_unit_modifier', unit_modifier_id }), MA = weapon_modifier_id => ({ rendering_type: 'buff_weapon_modifier', weapon_modifier_id }), T = (...g) => ({ tooltip_line_groups: g.map(([header_text, ...lines]) => ({ ...header_text && { header_text }, lines })) });
const modU = (n, modifier_type, value_id, value_behavior = 'scalar') => ({ buff_unit_modifier_id: n, buff_unit_modifier: { modifier_type, value_behavior, value_id } }), modA = (n, modifier_type, value_id, x = {}) => ({ buff_weapon_modifier_id: n, buff_weapon_modifier: { modifier_type, value_behavior: 'scalar', value_id, ...x } }), avecU = (...l) => ({ unit_modifiers: l.map(buff_unit_modifier_id => ({ buff_unit_modifier_id })) }), avecA = (...l) => ({ weapon_modifiers: l.map(buff_weapon_modifier_id => ({ buff_weapon_modifier_id })) });
const pastille = (n, scope = 'positive', x = {}) => ({ gui: { hud_icon: ICONE[n] + '_hud_icon', name: id(n) + '_name', visibility_scope: scope, ...x } });
translate(id('en_defense'), 'Mode défensif : vaisseau', 'Defensive mode: this ship'); translate(id('en_defense_flotte'), 'Mode défensif : flotte proche', 'Defensive mode: nearby fleet'); translate(id('en_attaque'), 'Mode offensif', 'Offensive mode'); translate(id('par_niveau'), 'Bonus par niveau du vaisseau', 'Bonus per ship level');

// 4.1 Oeil d'Horus : change de mode. Retour a l'or : un signal court, que l'egide guette ; le premier test echoue donc toujours quand la boule est doree.
nomme('oeil', 'Œil d’Horus', 'Eye of Horus', 'Change le mode du vaisseau.\nMode offensif (sphère dorée) : le rayon solaire frappe les gros vaisseaux et les bases.\nMode défensif (sphère bleue) : le rayon s’éteint, le vaisseau encaisse mieux et protège toute la flotte proche, mais il se déplace plus lentement.', 'Switches the ship’s mode.\nOffensive mode (golden sphere): the solar beam strikes heavy ships and bases.\nDefensive mode (blue sphere): the beam goes dark, the ship becomes tougher and shields the nearby fleet, but moves more slowly.');
// Un effet lit ses valeurs dans la capacite qui le pose : celles du mode defensif sont donc communes a l'Oeil et au Rempart.
// muet : recharge du rayon x5001, donc figee (le jeu la compte en pourcentage, elle reprend ou elle en etait). Baisser la portee ne suffit pas : essaye en jeu, l'arme garde sa cible.
const MODE = { abri_rayon: 7000, abri: -.12, abri_soin: 7, abri_niveau: { transform_type: 'per_unit_level', transform_unit: { unit_type: 'first_spawner' }, values: [1.8] }, abri_tenue: 2.4, coque: -.2, lent: -.3, muet: 5000, quart: .25, signal: .9, abri_gain: 1.8 }, MODE_U = [modU('abri', 'damage_taken', 'abri'), modU('coque', 'damage_taken', 'coque'), modU('lent', 'max_linear_speed', 'lent')], MODE_A = [modA('muet', 'cooldown_duration', 'muet', { tags: ['beam'] })];
source('oeil', 1, { cd: 12, ...MODE, veille: 9500 }, { allies: ALLIES, ennemis: ENNEMIS }, { buff_unit_modifiers: MODE_U, buff_weapon_modifiers: MODE_A });
const bas = p => test(moi, C_('has_missing_shields', { percentage_missing_threshold: p }));
create(id('oeil'), 'ability', { version: 0, action_data_source: id('oeil'), active_actions: { cooldown_time: 'cd', actions: { actions: [si(bleue, sur1(moi, pose(id('retour')))), si(non(bleue), sur1(moi, pose(EGIDE)))] },
  ai_only_auto_cast: { enabled_by_default_behavior: 'always', caster_constraint: ou(et(non(bleue), bas(.5), proche('ennemis', 'veille')), et(bleue, non(bas(.2))), et(bleue, non(proche('ennemis', 'veille')))) } },
  gui: gui('oeil', { targeting: { targeting_type: 'radius', values: { radius: 'abri_rayon' } }, ...T([id('en_defense'), MU('coque'), MU('lent')], [id('en_defense_flotte'), MU('abri'), L1('tooltip.ability.shield_restore_rate', 'abri_soin', { value_float_format: 'one_decimal_place', value_color: 'positive', ...PS }), L1(id('par_niveau'), 'abri_gain', { value_float_format: 'one_decimal_place', value_color: 'positive', ...PS }), L1('tooltip.ability.radius', 'abri_rayon')]) }) });
create(id('retour'), 'buff', { version: 0, ...RELANCE, active_duration: 'signal' });
create(EGIDE, 'buff', { version: 0, ...UN, make_dead_on_current_spawner_ownership_changed_from_buff_ownership: true, ...avecU('coque', 'lent'), ...avecA('muet'), unit_mutations: ['adaptive_force_field_active'], are_mutations_finite: false,
  time_actions: [chaque('quart', fini, test(moi, C_('has_buff', { buff: id('retour'), include_pending_buffs: false }))), chaque('fixed_one', autour('abri_rayon', 'allies', pose(id('protege'))))],
  trigger_event_actions: [quand('on_buff_started', [sur1(moi, [op('add_unit_item', { unit_item: id('marqueur') }), fx(id('bascule_bleu'))]), { action_type: 'start_buff_effect', effect_definition: { binding: 'unit_skin', mesh_point: 'center', effect: id('dome') } }]), quand('on_buff_made_dead', sur1(moi, [op('remove_unit_item', { unit_item: id('marqueur') }), fx(id('bascule_or'))]))],
  ...pastille('oeil', 'positive', T([null, MU('coque'), MU('lent')])) });
create(id('protege'), 'buff', { version: 0, ...RELANCE, active_duration: 'abri_tenue', ...avecU('abri'), time_actions: [chaque('fixed_one', sur1(moi, [op('repair_damage', { affect_type: 'shields_only', repair_value: 'abri_soin' }), op('repair_damage', { affect_type: 'shields_only', repair_value: 'abri_niveau' })]))], ...pastille('oeil', 'positive', T([null, MU('abri'), L1('tooltip.ability.shield_restore_rate', 'abri_soin', { value_float_format: 'one_decimal_place', value_color: 'positive', ...PS })])) });
create(id('marqueur'), 'unit_item', { version: 0, item_type: 'planet_bonus', hud_icon: ICONE.oeil + '_hud_icon', tooltip_icon: ICONE.oeil + '_hud_icon', tooltip_picture: ICONE.oeil + '_tooltip_picture', name: id('oeil') + '_name', description: id('oeil') + '_description' });

// 4.2 La contrainte du groupe bloque aussi l'ordre manuel. La condition d'auto_cast seule ne suffit pas.
const DUREE_LANCE = 7, CADENCE = .5;
nomme('lance', 'Lance solaire', 'Solar lance', 'Mode offensif uniquement. La sphère dorée concentre son énergie en un rayon continu sur la cible. Le passage en mode défensif interrompt le tir.', 'Offensive mode only. The golden sphere focuses its energy into a continuous beam on the target. Switching to defensive mode interrupts the shot.');
source('lance', 5, { cd: [70, 66, 62, 58, 54], am: 110, quart: MODE.quart, charge: 1.6, duree: DUREE_LANCE, cadence: CADENCE, segment: CADENCE + .05, segments: DUREE_LANCE / CADENCE, degats: { values: [170, 225, 280, 335, 390], ratio: { ratio_type: 'per_spell_power', ratio_values: [.85, 1.1, 1.4, 1.65, 1.95] } }, percee: [750, 800, 850, 900, 950], range: 9000 }, { cible: ENNEMIS_CIBLES(), forte: { ...GROS, constraints: [C_('is_always_a_threat')] } });
function ENNEMIS_CIBLES() { return { unit_types: ['frigate', 'cruiser', 'capital_ship', 'super_capital_ship', 'titan', 'starbase', 'structure'], ownerships: ['enemy'] }; }
create(id('lance'), 'ability', { version: 0, action_data_source: id('lance'), ...NIVEAUX, active_actions: { cooldown_time: 'cd', antimatter_cost: 'am', actions: { constraint: non(bleue), actions: [sur1(moi, pose(id('lance_tir')))] }, targeting_type: 'unit_targeted', target_filters: ['cible'], range: 'range',
  auto_cast: { enabled_by_default_behavior: 'always', caster_constraint: non(bleue), target_definitions: [{ target_filter: 'forte' }] } }, gui: gui('lance', { targeting: { targeting_type: 'range', values: { range: 'range' } }, ...T([null, L1('tooltip.ability.damage', 'degats', PS), L1('tooltip.ability.armor_penetration', 'percee'), L1('tooltip.ability.duration', 'duree', SEC)]) }) });
create(id('lance_tir'), 'buff', { version: 0, make_dead_when_no_child_buffs_exist: true, make_dead_when_no_child_buffs_exist_delay_time: 'charge', ...RELANCE,
  // Un effet d'arme deja lance ne peut pas etre rappele. Fondus croises courts, un seul son continu.
  time_actions: [chaque('quart', fini, bleue),
    { first_action_delay_time_value: 'charge', execution_interval_value: 'cadence', execution_interval_count_value: 'segments', action_group: { constraint: non(bleue), actions: [
      sur1(cible, op('play_weapon_effects', { effect_alias_binding: 'unit_skin', mesh_point: 'ability.0', effects: { beam_effect: id('lance_beam') }, charge_duration: 'fixed_zero', beam_duration: 'segment' }))
    ] } },
    { first_action_delay_time_value: 'charge', execution_interval_count_value: 'fixed_one', action_group: { constraint: non(bleue), actions: [sur1(cible, [pose(id('lance_brule')), fx(id('lance_impact'), 'center')])] } }],
  trigger_event_actions: [quand('on_buff_started', [sur1(moi, fx(id('lance_charge'), 'ability.0')), { action_type: 'start_buff_effect', effect_definition: { binding: 'unit_skin', mesh_point: 'ability.0', effect: id('lance_muzzle') } }])] });
// La brulure est sur l'ennemi : verifier la couleur du tireur, y compris entre deux controles du parent.
create(id('lance_brule'), 'buff', { version: 0, make_dead_on_parent_buff_made_dead: true, make_dead_on_all_finite_time_actions_done: true, stacking_ownership_type: 'for_all_players', restart_other_stacked_buffs_when_started: true, time_actions: [{ execution_interval_value: 'fixed_one', execution_interval_count_value: 'duree', action_group: { constraint: non(enDefense({ unit_type: 'first_spawner' })), actions: [sur1(moi, op('apply_damage', { damage_source: 'ability', damage_affect_type: 'hull_and_armor_and_shields', damage_value: 'degats', penetration_value: 'percee' }))] } }], ...pastille('lance', 'negative') });

// 4.3 Rempart d'Horus : passe en mode defensif et couvre la flotte.
const GRAND = { unit_types: NAVIRES.filter(n => n !== 'corvette'), ownerships: ['self', 'ally'], constraints: [non(C_('has_definition', { unit_definition: ID }))] }, BULLE = quand('on_buff_started', { action_type: 'start_buff_effect', effect_definition: { binding: 'action_data_source', mesh_point: 'center', effect_by_size: { small_unit: 'bulle_small', medium_unit: 'bulle_medium', large_unit: 'bulle_large' } } }, C_('unit_passes_target_filter', { unit: moi, target_filter_id: 'grand' }));
nomme('rempart', 'Rempart d’Horus', 'Rampart of Horus', 'Projette le bouclier de la sphère sur les vaisseaux alliés proches : ils récupèrent aussitôt des boucliers et subissent beaucoup moins de dégâts pendant quelques secondes. Si le vaisseau est en mode offensif, il passe en mode défensif.', 'Projects the sphere’s shield over nearby allied ships: they instantly regain shields and take far less damage for a few seconds. If the ship is in offensive mode, it switches to defensive mode.');
source('rempart', 5, { ...MODE, cd: [90, 85, 80, 75, 70], am: 130, rayon: 7000, duree: [9, 10, 11, 12, 13], garde: [-.25, -.3, -.35, -.4, -.45], soin: { values: [350, 500, 650, 800, 950], ratio: { ratio_type: 'per_spell_power', ratio_values: [1.75, 2.5, 3.25, 4, 4.75] } } }, { allies: ALLIES, grand: GRAND, blesses: { ...ALLIES, constraints: [C_('has_missing_shields', { percentage_missing_threshold: .4 })] } }, { buff_unit_modifiers: [modU('garde', 'damage_taken', 'garde'), ...MODE_U], buff_weapon_modifiers: MODE_A });
create(id('rempart'), 'ability', { version: 0, action_data_source: id('rempart'), ...NIVEAUX, active_actions: { cooldown_time: 'cd', antimatter_cost: 'am', actions: { actions: [si(bleue, sur1(moi, fx(id('rempart_onde')))), si(non(bleue), sur1(moi, pose(EGIDE))), autour('rayon', 'allies', pose(id('rempart')))] },
  auto_cast: { enabled_by_default_behavior: 'always', caster_constraint: et(bleue, proche('blesses', 'rayon'), test(moi, C_('has_recently_been_damaged'))) } }, gui: gui('rempart', { targeting: { targeting_type: 'radius', values: { radius: 'rayon' } }, ...T([null, L1('tooltip.ability.shield_restore', 'soin', { value_color: 'positive' }), MU('garde'), L1('tooltip.ability.duration', 'duree', SEC), L1('tooltip.ability.radius', 'rayon')]) }) });
create(id('rempart'), 'buff', { version: 0, ...RELANCE, active_duration: 'duree', ...avecU('garde'), trigger_event_actions: [quand('on_buff_started', sur1(moi, op('repair_damage', { affect_type: 'shields_only', repair_value: 'soin' }))), BULLE], ...pastille('rempart', 'positive', T([null, MU('garde')])) });
revise(id('rempart'), 'action_data_source', a => { a.effect_alias_bindings = ['small', 'medium', 'large'].map(t => ({ alias_name: 'bulle_' + t, alias_binding: { particle_effect: id('bulle_' + t) } })); });

// 4.4 Zenith : capacite ultime, son effet depend du mode au moment du lancement.
nomme('zenith', 'Zénith', 'Zenith', 'Libère toute l’énergie de la sphère.\nEn mode offensif, trois vagues de feu solaire ravagent tous les ennemis proches.\nEn mode défensif, une éclipse bleue rend la flotte proche presque intouchable et relève ses boucliers.', 'Unleashes the full energy of the sphere.\nIn offensive mode, three waves of solar fire ravage every nearby enemy.\nIn defensive mode, a blue eclipse makes the nearby fleet nearly untouchable and raises its shields.');
source('zenith', 2, { cd: [150, 130], am: 200, rayon: 6000, vagues: 3, ecart: 1.3, degats: { values: [420, 700], ratio: { ratio_type: 'per_spell_power', ratio_values: [2.1, 3.5] } }, percee: [800, 900], rayon_bleu: 7000, duree: [7, 10], garde: [-.75, -.85], soin: { transform_type: 'per_max_shield_points', transform_unit: moi, values: [.045, .06] }, trois: 3 }, { ennemis: ENNEMIS, allies: ALLIES, grand: GRAND, blesses: { ...ALLIES, constraints: [C_('has_missing_shields', { percentage_missing_threshold: .5 })] } }, { buff_unit_modifiers: [modU('garde', 'damage_taken', 'garde')] });
create(id('zenith'), 'ability', { version: 0, action_data_source: id('zenith'), level_source: 'internal_level', min_required_unit_levels: [5, 9], is_ultimate_ability: true, active_actions: { cooldown_time: 'cd', antimatter_cost: 'am', actions: { actions: [si(non(bleue), sur1(moi, pose(id('zenith_or')))), si(bleue, sur1(moi, fx(id('zenith_bleu')))), si(bleue, autour('rayon_bleu', 'allies', pose(id('zenith_bleu'))))] },
  auto_cast: { enabled_by_default_behavior: 'always', caster_constraint: ou(et(non(bleue), C_('has_valid_targets_in_radius', { radius_origin_unit: moi, target_filter_id: 'ennemis', radius_value: 'rayon', target_count_value: 'trois' })), et(bleue, C_('has_valid_targets_in_radius', { radius_origin_unit: moi, target_filter_id: 'blesses', radius_value: 'rayon_bleu', target_count_value: 'trois' }))) } },
  gui: gui('zenith', { targeting: { targeting_type: 'radius', values: { radius: 'rayon' } }, ...T([id('en_attaque'), L1('tooltip.ability.damage', 'degats'), L1('tooltip.ability.armor_penetration', 'percee'), L1(id('vagues'), 'vagues'), L1('tooltip.ability.radius', 'rayon')], [id('en_defense_flotte'), MU('garde'), L1('tooltip.ability.shield_restore_rate', 'soin', { value_float_format: 'percentage_one_decimal_place', value_color: 'positive', ...PS }), L1('tooltip.ability.duration', 'duree', SEC), L1('tooltip.ability.radius', 'rayon_bleu')]) }) });
translate(id('vagues'), 'Vagues', 'Waves');
create(id('zenith_or'), 'buff', { version: 0, ...RELANCE, make_dead_on_all_finite_time_actions_done: true, time_actions: [{ execution_interval_value: 'ecart', execution_interval_count_value: 'vagues', action_group: { actions: [sur1(moi, fx(id('zenith_or'))), autour('rayon', 'ennemis', op('apply_damage', { damage_source: 'ability', damage_affect_type: 'hull_and_armor_and_shields', damage_value: 'degats', penetration_value: 'percee' }))] } }] });
create(id('zenith_bleu'), 'buff', { version: 0, ...RELANCE, active_duration: 'duree', ...avecU('garde'), time_actions: [chaque('fixed_one', sur1(moi, op('repair_damage', { affect_type: 'shields_only', repair_value: 'soin' })))], trigger_event_actions: [BULLE], ...pastille('zenith', 'positive', T([null, MU('garde')])) });
revise(id('zenith'), 'action_data_source', a => { a.effect_alias_bindings = ['small', 'medium', 'large'].map(t => ({ alias_name: 'bulle_' + t, alias_binding: { particle_effect: id('bulle_' + t) } })); });

module.exports = { o, brut, ID, id, EXPORT, PTS, ARMES, HANGARS, PIECES, RACES, EGIDE, W, K, X, R, copy, NOM_T, NOM_C, AP };
require('./unite.cjs');

if (require.main === module) {
  const np = process.argv.indexOf('--poses'); if (np > 0) { fs.writeFileSync(process.argv[np + 1], JSON.stringify({ k: K, z0: Z0, points: PTS })); console.log('poses', PTS.length); process.exit(0); }   // pour les images
  for (const [k, v] of o.pending) o.pending.set(k, JSON.parse(JSON.stringify(v)));
  const F = o.changes(); for (const [k, v] of brut) { const f = path.join(base, k), b = Buffer.isBuffer(v) ? v : Buffer.from(v); if (!fs.existsSync(f) || !fs.readFileSync(f).equals(b)) F.set(k, v); }
  console.log(F.size + ' fichiers'); for (const k of F.keys()) console.log('   ' + k); if (process.argv.includes('--write')) console.log('Sauvegarde', o.write(F, 'heruur'));
}
