// Suite de build.cjs : fiche du vaisseau, apparence, recherche, factions, fichiers 3D.
'use strict';
const { o, brut, ID, id, EXPORT, PTS, ARMES, HANGARS, PIECES, RACES, EGIDE, X, R, copy, NOM_T, NOM_C, AP } = require('./build.cjs'), { fs, path, base, assert, entity, revise, create, translate } = o;

// ------------------------------------------------------------------ 5. Maillages : points d'attache dans la coque, textures et matieres
const ecrits = (d, n, b) => brut.set(`${d}/${n}`, b), coque = X.open(path.join(EXPORT, 'meshes', ID + '.mesh')); coque.points = []; for (const [n, p, d] of PTS) X.put(coque, n, p, d);
for (const d of ['meshes', 'textures', 'mesh_materials']) for (const n of fs.readdirSync(path.join(EXPORT, d))) if (n.startsWith(ID)) ecrits(d, n, n === ID + '.mesh' ? X.bytes(coque) : fs.readFileSync(path.join(EXPORT, d, n)));
for (const [n, pts] of [[NOM_T, [[`child.${NOM_C}.0`, [0, 13.5, 3]]]], [NOM_C, [['turret_muzzle.0', [4.75, 0, 57]], ['turret_muzzle.1', [-4.75, 0, 57]]]]]) { const m = X.open(path.join(EXPORT, 'meshes', n + '.mesh')); m.points = []; for (const [k, p] of pts) X.put(m, k, p); ecrits('meshes', n + '.mesh', X.bytes(m)); }
for (const n of fs.readdirSync(path.join(EXPORT, 'icones'))) ecrits('textures', n, fs.readFileSync(path.join(EXPORT, 'icones', n)));
const centre = coque.center.map(c => R(c)), demi = coque.half.map(c => R(c)), rayon = R(Math.hypot(Math.abs(centre[0]) + demi[0], Math.abs(centre[2]) + demi[2]) * .78);

// ------------------------------------------------------------------ 6. Unite
translate(ID + '_name', 'Vaisseau-mère d’Héru’ur', 'Heru’ur’s Mothership');
translate(ID + '_description', 'Super-capital · Forteresse solaire. Un soleil captif brûle au cœur de ce vaisseau de guerre. Doré, il tire un rayon sur les gros vaisseaux et les bases. Bleu, il protège toute la flotte. L’Œil d’Horus fait passer d’un mode à l’autre. Un seul exemplaire, en plus de celui d’Apophis.', 'Super-capital · Solar fortress. A captive sun burns at the heart of this warship. Golden, it fires a beam at heavy ships and bases. Blue, it shields the whole fleet. The Eye of Horus switches between modes. Only one can be fielded, in addition to Apophis’s ship.');
translate(id('loot_name'), 'Épave du vaisseau d’Héru’ur', 'Wreck of Heru’ur’s ship');
const u = copy(entity(AP, 'unit')), refRayon = u.spatial.radius, prop = rayon / refRayon;
u.spatial = { radius: rayon, box: { center: centre, extents: demi }, collision_rank: 2 };
Object.assign(u.physics, { max_linear_speed: 600, time_to_max_linear_speed: 9, max_angular_speed: 20, time_to_max_angular_speed: 11 }); u.physics.strafe_max_linear_speed = 200;
u.move.follow_distance = R(u.move.follow_distance * prop); u.ai.attack_target_type_groups = ['capital_supercapital_heavy', 'defense']; u.ai.attack_target_type_groups_matching_weapon = id('plasma_heavy');
u.weapons = { weapons: ARMES, max_range_weapon_index: ARMES.findIndex(a => a.weapon === id('plasma_heavy')) };       // le rayon se tait en mode defensif : la distance de combat suit les canons lourds
u.health.durability = 720; for (const n of u.health.levels) { n.max_hull_points = Math.round(n.max_hull_points * 1.08); n.max_armor_points = Math.round(n.max_armor_points * 1.2); n.max_shield_points = Math.round(n.max_shield_points * 1.3); n.shield_point_restore_rate = R(n.shield_point_restore_rate * 1.3, 100); n.experience_given_on_death = Math.round(n.experience_given_on_death * 1.15); }
Object.assign(u.build, { build_time: 230, price: { credits: 9600, metal: 2550, crystal: 2050 }, prerequisites: [[id('recherche')]], exotic_price: [{ exotic_type: 'offense', count: 2 }, { exotic_type: 'defense', count: 2 }, { exotic_type: 'utility', count: 1 }], supply_cost: 126 });
u.carrier.hangar_data = HANGARS.map(h => ({ launch_basis: { position: h.p, rotation: h.d }, land_basis: { position: h.p, rotation: h.d } }));
u.spawn_debris.spawn_loot.loot_name = id('loot_name'); u.tags = ['capital_ship', 'mem_supercapital', 'mem_hero5']; delete u.cloak_ability;
u.abilities = [{ abilities: ['oeil', 'lance', 'rempart', 'zenith'].map(id) }]; u.skin_groups = [{ skins: [ID] }];
// Boules de plasma : elles tournent lentement dans la cage. La bleue recouvre la doree (un peu plus grande) des que le marqueur est pose.
const piece = (n, x) => ({ mesh_alias_name: n, mesh_point: 'child.' + n, is_weapon_effects_destination: false, ...x }), tourne = { rotation_axis: [0, 1, 0], rotation_speed: .06, rotation_origin_mesh_point: 'child.' + PIECES[0], rotation_condition: 'always' }, M = id('marqueur');
u.child_meshes = [piece(PIECES[0], { ...tourne, hidden_by_unit_item: M }), piece(PIECES[1], { ...tourne, rotation_origin_mesh_point: 'child.' + PIECES[1], required_unit_item: M }), piece(PIECES[2], { hidden_by_unit_item: M }), piece(PIECES[3], { required_unit_item: M })];
create(ID, 'unit', u);

