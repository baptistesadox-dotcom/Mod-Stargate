// node scripts/audit_complet/check.cjs [--jeu] : verifie que les corrections de l'audit tiennent (depot, ou copie du jeu).
'use strict';
const o = require('../research_effects/overlay.cjs'), X = require('./mesh.cjs'), { fs, path, layers } = o, jeu = process.argv.includes('--jeu'), L = jeu ? [o.installed, ...layers.slice(1)] : layers;
const at = (d, f) => L.map(l => path.join(l, d, f)).find(fs.existsSync), J = (id, ext) => { const p = at('entities', id + '.' + ext); return p && o.parse(fs.readFileSync(p, 'utf8')); };
const mesh = new Map(), M = n => { if (!mesh.has(n)) { const p = at('meshes', n + '.mesh'); mesh.set(n, p ? X.open(p) : null); } return mesh.get(n); };
let n = 0; const bad = [], ok = (c, m) => { n++; if (!c) bad.push(m); }, HIVES = /^wraith_(capital_hiveship|capital_hiveship_kamikaze|cruiser_todd_hive|titan_superhive)$/;
const units = fs.readdirSync(path.join(L[0], 'entities')).filter(f => f.endsWith('.unit')).map(f => f.slice(0, -5)), P = o.parse(fs.readFileSync(path.join(L[0], 'gui/front_end/faction_picker_pages.manifest'), 'utf8'));
for (const id of units) { const u = J(id, 'unit'), skin = u.skin_groups?.[0]?.skins?.[0], st = skin && J(skin, 'unit_skin')?.skin_stages?.[0], m = st?.unit_mesh?.mesh && M(st.unit_mesh.mesh), b = u.spatial?.box; if (!m) continue;
  if (b) { ok([0, 1, 2].every(k => Math.abs(b.center[k] - m.center[k]) < Math.max(4, .15 * m.r) && b.extents[k] > m.half[k] * .75), id + ' zone'); const r = u.spatial.radius / m.r; ok(HIVES.test(id) || r > .8 && r < 1.25, id + ' rayon ' + r.toFixed(2)); if (u.build?.build_radius) ok(u.build.build_radius >= Math.hypot(b.extents[0], b.extents[2]), id + ' rayon de construction'); }
  const has = p => m.points.some(q => q.name === p || q.name.replace(/-\d+$/, '') === p);
  for (const w of u.weapons?.weapons || []) { ok(!w.mesh_point || has(w.mesh_point), id + ' point ' + w.mesh_point); const d = Math.hypot(...[0, 1, 2].map(k => Math.max(0, Math.abs(w.weapon_position[k] - m.center[k]) - m.half[k]))); ok(d <= Math.max(25, m.r * .12), id + ' arme a ' + Math.round(d) + ' de la coque'); }
  for (const e of st.effects?.exhaust_effects?.particle_effects || []) { ok(!e.mesh_point || has(e.mesh_point), id + ' moteur ' + e.mesh_point); ok(at('effects', e.particle_effect + '.particle_effect'), id + ' effet ' + e.particle_effect); }
  const ref = u.ai?.attack_target_type_groups_matching_weapon; if (ref && u.weapons?.weapons?.length) ok(u.weapons.weapons.some(w => w.weapon === ref), id + ' arme de reference ' + ref);
  for (const g of u.item_builds || []) for (const x of g.build_group) { const i = J(x, 'unit_item'); ok(!i?.required_unit_tags || i.required_unit_tags.some(t => u.tags?.includes(t)), id + ' objet IA ' + x); } }
const T = J('sgr_tauri', 'player'), all = new Set([...T.buildable_units, ...(T.faction_buildable_units || []), ...T.structures]); for (const s of P.unit_sections) if (s.race === 'sgr_tauri') for (const u of s.unit_ids) ok(all.has(u), 'presentation ' + u);
for (const f of ['tauri_orbital_trade_port', 'tauri_f302_bomber']) { const m = M(f); let z = 0; for (const q of m.v) if (Math.hypot(...[12, 16, 20].map(k => m.b.readFloatLE(q + k))) < .5) z++; ok(!z, f + ' normales ' + z); }
console.log((jeu ? 'copie du jeu : ' : 'depot : ') + n + ' controles, ' + bad.length + ' defaut(s)'); for (const b of bad) console.log('  ', b);
