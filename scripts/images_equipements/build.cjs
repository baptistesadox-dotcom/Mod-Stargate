// Vraies images pour les equipements. node build.cjs [--apercu dossier] [--write]
// choix.json : equipement -> { y : centre vertical de la grande image, icone : [centre x, centre y, zoom], gamma : icone plus claire, capacite : bouton d'action propre a cet equipement, image : nom d'une image de sources/ partagee par plusieurs equipements, source } ; images d'origine dans sources/.
// Un equipement dont l'utilisateur a change l'image dans l'Encyclopedie est laisse tel quel.
'use strict';
let nb = 0; const os = require('os'), { execFileSync } = require('child_process'), o = require('../research_effects/overlay.cjs'), { fs, path, assert, base, root, entity } = o;
// Copie modifiee d'une fiche. Une fiche du mod d'origine ou du jeu est deja declaree par eux : elle n'est pas redeclaree ici.
const dessous = {}, declaree = (id, x) => (dessous[x] ??= new Set(o.layers.slice(1).flatMap(l => { const f = path.join(l, 'entities', x + '.entity_manifest'); return fs.existsSync(f) ? o.parse(fs.readFileSync(f, 'utf8')).ids : []; }))).has(id);
const revise = (id, x, f) => { if (!declaree(id, x)) return o.revise(id, x, f); const j = structuredClone(entity(id, x)); f(j); o.pending.set(`entities/${id}.${x}`, j); };
const ICI = __dirname, FF = path.join(root, 'tools/encyclopedie/outils/ffmpeg.exe'), C = JSON.parse(fs.readFileSync(path.join(ICI, 'choix.json'), 'utf8')), GRAND = [['', 459, 216], ['150', 689, 324], ['200', 918, 432]], PETIT = [['', 85, 40], ['150', 128, 60], ['200', 170, 80]];
const J = path.join(root, 'tools/encyclopedie/modifications.json'), siens = new Set(!fs.existsSync(J) ? [] : JSON.parse(fs.readFileSync(J, 'utf8')).historique.flatMap(h => h.changements).filter(c => c.p && /^(hud_icon|tooltip_picture)$/.test(c.p.join('.'))).map(c => c.fiche.replace(/^unit_item:/, '')));
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'SGR97-images-')), S = fs.readdirSync(path.join(ICI, 'sources')), img = [], faites = new Map();
for (const [id, r] of Object.entries(C)) {
  if (siens.has(id)) { console.log('image de l\'utilisateur gardee :', id); continue; }
  const f = S.find(f => path.parse(f).name === (r.image || id)); assert(f, 'source ' + id); const src = path.join(ICI, 'sources', f), cle = JSON.stringify([r.image || id, r.x, r.y, r.zoom, r.icone, r.gamma]), deja = faites.get(cle), n = deja || 'sgr97_' + id; faites.set(cle, n);
  // decoupe : zone au format w:h, centree en (cx, cy), agrandie de z ; bornee a l'image
  const zone = (w, h, cx, cy, z) => { const R = w / h, L = `min(iw\\,ih*${R})/${z}`, H = `${L}/${R}`; return `crop=${L}:${H}:clip(iw*${cx}-ow/2\\,0\\,iw-ow):clip(ih*${cy}-oh/2\\,0\\,ih-oh):exact=1,scale=${w}:${h}:flags=lanczos,setsar=1,format=rgba`; }, [ix, iy, iz] = r.icone;
  const sorties = [...GRAND.map(([s, w, h]) => [`${n}_tooltip_picture${s}.png`, zone(w, h, r.x ?? .5, r.y ?? .5, r.zoom || 1)]), ...PETIT.map(([s, w, h]) => [`${n}_hud_icon${s}.png`, zone(w, h, ix, iy, iz) + (r.gamma ? `,eq=gamma=${r.gamma},format=rgba` : '') + ',unsharp=3:3:0.5'])];
  if (!deja) execFileSync(FF, ['-v', 'error', '-y', '-i', src, '-filter_complex', `[0]split=${sorties.length}${sorties.map((_, i) => `[a${i}]`).join('')};` + sorties.map(([, z], i) => `[a${i}]${z}[b${i}]`).join(';'), ...sorties.flatMap(([f], i) => ['-map', `[b${i}]`, '-frames:v', '1', '-map_metadata', '-1', path.join(D, f)])], { stdio: ['ignore', 'ignore', 'pipe'] });
  if (!deja) img.push(...sorties.map(x => x[0])); nb++;
  revise(id, 'unit_item', j => { j.tooltip_picture = n + '_tooltip_picture'; j.hud_icon = n + '_hud_icon'; if (j.tooltip_icon) j.tooltip_icon = n + '_hud_icon'; });
  if (r.capacite) revise(r.capacite, 'ability', j => { j.gui.hud_icon = n + '_hud_icon'; if (j.gui.tooltip_picture) j.gui.tooltip_picture = n + '_tooltip_picture'; });
}
const neuves = img.filter(f => { const b = path.join(base, 'textures', f); return !fs.existsSync(b) || !fs.readFileSync(b).equals(fs.readFileSync(path.join(D, f))); }), files = o.changes();
console.log(nb, 'equipements,', neuves.length, 'images et', files.size, 'fichiers a changer'); for (const k of files.keys()) console.log('  ', k);
const a = process.argv.indexOf('--apercu'); if (a > 0) for (const f of img) fs.copyFileSync(path.join(D, f), path.join(process.argv[a + 1], f));
if (process.argv.includes('--write')) { for (const f of neuves) fs.copyFileSync(path.join(D, f), path.join(base, 'textures', f)); if (files.size) console.log('sauvegarde', o.write(files, 'images')); }
fs.rmSync(D, { recursive: true, force: true });
