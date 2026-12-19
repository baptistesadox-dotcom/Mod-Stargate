'use strict';
// Extension de la peau asurane (style pilote 8.9.22) aux 9 autres vaisseaux asurans
// empruntant un modèle des Anciens (SGR2).
// Réutilise exactement la palette 8.9.22, habillage.py, meshlib.cjs, Blender 4.2, meshbuilder & texconv.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { parse, fixWinding } = require('C:/Users/bapti/Downloads/SGR2_Outils/Modeles_ori/meshlib.cjs');

const L = process.env.LOCALAPPDATA;
const MOD = path.join(L, 'sins2/mods/SGR2_Lore_Overhaul');
const ROOTS = [
  MOD,
  path.join(L, 'sins2/mods/modio/5762/mods/4286987'),
  path.join(L, 'sins2/mods/modio/5762/mods/4527333'),
  'C:/Program Files (x86)/Steam/steamapps/common/Sins2'
];

const TOOLS = process.env.APPDATA + '/Blender Foundation/Blender/4.2/scripts/addons/sins2-blender-extension-master/src/lib/tools';
const MESHBUILDER = TOOLS + '/meshbuilder/meshbuilder.exe';
const TEXCONV = TOOLS + '/texconv/texconv.exe';
const BLENDER = 'C:/Program Files/Blender Foundation/Blender 4.2/blender.exe';
const HABILLAGE_PY = 'C:/Users/bapti/Downloads/SGR2_Outils/Modeles_importes/habillage.py';

const OUT = 'C:/Users/bapti/Downloads/SGR2_Audit_Gemini/asurans_peau_9';
const WORK = path.join(OUT, 'travail');
const FINAL = path.join(OUT, 'mod');
const PNG = path.join(OUT, 'png');

// Exact 8.9.22 Asuran palette & material parameters
const PALETTE = { hull: [0.055, 0.055, 0.06], window: [1.0, 0.09, 0.04], light: [1.0, 0.11, 0.05], window_glow: 0.8, detail: 0.6 };
const MATIERE = { metallic_factor: 0.9, roughness_factor: 1, emissive_factor: 1.6, emissive_hue_strength: 0 };

const VAISSEAUX = [
  'asurans_frigate_scout',
  'asurans_frigate_colony',
  'asurans_frigate_destroyer',
  'asurans_cruiser_mirus',
  'asurans_cruiser_tantillus',
  'asurans_battlecruiser',
  'asurans_adamas',
  'asurans_capital_colony',
  'asurans_capital_battleship'
];

const find = rel => {
  for (const r of ROOTS) {
    const p = path.join(r, rel);
    if (fs.existsSync(p)) return p;
  }
  throw new Error('introuvable : ' + rel);
};
const J = p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const run = (exe, args, log) => {
  const fd = fs.openSync(log, 'w');
  const r = cp.spawnSync(exe, args, { windowsHide: true, stdio: ['ignore', fd, fd] });
  fs.closeSync(fd);
  return r;
};

fs.rmSync(OUT, { recursive: true, force: true });
for (const d of [WORK, PNG, path.join(FINAL, 'meshes'), path.join(FINAL, 'mesh_materials'), path.join(FINAL, 'textures')]) {
  fs.mkdirSync(d, { recursive: true });
}

const png = tex => {
  const p = path.join(PNG, tex + '.PNG');
  if (fs.existsSync(p)) return p;
  fs.copyFileSync(find('textures/' + tex + '.dds'), path.join(PNG, tex + '.dds'));
  const r = cp.spawnSync(TEXCONV, ['-nologo', '-y', '-ft', 'png', '-f', 'R8G8B8A8_UNORM', tex + '.dds'], { cwd: PNG, windowsHide: true, encoding: 'utf8' });
  if (r.status !== 0 || !fs.existsSync(p)) throw new Error('texconv ' + tex + ' : ' + r.stdout);
  return p;
};

console.log('Preparing 9 Asuran ships...');
const ships = VAISSEAUX.map(v => {
  const u = J(find('entities/' + v + '.unit'));
  const skin = u.skin_groups[0].skins[0];
  const s = J(find('entities/' + skin + '.unit_skin'));
  const source = s.skin_stages[0].unit_mesh.mesh;
  const name = 'sgr_asu_' + v.replace(/^asurans_/, '');
  const mesh = find('meshes/' + source + '.mesh');
  const o = parse(fs.readFileSync(mesh));
  const textures = {};
  for (const m of o.mats) {
    const mm = J(find('mesh_materials/' + m + '.mesh_material'));
    textures[m] = [png(mm.base_color_texture), png(mm.mask_texture)];
  }
  console.log(`  Ready: ${v} (${source} -> ${name}, ${o.ic / 3} tris, ${o.points.length} pts, ${o.mats.length} mats)`);
  return { vaisseau: v, skin, source, name, mesh, textures };
});

fs.writeFileSync(
  path.join(WORK, 'config.json'),
  JSON.stringify({ out: WORK, ...PALETTE, ships: ships.map(({ name, mesh, textures }) => ({ name, mesh, textures })) }, null, 1)
);

console.log('Launching Blender 4.2 bake for 9 ships...');
const t0 = Date.now();
const r = run(BLENDER, ['-b', '--factory-startup', '--python', HABILLAGE_PY, '--', path.join(WORK, 'config.json')], path.join(WORK, 'blender.log'));
const blog = fs.readFileSync(path.join(WORK, 'blender.log'), 'utf8');
if (r.status !== 0 || !/FINI/.test(blog)) {
  throw new Error('Blender failed:\n' + blog.slice(-2500));
}
const report = [`Blender: ${Math.round((Date.now() - t0) / 1000)} s`];
const liens = {};

