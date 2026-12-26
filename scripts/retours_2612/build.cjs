// node scripts/retours_2612/build.cjs [--write] : retours de partie et correctifs du 26/12/2026. A lancer apres retours_2512. Rejouable.
'use strict';
const o = require('../research_effects/overlay.cjs'), { fs, path, base, assert, entity, revise, create } = o, X = require('../audit_complet/mesh.cjs');

// 1. La base Hades ne construit des vaisseaux qu'avec son module « Chantier Orbital Avance ». La condition manquait depuis la premiere version du mod ;
//    meme mecanisme que les bases des Anciens, des Asurans et des Ori.
const DROIT = 'mobile_unit_factory_enabled'; assert.equal(entity('asurans_starbase_gaia', 'unit').unit_factory.required_mutation, DROIT);
revise('tauri_starbase_hades', 'unit', u => { u.unit_factory.required_mutation = DROIT; });
revise('tauri_sb_mobile_shipyard', 'unit_item', i => { i.unit_mutations = [DROIT]; i.ability_gui_action = 'toggle_unit_factory_window'; });

// 2. Conversion Korolev : une piece visible (nom, tricolore, postes de rearmement) s'ajoute a la coque du BC-304 des l'achat du module.
//    Le modele de la coque est partage avec le Dedale et le Sun Tzu : il ne recoit qu'un point d'accroche, sans effet pour eux. Effet du module : scripts/ajouts_2312/tauri.cjs, partie 02.
const PIECE = 'sgr98_bc304_korolev', POINT = 'child.' + PIECE, MODULE = 'sgr94_korolev', EXPORT = path.join(__dirname, '../modeles_3d/korolev/export'), brut = new Map();
if (fs.existsSync(path.join(EXPORT, 'meshes', PIECE + '.mesh'))) {
  revise('tauri_bc304', 'unit', u => { u.child_meshes ??= []; if (!u.child_meshes.some(c => c.mesh_alias_name === PIECE)) u.child_meshes.push({ mesh_alias_name: PIECE, mesh_point: POINT, is_weapon_effects_destination: true, required_unit_item: MODULE }); });
  revise(entity('tauri_bc304', 'unit').skin_groups[0].skins[0], 'unit_skin', k => { for (const e of k.skin_stages) { const m = ((e.child_mesh_alias_bindings ??= {}).map ??= []); if (!m.some(c => c.mesh_alias_name === PIECE)) m.push({ mesh_alias_name: PIECE, mesh_definition: { mesh: PIECE, shader: 'ship', is_shadow_blocker: true } }); } });
  const coque = entity(entity('tauri_bc304', 'unit').skin_groups[0].skins[0], 'unit_skin').skin_stages[0].unit_mesh.mesh, m = X.open(path.join(base, 'meshes', coque + '.mesh')); if (!m.points.some(p => p.name === POINT)) { X.put(m, POINT, [0, 0, 0]); brut.set('meshes/' + coque + '.mesh', X.bytes(m)); }
  for (const d of ['meshes', 'textures', 'mesh_materials']) for (const g of fs.readdirSync(path.join(EXPORT, d))) if (g.startsWith(PIECE)) { const v = fs.readFileSync(path.join(EXPORT, d, g)), c = path.join(base, d, g); if (!fs.existsSync(c) || !fs.readFileSync(c).equals(v)) brut.set(d + '/' + g, v); }
} else console.log('piece Korolev pas encore exportee');

