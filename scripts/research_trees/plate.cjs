// Planche avant / apres d'un arbre, a l'image de la grille du jeu (icones 85 x 40).
// node plate.cjs <faction> <sortie.html> [groupe]
const o = require('../research_effects/overlay.cjs'), L = require('./layout.cjs'), { pathToFileURL } = require('url');
const [pid, out, only] = process.argv.slice(2);
const pids = L.TREES.find(t => t.includes(pid)), bit = 1 << pids.indexOf(pid), pos = JSON.parse(o.fs.readFileSync(o.path.join(__dirname, 'layouts', pids[0] + '.json'), 'utf8'));
const phrase = k => o.phrases?.fr?.[k] ?? fr[k] ?? k;
const fr = {}; for (const l of [...o.layers].reverse()) { const f = o.path.join(l, 'localized_text', 'fr.localized_text'); if (o.fs.existsSync(f)) Object.assign(fr, o.parse(o.fs.readFileSync(f, 'utf8'))); }
const icon = n => { for (const l of o.layers) { const f = o.path.join(l, 'textures', n + '.png'); if (o.fs.existsSync(f)) return pathToFileURL(f).href; } return ''; };
const fields = Object.entries(o.entity(pid, 'player').research.research_domains).flatMap(([d, v]) => (v.research_fields || []).map(f => ({ key: d + ':' + (f.id || f.field || f.name), name: phrase(f.name) })));
const S = L.subjects(pids).filter(s => s.mask & bit);
const CW = 118, RH = 66, IW = 85, IH = 40, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const palette = ['#7fd3ff', '#ffc66b', '#a4e88a', '#ff9d9d', '#cfa9ff', '#6fe5cf', '#ffd9f0', '#e8e27a', '#9fb6ff', '#ffb38a', '#b9f0b0', '#d9c2a0'];
function grid(list) {
  const at = new Map(list.map(s => [s.id, s])), occ = (x, y) => list.some(s => s.x === x && s.y === y), rows = Math.max(...list.map(s => s.y)) + 1;
  const X = x => x * CW + 14 + Math.floor(x / 2) * 14, Y = y => y * RH + 6; let lines = '', hidden = 0;
  const parents = list.filter(s => list.some(c => c.pre.includes(s.id)));
  parents.forEach((a, n) => { const col = palette[n % palette.length];
    for (const b of list) if (b.pre.includes(a.id)) { const x0 = X(a.x) + IW, y0 = Y(a.y) + IH / 2, x1 = X(b.x), y1 = Y(b.y) + IH / 2; let P = 0, K = 0;
      for (let x = a.x + 1; x < b.x; x++) { if (occ(x, a.y)) P = 1; if (occ(x, b.y)) K = 1; } const bad = b.x > a.x && P && K; if (bad) hidden++;
      let d; if (a.x === b.x) d = `M${x0 - IW / 2} ${b.y > a.y ? y0 + IH / 2 : y0 - IH / 2}V${b.y > a.y ? y1 - IH / 2 : y1 + IH / 2}`; else if (b.x < a.x) d = `M${x0 - IW} ${y0}L${x1 + IW} ${y1}`; else { const g = P || bad ? x0 + 14 : x1 - 18; d = `M${x0} ${y0}H${g}V${y1}H${x1 - 1}`; }
      lines += `<path d="${d}" fill="none" stroke="${bad ? '#ff4d4d' : col}" stroke-width="${bad ? 2.5 : 2.2}" ${bad ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#${bad ? 'r' : 'm'})"/>`; } });
  const w = X(9) + IW + 14, h = rows * RH + 8; let bands = ''; for (let t = 0; t < 5; t++) bands += `<rect x="${X(2 * t) - 8}" y="0" width="${CW + IW + 16}" height="${h}" fill="${t % 2 ? '#16232e' : '#1a2a37'}"/>`;
  const cells = list.map(s => `<div class="c" style="left:${X(s.x)}px;top:${Y(s.y)}px"><img src="${icon(s.icon)}"><span>${esc(phrase(s.name))}</span></div>`).join('');
  return { hidden, html: `<div class="g" style="width:${w}px;height:${h}px"><svg width="${w}" height="${h}"><defs><marker id="m" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L7 3.5L0 7Z" fill="#e8f4ff"/></marker><marker id="r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L7 3.5L0 7Z" fill="#ff4d4d"/></marker></defs>${bands}${lines}</svg>${cells}</div>` };
}
let html = '', tb = 0, ta = 0, H = 0;
for (const [key, l] of L.group(S)) { if (only && !key.endsWith(only)) continue; const b = grid(l), a = grid(l.map(s => ({ ...s, x: pos[s.id][0], y: pos[s.id][1] }))); tb += b.hidden; ta += a.hidden;
  const name = fields.find(f => f.key === key)?.name || key.split(':')[1]; H += Math.max(...l.map(s => Math.max(s.y, pos[s.id][1]))) * RH + RH + 90;
  html += `<h2>${esc(name)} <small>${l.length} recherches</small></h2><div class="p"><div><b>AVANT</b> ${b.hidden} lien(s) caché(s)${b.html}</div><div><b>APRÈS</b> ${a.hidden} lien caché${a.html}</div></div>`; }
o.fs.writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>body{margin:14px;background:#0e161d;color:#dfeaf2;font:14px Segoe UI,Arial}h2{margin:10px 0 4px;font-size:19px}small{color:#8fa5b5;font-weight:400}.p{display:flex;gap:26px}.g{position:relative;margin-top:4px}.g svg{position:absolute;left:0;top:0}.c{position:absolute;width:85px}.c img{width:85px;height:40px;display:block;object-fit:cover;outline:1px solid #57748a;background:#0e161d}.c span{display:block;font-size:9px;line-height:10px;height:20px;overflow:hidden;text-align:center;margin:1px -10px 0;color:#c7d8e4}</style>${html}`);
console.log(JSON.stringify({ hidden_before: tb, hidden_after: ta, width: 2 * 1270 + 60, height: Math.ceil(H + 40) }));
