// Ecrit les positions validees (field_coord seul) dans le depot et, avec --install, dans la copie du jeu.
// Sans --write : montre seulement ce qui changerait.
const o = require('../research_effects/overlay.cjs'), L = require('./layout.cjs'), { fs, path, assert } = o, os = require('os');
const write = process.argv.includes('--write'), install = process.argv.includes('--install'), pos = {};
for (const t of L.TREES) Object.assign(pos, JSON.parse(fs.readFileSync(path.join(__dirname, 'layouts', t[0] + '.json'), 'utf8')));
const re = /("field_coord"\s*:\s*\[\s*)(-?\d+)(\s*,\s*)(-?\d+)(\s*\])/g, stamp = new Date().toISOString().replace(/[:.]/g, '-');
for (const [label, dir] of [['depot', o.base], ...(install ? [['jeu', o.installed]] : [])]) {
  const root = path.join(os.tmpdir(), 'SGR93-arbres-' + label + '-' + stamp), todo = [];
  for (const [id, [x, y]] of Object.entries(pos)) { const f = path.join(dir, 'entities', id + '.research_subject'), a = fs.readFileSync(f, 'utf8'); assert.equal([...a.matchAll(re)].length, 1, f);
    const b = a.replace(re, `$1${x}$3${y}$5`); const A = o.parse(a), B = o.parse(b); assert.deepEqual(B.field_coord, [x, y]); assert.deepEqual({ ...A, field_coord: 0 }, { ...B, field_coord: 0 }); if (a !== b) todo.push([f, a, b]); }
  console.log(label, Object.keys(pos).length, 'recherches,', todo.length, 'a deplacer');
  if (write) { fs.mkdirSync(root, { recursive: true }); for (const [f, a] of todo) fs.writeFileSync(path.join(root, path.basename(f)), a); for (const [f, , b] of todo) fs.writeFileSync(f, b); console.log('  ecrit ; sauvegarde', root); }
}
