// node scripts/retours_2312/build.cjs [--write] : defauts vus grace a l'Encyclopedie SGR2 (23/12/2026). A lancer apres scripts/audit_complet et scripts/ajouts_2312.
'use strict';
const o = require('../research_effects/overlay.cjs'), { fs, path, assert, layers, entity, revise, translate, phrases } = o, X = require('../audit_complet/mesh.cjs'), R = x => Math.round(x * 100) / 100;

// Point de la coque le plus proche d'un point donne (Ericson, Real-Time Collision Detection, 5.1.5).
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function surTriangle(p, a, b, c) { const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a; const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b; const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return mix(a, b, d1 / (d1 - d3)); const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c; const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return mix(a, c, d2 / (d2 - d6)); const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return mix(b, c, (d4 - d3) / (d4 - d3 + d5 - d6)); const s = 1 / (va + vb + vc); return a.map((v, i) => v + ab[i] * vb * s + ac[i] * vc * s); }
function proche(m, p) { let best = null, D = Infinity; for (let t = 0; t + 2 < m.i.length; t += 3) { const q = surTriangle(p, ...[0, 1, 2].map(k => m.pos(m.i[t + k]))), e = dot(sub(p, q), sub(p, q)); if (e < D) { D = e; best = q; } } return best; }

// 1. Kits de base stellaire : chaque peuple construit la sienne, et non celle des Anciens.
for (const [f, base] of Object.entries({ tauri: 'tauri_starbase_hades', ori: 'ori_starbase', asurans: 'asurans_starbase_gaia' })) {
  assert(entity('sgr_' + f, 'player').structures.includes(base), base);
  revise(f + '_item_deploy_starbase', 'ability', a => { const op = a.active_actions.actions.actions[0].position_operators.find(x => x.operator_type === 'create_unit'); assert(['ancients_starbase', base].includes(op.unit_to_create)); op.unit_to_create = base; a.active_actions.spawned_unit.unit = base; }); }

// 2. Armes ecrites au centre du vaisseau (0, 0, 0) : on prend le point du modele qui porte le meme nom, pose sur la coque.
for (const id of ['tauri_titan_sol', 'ori_titan_sanctuary', 'ori_cruiser_purifier', 'npc_tollan_ion_cannon', 'ancients_cruiser_citadel_escort']) {
  const nom = entity(entity(id, 'unit').skin_groups[0].skins[0], 'unit_skin').skin_stages[0].unit_mesh.mesh, m = X.open(layers.map(l => path.join(l, 'meshes', nom + '.mesh')).find(fs.existsSync));
  // Cote gauche ou droit : premiere surface en venant du cote. Bombes : par le dessous. Le reste : par le dessus.
  const coque = p => { const [axe, sens] = Math.abs(p.d[6]) > .9 ? [0, Math.sign(p.p[0])] : /^bomb/.test(p.name) ? [1, -1] : [1, 1], autres = [0, 1, 2].filter(k => k !== axe).map(k => p.p[k]), s = X.surface(m, axe, sens, ...autres), q = p.p.slice(); if (s !== null && Math.abs(s - q[axe]) < m.r * .12) { q[axe] = s; return q.map(R); } return axe === 0 ? proche(m, p.p).map(R) : q.map(R); };
  const cote = p => { if (/\.(left|right)$/.test(p.name)) p.d = [0, 0, 0, 0, 0, 0, 1, 0, 0]; else p.d = [1, 0, 0, 0, 1, 0, 0, 0, 1]; return p; };
  revise(id, 'unit', u => { const deja = {}; for (const w of u.weapons.weapons) { if (w.weapon_position.some(v => v) || w.non_turret_muzzle_positions?.length) continue; const P = m.points.filter(p => p.name === w.mesh_point || p.name.startsWith(w.mesh_point + '-')).map(p => coque(cote({ ...p }))); assert(P.length, id + ' ' + w.mesh_point);
    // Deux armes identiques sur deux points jumeaux (bombes) : une chacune.
    const jumeaux = u.weapons.weapons.filter(x => x.weapon === w.weapon && x.mesh_point === w.mesh_point).length === P.length && P.length > 1, k = w.weapon + w.mesh_point, L = jumeaux ? [P[deja[k] = (deja[k] ?? -1) + 1]] : P;
    w.weapon_position = [0, 1, 2].map(i => R(L.reduce((a, p) => a + p[i], 0) / L.length)); w.non_turret_muzzle_positions = L; } }); }

// 3. Chiffres perimes dans la presentation des factions : recomptes depuis la fiche de la faction.
for (const f of ['tauri', 'ancients', 'asgard', 'asurans', 'ori']) { const p = entity('sgr_' + f, 'player'), k = p.gui.faction_description, rav = p.max_supply.levels.at(-1).max_supply, nb = p.research.research_subjects.length; const [fr, en] = phrases.map(t => t[k]);
  const a = fr.replace(/\(\d[\d\s\u00a0\u202f]*(\s)ravitaillement, \d+ recherches\)/, (m, e) => `(${String(rav).replace(/\B(?=(\d{3})+$)/g, m.match(/\d([\s\u00a0\u202f])\d{3}/)?.[1] || ' ')}${e}ravitaillement, ${nb} recherches)`), b = en.replace(/\([\d,]+ Supply, \d+ technologies\)/, `(${rav.toLocaleString('en-US')} Supply, ${nb} technologies)`);
  assert(a.includes(nb + ' recherches') && b.includes(nb + ' technologies'), f); if (a !== fr || b !== en) { console.log(f, '\n  -', fr.match(/\([^)]*recherches\)/)[0], '\n  +', a.match(/\([^)]*recherches\)/)[0], b.match(/\([^)]*technologies\)/)[0]); translate(k, a, b); } }

