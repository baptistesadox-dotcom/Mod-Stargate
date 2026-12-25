// node scripts/audit_complet/build.cjs [--write] : corrections de donnees de l'audit complet. A lancer en dernier, apres modeles.cjs --write.
'use strict';
const o = require('../research_effects/overlay.cjs'), { fs, path, base, assert, layers, entity, exists, revise, translate, phrases, parse, known } = o, X = require('./mesh.cjs');
const points = require('./points.json'), R = x => Math.round(x * 100) / 100, own = ext => fs.readdirSync(path.join(base, 'entities')).filter(f => f.endsWith('.' + ext)).map(f => f.slice(0, -ext.length - 1));
const stage = id => entity(entity(id, 'unit').skin_groups[0].skins[0], 'unit_skin').skin_stages[0], meshFile = n => layers.map(l => path.join(l, 'meshes', n + '.mesh')).find(fs.existsSync);
const files = new Map(), log = {};

// 1. Zones de selection et de tir : celles du modele. Les Ruches gardent leur rayon, choisi par Stargate Races 2.
const HIVES = new Set(['wraith_capital_hiveship', 'wraith_capital_hiveship_kamikaze', 'wraith_cruiser_todd_hive', 'wraith_titan_superhive']);
log.zones = [];
for (const id of [...own('unit'), 'wraith_orbital_factory_frigate']) { const u = entity(id, 'unit'), b = u.spatial?.box; if (!b || !u.skin_groups?.length || HIVES.has(id)) continue; const file = meshFile(stage(id).unit_mesh?.mesh || ''); if (!file) continue; const m = X.open(file);
  const near = [0, 1, 2].every(k => Math.abs(b.center[k] - m.center[k]) < Math.max(4, .15 * m.r) && b.extents[k] > m.half[k] * .75 && b.extents[k] < Math.max(m.half[k] * 1.6, m.half[k] + .15 * m.r)), rr = u.spatial.radius / m.r; if (near && rr > .8 && rr < 1.25) continue;
  revise(id, 'unit', v => { const s = v.spatial, old = s.radius; s.box = { ...s.box, center: m.center.map(R), extents: m.half.map(R) }; if (Math.abs(rr - 1) > .05) { s.radius = R(m.r); if (v.build?.build_radius) v.build.build_radius = R(Math.max(.95, Math.min(1.1, v.build.build_radius / old)) * m.r); } });
  log.zones.push(id); }
// Regle du moteur : le rayon de construction couvre toute la zone, sinon erreur au chargement.
log.rayons = [];
for (const id of [...own('unit'), 'wraith_orbital_factory_frigate']) { const u = entity(id, 'unit'), b = u.spatial?.box; if (!u.build?.build_radius || !b) continue; const need = Math.hypot(Math.abs(b.center[0]) + b.extents[0], Math.abs(b.center[2]) + b.extents[2]); if (u.build.build_radius >= need) continue; revise(id, 'unit', v => { v.build.build_radius = R(need + 1); }); log.rayons.push(id); }

// 2. Canons sur la coque.
const guns = (id, mesh) => revise(id, 'unit', u => { const L = points.bouches[mesh]; assert.equal(L.length, u.weapons.weapons.length, id); u.weapons.weapons.forEach((w, i) => { w.mesh_point = L[i].point; w.weapon_position = L[i].p; w.non_turret_muzzle_positions = [L[i].p]; }); });
for (const id of ['tauri_cruiser_hermes', 'ancients_cruiser_legatus', 'ancients_orbital_lagrangian']) guns(id, id);
const hades = X.open(path.join(base, 'meshes/tauri_starbase.mesh')).points.filter(p => p.name === 'weapon.0.front').map(p => p.p.map(R));
revise('tauri_starbase_hades', 'unit', u => { for (const w of u.weapons.weapons) if (w.mesh_point === 'weapon.0.front') { const s = w.weapon_position[0] > 0 ? 1 : -1, [near, far] = [hades.filter(p => p[0] * s > 0), hades.filter(p => p[0] * s < 0)]; const M = [near[0], near[2], far[1]]; w.non_turret_muzzle_positions = M; w.weapon_position = [0, 1, 2].map(k => R(M.reduce((a, p) => a + p[k], 0) / 3)); } });

