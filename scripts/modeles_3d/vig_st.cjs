// node vig_st.cjs <nom> <dossier des rendus> <textures du mod> <sortie> : icones d'une structure, aux noms lus dans son apparence (l'image d'infobulle porte parfois un autre nom).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), [n, R, T, O] = process.argv.slice(2), G = JSON.parse(fs.readFileSync(path.join(__dirname, n, 'jeu.json'), 'utf8')), lire = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')), E = path.join(T, '../entities'); fs.mkdirSync(O, { recursive: true }); let nb = 0;
for (const id of G.unites) {
  const st = lire(path.join(E, lire(path.join(E, id + '.unit')).skin_groups[0].skins[0] + '.unit_skin')).skin_stages[0], g = st.gui, i = st.main_view_icon, N = { hud_icon: g.hud_icon, hud_picture: g.hud_picture, tooltip_picture: g.tooltip_picture, main_view_icon: i.icon, main_view_icon_selected: i.selected_icon, main_view_icon_sub_selected: i.sub_selected_icon }, A = fs.mkdtempSync(path.join(os.tmpdir(), 'vig-')), B = path.join(A, 's');
  for (const [k, nom] of Object.entries(N)) { if (!nom) throw new Error(id + ' ' + k); for (const s of ['', '150', '200']) fs.copyFileSync(path.join(T, nom + s + '.png'), path.join(A, 'x_' + k + s + '.png')); }
  execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'vignettes.ps1'), R, A, B, 'x', '-nu'], { stdio: 'pipe' });
  for (const [k, nom] of Object.entries(N)) for (const s of ['', '150', '200']) { fs.copyFileSync(path.join(B, 'x_' + k + s + '.png'), path.join(O, nom + s + '.png')); nb++; } fs.rmSync(A, { recursive: true, force: true }); }
console.log(n, nb, 'images');
