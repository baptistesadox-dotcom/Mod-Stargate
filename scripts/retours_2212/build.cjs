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

// Scorpion : nouvelle coque le 23/12, armes placees par modeles_3d/scorpion. Achille : un seul rayon, deux fois plus puissant.
variant('tauri_achilles_plasma_beam', 'tauri_capital_plasma_beam', w => { w.damage = 1470; });
arms('tauri_capital_achilles', l => { let n = 0; return l.filter(w => !beam(w) || !n++).map(w => beam(w) ? { ...w, weapon: 'tauri_achilles_plasma_beam', ...(w.weapon === 'tauri_achilles_plasma_beam' ? {} : { weapon_position: [0, -5.09, 201.45], non_turret_muzzle_positions: [[-37.8, -5.09, 201.45], [37.8, -5.09, 201.45]] }) } : w); }); // deja pose : les bouches viennent du modele (modeles_3d/achille)

// 2 bis. Vie des missiles : a 1 point, chaque tir anti-missile en detruisait un et presque aucun ne touchait (jeu de base : 18 a 60, drones des Anciens : 10).
const MISSILES = { 15: ['tauri_torpedo_mark8', 'sgr_eaw_tauri_fightermissile_00', 'sgr_eaw_tauri_fightermissile_01', 'sgr_eaw_tauri_x303_missile', 'sgr_eaw_tauri_stinger'], 22: ['tauri_torpedo_mark9', 'sgr_eaw_tauri_heavybombermissile_00'], 40: ['tauri_torpedo_siege_nuke', 'sgr_eaw_tauri_horizon'], 6: ['sgr_eaw_tauri_bombermissile_00', 'sgr_eaw_tauri_bombermissile_01'] };
for (const [hp, ids] of Object.entries(MISSILES)) for (const id of ids) revise(id, 'unit', u => { for (const l of u.health.levels) l.max_hull_points = +hp; });

// 3. Structures orbitales tau'ri.
const GONE = ['tauri_orbital_mine', 'tauri_orbital_turret_missile', 'tauri_orbital_turret_plasma', 'tauri_orbital_defense_railgun'], FLAK = 'tauri_orbital_turret_heavy';
const swap = v => Array.isArray(v) ? v.map(swap).filter((x, i, a) => x !== FLAK || a.indexOf(x) === i) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v === 'tauri_orbital_defense_railgun' ? FLAK : v;
revise('sgr_tauri', 'player', p => { p.structures = p.structures.filter(s => !GONE.includes(s)); p.ai = swap(p.ai); assert(!GONE.some(g => JSON.stringify(p).includes('"' + g + '"'))); });
revise('advanced_start_mode', 'start_mode', swap);
revise(FLAK, 'unit', u => { delete u.build.prerequisites; });
variant('tauri_ag3_plasma_beam', 'tauri_asgard_plasma_beam', w => { w.damage = 1100; });
arms('tauri_orbital_heavy_defense', l => l.filter(beam).map(w => ({ ...w, weapon: 'tauri_ag3_plasma_beam' })));
revise('tauri_midway_station', 'unit', u => { delete u.weapons; delete u.attack; const port = entity('tauri_orbital_trade_port', 'unit').trade_port; u.trade_port = { ...structuredClone(port), max_trade_ship_count: 2 }; }); // une porte avant tout : le commerce revient au port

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
}
// Un seul groupe : les groupes de "abilities" sont des variantes (par joueur), le moteur n'en retient qu'un. Trois groupes = faveurs invisibles.
revise('ori_orbital_supergate', 'unit', u => { u.abilities = [{ abilities: ['sgr86_ori_gate', ...Object.keys(FAVOR)] }]; });
// Une porte seule ne mene nulle part : plus de limite d'une Super-Porte par etoile (la limite d'une par planete reste).
revise('sgr_ori', 'player', p => { p.unit_limits.star = p.unit_limits.star.filter(l => l.tag !== 'mem_structure_limited'); });
// Trajet quasi instantane vers une planete equipee d'une porte : bonus que seule la recherche des Anciens donnait.
const TRAVEL = entity('ancients_research_unlock_orbital_spacegate', 'research_subject').buff_providers.find(b => b.buff === 'sgr_ability_gate_travel_trigger'); assert(TRAVEL);
const GATES = ['ori_research_unlock_supergate', 'tauri_research_v7_midway_network'];
for (const id of GATES) revise(id, 'research_subject', s => { if (!(s.buff_providers || []).some(b => b.buff === TRAVEL.buff)) (s.buff_providers ??= []).push(structuredClone(TRAVEL)); });

// 6 bis. Port commercial tau'ri : plaque tournante de sa planete. Calque de la base de donnees d'Atlantis (bonus de planete, un seul par planete).
const HUB = 'sgr94_tauri_trade_hub', ATL = 'ancients_titan_atlantis_ancient_database', HUBS = { commerce: ['commerce_track_credit_income_rate', .15], ship_price: ['factory_unit_build_price', -.08], ship_time: ['factory_unit_build_time', -.1] };
const hubIds = Object.keys(HUBS).map(k => HUB + '_' + k), hubIcon = 'tauri_orbital_trade_port_hud_icon', hubLines = hubIds.map(id => ({ rendering_type: 'buff_planet_modifier', planet_modifier_id: id }));
create(HUB, 'action_data_source', { version: 0, level_count: 1, target_filters: [{ target_filter_id: 'hub_planet', target_filter: { unit_types: ['planet'], ownerships: ['self'] } }],
  action_values: Object.entries(HUBS).map(([k, [, v]]) => ({ action_value_id: HUB + '_' + k + '_value', action_value: { values: [v] } })),
  buff_planet_modifiers: Object.entries(HUBS).map(([k, [type]]) => ({ buff_planet_modifier_id: HUB + '_' + k, buff_planet_modifier: { modifier_type: type, value_behavior: 'scalar', value_id: HUB + '_' + k + '_value' } })) });
