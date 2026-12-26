// node scripts/boucliers/build.cjs [--write] : donne un bouclier sphere ou ovale (ellipsoide lisse) a chaque vaisseau ou structure de liste.json.
// Forme : ellipsoide d'enveloppement minimal aligne sur les axes (sphere, ovale circulaire ou ovale allonge), marge de 8 %, compile par meshbuilder.exe.
// Inclut les pieces attachees (child_meshes et leurs etats d'animation, ex. Anubis et Heru'ur). Couleur et animation d'origine gardees (origine.json). Rejouable.
'use strict';
const { execFile } = require('node:child_process');
const os = require('node:os');
const o = require('../research_effects/overlay.cjs');
const { fs, path, base, layers, entity, revise, parse, assert } = o;
const X = require('../audit_complet/mesh.cjs');
const LISTE = require('./liste.json');
const write = process.argv.includes('--write');
const at = (d, f) => layers.map(l => path.join(l, d, f)).find(p => fs.existsSync(p));
const MB = process.env.MESHBUILDER || path.join(process.env.APPDATA, 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools/meshbuilder/meshbuilder.exe');
const MARGE = 1.08, SNAP2 = 1.12, SNAP3 = 1.28, MIN_ASPECT = 0.28, MAX_SHIFT = 0.12, MAT = 'sgr_bouclier', R2 = x => Math.round(x * 100) / 100;

// Sommets d'une coque et de ses pieces attachees (tous etats de position compris, ex. bras ouverts d'Anubis).
function collectPoints(hull, extras = []) {
  const h = X.open(at('meshes', hull + '.mesh')), pts = [];
  for (let i = 0; i < h.v.length; i++) pts.push(h.pos(i));
  for (const { mesh, point, states } of extras) {
    const pt = h.points.find(p => p.name === point);
    const mf = mesh && at('meshes', mesh + '.mesh');
    if (!pt || !mf) continue;
    const cm = X.open(mf), [rx0, rx1, rx2, ry0, ry1, ry2, rz0, rz1, rz2] = pt.d;
    const poses = states?.length ? states : [{ position_offset: [0, 0, 0], rotation_offset: [1, 0, 0, 0, 1, 0, 0, 0, 1] }];
    for (const st of poses) {
      const po = st.position_offset || [0, 0, 0], ro = st.rotation_offset || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const [a0, a1, a2, b0, b1, b2, c0, c1, c2] = ro;
      for (let i = 0; i < cm.v.length; i++) {
        const q = cm.pos(i);
        const lx = a0 * q[0] + b0 * q[1] + c0 * q[2] + po[0];
        const ly = a1 * q[0] + b1 * q[1] + c1 * q[2] + po[1];
        const lz = a2 * q[0] + b2 * q[1] + c2 * q[2] + po[2];
        pts.push([
          pt.p[0] + rx0 * lx + ry0 * ly + rz0 * lz,
          pt.p[1] + rx1 * lx + ry1 * ly + rz1 * lz,
          pt.p[2] + rx2 * lx + ry2 * ly + rz2 * lz
        ]);
      }
    }
  }
  return pts;
}

// Ellipsoide d'enveloppement minimal aligne sur les axes, avec symetrie (sphere, ovale circulaire, disque ou ovale allonge).
function fitEllipsoid(raw) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of raw) for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; }
  const cBox = lo.map((x, k) => (x + hi[k]) / 2), eBox = lo.map((x, k) => Math.max((hi[k] - x) / 2, 1e-4));
  const maxE = Math.max(...eBox), E = eBox.map(x => Math.max(x, maxE * 0.02));
  const seen = new Set(), pts = [];
  for (const p of raw) {
    const key = p.map((x, k) => Math.round((x - cBox[k]) / E[k] * 60)).join(',');
    if (!seen.has(key)) { seen.add(key); pts.push(p); }
  }
  let Q = pts;
  if (Q.length > 2200) {
    const bins = new Map();
    for (const p of Q) {
      const q = p.map((x, k) => (x - cBox[k]) / E[k]), L = Math.hypot(...q) || 1;
      const u = q.map(x => Math.round(x / L * 16)).join(','), cur = bins.get(u);
      if (!cur || L > cur.L) bins.set(u, { p, L });
    }
    Q = [...bins.values()].map(v => v.p);
  }
  const n = Q.length, symX = Math.abs(cBox[0]) < 0.04 * maxE;
  let w = new Float64Array(n).fill(1 / n), c = cBox.slice(), r = E.slice();
  for (let iter = 0; iter < 160; iter++) {
    c = [0, 0, 0];
    for (let i = 0; i < n; i++) { const wi = w[i], p = Q[i]; c[0] += wi * p[0]; c[1] += wi * p[1]; c[2] += wi * p[2]; }
    if (symX) c[0] = 0;
    for (let k = 0; k < 3; k++) { const lim = MAX_SHIFT * eBox[k]; if (c[k] < cBox[k] - lim) c[k] = cBox[k] - lim; if (c[k] > cBox[k] + lim) c[k] = cBox[k] + lim; }
    const v = [1e-12, 1e-12, 1e-12];
    for (let i = 0; i < n; i++) { const wi = w[i], p = Q[i]; for (let k = 0; k < 3; k++) { const d = p[k] - c[k]; v[k] += wi * d * d; } }
    r = v.map(x => Math.sqrt(3 * x));
    let maxG = 0, maxIdx = 0;
    for (let i = 0; i < n; i++) {
      const p = Q[i], gi = ((p[0] - c[0]) / r[0]) ** 2 + ((p[1] - c[1]) / r[1]) ** 2 + ((p[2] - c[2]) / r[2]) ** 2;
      if (gi > maxG) { maxG = gi; maxIdx = i; }
    }
    if (maxG < 1.002) break;
    const alpha = Math.min(0.5, (maxG - 1) / (3 * maxG - 1));
    for (let i = 0; i < n; i++) w[i] *= (1 - alpha);
    w[maxIdx] += alpha;
  }
  let [rx, ry, rz] = r;
  const f0 = Math.max(rx, ry, rz) * MIN_ASPECT;
  rx = Math.max(rx, f0); ry = Math.max(ry, f0); rz = Math.max(rz, f0);

  const fitAxisym = (a1, a2, a3) => {
    const w2 = new Float64Array(n).fill(1 / n);
    let rd = Math.max(r[a1], r[a2]), rt = r[a3];
    for (let it = 0; it < 100; it++) {
      let vd = 1e-12, vt = 1e-12;
      for (let i = 0; i < n; i++) {
        const d1 = Q[i][a1] - c[a1], d2 = Q[i][a2] - c[a2], d3 = Q[i][a3] - c[a3];
        vd += w2[i] * (d1 * d1 + d2 * d2); vt += w2[i] * (d3 * d3);
      }
      rd = Math.sqrt(1.5 * vd); rt = Math.sqrt(3 * vt);
      let mG = 0, mI = 0;
      for (let i = 0; i < n; i++) {
        const d1 = Q[i][a1] - c[a1], d2 = Q[i][a2] - c[a2], d3 = Q[i][a3] - c[a3];
        const gi = (d1 * d1 + d2 * d2) / (rd * rd) + (d3 * d3) / (rt * rt);
        if (gi > mG) { mG = gi; mI = i; }
      }
      if (mG < 1.002) break;
      const a = Math.min(0.5, (mG - 1) / (3 * mG - 1));
      for (let i = 0; i < n; i++) w2[i] *= (1 - a);
      w2[mI] += a;
    }
    const f = Math.max(rd, rt) * MIN_ASPECT;
    return [Math.max(rd, f), Math.max(rt, f)];
  };

  const eMax = Math.max(...eBox), eMin = Math.min(...eBox);
  const xzClose = Math.max(eBox[0], eBox[2]) / Math.min(eBox[0], eBox[2]) <= 1.22;
  const xyClose = Math.max(eBox[0], eBox[1]) / Math.min(eBox[0], eBox[1]) <= 1.22;
  let shape = 'oval';
  if ((Math.max(rx, ry, rz) / Math.min(rx, ry, rz) <= SNAP3 && eMax / eMin <= 1.35) || eMax / eMin <= 1.22) {
    let R = 0;
    for (const p of raw) R = Math.max(R, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
    rx = ry = rz = R;
    shape = 'sphere';
  } else if (xzClose && (Math.max(rx, rz) / Math.min(rx, rz) <= SNAP2 || (Math.max(eBox[0], eBox[2]) / Math.min(eBox[0], eBox[2]) <= 1.12 && eBox[1] < Math.min(eBox[0], eBox[2]) * 0.85))) {
    const [rh, rv] = fitAxisym(0, 2, 1);
    rx = rz = rh; ry = rv;
    shape = ry < rx ? 'oblate' : 'prolate';
  } else if (xyClose && Math.max(rx, ry) / Math.min(rx, ry) <= SNAP2 && rz < Math.min(rx, ry) * 0.65) {
    const [rd, rzz] = fitAxisym(0, 1, 2);
    rx = ry = rd; rz = rzz;
    shape = 'disk';
  }

  let maxNorm = 0;
  for (const p of raw) maxNorm = Math.max(maxNorm, Math.hypot((p[0] - c[0]) / rx, (p[1] - c[1]) / ry, (p[2] - c[2]) / rz));
  const scale = maxNorm * MARGE;
  rx *= scale; ry *= scale; rz *= scale;
  const f2 = Math.max(rx, ry, rz) * MIN_ASPECT;
  rx = Math.max(rx, f2); ry = Math.max(ry, f2); rz = Math.max(rz, f2);
  return { c, r: [rx, ry, rz], shape, taille: Math.hypot(...eBox) };
}

