// Placement des recherches dans les arbres : ne calcule que field_coord (colonne, ligne).
// Palier, groupe et prerequis ne changent pas. Colonnes d'un palier t : 2t et 2t+1.
const o = require('../research_effects/overlay.cjs');
const FACTIONS = ['sgr_tauri', 'sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_goauld_baal', 'sgr_wraith', 'sgr_asurans', 'sgr_ori'];
// Les deux Goa'uld partagent leurs fichiers : une seule disposition doit convenir aux deux.
const TREES = [['sgr_tauri'], ['sgr_ancients'], ['sgr_asgard'], ['sgr_goauld', 'sgr_goauld_baal'], ['sgr_wraith'], ['sgr_asurans'], ['sgr_ori']];

function subjects(pids) {
  const all = new Map();
  pids.forEach((pid, bit) => o.entity(pid, 'player').research.research_subjects.forEach(id => {
    if (!all.has(id)) { const s = o.entity(id, 'research_subject'); all.set(id, { id, mask: 0, tier: s.tier, group: s.domain + ':' + s.field, x: s.field_coord[0], y: s.field_coord[1], pre: (s.prerequisites || []).flat(), icon: s.hud_icon, name: s.name }); }
    all.get(id).mask |= 1 << bit;
  }));
  return [...all.values()];
}

// Generateur fixe : le meme arbre donne toujours la meme disposition.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Trace d'un lien en segments : couloir vertical g (entre colonnes g et g+1) et lignes horizontales.
// voie A : ligne du parent puis couloir de l'enfant ; voie B : couloir du parent puis ligne de l'enfant.
function route(a, b, way) {
  if (a.x === b.x) return { h: [], v: [] };
  const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y), h = [];
  if (a.y === b.y) { for (let x = a.x; x < b.x; x++) h.push([x + .5, a.y]); for (let x = a.x + 1; x < b.x; x++) h.push([x, a.y]); return { h, v: [] }; }
  const y = way === 'A' ? a.y : b.y, g = way === 'A' ? b.x - 1 : a.x;
  for (let x = a.x + 1; x < b.x; x++) h.push([x, y]);
  for (let x = a.x; x < b.x; x++) if (x !== g) h.push([x + .5, y]);
  return { h, v: [[g, lo, hi]] };
}

// Note d'une disposition (plus bas = plus lisible) et defauts comptes.
function score(nodes, links) {
  const cell = new Map(), d = { collision: 0, hidden: 0, back: 0, far: 0, merge: 0, cross: 0, jump: 0, neighbour: 0, right: 0, rows: 0 };
  let maxY = 0, minY = 1e9;
  for (const n of nodes) { d.right += n.x & 1; const k = n.x + n.y * 64; if (cell.has(k)) { const l = cell.get(k); for (const m of l) if (m.mask & n.mask) d.collision++; l.push(n); } else cell.set(k, [n]); if (n.y > maxY) maxY = n.y; if (n.y < minY) minY = n.y; }
  const busy = (x, y, mask) => { const l = cell.get(x + y * 64); return !!l && l.some(n => n.mask & mask); };
  const H = new Map(), V = new Map(), pair = new Set();
  for (const [a, b, mask] of links) {
    pair.add(a.x + a.y * 64 + (b.x + b.y * 64) * 4096);
    if (b.x < a.x) { d.back++; continue; }
    if (a.x === b.x) { if (Math.abs(a.y - b.y) !== 1) d.far++; else d.jump += .5; continue; }
    let p = 0, k = 0;
    for (let x = a.x + 1; x < b.x; x++) { if (busy(x, a.y, mask)) p = 1; if (busy(x, b.y, mask)) k = 1; }
    if (p && k) { d.hidden++; continue; }
    d.jump += Math.abs(a.y - b.y);
    // Le choix du moteur quand les deux voies sont libres est inconnu : on compte les deux.
    for (const way of a.y === b.y ? ['A'] : p ? ['B'] : k ? ['A'] : ['A', 'B']) {
      const r = route(a, b, way), w = a.y === b.y || p || k ? 1 : .5;
      for (const [x, y] of r.h) { const q = Math.round(x * 2) + y * 64; let l = H.get(q); if (!l) H.set(q, l = []); l.push([a, b, w]); }
      for (const [g, lo, hi] of r.v) { let l = V.get(g); if (!l) V.set(g, l = []); l.push([lo, hi, a, b, w]); }
    }
  }
  const seen = new Set();
  for (const [q, l] of H) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[i][0] !== l[j][0] && l[i][1] !== l[j][1]) { const key = l[i][1].i + ',' + l[j][1].i + ',' + l[i][0].i + ',' + l[j][0].i; if (!seen.has(key)) { seen.add(key); d.merge += l[i][2] * l[j][2]; } }
  for (const [g, l] of V) for (let i = 0; i < l.length; i++) {
    const [lo, hi, a, b, w] = l[i];
    for (let j = i + 1; j < l.length; j++) { const m = l[j]; if (m[2] !== a && m[3] !== b && Math.min(hi, m[1]) >= Math.max(lo, m[0])) d.merge += w * m[4]; }
    for (let y = lo; y <= hi; y++) for (const m of H.get(g * 2 + 1 + y * 64) || []) if (m[0] !== a && m[1] !== b) d.cross += w * m[2];
  }
  // Deux icones cote a cote sans lien : l'oeil les croit reliees.
  for (const n of nodes) { const r = cell.get(n.x + 1 + n.y * 64); if (r && !pair.has(n.x + n.y * 64 + (n.x + 1 + n.y * 64) * 4096)) d.neighbour++; }
  d.rows = maxY - Math.min(minY, 0) + 1;
  return d;
}
const MAX_ROWS = 18;
const W = { collision: 5000, hidden: 1500, back: 4000, far: 900, merge: 60, cross: 25, jump: 4, neighbour: 2, right: 1.5, rows: 5 };
const cost = d => { let c = 0; for (const k in W) c += W[k] * d[k]; return c; };

