// node accorder.cjs <racine du projet> [--write] <vaisseau>... : met les listes des autres scripts d'accord avec les nouveaux modeles, sinon ils remettraient les anciennes flammes ou l'ancien bouclier.
'use strict';
const fs = require('fs'), path = require('path'), A = process.argv.slice(2), w = A.includes('--write'), [racine, ...L] = A.filter(x => x !== '--write'), P = path.join(racine, 'scripts/audit_complet/points.json'), B = path.join(racine, 'scripts/boucliers/liste.json');
const rw = (f, fn) => { const t = fs.readFileSync(f, 'utf8'), j = JSON.parse(t); fn(j); const s = JSON.stringify(j, null, t.match(/\n( +)["\[{]/)?.[1].length ?? 1) + (t.endsWith('\n') ? '\n' : ''); console.log(path.basename(f), s === t ? 'deja a jour' : 'a changer'); if (w && s !== t) fs.writeFileSync(f, s); };
const G = L.map(v => JSON.parse(fs.readFileSync(path.join(__dirname, v, 'jeu.json'), 'utf8')));
rw(P, j => { for (const g of G) if (g.moteurs) j.moteurs[g.unite] = Object.entries(g.moteurs).map(([point, f]) => ({ point, d: +f.slice(-2) })); });
// Hermes : ses canons sont aussi ecrits dans points.json.
const r = x => Math.round(x * 100) / 100, pos = (g, [x, y, z]) => [r(y * g.echelle), r((z - g.z0) * g.echelle + g.cy), r((g.x0 - x) * g.echelle + g.cz)];
rw(P, j => { for (const g of G) if (j.bouches[g.unite]) j.bouches[g.unite] = g.armes.map(q => ({ point: q.point, p: pos(g, g.points[q.point][q.bouches[0]]) })); });
rw(B, j => { for (const g of G) if (!g.sans_bouclier && !j.includes(g.unite)) j.push(g.unite); });
