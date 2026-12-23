// jobs.cjs <sortie.json> <dossier supplementaire|-> id=mesh:az:el:zoom:cx:cy ...
const { layers, fs, path, parse } = require('../research_effects/overlay.cjs'); const [out, extra, ...L] = process.argv.slice(2); const R = [...(extra === '-' ? [] : [extra]), ...layers];
const idx = d => { const m = new Map(); for (const l of R) { const p = path.join(l, d); if (fs.existsSync(p)) for (const f of fs.readdirSync(p)) if (!m.has(f.toLowerCase())) m.set(f.toLowerCase(), path.join(p, f)); } return m; };
const T = idx('textures'), M = idx('mesh_materials'), G = idx('meshes'), tex = n => n ? T.get(n.toLowerCase() + '.dds') || T.get(n.toLowerCase() + '.png') || null : null, mats = {};
const jobs = L.map(a => { const [id, r] = a.split('='), [mesh, az, el, zoom, cx, cy, w, h] = r.split(':'), f = G.get(mesh.toLowerCase() + '.mesh'); if (!f) throw new Error(mesh);
  for (const m of new Set(fs.readFileSync(f).toString('latin1').match(/[A-Za-z0-9_]{4,80}/g))) { const q = M.get(m.toLowerCase() + '.mesh_material'); if (q) { const o = parse(fs.readFileSync(q, 'utf8')); mats[m.toLowerCase()] = { clr: tex(o.base_color_texture), orm: tex(o.occlusion_roughness_metallic_texture), msk: tex(o.mask_texture), nrm: tex(o.normal_texture), f: o.base_color_factor, m: o.metallic_factor, emi: o.emissive_factor }; } }
  return { id, mesh: f, az: +az || 38, el: +el || 24, zoom: +zoom || 1, cx: cx === undefined || cx === '' ? .5 : +cx, cy: cy === undefined || cy === '' ? .5 : +cy, w: +w || 1200, h: +h || 800 }; });
fs.writeFileSync(out, JSON.stringify({ jobs, materiaux: mats }));