function anneal(nodes, links, seed) {
  const n = nodes.length, kids = nodes.map(() => []); for (const [a, b] of links) kids[a.i].push(b.i);
  let best = null, bestC = Infinity;
  for (let run = 0; run < 5; run++) {
    const R = rng(seed + run * 7919), H = Math.min(16, Math.ceil(n / 2) + 2);
    for (const s of nodes) { s.x = 2 * s.tier + (R() < .5 ? 0 : 1); s.y = Math.floor(R() * H); }
    let c = cost(score(nodes, links)); const steps = 9000 + n * 4500;
    for (let t = 0; t < steps; t++) {
      const T = 400 * Math.pow(.004, t / steps), s = nodes[Math.floor(R() * n)], k = R(), old = [];
      const keep = m => old.push([m, m.x, m.y]);
      if (k < .35) { keep(s); s.y = Math.max(0, Math.min(H - 1, s.y + (R() < .5 ? -1 : 1) * (1 + Math.floor(R() * 3)))); }
      else if (k < .5) { keep(s); s.x = 2 * s.tier + (1 - s.x % 2); if (R() < .3) s.y = Math.floor(R() * H); }
      else if (k < .7) { const m = nodes[Math.floor(R() * n)]; if (m === s) continue; keep(s); keep(m); const y = s.y; s.y = m.y; m.y = y; if (m.tier === s.tier) { const x = s.x; s.x = m.x; m.x = x; } }
      else if (k < .85) { const set = new Set([s.i]), todo = [s.i]; while (todo.length) for (const q of kids[todo.pop()]) if (!set.has(q)) { set.add(q); todo.push(q); } const dy = (R() < .5 ? -1 : 1) * (1 + Math.floor(R() * 2)); let ok = true; for (const q of set) if (nodes[q].y + dy < 0 || nodes[q].y + dy >= H) ok = false; if (!ok) continue; for (const q of set) { keep(nodes[q]); nodes[q].y += dy; } }
      else { const y = s.y, dy = R() < .5 ? -1 : 1; for (const m of nodes) if (dy > 0 ? m.y >= y : m.y > y) { keep(m); m.y += dy; } if (nodes.some(m => m.y >= H)) { for (const [m, x, z] of old) { m.x = x; m.y = z; } continue; } }
      const e = cost(score(nodes, links));
      if (e <= c || R() < Math.exp((c - e) / T)) { c = e; if (c < bestC) { bestC = c; best = nodes.map(m => [m.x, m.y]); } }
      else for (const [m, x, y] of old) { m.x = x; m.y = y; }
    }
  }
  const top = Math.min(...best.map(b => b[1])); nodes.forEach((m, i) => { m.x = best[i][0]; m.y = best[i][1] - top; });
}

