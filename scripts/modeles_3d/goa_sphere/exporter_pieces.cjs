// node exporter_pieces.cjs <dossier cuit> <dossier de sortie> [piece...] : ecrit maillages, textures et matieres de chaque piece du vaisseau-mere d'Heru'ur (reglages : jeu.json).
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), [CU, OUT, ...P] = process.argv.slice(2), J = JSON.parse(fs.readFileSync(path.join(__dirname, 'jeu.json'), 'utf8')), BL = 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe'; fs.mkdirSync(OUT, { recursive: true });
for (const [mesh, g] of Object.entries(J.pieces)) {
  if (P.length && !P.includes(mesh)) continue; const r = path.join(OUT, mesh + '.json'); fs.writeFileSync(r, JSON.stringify({ mesh, cuit: CU, dossier: OUT, echelle: J.echelle, x0: 0, cy: 0, cz: 0, points: {}, ...g }));
  const e = spawnSync(BL, ['-b', path.join(CU, g.vaisseau + '.blend'), '-t', '10', '-P', path.join(__dirname, '../exporter.py'), '--', r], { encoding: 'latin1', maxBuffer: 1 << 28 }), t = (e.stdout || '').split(/\r?\n/).filter(l => /^(BOITE|MESH|TEXTURE|ECHEC)/.test(l)); console.log(mesh, '|', t.join(' | ')); fs.unlinkSync(r); if (!t.some(l => /matiere ok/.test(l)) || t.some(l => /ECHEC/.test(l))) { console.log('ECHEC', (e.stderr || '').slice(-600)); process.exitCode = 1; }
}