// ------------------------------------------------------------------ 7. Apparence et voix
const s = copy(entity(entity(AP, 'unit').skin_groups[0].skins[0], 'unit_skin')), e = s.skin_stages[0];
e.gui = { hud_icon: id('hud_icon'), hud_monochrome_icon: id('main_view_icon'), hud_picture: id('hud_picture'), tooltip_picture: id('tooltip_picture'), name: ID + '_name', description: ID + '_description' };
e.unit_mesh = { mesh: ID, shader: 'ship', is_shadow_blocker: true }; e.min_camera_distance = 950; Object.assign(e.main_view_icon, { icon: id('main_view_icon'), selected_icon: id('main_view_icon_selected'), sub_selected_icon: id('main_view_icon_sub_selected') });
const lien = (n, x = {}) => ({ mesh_alias_name: n, mesh_definition: { mesh: n, shader: 'ship', is_shadow_blocker: true, ...x } });
e.child_mesh_alias_bindings.map = [...e.child_mesh_alias_bindings.map.filter(a => !/plasma_heavy/.test(a.mesh_alias_name)), lien(NOM_T), lien(NOM_C), ...PIECES.map(n => lien(n, { is_shadow_blocker: false }))];
const SON = { feu: ['ability_muzzle_phase_energy_disintegrationbeam'], boucle: ['ability_loop_phase_energy_disintegrationbeam'], coque: ['weapon_impact_energy_heavy_hithull', 'weapon_impact_energy_heavy_hithull_01', 'weapon_impact_energy_heavy_hithull_02'], bouclier: ['weapon_impact_generic_heavy_hitshields', 'weapon_impact_generic_heavy_hitshields_01', 'weapon_impact_generic_heavy_hitshields_02', 'weapon_impact_generic_heavy_hitshields_03'] };
const son = alias => { for (const n of [AP, 'goauld_capital_ra', 'goauld_titan_baal', 'goauld_titan_anubis', 'advent_battle_capital_ship', 'advent_guardian_cruiser']) { const k = o.exists(n, 'unit_skin') && entity(n, 'unit_skin').skin_stages[0].effects.effect_alias_bindings?.find(a => a.alias_name === alias); if (k?.alias_binding.sounds) return k.alias_binding.sounds; } return null; };
const alias = (n, x, sounds) => ({ alias_name: id(n), alias_binding: { ...x, ...sounds && { sounds } } }), P = (n, eff, sounds) => alias(n, { particle_effect: id(eff) }, sounds);
const bouclierOn = son('advent_guardian_cruiser_shield_projection_buff_on_target_large') || son('goauld_capital_apophis_godly_might_buff_start'), puissance = son('goauld_capital_apophis_godly_might_buff_start') || son('goauld_capital_apophis_fleet_beacon_activate');
e.effects.effect_alias_bindings = [...e.effects.effect_alias_bindings.filter(a => !/^goauld_capital_apophis_|plasma_bomb/.test(a.alias_name)), P('rayon_muzzle', 'rayon_depart', son('ori_super_beam_muzzle') || ['weapon_techsupportmissilelight_muzzle']), alias('rayon_beam', { beam: id('rayon') }), P('rayon_hit_hull', 'rayon_impact', SON.coque), P('rayon_hit_shield', 'rayon_impact', SON.bouclier),
  alias('lance_beam', { beam: id('lance') }), alias('lance_charge', {}, SON.feu), P('lance_muzzle', 'lance_depart', SON.boucle), P('lance_impact', 'rayon_impact', SON.coque), P('bascule_or', 'bascule_or', puissance), P('bascule_bleu', 'bascule_bleu', bouclierOn), P('dome', 'dome'), P('rempart_onde', 'bascule_bleu', bouclierOn), P('zenith_or', 'zenith_or', son('advent_battle_capital_ship_detonate_antimatter_hit') || SON.coque), P('zenith_bleu', 'zenith_bleu', bouclierOn)];
