// node scripts/retours_2212/build.cjs [--write]
// Retours de jeu du 22/12/2026 : plantage des Nakai, tirs tau'ri, structures orbitales, Lagrange, faveurs des Ori, recherches asuranes.
// A lancer apres ship_abilities et tauri_rework, avant research_effects. Rejouable : une deuxieme passe ne change rien.
'use strict';
const o = require('../research_effects/overlay.cjs'), { assert, entity, exists, revise, create, translate, known, phrases } = o;
const HD = require('./coques.json'); // vaisseau -> modele net

// 1. Plantage au lancement : une tourelle dont le modele n'est pas declare dans l'apparence fait planter le moteur.
const donor = entity('goauld_capital_carrier', 'unit_skin').skin_stages[0].child_mesh_alias_bindings.map;
for (const id of ['npc_berserker_command', 'npc_mercenary_assassin']) revise(id, 'unit_skin', s => {
  const need = new Set(entity(id, 'unit').weapons.weapons.flatMap(w => { const t = entity(w.weapon, 'weapon').turret; return !t ? [] : [t.biaxial_base_mesh, t.biaxial_barrel_mesh, t.gimbal_mesh].filter(Boolean); }));
  for (const st of s.skin_stages) { const map = (st.child_mesh_alias_bindings ??= { map: [] }).map;
    for (const m of need) if (!map.some(a => a.mesh_alias_name === m)) { const a = donor.find(a => a.mesh_alias_name === m); assert(a, m); map.push(structuredClone(a)); } }
});

// 2. Sans ce reglage, une arme tire par toutes ses bouches a la fois : 53 tirs par seconde sur un BC-304 au lieu de 9.
const tauri = entity('sgr_tauri', 'player');
// Memes reglages pour les Ori et les vaisseaux asurans ou neutres ajoutes par le mod. Les salves de Stargate Races 2 (faisceaux de l'Aurora, Valhalla...) sont voulues : on n'y touche pas.
const SOLO = ['asurans_gate_satellite_beam', 'asurans_replicator_pulse', 'asurans_pulse_pd', 'asurans_drone', 'asurans_titan_epheus_beam', 'asurans_starbase_gaia_beam', 'asurans_starbase_gaia_drone', 'asurans_starbase_gaia_pulse', 'ancients_drone', 'npc_nakai_plasma_lance'];
const guns = new Set([...[...known.keys()].filter(f => /^(tauri_|sgr_eaw_tauri_|ori_|sgr_eaw_ori_).*\.weapon$/.test(f)).map(f => f.slice(0, -7)), ...SOLO]);
for (const id of guns) if (!entity(id, 'weapon').effects?.muzzle_picking_behavior) revise(id, 'weapon', w => { (w.effects ??= {}).muzzle_picking_behavior = 'sequential'; });

const variant = (id, from, change) => create(id, 'weapon', (w => (change(w), w))(structuredClone(entity(from, 'weapon'))));
const arms = (id, pick) => revise(id, 'unit', u => { u.weapons.weapons = pick(u.weapons.weapons, u); let k = 0; u.weapons.weapons.forEach((w, i) => { if (entity(w.weapon, 'weapon').range > entity(u.weapons.weapons[k].weapon, 'weapon').range) k = i; }); u.weapons.max_range_weapon_index = k; });
const beam = w => /beam/.test(w.weapon);

// Scorpion : le rayon part des deux emetteurs de proue, l'un apres l'autre. Achille : un seul rayon, deux fois plus puissant.
arms('tauri_capital_scorpion', l => l.map(w => beam(w) ? { ...w, weapon_position: [0, -8.42, 221.5], non_turret_muzzle_positions: [[-38.92, -8.42, 221.74], [38.93, -8.42, 221.32]] } : w));
variant('tauri_achilles_plasma_beam', 'tauri_capital_plasma_beam', w => { w.damage = 1470; });
arms('tauri_capital_achilles', l => { let n = 0; return l.filter(w => !beam(w) || !n++).map(w => beam(w) ? { ...w, weapon: 'tauri_achilles_plasma_beam', weapon_position: [0, -5.09, 201.45], non_turret_muzzle_positions: [[-37.8, -5.09, 201.45], [37.8, -5.09, 201.45]] } : w); });