// 3. Presentation tau'ri : les quatre defenses retirees n'y sont plus.
const page = 'gui/front_end/faction_picker_pages.manifest', P = parse(fs.readFileSync(path.join(base, page), 'utf8')), gone = ['tauri_orbital_defense_railgun', 'tauri_orbital_mine', 'tauri_orbital_turret_missile', 'tauri_orbital_turret_plasma'];
for (const s of P.unit_sections) s.unit_ids = s.unit_ids.filter(u => !gone.includes(u)); o.pending.set(page, P);

// 4. Textes.
log.titres = [];
revise('ancients_research_planet_shroud_mitigation_0', 'research_subject', r => { r.name_uppercase = 'ancients_research_planet_shroud_mitigation_0_uppercase'; }); // pointait vers le titre de la recherche II
for (const id of own('research_subject')) { const r = entity(id, 'research_subject'); if (!/_research_max_supply_\d$|ancients_research_planet_shroud_mitigation_\d$/.test(id)) continue; const [fr, en] = phrases.map(p => p[r.name]); if (!fr || !r.name_uppercase) continue; const F = fr.toLocaleUpperCase('fr'), N = en.toUpperCase(); if (phrases[0][r.name_uppercase] !== F || phrases[1][r.name_uppercase] !== N) { translate(r.name_uppercase, F, N); log.titres.push(id); } }
const swap = (key, fr, en) => { const now = phrases.map(p => p[key]); assert(now[0] && now[1], key); translate(key, now[0].replace(...fr), now[1].replace(...en)); };
swap('sgr_asurans_faction_description', ['143 recherches', entity('sgr_asurans', 'player').research.research_subjects.length + ' recherches'], ['143 technologies', entity('sgr_asurans', 'player').research.research_subjects.length + ' technologies']);
swap('asurans_replicator_beliskner_description', ['frappe à 8 400 m au faisceau', 'frappe à 8 400 m au canon à blocs'], ['fires 8,400-range beams', 'fires block cannons at 8,400 range']);
swap('asurans_replicator_station_description', ['tirant au faisceau à 8 400 m', 'tirant au canon à blocs à 8 400 m'], ['firing 8,400-range beams', 'firing block cannons at 8,400 range']);
const terms = { sgr_npc_aschen_civilian_evaluator: 'Request an Aschen agent who can be deployed to one of your planets to assess and improve its organization and management.', sgr_npc_aschen_alliance: 'File a request for your empire to join the Aschen Confederation, allowing a cease-fire and more advanced interactions.', sgr_npc_asuran_gate_satellite: 'Your diplomats convince the Asurans that a chosen target is a mutual threat, prompting a single siege assault against that planet.' };
for (const id in terms) swap('sgr86_terms_' + id, [/$^/, ''], [new RegExp('(^|\\n)' + id + '(?=\\n|$)'), '$1' + terms[id]]);

// 5. Bombardement d'Apophis : vrai nom des points du modele.
for (const id of ['goauld_capital_apophis_bombard_fleet_on_target_0', 'goauld_capital_apophis_bombard_fleet_on_target_1']) revise(id, 'buff', b => JSON.parse(JSON.stringify(b).replace(/"weapon\.plasma_bomb\.([01])"/g, '"weapon.plasma_bomb_$1"')));