// Bulle de bouclier ajustee a la coque : faite par scripts/boucliers/build.cjs, a relancer apres un changement de forme.
if (fs.existsSync(path.join(base, 'effects', `sgr_bouclier_${ID}.shield_effect`))) e.effects.shield_effect = 'sgr_bouclier_' + ID;
// Voix : seulement celles du vaisseau amiral Goa'uld, pas celles d'Apophis.
const V = q => Array.isArray(q) ? q.filter(x => !/apophis/i.test(x)) : q; const vider = q => { for (const k in q) { if (Array.isArray(q[k])) { q[k] = V(q[k]); assert(q[k].length, 'voix vide ' + k); } else if (q[k] && typeof q[k] === 'object') vider(q[k]); } }; vider(e.sounds.dialogue);
create(ID, 'unit_skin', s);

// ------------------------------------------------------------------ 8. Recherche : palier 4, a la suite du vaisseau d'Apophis
translate(id('recherche_name'), 'L’Œil d’Horus', 'The Eye of Horus'); translate(id('recherche_name_uppercase'), 'L’ŒIL D’HORUS', 'THE EYE OF HORUS');
translate(id('recherche_description'), 'Débloque\n• Vaisseau-mère d’Héru’ur (super-capital, un seul exemplaire)\n\nLes prêtres de Ra enferment un soleil dans une cage d’or. Son éclat brûle les flottes ennemies ; son ombre bleue protège celles du dieu faucon.', 'Unlocks\n• Heru’ur’s Mothership (super-capital, only one)\n\nThe priests of Ra lock a sun inside a golden cage. Its glare burns enemy fleets; its blue shadow shelters those of the falcon god.');
const RA = 'goauld_research_unlock_ship_supercapital_apophis'; assert(RACES.every(r => !entity(r, 'player').research.research_subjects.some(x => { const q = o.exists(x, 'research_subject') && entity(x, 'research_subject'); return q && q.domain === 'military' && q.field === 'military_engineering' && String(q.field_coord) === '6,10' && x !== id('recherche'); })), 'case de recherche prise');
create(id('recherche'), 'research_subject', { version: 0, domain: 'military', tier: 3, field: 'military_engineering', field_coord: [6, 10], research_time: 290, price: { credits: 2300, metal: 450, crystal: 550 }, exotic_price: [{ exotic_type: 'offense', count: 1 }], prerequisites: [[RA]],
  buff_providers: [{ scope: 'all_owned_units', all_owned_units_target_filter: { unit_types: ['capital_ship'], ownerships: ['self'], constraints: [{ constraint_type: 'has_definition', unit_definition: ID }] }, action_data_source: 'sgr_mutation_is_supercapital', buff: 'sgr_mutation_is_supercapital' }],
  name: id('recherche_name'), name_uppercase: id('recherche_name_uppercase'), description: id('recherche_description'), hud_icon: id('hud_icon'), tooltip_picture: id('tooltip_picture') });

// ------------------------------------------------------------------ 9. Factions : un Heru'ur ET un Apophis
const apres = (a, x, ref) => { if (!a.includes(x)) a.splice(a.indexOf(ref) + 1, 0, x); };
revise(AP, 'unit', q => { if (!q.tags.includes('mem_limited1')) q.tags.push('mem_limited1'); });
for (const r of RACES) revise(r, 'player', p => {
  for (const k of ['buildable_units', 'faction_buildable_units']) { assert(p[k].includes(AP), r + ' ' + k); apres(p[k], ID, AP); }
  const g = p.unit_limits.global, borne = (tag, n) => { const q = g.find(t => t.tag === tag); if (q) q.unit_limit = n; else g.push({ tag, unit_limit: n }); }; borne('mem_supercapital', 2); borne('mem_hero5', 1); borne('mem_limited1', 1);
  p.unit_build_groups.find(q => q.id === 'mem_supercapital').column_count = 2; apres(p.research.research_subjects, id('recherche'), RA); apres(p.ai.research_priorities, id('recherche'), 'goauld_research_unlock_orbital_factory_exotic');
});
