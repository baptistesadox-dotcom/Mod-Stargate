// Copie dans le jeu les fichiers du mod qui different. Sans --write : liste seulement. Sauvegarde les fichiers remplaces.
const { fs, path, base, installed, assert } = require('../research_effects/overlay.cjs'), os = require('os'), write = process.argv.includes('--write');
// --seulement=motif : n'installe que ces fichiers (utile quand une autre session travaille en parallele).
const only = process.argv.find(a => a.startsWith('--seulement=')), motif = only && new RegExp(only.slice(12));
const walk = (d, b = '') => fs.readdirSync(path.join(d, b), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d, b + e.name + '/') : [b + e.name]);
const todo = walk(base).filter(f => { if (motif && !motif.test(f)) return false; const a = path.join(base, f), b = path.join(installed, f); if (!fs.existsSync(b)) return true; const x = fs.statSync(a), y = fs.statSync(b); return x.size !== y.size || (Math.abs(x.mtimeMs - y.mtimeMs) >= 2 && !fs.readFileSync(a).equals(fs.readFileSync(b))); });
console.log(todo.length, 'fichiers a installer'); if (!write) { const c = {}; for (const f of todo) c[path.dirname(f) + ' ' + path.extname(f)] = (c[path.dirname(f) + ' ' + path.extname(f)] || 0) + 1; console.log(c); process.exit(); }
const save = fs.mkdtempSync(path.join(os.tmpdir(), 'SGR93-installation-')), neu = [];
for (const f of todo) { const b = path.join(installed, f); if (fs.existsSync(b)) { fs.mkdirSync(path.dirname(path.join(save, f)), { recursive: true }); fs.copyFileSync(b, path.join(save, f)); } else neu.push(f); }
fs.writeFileSync(path.join(save, 'nouveaux.json'), JSON.stringify(neu, null, 1));
for (const f of todo) { fs.mkdirSync(path.dirname(path.join(installed, f)), { recursive: true }); fs.copyFileSync(path.join(base, f), path.join(installed, f)); assert(fs.readFileSync(path.join(base, f)).equals(fs.readFileSync(path.join(installed, f)))); }
console.log('installe ; sauvegarde', save);
