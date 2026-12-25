// node jeu.cjs <jeu.json> : ecrit les reglages du Scorpion. Coordonnees : celles de zones.py (nez a X=0, tribord +Y).
const d = l => l.flatMap(([x, y, z]) => [[x, -y, z], [x, y, z]]), z3 = [49, 74, 103.5], x0 = 1108;
const points = { center: [[x0, 0, 116]], above: [[x0, 0, 389]], aura: [[x0, 0, -98]], bomb: [[1500, 0, 9]], 'ability.0': [[72, 0, 60]], 'ability.2': [[1511, 0, 311]], 'ability.4': [[1040, 0, 232]],
  'weapon.0.front': d([[1031, 419.9, 16.6], [1031, 355.8, 16.6]]),                                    // canons a plasma, sous les hangars
  'weapon.1.front': [...d(z3.map(z => [958, 572.5, z])), [0, -83, 113.5], ...d([[241, 77, 128]])],    // trois tubes par flanc, canon de proue, tubes de la tour
  'weapon.2.front': [...d([[421, 150, 105], [723, 162, 146]]), [1819, 175, 285]],                      // defense rapprochee : boules, nacelles, tourelle arriere
  hangar: d([[1083, 290, 90], [1083, 365, 90], [1083, 440, 90]]) };
const k = 0.2566, moteurs = [[292, 73, 16], [370, 73, 16], [447, 73, 16], [62, 80, 12], [0, 162, 28]]; let n = 0;
for (const [y, z] of moteurs) for (const s of y ? [1, -1] : [1]) points['exhaust.' + n++] = [[z > 75 ? 1934 : 2020, y * s, z]];
const G = { vaisseau: 'scorpion', mesh: 'sgr95_tauri_capital_scorpion', unite: 'tauri_capital_scorpion', cuit: '@cuit', dossier: '@dossier', echelle: k, x0: 1038, z0: 155.3, cy: 10, cz: 18, eclat: 1.5, taille_orm: 2048, taille_msk: 2048, points,
  armes: [{ point: 'weapon.0.front', bouches: [0, 1, 2, 3] }, { point: 'weapon.1.front', bouches: [0, 2, 4] }, { point: 'weapon.1.front', bouches: [1, 3, 5] }, { point: 'weapon.1.front', bouches: [6, 7, 8] }, { point: 'weapon.2.front', bouches: [0, 1] }, { point: 'weapon.2.front', bouches: [2, 3] }, { point: 'weapon.2.front', bouches: [4] }] };
require('fs').writeFileSync(process.argv[2], JSON.stringify(G, null, 1) + '\n'); console.log('moteurs.json :', JSON.stringify(moteurs.map(([y, z, q]) => [Math.round(y * k * 100) / 100, Math.round(((z - G.z0) * k + G.cy) * 100) / 100, q])));