create(HUB, 'ability', { version: 0, action_data_source: HUB, passive_actions: { persistant_buff: HUB + '_on_self' }, gui: { hud_icon: hubIcon, tooltip_picture: entity('tauri_orbital_trade_port', 'unit_skin').skin_stages[0].gui.tooltip_picture, name: HUB + '_name', description: HUB + '_description', tooltip_line_groups: [{ header_text: 'sgr.tooltip.on_host_planet_sub_header_label', lines: hubLines }] } });
const copyBuff = (from, to, change) => create(to, 'buff', (b => (change(b), b))(structuredClone(entity(from, 'buff'))));
copyBuff(ATL + '_on_self', HUB + '_on_self', b => { delete b.unit_modifiers; delete b.gui; delete b.trigger_event_actions; const op = b.time_actions[0].action_group.actions[0].operators[0]; op.constraint.target_filter_id = 'hub_planet'; op.buff = HUB + '_on_planet'; });
copyBuff(ATL + '_on_planet', HUB + '_on_planet', b => { b.planet_modifiers = hubIds.map(id => ({ buff_planet_modifier_id: id })); b.gui = { ...b.gui, hud_icon: hubIcon, name: HUB + '_name', tooltip_line_groups: [{ lines: hubLines }] }; });
translate(HUB + '_name', 'Plaque tournante de la CIS', 'IOA Trade Hub');
translate(HUB + '_description', 'Les contrats de la CIS font tourner les chantiers de la planète : commerce renforcé, vaisseaux moins chers et construits plus vite. Un seul bonus par planète.', 'IOA contracts keep this planet’s shipyards busy: stronger commerce, cheaper and faster ships. Only one bonus per planet.');
revise('tauri_orbital_trade_port', 'unit', u => { u.abilities = [{ abilities: [HUB] }]; });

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
translate('tauri_midway_station_description', 'Transit et commerce · Midway ouvre un couloir hyperspatial et fait circuler 2 cargos Midas. Elle n’a ni armes ni bouclier : protégez-la avec des bastions et un dock de réparation.', 'Transit and trade · Midway opens a hyperspace lane and runs 2 Midas freighters. It has no weapons or shields: protect it with bastions and a repair dock.');
translate('tauri_orbital_trade_port_description', 'Plaque tournante · Le port fait circuler 3 cargos Midas et dynamise sa planète : commerce +15 %, vaisseaux 8 % moins chers et construits 10 % plus vite. Placez-le près de vos chantiers.', 'Trade hub · The port runs 3 Midas freighters and boosts its planet: +15% commerce, ships 8% cheaper and built 10% faster. Place it near your shipyards.');
translate('tauri_orbital_heavy_defense_description', 'Tir de précision · Ce bastion perce le blindage des vaisseaux lourds avec un seul rayon Asgard. Il ne peut pas viser les chasseurs ni les corvettes : ajoutez un Bastion Flak à côté.', 'Precision fire · This bastion pierces heavy ship armor with a single Asgard beam. It cannot target strikecraft or corvettes: add a Flak Bastion nearby.');
translate('ori_orbital_defense_flame_description', 'Défense anti-chasseurs · Ce pilier abat les escadrilles, les torpilles et les corvettes autour de lui avec 8 canons à impulsion. Trop faible contre les gros vaisseaux, associez-le au Satellite de Défense.', 'Anti-strikecraft defense · This spire shoots down squadrons, torpedoes and corvettes around it with 8 pulse cannons. Too weak against large ships, pair it with the Defense Satellite.');
translate('ori_defense_satellite_description', 'Satellite lourd · Ce satellite frappe les gros vaisseaux à 9 500 m avec son rayon d’Origine, derrière 6 080 points de bouclier. Il ne peut rien contre les chasseurs : ajoutez un Pilier de Flamme.', 'Heavy satellite · This satellite strikes large ships at 9,500 m with its Origin beam, behind 6,080 shield points. It is helpless against strikecraft: add a Flame Spire.');
translate('ancients_orbital_lagrangian_description', 'Artillerie de système · Le satellite de Lagrange touche un vaisseau lourd n’importe où autour de la planète, avec un tir dévastateur toutes les 75 secondes. Couvrez-le pendant la recharge.', 'System artillery · The Lagrange satellite hits a heavy ship anywhere around the planet with one devastating shot every 75 seconds. Cover it while it recharges.');
translate('asurans_orbital_defense_beam_description', 'Artillerie de système · Ce satellite léger touche un vaisseau lourd n’importe où autour de la planète, toutes les 75 secondes. Sa coque est minuscule une fois son bouclier de 2 700 points percé.', 'System artillery · This light satellite hits a heavy ship anywhere around the planet every 75 seconds. Its hull is tiny once its 2,700-point shield is pierced.');
translate('ori_orbital_supergate_description', 'Super-Porte · Elle relie vos systèmes et accorde les faveurs des Ori : payez pour faire arriver un Vaisseau-Mère ou une Arche en quelques secondes. Sans armes, fortifiez toujours son orbite.', 'Supergate · It links your systems and grants the favors of the Ori: pay to bring in a Mothership or an Ark within seconds. Unarmed, always fortify its orbit.');

translate('tooltip.supply_value_label', 'Ravitaillement', 'Supply');
const files = o.changes(); console.log(files.size + ' fichiers'); for (const k of files.keys()) if (!/weapon$/.test(k)) console.log('  ', k); console.log('  ', [...files.keys()].filter(k => /weapon$/.test(k)).length, 'armes');
if (process.argv.includes('--write') && files.size) console.log('Sauvegarde', o.write(files, 'retours'));