// 3. Structures orbitales tau'ri.
const GONE = ['tauri_orbital_mine', 'tauri_orbital_turret_missile', 'tauri_orbital_turret_plasma', 'tauri_orbital_defense_railgun'], FLAK = 'tauri_orbital_turret_heavy';
const swap = v => Array.isArray(v) ? v.map(swap).filter((x, i, a) => x !== FLAK || a.indexOf(x) === i) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v === 'tauri_orbital_defense_railgun' ? FLAK : v;
revise('sgr_tauri', 'player', p => { p.structures = p.structures.filter(s => !GONE.includes(s)); p.ai = swap(p.ai); assert(!GONE.some(g => JSON.stringify(p).includes('"' + g + '"'))); });
revise('advanced_start_mode', 'start_mode', swap);
revise(FLAK, 'unit', u => { delete u.build.prerequisites; });
variant('tauri_ag3_plasma_beam', 'tauri_asgard_plasma_beam', w => { w.damage = 1100; });
arms('tauri_orbital_heavy_defense', l => l.filter(beam).map(w => ({ ...w, weapon: 'tauri_ag3_plasma_beam' })));
revise('tauri_midway_station', 'unit', u => { delete u.weapons; delete u.attack; const port = entity('tauri_orbital_trade_port', 'unit').trade_port; u.trade_port = { ...structuredClone(port), max_trade_ship_count: 4 }; });

// 4. Defenses ori.
arms('ori_orbital_defense_flame', (l, u) => {
  u.build.price = { credits: 600, metal: 140, crystal: 190 };
  const model = l.find(w => w.weapon === 'ori_pulse_pd'), at = [[0, 0, 200], [200, 0, 0], [-200, 0, 0], [0, 0, -200], [0, 110, 140], [140, 110, 0], [-140, 110, 0], [0, 110, -140]];
  return at.map(p => ({ ...structuredClone(model), weapon_position: p, non_turret_muzzle_positions: [p] })); });
arms('ori_defense_satellite', l => l.filter(beam));

// 5. Satellites de Lagrange : un tir rare, tres puissant, qui couvre tout le puits gravitationnel.
const lance = (w, damage, penetration, beam_duration) => { Object.assign(w, { damage, penetration, range: 30000, cooldown_duration: 75 }); w.firing.beam_duration = beam_duration; };
revise('ancients_lagrangian_beam', 'weapon', w => lance(w, 9000, 1500, 4));
arms('ancients_orbital_lagrangian', l => { let n = 0; return l.filter(w => !beam(w) || !n++); });
variant('asurans_lagrange_beam', 'asurans_gate_satellite_beam', w => lance(w, 4500, 1200, 4));
arms('asurans_orbital_defense_beam', l => l.map(w => beam(w) ? { ...w, weapon: 'asurans_lagrange_beam' } : w));

// 6. Super-Porte : payer pour faire arriver un vaisseau deja recherche.
const FAVOR = {
  sgr93_ori_favor_mothership: { unit: 'ori_mothership', research: 'ori_research_unlock_mothership', price: [11500, 2000, 2750], wait: 360, fr: 'Faveur des Ori : Vaisseau-Mère', en: 'Favor of the Ori: Mothership',
    text: ['Les Ori récompensent votre dévotion : un Vaisseau-Mère franchit la Super-Porte en quelques secondes, sans matériaux exotiques. Demande la recherche du vaisseau et du ravitaillement libre.', 'The Ori reward your devotion: a Mothership crosses the Supergate within seconds, with no exotic materials. Requires the ship’s research and available supply.'] },
  sgr93_ori_favor_ark: { unit: 'ori_ark', research: 'ori_research_unlock_ark', price: [14500, 2450, 3450], wait: 600, fr: 'Faveur des Ori : Arche des Prêcheurs', en: 'Favor of the Ori: Ark of the Priors',
    text: ['Les Ori envoient une Arche des Prêcheurs par la Super-Porte en quelques secondes, sans matériaux exotiques. Demande la recherche du vaisseau et du ravitaillement libre. L’Arche compte dans la limite de super-capitaux.', 'The Ori send an Ark of the Priors through the Supergate within seconds, with no exotic materials. Requires the ship’s research and available supply. The Ark counts toward the supercapital limit.'] } };
