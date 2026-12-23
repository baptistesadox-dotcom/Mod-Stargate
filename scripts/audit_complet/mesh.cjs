// Lecture et ecriture des .mesh : points d'attache, normales. Le reste du fichier est recopie octet pour octet.
'use strict';
const fs = require('fs'), assert = require('assert/strict');
function open(file) {
  const b = fs.readFileSync(file); let q = 5; const f3 = () => { const v = [0, 4, 8].map(k => b.readFloatLE(q + k)); q += 12; return v; };
  const m = { file, b, center: f3(), half: f3(), sc: f3(), r: b.readFloatLE(q) }; q += 12;
  const nv = b.readUInt32LE(q); q += 8; m.v = new Uint32Array(nv); for (let i = 0; i < nv; i++) { m.v[i] = q; q += 48; if (b[q++]) q += 8; }
  const ni = b.readUInt32LE(q); q += 8; m.i = new Uint32Array(ni); for (let i = 0; i < ni; i++) m.i[i] = b.readUInt32LE(q + 4 * i); q += 4 * ni;
  const np = b.readUInt32LE(q); q += 8 + np * 10;
  m.p0 = q; const n = b.readUInt32LE(q); assert.equal(b.readUInt32LE(q + 4), 0); q += 8; m.points = [];
  for (let i = 0; i < n; i++) { const l = b.readUInt32LE(q); q += 4; const name = b.toString('latin1', q, q + l); q += l; const p = f3(), d = [f3(), f3(), f3()].flat(), bone = b.readInt16LE(q); q += 2; m.points.push({ name, p, d, bone }); }
  m.p1 = q; m.pos = i => [0, 4, 8].map(k => b.readFloatLE(m.v[i] + k)); return m;
}
const AV = [1, 0, 0, 0, 1, 0, 0, 0, 1], AR = [-1, 0, 0, 0, 1, 0, 0, 0, -1]; // vers l'avant, vers l'arriere
// Pose ou deplace un point ; nom unique.
function put(m, name, p, d = AV) { p = p.map(x => Math.fround(x)); const o = m.points.find(x => x.name === name); if (o) { o.p = p; o.d = d; } else m.points.push({ name, p, d, bone: 0 }); }
function bytes(m) { const parts = [m.b.subarray(0, m.p0)], h = Buffer.alloc(8); h.writeUInt32LE(m.points.length, 0); parts.push(h);
  for (const x of m.points) { const n = Buffer.from(x.name, 'latin1'), c = Buffer.alloc(4 + n.length + 50); c.writeUInt32LE(n.length, 0); n.copy(c, 4); [...x.p, ...x.d].forEach((v, k) => c.writeFloatLE(v, 4 + n.length + 4 * k)); c.writeInt16LE(x.bone, 4 + n.length + 48); parts.push(c); }
  parts.push(m.b.subarray(m.p1)); return Buffer.concat(parts); }
// Premiere surface touchee en venant du cote +sens de l'axe, aux coordonnees (a,b) des deux autres axes.
function surface(m, axe, sens, a, b) { const [u, w] = [0, 1, 2].filter(k => k !== axe); let best = null;
  for (let t = 0; t + 2 < m.i.length; t += 3) { const P = [0, 1, 2].map(k => m.pos(m.i[t + k])); const X = P.map(p => p[u]), Y = P.map(p => p[w]), D = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]); if (!D) continue;
    const l1 = ((a - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (b - Y[0])) / D, l2 = ((X[1] - X[0]) * (b - Y[0]) - (a - X[0]) * (Y[1] - Y[0])) / D; if (l1 < -1e-4 || l2 < -1e-4 || l1 + l2 > 1.0001) continue;
    const z = P[0][axe] + l1 * (P[1][axe] - P[0][axe]) + l2 * (P[2][axe] - P[0][axe]); if (best === null || z * sens > best * sens) best = z; } return best; }
// Normales absentes : moyenne des faces voisines, ponderee par leur aire. Les aretes vives sont deja dedoublees dans le fichier.
function normals(m) { const S = new Map(); const nul = i => Math.hypot(...[12, 16, 20].map(k => m.b.readFloatLE(m.v[i] + k))) < .5; let n = 0; for (let i = 0; i < m.v.length; i++) if (nul(i)) S.set(i, [0, 0, 0]); if (!S.size) return 0;
  for (let t = 0; t + 2 < m.i.length; t += 3) { const I = [0, 1, 2].map(k => m.i[t + k]); if (!I.some(i => S.has(i))) continue; const [A, B, C] = I.map(m.pos), u = B.map((x, k) => x - A[k]), v = C.map((x, k) => x - A[k]); const N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const i of I) if (S.has(i)) S.get(i).forEach((x, k, s) => { s[k] = x + N[k]; }); }
  for (const [i, s] of S) { const L = Math.hypot(...s), N = L > 1e-12 ? s.map(x => x / L) : [0, 1, 0]; N.forEach((x, k) => m.b.writeFloatLE(x, m.v[i] + 12 + 4 * k)); n++; } return n; }
module.exports = { open, put, bytes, surface, normals, AV, AR };
