// node scripts/audit_complet/modeles.cjs [--write] : retouches des modeles 3D. Rejouable. Ecrit points.json, lu par build.cjs.
'use strict';
const { base, fs, path, entity } = require('../research_effects/overlay.cjs'), X = require('./mesh.cjs'), os = require('os'), write = process.argv.includes('--write');
const out = [], points = { bouches: {}, moteurs: {} }, R = x => Math.round(x * 100) / 100;
const model = u => entity(entity(u, 'unit').skin_groups[0].skins[0], 'unit_skin').skin_stages[0].unit_mesh.mesh;
const open = new Map(), edit = (mesh, f) => { if (!open.has(mesh)) { const m = X.open(path.join(base, 'meshes', mesh + '.mesh')); open.set(mesh, { m, before: Buffer.from(m.b) }); } f(open.get(mesh).m); };
const hit = (m, axe, sens, a, b) => { const z = X.surface(m, axe, sens, a, b); if (z === null) throw new Error([m.file, axe, a, b].join(' ')); return z; };

// Tourelle dont le point d'attache avait ete renomme en meme temps que la texture.
for (const s of ['asuranhd_aurora', 'asuranhd_adamas', 'asuranhd_cruiser_mirus']) edit(s, m => { for (const p of m.points) p.name = p.name.replace(/^child\.asuranhd_/, 'child.ancients_'); });
// Aucune direction de surface : le jeu ne pouvait pas eclairer ces modeles.
for (const s of ['tauri_orbital_trade_port', 'tauri_f302_bomber']) edit(s, m => console.log(s, 'normales recalculees', X.normals(m)));

// Canons poses sur la coque au lieu de flotter au-dessus.
const top = (mesh, list) => edit(mesh, m => { points.bouches[mesh] = list.map(([x, z], i) => { const p = [x, R(hit(m, 1, 1, x, z)) + 1, z]; X.put(m, 'weapon.' + i, p); return { point: 'weapon.' + i, p }; }); });
top('tauri_cruiser_hermes', [[12, 95], [-12, 95], [0, -75], [38, -60], [-38, -60]]);
top('ancients_cruiser_legatus', [[0, 0], [0, 0], [45, 130], [-45, 130], [120, -100], [-120, -100], [130, -50], [-130, -50]]);
// Lagrange : le rayon part de la pointe haute, les canons de defense des quatre pointes laterales.
edit('ancients_orbital_lagrangian', m => { const L = [[5, 322, -12], [321, 6, -13], [-309, 6, -10], [8, 6, 303], [4, -217, -230]]; points.bouches.ancients_orbital_lagrangian = L.map((p, i) => { X.put(m, 'weapon.' + i, p); return { point: 'weapon.' + i, p }; }); });
// Hades : la batterie avant etait 97 unites devant la station.
edit('tauri_starbase', m => { for (const p of m.points) if (/^weapon\.0\./.test(p.name) && p.p[2] > 600) { const [x, y] = [p.p[0], p.p[1] > 100 ? 80 : p.p[1]]; p.p = [x, y, hit(m, 2, 1, x, y) + 1]; } });

// Effets de capacite qui cherchaient un point absent.
edit('ancients_dakara_superweapon', m => X.put(m, 'ability.0', [0, 566, 0]));
edit('npc_nakai_mothership', m => { X.put(m, 'ability.1-0', [67, 37, 347]); X.put(m, 'ability.1-1', [-67, 37, 347]); });

// Moteurs : un point par tuyere, au ras de son bord arriere.
const N = require('./moteurs.json'), D = require('./moteurs_existants.json');
for (const u of Object.keys(N)) if (u !== '_') edit(model(u), m => { m.points = m.points.filter(p => !/^exhaust/.test(p.name)); const list = N[u].flatMap(([x, y, d]) => x ? [[x, y, d], [-x, y, d]] : [[x, y, d]]);
  points.moteurs[u] = list.map(([x, y, d], i) => { let z = 1e9; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, s = X.surface(m, 2, -1, x + Math.cos(a) * d * .3, y + Math.sin(a) * d * .3); if (s !== null) z = Math.min(z, s); } if (z > 0) throw new Error(u + ' tuyere ' + x + ' ' + y); X.put(m, 'exhaust.' + i, [x, y, R(z)], X.AR); return { point: 'exhaust.' + i, d }; }); });
for (const u of Object.keys(D)) if (u !== '_') edit(model(u), m => { let i = 0; points.moteurs[u] = m.points.filter(p => /^exhaust/.test(p.name)).map(p => { p.name = 'exhaust.' + i++; return { point: p.name, d: D[u].find(([x]) => Math.abs(p.p[0]) <= x)[1] }; }); });

for (const [mesh, { m, before }] of open) { const after = X.bytes(m); if (!after.equals(before)) out.push([mesh, m.file, after]); }
fs.writeFileSync(path.join(__dirname, 'points.json'), JSON.stringify(points, null, 1) + '\n');
console.log(out.length, 'modeles a changer :', out.map(x => x[0]).join(', '));
if (write && out.length) { const save = fs.mkdtempSync(path.join(os.tmpdir(), 'SGR94-modeles-')); for (const [n, f, b] of out) { fs.copyFileSync(f, path.join(save, n + '.mesh')); fs.writeFileSync(f, b); } console.log('ecrit ; sauvegarde', save); }