for (const [id, f] of Object.entries(FAVOR)) {
  const v = (n, x) => ({ action_value_id: n, action_value: { values: [x] } }), gui = entity(f.unit, 'unit_skin').skin_stages[0].gui, supply = entity(f.unit, 'unit').build.supply_cost;
  create(id, 'action_data_source', { version: 0, level_count: 1, action_values: [v('favor_cooldown', f.wait), v('favor_credits', f.price[0]), v('favor_metal', f.price[1]), v('favor_crystal', f.price[2]), v('favor_supply', supply), v('favor_delay', 3)] });
  create(id, 'ability', { version: 0, action_data_source: id, level_source: 'research_prerequisites_per_level', level_prerequisites: [[[f.research]]],
    active_actions: { cooldown_time: 'favor_cooldown', credits_cost: 'favor_credits', metal_cost: 'favor_metal', crystal_cost: 'favor_crystal', required_available_supply: 'favor_supply',
      actions: { actions: [{ action_type: 'use_unit_operators_on_single_unit', destination_unit: { unit_type: 'current_spawner' }, operators: [{ operator_type: 'spawn_units', units: { required_units: [{ unit: f.unit, count: [1, 1] }] }, in_hyperspace: true, arrival_delay_value: 'favor_delay', owner_player: { player_type: 'unit_owner', owned_unit: { unit_type: 'current_spawner' } }, available_supply_value: 'favor_supply', constrain_available_supply_to_owner_player: true, check_research_prerequisites: true }] }] },
      auto_cast: { enabled_by_default_behavior: 'never' } },
    gui: { hud_icon: gui.hud_icon, tooltip_picture: gui.tooltip_picture, name: id + '_name', description: id + '_description', tooltip_line_groups: [{ lines: [{ rendering_type: 'single_value', label_text: 'tooltip.supply_value_label', value_id: 'favor_supply', value_color: 'positive' }, { rendering_type: 'single_value', label_text: 'tooltip.arrival_delay', value_id: 'favor_delay', value_suffix: 'seconds' }] }] } });
  translate(id + '_name', f.fr, f.en); translate(id + '_description', ...f.text);
  revise('ori_orbital_supergate', 'unit', u => { if (!u.abilities.some(a => a.abilities.includes(id))) u.abilities.push({ abilities: [id] }); });
}

// 7. Recherches asuranes : les deux cuirasses passent apres la classe Aurora.
const NEW = 'asurans_research_unlock_collective_battleships', AURORA = 'asurans_research_unlock_aurora', OLD = 'asurans_research_unlock_antaeus';
if (!exists(NEW, 'research_subject')) create(NEW, 'research_subject', { version: 0, domain: 'military', tier: 3, field: 'military_engineering', field_coord: [7, 7], research_time: 330, price: { credits: 2200, metal: 620, crystal: 580 }, exotic_price: [{ exotic_type: 'offense', count: 1 }], prerequisites: [[AURORA]], name: NEW + '_name', name_uppercase: NEW + '_name_uppercase', description: NEW + '_description', hud_icon: 'sgr93_asu_cuirasses_hud_icon', tooltip_picture: 'sgr93_asu_cuirasses_tooltip_picture' });
const title = (id, fr, en) => { translate(id + '_name', fr, en); translate(id + '_name_uppercase', fr.toLocaleUpperCase('fr'), en.toUpperCase()); };
title(NEW, 'Cuirassés du Collectif', 'Collective Battleships'); title(OLD, 'Croiseur de Bataille Asuran', 'Asuran Battlecruiser');
if (!phrases[0][NEW + '_description']) translate(NEW + '_description', 'Débloque', 'Unlocks');
revise(OLD, 'research_subject', s => { s.hud_icon = 'sgr93_asu_bataille_hud_icon'; s.tooltip_picture = 'sgr93_asu_bataille_tooltip_picture'; });
for (const id of ['asurans_capital_battleship', 'asurans_capital_antaeus']) revise(id, 'unit', u => { u.build.prerequisites = [[NEW]]; });
const after = l => { if (!Array.isArray(l)) return l && typeof l === 'object' ? Object.fromEntries(Object.entries(l).map(([k, x]) => [k, after(x)])) : l; if (l.includes(AURORA) && !l.includes(NEW)) { const c = l.slice(); c.splice(c.indexOf(AURORA) + 1, 0, NEW); return c; } return l.map(after); };
revise('sgr_asurans', 'player', p => { p.ai = after(p.ai); if (!p.research.research_subjects.includes(NEW)) p.research.research_subjects.splice(p.research.research_subjects.indexOf(AURORA) + 1, 0, NEW); });
revise('ori_research_unlock_adria_titan', 'research_subject', s => { s.hud_icon = 'sgr93_ori_adria_hud_icon'; s.tooltip_picture = 'sgr93_ori_adria_tooltip_picture'; });
revise('sgr89_ori_fleet_4', 'research_subject', s => { s.hud_icon = 'sgr93_ori_mandat_hud_icon'; s.tooltip_picture = 'sgr93_ori_mandat_tooltip_picture'; });