// Compile un ellipsoide UV lisse via meshbuilder.exe (normales analytiques sortantes, table de survol exacte, matiere unique sgr_bouclier).
function compileEllipsoid(tmpRoot, name, c, r, U, Vn) {
  return new Promise((resolve, reject) => {
    const dir = path.join(tmpRoot, name);
    fs.mkdirSync(dir, { recursive: true });
    const [cx, cy, cz] = c, [rx, ry, rz] = r;
    const posArr = [], norArr = [], uvArr = [], idxArr = [];
    for (let j = 0; j <= Vn; j++) {
      const b = j / Vn * Math.PI, sb = Math.sin(b), cb = Math.cos(b);
      for (let i = 0; i <= U; i++) {
        const a = i / U * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
        const dx = sb * ca, dy = cb, dz = sb * sa;
        let nx = dx / rx, ny = dy / ry, nz = dz / rz;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        // glTF attend (x, y, -z) et triangles retournes pour retrouver l'orientation Sins II.
        posArr.push(cx + rx * dx, cy + ry * dy, -(cz + rz * dz));
        norArr.push(nx, ny, -nz);
        uvArr.push(i / U, j / Vn);
      }
    }
    for (let j = 0; j < Vn; j++) for (let i = 0; i < U; i++) {
      const a = j * (U + 1) + i, b = a + 1, cc = a + U + 1, d = cc + 1;
      if (j > 0) idxArr.push(a, cc, b);
      if (j < Vn - 1) idxArr.push(b, cc, d);
    }
    const n = posArr.length / 3;
    const posB = Buffer.alloc(posArr.length * 4), norB = Buffer.alloc(norArr.length * 4), uvB = Buffer.alloc(uvArr.length * 4), idxB = Buffer.alloc(idxArr.length * 4);
    posArr.forEach((v, k) => posB.writeFloatLE(v, k * 4));
    norArr.forEach((v, k) => norB.writeFloatLE(v, k * 4));
    uvArr.forEach((v, k) => uvB.writeFloatLE(v, k * 4));
    idxArr.forEach((v, k) => idxB.writeUInt32LE(v, k * 4));
    const mi = [1e9, 1e9, 1e9], ma = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = posArr[3 * i + k]; if (v < mi[k]) mi[k] = v; if (v > ma[k]) ma[k] = v; }
    const bin = Buffer.concat([posB, norB, uvB, idxB]);
    const gltfPath = path.join(dir, name + '.gltf');
    fs.writeFileSync(path.join(dir, name + '.bin'), bin);
    fs.writeFileSync(gltfPath, JSON.stringify({
      asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name }],
      materials: [{ name: '0', pbrMetallicRoughness: {} }],
      meshes: [{ name, primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3, material: 0 }] }],
      accessors: [
        { bufferView: 0, componentType: 5126, count: n, type: 'VEC3', min: mi, max: ma },
        { bufferView: 1, componentType: 5126, count: n, type: 'VEC3' },
        { bufferView: 2, componentType: 5126, count: n, type: 'VEC2' },
        { bufferView: 3, componentType: 5125, count: idxArr.length, type: 'SCALAR' }
      ],
      bufferViews: [
        { buffer: 0, byteOffset: 0, byteLength: posB.length, target: 34962 },
        { buffer: 0, byteOffset: posB.length, byteLength: norB.length, target: 34962 },
        { buffer: 0, byteOffset: posB.length + norB.length, byteLength: uvB.length, target: 34962 },
        { buffer: 0, byteOffset: posB.length + norB.length + uvB.length, byteLength: idxB.length, target: 34963 }
      ],
      buffers: [{ byteLength: bin.length, uri: name + '.bin' }]
    }));
    execFile(MB, [`--input_path=${gltfPath}`, `--output_folder_path=${dir}`, '--mesh_output_format=binary'], { windowsHide: true }, (err, stdout, stderr) => {
      const outPath = path.join(dir, name + '.mesh');
      if (!fs.existsSync(outPath) || fs.statSync(outPath).size < 64) return reject(err || new Error('meshbuilder absent : ' + name + ' ' + stdout + stderr));
      const m = X.open(outPath);
      assert.equal(m.b.readUInt32LE(m.p1 + 8), 1, 'Un seul materiau attendu : ' + name);
      const off = m.p1 + 16, len = m.b.readUInt32LE(off);
      const nomB = Buffer.from(MAT, 'ascii'), lenB = Buffer.alloc(4);
      lenB.writeUInt32LE(nomB.length);
      resolve(Buffer.concat([m.b.subarray(0, off), lenB, nomB, m.b.subarray(off + 4 + len)]));
    });
  });
}

