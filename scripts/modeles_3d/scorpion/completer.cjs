// node completer.cjs <racine du projet> : apres poser.cjs. Sorties de hangar, moteurs, puis listes des scripts (moteurs, boucliers, ancien rayon) pour qu'une relance ne ramene pas l'ancienne coque.
'use strict';
const fs = require('fs'), path = require('path'), R = process.argv[2], X = require(path.join(R, 'scripts/audit_complet/mesh.cjs')), M = path.join(R, 'mod/SGR2_Lore_Overhaul'), U = 'tauri_capital_scorpion', S = path.join(R, 'scripts'), r = x => Math.round(x * 100) / 100;
const change = (f, g) => { const t = fs.readFileSync(f, 'utf8'), rn = t.includes('\r\n'), j = JSON.parse(t.replace(/^\uFEFF/, '')); g(j); const s = JSON.stringify(j, null, t.match(/\n([ \t]+)"/)?.[1] || '  ') + (/\n$/.test(t) ? '\n' : ''); fs.writeFileSync(f, rn ? s.replace(/\n/g, '\r\n') : s); };
const m = X.open(path.join(M, 'meshes/sgr95_tauri_capital_scorpion.mesh')), H = m.points.filter(p => p.name === 'hangar').map(p => p.p.map(r)), moteurs = [[74.93, -11.12, 16], [94.94, -11.12, 16], [114.7, -11.12, 16], [15.91, -9.32, 12], [0, 11.72, 28]];
// Meme calcul que audit_complet/modeles.cjs : chaque moteur au ras de sa tuyere.
m.points = m.points.filter(p => !/^exhaust/.test(p.name)); moteurs.flatMap(([x, y, d]) => x ? [[x, y, d], [-x, y, d]] : [[x, y, d]]).forEach(([x, y, d], i) => { let z = 1e9; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, s = X.surface(m, 2, -1, x + Math.cos(a) * d * .3, y + Math.sin(a) * d * .3); if (s !== null) z = Math.min(z, s); } if (z > 0) throw new Error('tuyere ' + i); X.put(m, 'exhaust.' + i, [x, y, r(z)], X.AR); }); fs.writeFileSync(path.join(M, 'meshes/sgr95_tauri_capital_scorpion.mesh'), X.bytes(m));
const D = moteurs.flatMap(([x, , d]) => x ? [d, d] : [d]);
change(path.join(M, 'entities', U + '.unit'), u => { if (u.carrier.hangar_data.length !== H.length) throw new Error('hangars'); u.carrier.hangar_data.forEach((h, i) => { h.hangar_basis.position = H[i]; }); });
change(path.join(M, 'entities', U + '.unit_skin'), s => { for (const e of s.skin_stages) e.effects.exhaust_effects.particle_effects = D.map((d, i) => ({ mesh_point: 'exhaust.' + i, particle_effect: 'sgr95_scorpion_lueur_' + ({ 16: 'aile', 12: 'ventre', 28: 'centre' })[d] })); });
// Pas de flammes sur cette coque (demande du 23/12) : le Scorpion sort de la liste des moteurs, sinon audit_complet/build.cjs les remettrait.
{ const f = path.join(S, 'audit_complet/moteurs.json'), a = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, a.replace(/^ *"tauri_capital_scorpion":.*\r?\n/m, '')); JSON.parse(fs.readFileSync(f, 'utf8')); }
change(path.join(S, 'audit_complet/points.json'), p => { delete p.moteurs[U]; });
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'lueurs.cjs'), path.join(M, 'effects')]);
{ const f = path.join(S, 'retours_2212/build.cjs'), t = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, t.replace("// Scorpion : le rayon part des deux emetteurs de proue, l'un apres l'autre. Achille :", "// Scorpion : nouvelle coque le 23/12, armes placees par modeles_3d/scorpion. Achille :").replace(/^arms\('tauri_capital_scorpion'.*\r?\n/m, '')); }
{ const f = path.join(S, 'boucliers/liste.json'), l = JSON.parse(fs.readFileSync(f, 'utf8')); if (!l.includes(U)) change(f, j => j.push(U)); }
console.log('hangars', H.length, 'moteurs', D.length);
