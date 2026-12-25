// node scripts/boucliers/build.cjs [--write] : donne un bouclier ajuste a chaque vaisseau ou structure qui portait celui d'une autre coque.
// Forme : enveloppe convexe lissee de la coque, agrandie de 10 % comme dans le jeu de base. La couleur et l'animation d'origine sont gardees. Rejouable.
// liste.json : unites a traiter ; origine.json : effet d'origine de chaque apparence (rempli au premier passage).
'use strict';
const o = require('../research_effects/overlay.cjs'), { fs, path, base, layers, entity, revise, parse } = o, X = require('../audit_complet/mesh.cjs'), LISTE = require('./liste.json'), write = process.argv.includes('--write');
const at = (d, f) => layers.map(l => path.join(l, d, f)).find(p => fs.existsSync(p)), MARGE = 1.10, U = 64, V = 40, R2 = x => Math.round(x * 100) / 100;
const T = X.open(at('meshes', 'sgr_eaw_ori_mothership_shield.mesh')); // en-tete et materiau de bouclier repris de ce modele
const D = [], UV = [], I = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = i / U * 2 * Math.PI, b = j / V * Math.PI; D.push([Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]); UV.push([i / U, j / V]); }
for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; if (j) I.push(a, b, c); if (j < V - 1) I.push(b, d, c); }
function envelope(hull) { const h = X.open(at('meshes', hull + '.mesh')), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], seen = new Set(), Q = [];
  for (let i = 0; i < h.v.length; i++) { const p = h.pos(i); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }
  const c = lo.map((x, k) => (x + hi[k]) / 2), e = lo.map((x, k) => (hi[k] - x) / 2), E = e.map(x => Math.max(x, Math.max(...e) * .06));
  for (let i = 0; i < h.v.length; i++) { const q = h.pos(i).map((x, k) => (x - c[k]) / E[k]), key = q.map(x => Math.round(x * 40)).join(); if (!seen.has(key)) { seen.add(key); Q.push(q); } }
  // Enveloppe convexe vue du centre : distance au premier plan d'appui rencontre dans chaque direction, puis lissage qui ne rentre jamais dans la coque.
  const S = D.map(d => { let r = 0; for (const q of Q) { const s = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (s > r) r = s; } return r; });
  const R0 = D.map(d => { let r = 1e9; for (let i = 0; i < D.length; i++) { const n = D[i], s = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; if (s > .05 && S[i] / s < r) r = S[i] / s; } return r; });
  let r = R0.slice(); for (let n = 0; n < 40; n++) { const a = r.slice(); for (let j = 1; j < V; j++) for (let i = 0; i < U; i++) { const k = j * (U + 1); r[k + i] = (2 * a[k + i] + a[k + (i + 1) % U] + a[k + (i + U - 1) % U] + a[k + i - U - 1] + a[k + i + U + 1]) / 6; } for (let j = 0; j <= V; j++) { const k = j * (U + 1); if (j && j < V) r[k + U] = r[k]; else { const m = j ? k - U - 1 : k + U + 1; let s = 0; for (let i = 0; i < U; i++) s += r[m + i]; for (let i = 0; i <= U; i++) r[k + i] = s / U; } } }
  for (let n = 0; n < 6; n++) { const over = r.map((x, i) => Math.max(1, R0[i] / x)); if (Math.max(...over) < 1.002) break; r = r.map((x, i) => x * over[i]); for (let j = 1; j < V; j++) for (let i = 0; i <= U; i++) { const k = j * (U + 1), a = r; r[k + i] = Math.max(R0[k + i], (2 * a[k + i] + a[k + (i + 1) % U] + a[k + (i + U - 1) % U]) / 4); } }
  const P = D.map((d, i) => d.map((x, k) => c[k] + x * r[i] * E[k] * MARGE));
  const N = P.map(() => [0, 0, 0]); for (let f = 0; f < I.length; f += 3) { const [A, B, C] = [0, 1, 2].map(k => P[I[f + k]]), u = B.map((x, k) => x - A[k]), v = C.map((x, k) => x - A[k]), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (let k = 0; k < 3; k++) w.forEach((x, m) => { N[I[f + k]][m] += x; }); }
  const add = L => { const s = [0, 1, 2].map(k => L.reduce((a, i) => a + N[i][k], 0)); for (const i of L) N[i] = s; }; for (let j = 0; j <= V; j++) add([j * (U + 1), j * (U + 1) + U]); add([...Array(U + 1).keys()]); add([...Array(U + 1).keys()].map(i => V * (U + 1) + i)); // couture et poles
  const b = Buffer.alloc(P.length * 49), idx = Buffer.alloc(8 + I.length * 4), lo2 = [1e9, 1e9, 1e9], hi2 = [-1e9, -1e9, -1e9];
  P.forEach((p, i) => { const L = Math.hypot(...N[i]) || 1, m = N[i].map(x => x / L), d = D[i], a = UV[i][0] * 2 * Math.PI; let g = [-Math.sin(a), 0, Math.cos(a)]; const s = g.reduce((t, x, k) => t + x * m[k], 0); g = g.map((x, k) => x - s * m[k]); const G = Math.hypot(...g) || 1; [...p, ...m, ...g.map(x => x / G), 1, ...UV[i]].forEach((x, k) => b.writeFloatLE(x, i * 49 + 4 * k)); p.forEach((x, k) => { lo2[k] = Math.min(lo2[k], x); hi2[k] = Math.max(hi2[k], x); }); });
  idx.writeUInt32LE(I.length, 0); I.forEach((x, k) => idx.writeUInt32LE(x, 8 + 4 * k));
  const cc = lo2.map((x, k) => (x + hi2[k]) / 2), hh = lo2.map((x, k) => (hi2[k] - x) / 2), R = Math.max(...P.map(p => Math.hypot(...p.map((x, k) => x - cc[k])))), head = Buffer.from(T.b.subarray(0, T.v[0])); [...cc, ...hh, ...cc, R].forEach((x, k) => head.writeFloatLE(x, 5 + 4 * k)); head.writeUInt32LE(P.length, 53);
  const prim = Buffer.alloc(18); prim.writeUInt32LE(1, 0); prim.writeInt16LE(0, 8); prim.writeUInt32LE(0, 10); prim.writeUInt32LE(I.length, 14);
  return { bytes: Buffer.concat([head, b, idx, prim, T.b.subarray(T.p0)]), taille: Math.hypot(...e) }; }
