// Verifie les dispositions calculees, faction par faction. Option --mod : verifie les fichiers du mod.
const o = require('../research_effects/overlay.cjs'), L = require('./layout.cjs'), mod = process.argv.includes('--mod'); let bad = 0;
for (const pids of L.TREES) { const pos = mod ? null : JSON.parse(o.fs.readFileSync(o.path.join(__dirname, 'layouts', pids[0] + '.json'), 'utf8'));
  for (const pid of pids) { const S = L.subjects([pid]); if (pos) for (const s of S) { o.assert(pos[s.id], s.id); [s.x, s.y] = pos[s.id]; }
    for (const s of S) if (s.x >> 1 !== s.tier || s.y < 0) { bad++; console.log('hors palier', s.id); }
    const d = L.measure(S), rows = Math.max(...S.map(s => s.y)) + 1; if (d.collision || d.hidden || d.back || d.far) bad++;
    console.log(pid.padEnd(16), S.length, 'collisions', d.collision, '| liens caches', d.hidden, '| a rebours', d.back, '| confondus', d.merge, '| croisements', d.cross, '| voisins sans lien', d.neighbour, '| plus haut groupe', rows, '| lignes', d.rows); } }
process.exitCode = bad ? 1 : 0;