// 3. Titans d'Anubis et de Ba'al : l'interface n'affiche que 4 capacites par vaisseau.
//    Leur 5e capacite active (Brouillage local des Portes, Doublure de Ba'al) passe en module exclusif de Titan (ship_component), comme le bouclier retributif d'Anubis ou le champ d'inertie de Ba'al.
const TITANS_MODULES = [
  {
    unit: 'goauld_titan_anubis', player: 'sgr_goauld', ability: 'sgr94_anubis_jam', tag: 'mem_hero1',
    prereq: 'goauld_research_unlock_ship_titan_anubis',
    item: { hud_icon: 'goauld_titan_anubis_hud_icon', tooltip_picture: 'goauld_titan_anubis_tooltip_picture' }
  },
  {
    unit: 'goauld_titan_baal', player: 'sgr_goauld_baal', ability: 'sgr90_baal_double', tag: 'mem_hero2',
    prereq: 'goauld_research_unlock_ship_titan_baal',
    item: { hud_icon: 'trader_scout_corvette_scout_ability_hud_icon', tooltip_icon: 'trader_scout_corvette_scout_ability_hud_icon' },
    rankIndex: 3 // rang 4 sur 5 (12 s, -27 % degats, -24 % charge hyperspatiale) pour un module a rang unique
  }
];
for (const t of TITANS_MODULES) {
  revise(t.unit, 'unit', u => {
    for (const g of u.abilities || []) g.abilities = (g.abilities || []).filter(a => a !== t.ability);
    u.item_builds ??= [];
    if (!u.item_builds.some(g => g.build_group?.includes(t.ability))) u.item_builds.push({ weight: 8, build_group: [t.ability] });
  });
  revise(t.ability, 'ability', a => {
    a.level_source = 'unit_item';
    delete a.min_required_unit_levels;
  });
  if (t.rankIndex !== undefined) {
    revise(t.ability, 'action_data_source', d => {
      if (d.level_count > 1) {
        d.level_count = 1;
        for (const av of d.action_values || []) {
          if (av.action_value?.values?.length > 1) av.action_value.values = [av.action_value.values[t.rankIndex]];
          if (av.action_value?.ratio?.ratio_values?.length > 1) av.action_value.ratio.ratio_values = [av.action_value.ratio.ratio_values[t.rankIndex]];
        }
      }
    });
  }
  const spec = {
    version: 0, item_type: 'ship_component', ...t.item,
    name: t.ability + '_name', description: t.ability + '_description',
    build_time: 30, price: { credits: 600, metal: 120, crystal: 180 },
    required_unit_tags: [t.tag], build_prerequisites: [[t.prereq]],
    max_count_on_unit: 1, build_group_id: 'utility', ability: t.ability
  };
  if (o.exists(t.ability, 'unit_item')) revise(t.ability, 'unit_item', () => spec);
  else create(t.ability, 'unit_item', spec);
  revise(t.player, 'player', p => {
    p.ship_components ??= [];
    if (!p.ship_components.includes(t.ability)) p.ship_components.push(t.ability);
  });
}

// 4. Branches de recherche sans cle « picture » (21 avertissements dans le journal dev sur Tau'ri, Ori et Asurans).
const IMAGES_BRANCHES = {
  sgr_tauri: {
    civilian_colonization: 'trader_research_field_picture_civilian_annexation',
    civilian_logistics: 'trader_research_field_picture_civilian_industry',
    civilian_subspace: 'trader_research_field_picture_civilian_policy',
    military_engineering: 'trader_research_field_picture_military_engineering',
    military_armament: 'trader_research_field_picture_military_armament',
    military_energy: 'trader_research_field_picture_military_experimental',
    military_logistics: 'trader_research_field_picture_military_mobilization'
  },
  sgr_ori: {
    civilian_annexation: 'advent_research_field_picture_civilian_evangelism',
    civilian_industry: 'advent_research_field_picture_civilian_material',
    civilian_policy: 'advent_research_field_picture_civilian_reclamation',
    military_engineering: 'advent_research_field_picture_military_ascension',
    military_armament: 'advent_research_field_picture_military_protection',
    military_energy: 'advent_research_field_picture_military_energy',
    military_mobilization: 'trader_research_field_picture_military_mobilization'
  },
  sgr_asurans: {
    civilian_annexation: 'trader_research_field_picture_civilian_annexation',
    civilian_industry: 'trader_research_field_picture_civilian_industry',
    civilian_policy: 'trader_research_field_picture_civilian_policy',
    military_engineering: 'trader_research_field_picture_military_engineering',
    military_armament: 'trader_research_field_picture_military_armament',
    military_energy: 'trader_research_field_picture_military_experimental',
    military_mobilization: 'trader_research_field_picture_military_mobilization'
  }
};
for (const [pid, map] of Object.entries(IMAGES_BRANCHES)) {
  revise(pid, 'player', p => {
    for (const dom of Object.values(p.research?.research_domains || {})) {
      for (const rf of dom.research_fields || []) if (!rf.picture && map[rf.id]) rf.picture = map[rf.id];
    }
  });
}

const files = o.changes(); for (const [k, v] of brut) files.set(k, v); console.log(files.size + ' fichiers'); for (const k of files.keys()) console.log('  ', k);
if (process.argv.includes('--write') && files.size) console.log('Sauvegarde', o.write(files, 'retours2612'));
