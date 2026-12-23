// Coques asuranes : reprend le modele et les textures d'origine (Stargate Races 2) et ne repeint que la couleur.
// node coques_asuranes.cjs <dossier_travail> [vaisseau...]   -> meshes/, mesh_materials/, textures/ + liste.json
const { base, layers, fs, path, assert, parse } = require('../research_effects/overlay.cjs'), cp = require('child_process');
const [work, ...only] = process.argv.slice(2), ADDON = path.join(process.env.APPDATA, 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools/texconv/texconv.exe');
const PY = 'C:/Program Files/Blender Foundation/Blender 5.2/5.2/python/bin/python.exe';
const SHIPS = { frigate_scout: 0, frigate_colony: 0, frigate_light: 0, frigate_destroyer: 0, cruiser_mirus: 0, cruiser_tantillus: 0, battlecruiser: 0, adamas: 0, capital_colony: 0, capital_battleship: 0, aurora: 0 };
const find = (d, f, from = 1) => { for (const l of layers.slice(from)) { const p = path.join(l, d, f); if (fs.existsSync(p)) return p; } throw new Error('introuvable ' + f); };
const J = p => parse(fs.readFileSync(p, 'utf8'));
for (const d of ['meshes', 'mesh_materials', 'textures', 'tmp']) fs.mkdirSync(path.join(work, d), { recursive: true });
const run = (exe, args, cwd) => { const r = cp.spawnSync(exe, args, { cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(exe + '\n' + r.stdout + r.stderr); return r.stdout; };
const out = {}, done = new Set();
for (const s of Object.keys(SHIPS)) { if (only.length && !only.includes(s)) continue;
  const skin = J(find('entities', 'ancients_' + s + '.unit_skin')), source = skin.skin_stages[0].unit_mesh.mesh, buf = Buffer.from(fs.readFileSync(find('meshes', source + '.mesh')));
  const text = buf.toString('latin1'), mats = [...new Set(text.match(/[A-Za-z0-9_]{6,80}/g))].filter(m => /^ancients/i.test(m) && layers.slice(1).some(l => fs.existsSync(path.join(l, 'mesh_materials', m + '.mesh_material'))));
  assert(mats.length, s);
  for (const m of mats) { const n = 'asuranhd' + m.slice(8); assert.equal(n.length, m.length); // meme longueur : le fichier binaire garde sa structure
    let i = -1, k = 0; while ((i = buf.indexOf(m, i + 1, 'latin1')) >= 0) { const next = text[i + m.length]; if (/[A-Za-z0-9_]/.test(next) || text.slice(i - 6, i) === 'child.') continue; buf.write(n, i, 'latin1'); k++; } assert(k >= 1, m);
    if (done.has(n)) continue; done.add(n);
    // Une couleur par texture d'origine : plusieurs vaisseaux partagent leurs tourelles et leurs lance-drones.
    const M = J(find('mesh_materials', m + '.mesh_material')), clr = 'asuranhd_' + M.base_color_texture.toLowerCase();
    if (!done.has(clr)) { done.add(clr);
    fs.copyFileSync(find('textures', M.base_color_texture + '.dds'), path.join(work, 'tmp', n + '_c.dds')); fs.copyFileSync(find('textures', M.mask_texture + '.dds'), path.join(work, 'tmp', n + '_m.dds'));
    for (const x of ['_c', '_m']) run(ADDON, ['-nologo', '-y', '-ft', 'tga', '-f', 'R8G8B8A8_UNORM', '-m', '1', n + x + '.dds'], path.join(work, 'tmp'));
    process.stdout.write(run(PY, [path.join(__dirname, 'teinte_asurane.py'), path.join(work, 'tmp', n + '_c.tga'), path.join(work, 'tmp', n + '_m.tga'), path.join(work, 'tmp', clr + '.tga')]));
    run(ADDON, ['-nologo', '-y', '-m', '0', '-f', 'BC7_UNORM', '-o', '.', clr + '.tga'], path.join(work, 'tmp'));
    fs.copyFileSync(path.join(work, 'tmp', clr + '.dds'), path.join(work, 'textures', clr + '.dds')); }
    fs.writeFileSync(path.join(work, 'mesh_materials', n + '.mesh_material'), JSON.stringify({ ...M, base_color_texture: clr, metallic_factor: .9, emissive_factor: 1.6, emissive_hue_strength: 0 }, null, 2) + '\n'); }
  const mesh = 'asuranhd_' + s; fs.writeFileSync(path.join(work, 'meshes', mesh + '.mesh'), buf); out['asurans_' + s] = { mesh, source, mats }; console.log(s, '<-', source, mats.join(' ')); }
fs.rmSync(path.join(work, 'tmp'), { recursive: true, force: true }); fs.writeFileSync(path.join(work, 'liste.json'), JSON.stringify(out, null, 1));