function layoutGroup(list, seed) {
  const at = new Map(list.map(s => [s.id, s])), links = [];
  for (const s of list) for (const q of s.pre) if (at.has(q)) links.push([at.get(q), s, at.get(q).mask & s.mask]);
  const root = new Map(list.map(s => [s, s])), find = s => root.get(s) === s ? s : find(root.get(s));
  for (const [a, b] of links) root.set(find(a), find(b));
  const comps = new Map(); for (const s of list) { const r = find(s); if (!comps.has(r)) comps.set(r, []); comps.get(r).push(s); }
  const fam = [], single = [];
  for (const c of comps.values()) c.length > 1 ? fam.push(c) : single.push(c[0]);
  for (const c of fam) { c.forEach((s, i) => { s.i = i; }); anneal(c, links.filter(l => c.includes(l[0])), seed); }
  // Familles empilees, la plus grande en haut ; une petite famille peut se glisser a cote d'une autre si une colonne reste vide entre elles.
  fam.sort((a, b) => b.length - a.length || Math.min(...a.map(s => s.x)) - Math.min(...b.map(s => s.x)));
  const span = []; // par ligne : intervalles occupes
  const place = (c, pad) => { const own = links.filter(l => c.includes(l[0])), rows = new Map(), add = (y, x) => { const r = rows.get(y) || [99, -1]; rows.set(y, [Math.min(r[0], x), Math.max(r[1], x)]); };
    for (const s of c) add(s.y, s.x); for (const [a, b] of own) for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) { add(y, a.x); add(y, b.x); }
    for (let dy = 0; ; dy++) { let ok = true; for (const [y, [lo, hi]] of rows) for (const [l, h] of span[y + dy] || []) if (lo - pad <= h && l <= hi + pad) ok = false; if (!ok) continue; for (const [y, r] of rows) (span[y + dy] ??= []).push(r); for (const s of c) s.y += dy; return; } };
  for (const c of fam) place(c, 1);
  // Recherches isolees : ensemble, sous les familles, rangees par palier.
  const base = span.length, fill = new Map(); single.sort((a, b) => a.tier - b.tier || a.y - b.y || a.x - b.x);
  // Le jeu de base ne depasse pas 18 lignes par groupe : au-dela, les isolees comblent les vides entre familles.
  const tight = base + Math.max(0, ...[0, 1, 2, 3, 4].map(q => Math.ceil(single.filter(s => s.tier === q).length / 2))) > MAX_ROWS;
  for (const s of single) { if (tight) { let done = false; for (let y = base - 1; y >= 0 && !done; y--) for (const x of [2 * s.tier, 2 * s.tier + 1]) if (!span[y].some(([l, h]) => x >= l - 1 && x <= h + 1 && !(l === h && l === x - 1 && l === 2 * s.tier && span[y].lone?.has(l)))) { s.x = x; s.y = y; const e = [x, x]; span[y].push(e); (span[y].lone ??= new Set()).add(x); done = true; break; } if (done) continue; }
    const k = fill.get(s.tier) || 0; s.x = 2 * s.tier + k % 2; s.y = base + (k >> 1); fill.set(s.tier, k + 1); }
  return { families: fam.length, single: single.length, links };
}

function group(list) { const g = new Map(); for (const s of list) { if (!g.has(s.group)) g.set(s.group, []); g.get(s.group).push(s); } return g; }
function measure(list) { const tot = {}; for (const l of group(list).values()) { l.forEach((s, i) => { s.i = i; }); const at = new Map(l.map(s => [s.id, s])), links = []; for (const s of l) for (const q of s.pre) if (at.has(q)) links.push([at.get(q), s, at.get(q).mask & s.mask]); const d = score(l, links); for (const k in d) tot[k] = (tot[k] || 0) + d[k]; } return tot; }

function build(pids) { const before = subjects(pids), after = before.map(s => ({ ...s })); let seed = 1; const info = {}; for (const [k, l] of group(after)) { const r = layoutGroup(l, seed++ * 104729); info[k] = { families: r.families, single: r.single, rows: Math.max(...l.map(s => s.y)) + 1 }; } return { before, after, info }; }
module.exports = { TREES, FACTIONS, subjects, build, measure, group, route, score };

if (require.main === module) {
  const only = process.argv.slice(2).filter(a => !a.startsWith('--')), out = {};
  for (const pids of TREES) { if (only.length && !pids.some(p => only.includes(p))) continue; const t = Date.now(), { before, after, info } = build(pids);
    const f = d => Object.entries(d).map(([k, v]) => k + ' ' + Math.round(v)).join('  '); console.log(pids.join('+'), Date.now() - t + ' ms\n  avant', f(measure(before)), '\n  apres', f(measure(after))); for (const k in info) console.log('   ', k, JSON.stringify(info[k]));
    for (const s of after) out[s.id] = [s.x, s.y]; }
  o.fs.mkdirSync(o.path.join(__dirname, 'layouts'), { recursive: true });
  for (const pids of TREES) { const l = subjects(pids).filter(s => out[s.id]); if (l.length && pids.every(p => !only.length || only.some(q => pids.includes(q)))) o.fs.writeFileSync(o.path.join(__dirname, 'layouts', pids[0] + '.json'), '{\n' + l.map(s => JSON.stringify(s.id) + ': ' + JSON.stringify(out[s.id])).join(',\n') + '\n}\n'); }
}