for (const { vaisseau, skin, source, name, mesh } of ships) {
  const buf = fs.readFileSync(mesh);
  const o = parse(buf);
  const gp = path.join(WORK, name + '.gltf');
  const g = JSON.parse(fs.readFileSync(gp, 'utf8'));
  const node = g.nodes.find(n => n.mesh !== undefined);
  if (node.rotation || node.scale || node.translation) throw new Error('transformation ' + name);
  if (g.materials.length !== 1 || g.materials[0].name !== '0' || g.materials[0].doubleSided) {
    throw new Error('matiere ' + name + ' ' + JSON.stringify(g.materials));
  }
  node.name = name;
  node.children = [];
  for (const p of o.points) {
    node.children.push(g.nodes.length);
    g.nodes.push({ name: p.name, translation: p.translation });
  }
  fs.writeFileSync(gp, JSON.stringify(g));

  const mb = path.join(WORK, 'mb_' + name);
  fs.mkdirSync(mb, { recursive: true });
  const rr = run(MESHBUILDER, ['--input_path=' + gp, '--output_folder_path=' + mb, '--mesh_output_format=binary'], path.join(WORK, 'meshbuilder_' + name + '.log'));
  const mlog = fs.readFileSync(path.join(WORK, 'meshbuilder_' + name + '.log'), 'utf8');
  const beaut = (mlog.match(/run-beautify\.py not found/g) || []).length;
  if (rr.error || rr.status !== beaut || /^(ERROR|FATAL)/im.test(mlog)) {
    throw new Error('meshbuilder ' + name + ' : ' + mlog.slice(-800));
  }

  const res = fs.readFileSync(path.join(mb, name + '.mesh'));
  const wind = fixWinding(res);
  const fin = parse(res);

  // Restore exact 50-byte point transforms (including exact rotation/orientation!) from source mesh
  const left = [...o.points];
  for (const pt of fin.points) {
    const i = left.findIndex(a => a.name === pt.name && Math.hypot(...pt.translation.map((v, k) => v - a.translation[k])) < 0.05);
    if (i < 0) throw new Error(name + ' : repere inattendu ' + pt.name);
    const a = left.splice(i, 1)[0];
    buf.copy(res, pt.k, a.k, a.k + 50);
  }
  if (left.length) throw new Error(name + ' : reperes manquants (' + left.length + ')');

  // Write to FINAL staging AND install into MOD
  fs.writeFileSync(path.join(FINAL, 'meshes', name + '.mesh'), res);
  fs.writeFileSync(path.join(MOD, 'meshes', name + '.mesh'), res);

  const base = 'sgr_hab_' + name;
  const matJson = JSON.stringify({
    version: 1,
    base_color_texture: base + '_clr',
    occlusion_roughness_metallic_texture: base + '_orm',
    normal_texture: base + '_nrm',
    mask_texture: base + '_msk',
    base_color_factor: [1, 1, 1, 1],
    ...MATIERE
  }, null, 4) + '\n';
  fs.writeFileSync(path.join(FINAL, 'mesh_materials', name + '_0.mesh_material'), matJson);
  fs.writeFileSync(path.join(MOD, 'mesh_materials', name + '_0.mesh_material'), matJson);

  for (const k of ['clr', 'nrm', 'orm', 'msk']) {
    const tdir = path.join(WORK, 'tex');
    fs.mkdirSync(tdir, { recursive: true });
    fs.copyFileSync(path.join(WORK, `${base}_${k}.dds`), path.join(tdir, `${base}_${k}_src.dds`));
    const r2 = cp.spawnSync(TEXCONV, ['-nologo', '-y', '-m', '0', '-f', k === 'nrm' ? 'BC5_SNORM' : 'BC7_UNORM', `${base}_${k}_src.dds`], { cwd: tdir, windowsHide: true, encoding: 'utf8' });
    if (r2.status !== 0) throw new Error('texconv ' + k + ' ' + r2.stdout);
    fs.copyFileSync(path.join(tdir, `${base}_${k}_src.DDS`), path.join(FINAL, 'textures', `${base}_${k}.dds`));
    fs.copyFileSync(path.join(tdir, `${base}_${k}_src.DDS`), path.join(MOD, 'textures', `${base}_${k}.dds`));
  }

  // Update entities/<skin>.unit_skin in MOD
  const skinRel = `entities/${skin}.unit_skin`;
  const skinData = J(find(skinRel));
  for (const st of (skinData.skin_stages || [])) {
    if (st.unit_mesh && st.unit_mesh.mesh === source) {
      st.unit_mesh.mesh = name;
    }
  }
  fs.writeFileSync(path.join(MOD, skinRel), JSON.stringify(skinData, null, 4) + '\n', 'utf8');

  liens[skin] = [source, name];
  report.push(`${vaisseau} (${source}) -> ${name} : ${o.ic / 3} -> ${fin.ic / 3} tris (${wind.flipped} flipped), ${o.points.length} pts exacts, rayon ${Math.round(o.radius)} -> ${Math.round(fin.radius)}`);
}

fs.writeFileSync(path.join(OUT, 'liens.json'), JSON.stringify(liens, null, 2));
fs.writeFileSync(path.join(OUT, 'rapport.txt'), report.join('\n') + '\n');
console.log('\n=== SUCCES ===\n' + report.join('\n'));