// 4. Heracles : ses 4 canons lourds visaient tous a gauche. Deux par flanc, chacun tirant depuis les tourelles de son cote ; memes armes, memes angles.
// (L'Excalibur avait le meme defaut : corrige avec son nouveau modele, scripts/modeles_3d/excalibur/jeu.json, champ « avant ».)
revise('tauri_capital_heracles', 'unit', u => { const L = u.weapons.weapons.filter(w => w.weapon === 'tauri_railgun_heavy_2x'); assert.equal(L.length, 4);
  if (L.filter(w => w.forward[0] > .9).length === 2) return; // deja corrige : les bouches viennent du modele (modeles_3d/heracles)
  L.forEach((w, i) => { const s = i < 2 ? -1 : 1, P = [[62.44, -17.54, 111.25], [50.17, -20.78, -6.02]].map(([x, y, z]) => [x * s, y, z]); w.mesh_point = 'weapon.1.' + (s < 0 ? 'left' : 'right'); w.forward = [s, 0, 0]; w.non_turret_muzzle_positions = P; w.weapon_position = [0, 1, 2].map(k => R((P[0][k] + P[1][k]) / 2)); }); });

// 5. Meme defaut sur trois autres vaisseaux (24/12/2026) : armes de flanc toutes a gauche. Nombre d'armes et puissance inchanges ; chaque arme tire depuis les bouches de son cote.
const flanc = (id, arme, nb, fn) => revise(id, 'unit', u => { const L = u.weapons.weapons.filter(w => w.weapon === arme && Math.abs(w.forward[0]) > .9); assert.equal(L.length, nb, id); fn(L); });
const poser = (w, point, s, P) => { w.mesh_point = point; w.forward = [s, 0, 0]; w.non_turret_muzzle_positions = P; w.weapon_position = [0, 1, 2].map(k => R(P.reduce((n, p) => n + p[k], 0) / P.length)); };
flanc('asgard_capital_odin', 'asgard_capital_odin_ion_medium_side', 2, ([, d]) => { poser(d, 'weapon.ion_right_0', 1, [[615.263184, 60.58503, 25.924856]]); d.yaw_arc = { min_angle: -50, max_angle: 20 }; }); // point et arc de l'Odin d'origine
flanc('asurans_cruiser_atropos', 'asurans_pulse_pd', 2, ([g, d]) => { poser(g, 'weapon.0.left', -1, [[-69.6, -3.3, 334.53]]); poser(d, 'weapon.0.right', 1, [[69.54, -3.3, 334.53]]); });
flanc('ori_capital_expurgation', 'ori_pulse_heavy', 4, ([g1, g2, d1, d2]) => { for (const [g, d] of [[g1, d1], [g2, d2]]) poser(d, 'weapon.1.right', 1, g.non_turret_muzzle_positions.map(([x, y, z]) => [-x, y, z])); });

// 6. Force du blindage des deux titans goa'uld au niveau 10 : 1695 et 1707, faute de frappe du mod d'origine (1665 pour 165). Meme pas que les autres niveaux. Accord du 25/12/2026.
for (const [id, faux, juste] of [['goauld_titan_anubis', 1695, 195], ['goauld_titan_baal', 1707, 207]]) revise(id, 'unit', u => { const l = u.health.levels.at(-1); if (l.armor_strength === faux) l.armor_strength = juste; });
// Meme accord : la force du blindage baissait au dernier niveau (valeur du niveau 8 recopiee), et un gain d'antimatiere du destroyer wraith sautait a 0,8 entre 0,55 et 0,65.
for (const [id, faux, juste] of [['npc_nakai_mothership', 213.1, 226.9], ['npc_berserker_command', 230.7, 246.6]]) revise(id, 'unit', u => { const l = u.health.levels.at(-1); if (l.armor_strength === faux) l.armor_strength = juste; });
revise('wraith_cruiser_destroyer', 'unit', u => { const v = u.levels.levels[2].unit_modifiers.additive_values; if (v.antimatter_restore_rate === .8) v.antimatter_restore_rate = .6; });

const files = o.changes(); console.log(files.size + ' fichiers'); for (const k of files.keys()) console.log('  ', k);
if (process.argv.includes('--detail')) for (const id of ['tauri_titan_sol', 'ori_titan_sanctuary', 'ori_cruiser_purifier', 'npc_tollan_ion_cannon', 'ancients_cruiser_citadel_escort']) for (const w of entity(id, 'unit').weapons.weapons) console.log(id, w.weapon, w.mesh_point, JSON.stringify(w.weapon_position), JSON.stringify(w.non_turret_muzzle_positions));
if (process.argv.includes('--write') && files.size) console.log('Sauvegarde', o.write(files, 'encyclopedie'));
