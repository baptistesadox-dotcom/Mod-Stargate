// Table de survol des .mesh : ce que le jeu lit quand la souris passe sur un modele (build_and_sort_under_cursor_mesh_items).
// Fin du fichier, apres les points : os, matieres, un octet, puis 6 directions { largeur, hauteur, cases { x, y, triangles, triangles }, deux listes de cases },
// enfin un octet et une liste de triangles de surface. Un triangle = position de son premier indice.
// Une position au-dela de la liste des indices fait planter le jeu (std::out_of_range) : ne JAMAIS raccourcir la liste des indices d'un .mesh. Constate le 24/12/2026.
// node survol.cjs <dossier de .mesh> ... : controle tous les modeles.
'use strict';
const X = require('./mesh.cjs');
function lire(m) { const b = m.b; let q = m.p1; const u = () => { if (q + 8 > b.length) throw new Error('fin de fichier'); const v = Number(b.readBigUInt64LE(q)); q += 8; return v; }, liste = () => { const z = u(); if (q + 8 * z > b.length) throw new Error('liste trop longue'); const L = []; for (let j = 0; j < z; j++) L.push(u()); return L; };
  const os = u(); if (os) return null; const nm = u(); for (let i = 0; i < nm; i++) { const z = b.readUInt32LE(q); q += 4 + z; } q++; const dirs = [];
  for (let d = 0; d < 6; d++) { const D = { l: u(), h: u(), cases: [] }, n = u(); for (let i = 0; i < n; i++) D.cases.push({ x: u(), y: u(), a: liste(), b: liste() }); for (let k = 0; k < 2; k++) { const z = u(); q += 16 * z; } dirs.push(D); }
  const drapeau = b[q++], surface = drapeau ? liste() : []; return { dirs, surface, reste: b.length - q }; }
function fautes(m) { const s = lire(m); if (!s) return 0; const mauvais = t => t % 3 || t + 2 >= m.i.length; let n = s.surface.filter(mauvais).length; for (const D of s.dirs) for (const c of D.cases) n += c.a.filter(mauvais).length + c.b.filter(mauvais).length; for (let i = 0; i < m.i.length; i++) if (m.i[i] >= m.v.length) n++; return n; }
module.exports = { lire, fautes };
if (require.main === module) { const fs = require('fs'), path = require('path'); let n = 0, bad = 0, ill = 0; for (const d of process.argv.slice(2)) for (const f of fs.readdirSync(d).filter(f => f.endsWith('.mesh'))) { n++; try { const m = X.open(path.join(d, f)), k = fautes(m), s = lire(m); if (k) { bad++; console.log('  PLANTAGE AU SURVOL', f, ':', k, 'renvois vers des triangles absents'); } if (s?.reste) { ill++; console.log('  fin inattendue', f, s.reste); } } catch (e) { ill++; console.log('  illisible', f, e.message.slice(0, 80)); } } console.log(n, 'modeles,', bad, 'dangereux,', ill, 'illisibles'); process.exitCode = bad ? 1 : 0; }