// 6. Moteurs : la lueur du BC-304, a la taille de chaque tuyere (13,5 unites pour l'original).
const E = n => path.join(base, 'effects', n + '.particle_effect'), A = parse(fs.readFileSync(E('sgr_bc304_exhaust_main'), 'utf8')), B = parse(fs.readFileSync(E('sgr_bc304_exhaust_main_hammond'), 'utf8'));
const scale = (a, b, k) => typeof a === 'number' ? (a === b ? a : Math.round(a * k * 1e4) / 1e4) : Array.isArray(a) ? a.map((x, i) => scale(x, b[i], k)) : a && typeof a === 'object' ? Object.fromEntries(Object.entries(a).map(([q, x]) => [q, scale(x, b[q], k)])) : a;
const glow = d => { const n = 'sgr_tauri_exhaust_' + String(d).padStart(2, '0'); files.set('effects/' + n + '.particle_effect', JSON.stringify(scale(A, B, d / 13.5), null, 2) + '\n'); return n; };
for (const id in points.moteurs) revise(entity(id, 'unit').skin_groups[0].skins[0], 'unit_skin', s => { for (const st of s.skin_stages) (st.effects ??= {}).exhaust_effects = { ...st.effects.exhaust_effects, particle_effects: points.moteurs[id].map(p => ({ mesh_point: p.point, particle_effect: glow(p.d) })) }; });

// 7. Pilotage depuis la planete, comme les autres bases et ports.
for (const id of ['tauri_midway_station', 'tauri_starbase_hades', 'asgard_starbase']) revise(id, 'unit', u => { u.user_interface = { can_be_controlled_by_selected_planet: true, ...u.user_interface }; });

// 8. Objets des croiseurs lourds (choix du 23/12) : 8 objets asurans de plus, et le croiseur E2PZ wraith devient croiseur lourd.
for (const x of ['nanite_dispenser', 'replicator_block_plating', 'modular_shields', 'drone_overloader', 'beam_condenser', 'quantum_core', 'subspace_thrusters', 'point_defense_matrix']) revise('asurans_item_' + x, 'unit_item', i => { if (!i.required_unit_tags.includes('mem_superheavy_cruiser')) i.required_unit_tags.push('mem_superheavy_cruiser'); });
revise('wraith_cruiser_e2pz_heavy', 'unit', u => { if (!u.tags.includes('mem_superheavy_cruiser')) u.tags.push('mem_superheavy_cruiser'); });
// L'IA s'en sert aussi ; le wraith reprend les choix du croiseur de bataille wraith ; les objets interdits sont retires juste apres.
const builds = (id, from) => revise(id, 'unit', u => { const have = new Set((u.item_builds || []).flatMap(g => g.build_group)); u.item_builds = [...(u.item_builds || []), ...(entity(from, 'unit').item_builds || []).filter(g => !g.build_group.some(x => have.has(x))).map(g => structuredClone(g))]; });
for (const id of ['asurans_battlecruiser', 'asurans_adamas', 'asurans_aurora', 'asurans_aurora_oberoth']) revise(id, 'unit', u => { const have = new Set(u.item_builds.flatMap(g => g.build_group)); for (const g of [{ weight: 8, build_group: ['asurans_item_modular_shields', 'asurans_item_replicator_block_plating'] }, { weight: 6, build_group: ['asurans_item_drone_overloader', 'asurans_item_beam_condenser'] }]) if (!g.build_group.some(x => have.has(x))) u.item_builds.push(g); });
builds('wraith_cruiser_e2pz_heavy', 'wraith_cruiser_battlecruiser');