const file = path.join(__dirname, 'origine.json'), O = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}, files = new Map(), shapes = new Map(), colors = {}, skins = new Set();
for (const id of LISTE) for (const g of entity(id, 'unit').skin_groups) for (const s of g.skins) skins.add(s);
for (const sk of [...skins].sort()) { O[sk] ??= entity(sk, 'unit_skin').skin_stages[0].effects.shield_effect; const src = parse(fs.readFileSync(at('effects', O[sk] + '.shield_effect'), 'utf8'));
  revise(sk, 'unit_skin', s => { for (const st of s.skin_stages) { const hull = st.unit_mesh.mesh, name = 'sgr_bouclier_' + hull.toLowerCase().replace(/^sgr_(eaw_|asu_)?/, ''); if (!shapes.has(name)) { shapes.set(name, envelope(hull)); files.set('meshes/' + name + '.mesh', shapes.get(name).bytes); }
    const t = shapes.get(name).taille, max = R2(Math.max(30, Math.min(t > 1000 ? 320 : 151, t * .5))), j = structuredClone(src); for (const k in j) if (j[k]?.mesh) Object.assign(j[k], { mesh: name, max_radius: max, min_radius: R2(max * .1333) });
    const body = JSON.stringify(j, null, 2) + '\n', l = colors[name] ??= []; if (!l.includes(body)) l.push(body); const n = l.indexOf(body), nom = name + (n ? '_' + (n + 1) : ''); files.set('effects/' + nom + '.shield_effect', body); st.effects.shield_effect = nom; } }); }
const texte = JSON.stringify(O, null, 1) + '\n'; if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== texte) fs.writeFileSync(file, texte);
const c = o.changes(); for (const [k, v] of files) { const f = path.join(base, k); if (!fs.existsSync(f) || !fs.readFileSync(f).equals(Buffer.from(v))) c.set(k, v); }
console.log(LISTE.length, 'unites,', skins.size, 'apparences,', shapes.size, 'boucliers,', c.size, 'fichiers a changer'); if (write) console.log('sauvegarde', o.write(c, 'boucliers'));
else if (process.argv[2]) { for (const [k, v] of files) { const f = path.join(process.argv[2], k); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); } } // essai : ecrit seulement les boucliers dans un dossier a part