async function main() {
  assert(fs.existsSync(MB), 'meshbuilder.exe introuvable : ' + MB);
  const file = path.join(__dirname, 'origine.json');
  const O = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const files = new Map(), shapes = new Map(), colors = {}, skins = new Set(), skinUnits = new Map();
  for (const id of LISTE) {
    const U = entity(id, 'unit');
    for (const g of U.skin_groups || []) for (const s of g.skins) {
      skins.add(s);
      (skinUnits.get(s) ?? (skinUnits.set(s, []), skinUnits.get(s))).push(U);
    }
  }

  // 1. Collecte des coques uniques (+ pieces attachees des unites concernees) et calcul des ellipsoides
  const jobs = new Map();
  for (const sk of [...skins].sort()) {
    const SK = entity(sk, 'unit_skin');
    const extrasByHull = new Map();
    for (const st of SK.skin_stages || []) {
      if (!st.unit_mesh?.mesh || !st.effects?.shield_effect) continue;
      const hull = st.unit_mesh.mesh;
      const name = 'sgr_bouclier_' + hull.toLowerCase().replace(/^sgr_(eaw_|asu_)?/, '');
      const bindings = new Map((st.child_mesh_alias_bindings?.map || []).map(b => [b.mesh_alias_name, b.mesh_definition?.mesh]));
      const extras = extrasByHull.get(name) ?? [];
      for (const U of skinUnits.get(sk) || []) {
        for (const cm of U.child_meshes || []) {
          const mesh = bindings.get(cm.mesh_alias_name);
          if (mesh) extras.push({ mesh, point: cm.mesh_point, states: cm.position_states });
        }
      }
      extrasByHull.set(name, extras);
      if (!jobs.has(name)) jobs.set(name, { hull, extras: [], skins: new Set() });
      const rec = jobs.get(name);
      rec.skins.add(sk);
      for (const ex of extras) rec.extras.push(ex);
    }
  }

  const counts = {};
  for (const [name, job] of jobs) {
    const pts = collectPoints(job.hull, job.extras);
    const fit = fitEllipsoid(pts);
    counts[fit.shape] = (counts[fit.shape] || 0) + 1;
    shapes.set(name, fit);
  }

  // 2. Compilation en parallele via meshbuilder.exe
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sgr-boucliers-'));
  try {
    const queue = [...shapes.entries()];
    const workers = Math.min(8, Math.max(1, os.cpus().length));
    let idx = 0;
    await Promise.all(Array.from({ length: workers }, async () => {
      while (idx < queue.length) {
        const [name, fit] = queue[idx++];
        const maxR = Math.max(...fit.r);
        // Heru'ur garde un maillage tres fin (son dome bleu est visible en continu de pres).
        const [U, Vn] = name === 'sgr_bouclier_sgr99_heruur' ? [64, 40] : maxR >= 500 ? [48, 32] : [36, 24];
        const bytes = await compileEllipsoid(tmpRoot, name, fit.c, fit.r, U, Vn);
        files.set('meshes/' + name + '.mesh', bytes);
      }
    }));
  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  }
  files.set('mesh_materials/' + MAT + '.mesh_material', JSON.stringify({ version: 1 }, null, 2) + '\n');

  // 3. Fiches .shield_effect et .unit_skin
  for (const sk of [...skins].sort()) {
    const SK0 = entity(sk, 'unit_skin');
    const st0 = (SK0.skin_stages || []).find(s => s.effects?.shield_effect && s.unit_mesh?.mesh);
    if (!st0) continue;
    O[sk] ??= st0.effects.shield_effect;
    const src = parse(fs.readFileSync(at('effects', O[sk] + '.shield_effect'), 'utf8'));
    revise(sk, 'unit_skin', s => {
      for (const st of s.skin_stages || []) {
        if (!st.unit_mesh?.mesh || !st.effects?.shield_effect) continue;
        const hull = st.unit_mesh.mesh, name = 'sgr_bouclier_' + hull.toLowerCase().replace(/^sgr_(eaw_|asu_)?/, '');
        const t = shapes.get(name).taille, max = R2(Math.max(30, Math.min(t > 1000 ? 320 : 151, t * 0.5)));
        const j = structuredClone(src);
        for (const k in j) if (j[k]?.mesh) Object.assign(j[k], { mesh: name, max_radius: max, min_radius: R2(max * 0.1333) });
        // L'Egide d'Heru'ur emploie la variante bleue sur la meme enveloppe que les impacts dores.
        if (sk === 'sgr99_heruur') j.secondary = { ...j.primary, enabling_mutation: 'adaptive_force_field_active', impact_texture_animation: 'trader_adaptive_shield_impact' };
        const body = JSON.stringify(j, null, 2) + '\n', l = colors[name] ??= [];
        if (!l.includes(body)) l.push(body);
        const n = l.indexOf(body), nom = name + (n ? '_' + (n + 1) : '');
        files.set('effects/' + nom + '.shield_effect', body);
        st.effects.shield_effect = nom;
      }
    });
  }

  const texte = JSON.stringify(O, null, 1) + '\n';
  if (write && (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== texte)) fs.writeFileSync(file, texte);
  const c = o.changes();
  for (const [k, v] of files) {
    const f = path.join(base, k), buf = Buffer.isBuffer(v) ? v : Buffer.from(v);
    if (!fs.existsSync(f) || !fs.readFileSync(f).equals(buf)) c.set(k, v);
  }
  console.log(LISTE.length, 'unites,', skins.size, 'apparences,', shapes.size, 'boucliers', JSON.stringify(counts) + ',', c.size, 'fichiers a changer');
  if (write) console.log('sauvegarde', o.write(c, 'boucliers'));
  else if (process.argv[2]) {
    for (const [k, v] of files) { const f = path.join(process.argv[2], k); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); }
  }
}

main().catch(e => { console.error(e); process.exit(1); });