// 9. IA : objets impossibles a poser, et arme de reference absente du vaisseau.
const same = (a, b) => JSON.stringify([...(a || [])].sort()) === JSON.stringify([...(b || [])].sort()); log.ia = []; log.cibles = [];
for (const id of own('unit')) { const u = entity(id, 'unit'), tags = new Set(u.tags || []);
  const bad = x => { const i = exists(x, 'unit_item') && entity(x, 'unit_item'); return i && i.required_unit_tags && !i.required_unit_tags.some(t => tags.has(t)); };
  if (u.item_builds?.some(g => g.build_group.some(bad))) { log.ia.push(id); revise(id, 'unit', v => { v.item_builds = v.item_builds.map(g => ({ ...g, build_group: g.build_group.filter(x => !bad(x)) })).filter(g => g.build_group.length); if (!v.item_builds.length) delete v.item_builds; }); }
  const ref = u.ai?.attack_target_type_groups_matching_weapon, W = [...new Set((u.weapons?.weapons || []).map(w => w.weapon))]; if (!ref || W.includes(ref) || !W.length) continue;
  const dps = w => { const x = entity(w, 'weapon'); return x.tags?.includes('planet_bombing') || x.weapon_type === 'planet_bombing' || !x.attack_target_type_groups ? -1 : (x.damage || 0) / (x.cooldown_duration || 1) * (x.tags?.includes('point_defense') ? 1e-3 : 1); };
  const sum = w => dps(w) * u.weapons.weapons.filter(x => x.weapon === w && !x.required_unit_item).length, L = W.filter(w => sum(w) > 0).sort((a, b) => sum(b) - sum(a)); if (!L.length) continue; const pick = L.find(w => same(entity(w, 'weapon').attack_target_type_groups, u.ai.attack_target_type_groups)) || L[0];
  log.cibles.push(id + (same(entity(pick, 'weapon').attack_target_type_groups, u.ai.attack_target_type_groups) ? '' : ' *' + pick + ' ' + u.ai.attack_target_type_groups + ' -> ' + entity(pick, 'weapon').attack_target_type_groups)); revise(id, 'unit', v => { v.ai.attack_target_type_groups_matching_weapon = pick; v.ai.attack_target_type_groups = structuredClone(entity(pick, 'weapon').attack_target_type_groups); }); }

// 10. Barre d'energie sans aucune capacite pour la depenser.
for (const id of ['asurans_starbase_gaia', 'ori_starbase', 'sgr87_aux_ori_cruiser_templar']) revise(id, 'unit', u => { assert(!u.abilities?.some(g => g.abilities?.length), id); delete u.antimatter; });

// 11. Attaches vers des emetteurs qui n'existent pas.
for (const n of fs.readdirSync(path.join(base, 'effects')).filter(f => /^sgr86_(forge|lab)_.*\.particle_effect$/.test(f))) { const k = 'effects/' + n, j = parse(fs.readFileSync(path.join(base, k), 'utf8')), ids = new Set(j.emitters.map(e => e.id)); j.emitter_to_node_attachments = j.emitter_to_node_attachments.filter(a => ids.has(a.attacher_id)); o.pending.set(k, j); }

// 12. Mouvements tau'ri (choix du 23/12) : ils avaient ceux des Asgard. Eclaireur et Morphee inchanges.
const ALLURE = { frigate: [900, 45], cruiser: [800, 38], capital_ship: [900, 28], titan: [null, 18] }, T = entity('sgr_tauri', 'player');
for (const id of new Set([...T.buildable_units, ...(T.faction_buildable_units || [])])) { const m = ALLURE[entity(id, 'unit').build.build_kind]; if (!m) continue; revise(id, 'unit', u => { if (m[0]) u.physics.max_linear_speed = m[0]; u.physics.max_angular_speed = id === 'tauri_titan_sol' ? 14 : m[1]; }); }

// 13. Version.
const META = '.mod_meta_data', VERSION = '8.10.0', meta = parse(fs.readFileSync(path.join(base, META), 'utf8')); for (const k of ['display_name', 'display_version', 'short_description']) meta[k] = meta[k].replace(/\d+\.\d+\.\d+(?=\]| \||$)/, VERSION); o.pending.set(META, meta);

const c = o.changes(); for (const [k, v] of files) { const f = path.join(base, k); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== v) c.set(k, v); }
console.log(c.size, 'fichiers a changer'); console.log('zones', log.zones.length, '| rayons', log.rayons.length, '| titres', log.titres.length, '| IA objets', log.ia.join(', '), '| IA cibles', log.cibles.length, log.cibles.filter(x => /\*/.test(x)).join(', '));
if (process.argv.includes('--liste')) console.log([...c.keys()].join('\n'));
if (process.argv.includes('--write')) console.log('sauvegarde', o.write(c, 'audit'));