// 8. Coques asuranes nettes.
for (const [id, { mesh, old }] of Object.entries(HD)) revise(id, 'unit_skin', s => { for (const st of s.skin_stages) { assert([mesh, old].includes(st.unit_mesh.mesh), id + ' ' + st.unit_mesh.mesh); st.unit_mesh.mesh = mesh; } });

// 9. Textes.
translate('tauri_midway_station_description', 'Transit et commerce · Midway ouvre un couloir hyperspatial et fait circuler ses propres cargos Midas. Elle n’a ni armes ni bouclier : protégez-la avec des bastions et un dock de réparation.', 'Transit and trade · Midway opens a hyperspace lane and runs its own Midas freighters. It has no weapons or shields: protect it with bastions and a repair dock.');
translate('tauri_orbital_heavy_defense_description', 'Tir de précision · Ce bastion perce le blindage des vaisseaux lourds avec un seul rayon Asgard. Il ne peut pas viser les chasseurs ni les corvettes : ajoutez un Bastion Flak à côté.', 'Precision fire · This bastion pierces heavy ship armor with a single Asgard beam. It cannot target strikecraft or corvettes: add a Flak Bastion nearby.');
translate('ori_orbital_defense_flame_description', 'Défense anti-chasseurs · Ce pilier abat les escadrilles, les torpilles et les corvettes autour de lui avec 8 canons à impulsion. Trop faible contre les gros vaisseaux, associez-le au Satellite de Défense.', 'Anti-strikecraft defense · This spire shoots down squadrons, torpedoes and corvettes around it with 8 pulse cannons. Too weak against large ships, pair it with the Defense Satellite.');
translate('ori_defense_satellite_description', 'Satellite lourd · Ce satellite frappe les gros vaisseaux à 9 500 m avec son rayon d’Origine, derrière 6 080 points de bouclier. Il ne peut rien contre les chasseurs : ajoutez un Pilier de Flamme.', 'Heavy satellite · This satellite strikes large ships at 9,500 m with its Origin beam, behind 6,080 shield points. It is helpless against strikecraft: add a Flame Spire.');
translate('ancients_orbital_lagrangian_description', 'Artillerie de système · Le satellite de Lagrange touche un vaisseau lourd n’importe où autour de la planète, avec un tir dévastateur toutes les 75 secondes. Couvrez-le pendant la recharge.', 'System artillery · The Lagrange satellite hits a heavy ship anywhere around the planet with one devastating shot every 75 seconds. Cover it while it recharges.');
translate('asurans_orbital_defense_beam_description', 'Artillerie de système · Ce satellite léger touche un vaisseau lourd n’importe où autour de la planète, toutes les 75 secondes. Sa coque est minuscule une fois son bouclier de 2 700 points percé.', 'System artillery · This light satellite hits a heavy ship anywhere around the planet every 75 seconds. Its hull is tiny once its 2,700-point shield is pierced.');
translate('ori_orbital_supergate_description', 'Super-Porte · Elle relie vos systèmes et accorde les faveurs des Ori : payez pour faire arriver un Vaisseau-Mère ou une Arche en quelques secondes. Sans armes, fortifiez toujours son orbite.', 'Supergate · It links your systems and grants the favors of the Ori: pay to bring in a Mothership or an Ark within seconds. Unarmed, always fortify its orbit.');

translate('tooltip.supply_value_label', 'Ravitaillement', 'Supply');
const files = o.changes(); console.log(files.size + ' fichiers'); for (const k of files.keys()) if (!/weapon$/.test(k)) console.log('  ', k); console.log('  ', [...files.keys()].filter(k => /weapon$/.test(k)).length, 'armes');
if (process.argv.includes('--write') && files.size) console.log('Sauvegarde', o.write(files, 'retours'));
