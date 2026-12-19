import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};
const LAYER_ORDER = ['main', 'sgr2', 'mem', 'base'];
const OUT_DIR = 'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch';

function walk(dir, baseDir = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, baseDir, out);
    else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      out.push({ rel, relLower: rel.toLowerCase(), full, size: fs.statSync(full).size });
    }
  }
  return out;
}
function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

const layerFiles = {};
const vfs = new Map();
for (const layer of LAYER_ORDER) {
  const list = walk(ROOTS[layer]);
  layerFiles[layer] = new Map(list.map(f => [f.relLower, f]));
}
for (const layer of [...LAYER_ORDER].reverse()) {
  for (const [k, f] of layerFiles[layer]) vfs.set(k, { ...f, layer });
}
function getEnt(type, id) {
  const f = vfs.get(`entities/${id.toLowerCase()}.${type}`);
  if (!f) return null;
  try { return { layer: f.layer, rel: f.rel, data: readJson(f.full) }; } catch { return null; }
}
const locEn = {};
const locFr = {};
for (const layer of [...LAYER_ORDER].reverse()) {
  const fe = layerFiles[layer].get('localized_text/en.localized_text');
  if (fe) Object.assign(locEn, readJson(fe.full));
  const ff = layerFiles[layer].get('localized_text/fr.localized_text');
  if (ff) Object.assign(locFr, readJson(ff.full));
}
const tr = (k) => locFr[k] || locEn[k] || k || '';

// 1. Wraith supply investigation (main vs sgr2 + wraith_research_max_supply_0)
console.log('=== 1. WRAITH SUPPLY MECHANIC ===');
const wMain = readJson(path.join(ROOTS.main, 'entities', 'sgr_wraith.player'));
const wSgr2 = readJson(path.join(ROOTS.sgr2, 'entities', 'sgr_wraith.player'));
console.log('  main sgr_wraith max_supply:', JSON.stringify(wMain.max_supply));
console.log('  sgr2 sgr_wraith max_supply:', JSON.stringify(wSgr2.max_supply));
console.log('  wraith_research_max_supply_0:', JSON.stringify(getEnt('research_subject', 'wraith_research_max_supply_0')?.data));
console.log('  wraith_research_max_supply_4:', JSON.stringify(getEnt('research_subject', 'wraith_research_max_supply_4')?.data));
console.log('  wraith_capital_hiveship supply/planet_mods:', JSON.stringify(getEnt('unit', 'wraith_capital_hiveship')?.data?.player_modifiers || getEnt('unit', 'wraith_capital_hiveship')?.data?.passive_buffs || null));

// 2. Ori Titan, Ori Starbase, Tau'ri Starbase, Tau'ri duplicates & unit_limits
console.log('\n=== 2. ORI TITAN/STARBASE & TAURI DUPLICATES/LIMITS ===');
for (const uid of ['ori_adria_titan', 'ori_starbase', 'tauri_starbase_hades', 'tauri_bc304', 'tauri_bc304_daedalus', 'tauri_carrier', 'tauri_cruiser_hera', 'tauri_bc305_titan', 'tauri_titan_hephestus']) {
  const u = getEnt('unit', uid)?.data;
  if (!u) continue;
  const lv = u.health?.levels?.[0] || {};
  const skin = u.skins?.[0] ? getEnt('unit_skin', u.skins[0])?.data : null;
  const nm = tr(skin?.skin_stages?.[0]?.gui?.name);
  let dps = 0, penSum = 0;
  for (const wRef of (u.weapons?.weapons || [])) {
    const w = getEnt('weapon', wRef.weapon)?.data;
    if (!w || w.weapon_type === 'planet_bombing') continue;
    const d = (w.damage || 0) / Math.max(w.cooldown_duration || 1, 0.05);
    dps += d; penSum += d * (w.penetration || 0);
  }
  console.log(`  ${uid.padEnd(24)} "${nm}" | sup=${u.build?.supply_cost} | H/A(s)/S=${lv.max_hull_points}/${lv.max_armor_points}(${lv.armor_strength})/${lv.max_shield_points} | DPS=${dps.toFixed(1)} pen=${dps>0?Math.round(penSum/dps):0} | spd=${u.physics?.max_linear_speed} | sc=${u.carrier?.base_max_squadron_capacity||0} | mesh=${skin?.skin_stages?.[0]?.unit_mesh?.mesh} | prereq=${JSON.stringify(u.build?.prerequisites)} | abs=${JSON.stringify((u.abilities||[]).flatMap(a=>a.abilities||[]))}`);
}
const tauriPl = getEnt('player', 'sgr_tauri').data;
console.log('  sgr_tauri unit_limits:', JSON.stringify(tauriPl.unit_limits));
console.log('  sgr_ancients unit_limits:', JSON.stringify(getEnt('player', 'sgr_ancients').data.unit_limits));

// 3. ALL Strikecraft comparison (with squadron_size & build_time!)
console.log('\n=== 3. ALL STRIKECRAFT COMPARISON ===');
const PLAYABLE = ['sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_wraith', 'sgr_asurans', 'sgr_ori', 'sgr_tauri'];
for (const pid of PLAYABLE) {
  const pl = getEnt('player', pid).data;
  for (const scId of (pl.buildable_strikecraft || [])) {
    const u = getEnt('unit', scId)?.data;
    if (!u) continue;
    const lv = u.health?.levels?.[0] || {};
    const sqSize = u.strikecraft?.squadron_size || 1;
    const bt = u.strikecraft?.build_time || u.build?.build_time || 0;
    let dps = 0, pen = 0, bypass = 0;
    for (const wRef of (u.weapons?.weapons || [])) {
      const w = getEnt('weapon', wRef.weapon)?.data;
      if (!w) continue;
      const d = (w.damage || 0) / Math.max(w.cooldown_duration || 1, 0.05);
      dps += d; pen = w.penetration || 0;
      bypass = w.firing?.bypass_shields_chance ?? w.firing?.torpedo_firing_definition?.bypass_shields_chance ?? 0;
    }
    const ehp = (lv.max_hull_points||0) + (lv.max_armor_points||0) + (lv.max_shield_points||0);
    console.log(`  [${pid.padEnd(12)}] ${scId.padEnd(32)} sqSize=${sqSize} bt=${bt}s | unitDPS=${dps.toFixed(1)} sqDPS=${(dps*sqSize).toFixed(1)} | unitEHP=${ehp} sqEHP=${ehp*sqSize} | pen=${pen} byp=${bypass} spd=${u.physics?.max_linear_speed}`);
  }
}

// 4. Check galaxy_generator.uniforms & pirate_npc / lucian
console.log('\n=== 4. GALAXY_GENERATOR.UNIFORMS (FULL) ===');
console.log(fs.readFileSync(path.join(ROOTS.main, 'uniforms', 'galaxy_generator.uniforms'), 'utf8'));
const lucianFiles = [...layerFiles.main.keys()].filter(k => k.includes('lucian'));
console.log('  Files matching "lucian" in MAIN:', lucianFiles);

// 5. 3D MESHES AUDIT IN MAIN
console.log('\n=== 5. 3D MESHES AUDIT IN MAIN ===');
const meshFiles = [...layerFiles.main.values()].filter(f => f.relLower.startsWith('meshes/') && f.relLower.endsWith('.mesh'));
const totalMeshMB = meshFiles.reduce((s, f) => s + f.size, 0) / (1024 * 1024);
const sortedMeshes = [...meshFiles].sort((a, b) => b.size - a.size);
console.log(`  MAIN meshes: ${meshFiles.length} files, total ${totalMeshMB.toFixed(2)} MB`);
console.log('  Top 15 largest meshes in MAIN:');
for (const m of sortedMeshes.slice(0, 15)) {
  console.log(`    ${m.rel.padEnd(50)} ${(m.size / (1024 * 1024)).toFixed(2)} MB`);
}
// Compare with base game average & max mesh sizes!
const baseMeshes = [...layerFiles.base.values()].filter(f => f.relLower.startsWith('meshes/') && f.relLower.endsWith('.mesh'));
const baseMaxMesh = [...baseMeshes].sort((a, b) => b.size - a.size)[0];
const baseAvgMeshKB = (baseMeshes.reduce((s, f) => s + f.size, 0) / baseMeshes.length) / 1024;
const mainAvgMeshKB = (meshFiles.reduce((s, f) => s + f.size, 0) / meshFiles.length) / 1024;
console.log(`  Benchmark vs BASE: base avg=${baseAvgMeshKB.toFixed(1)} KB (max ${baseMaxMesh.rel} = ${(baseMaxMesh.size/1024/1024).toFixed(2)} MB) | main avg=${mainAvgMeshKB.toFixed(1)} KB`);

// 6. TEXTURES AUDIT (DDS & PNG headers!)
console.log('\n=== 6. TEXTURES AUDIT (DDS + PNG) IN MAIN ===');
const texFiles = [...layerFiles.main.values()].filter(f => f.relLower.startsWith('textures/'));
let ddsCount = 0, ddsBytes = 0, pngCount = 0, pngBytes = 0;
const ddsFormats = {};
const ddsNoMips = [];
const ddsNpot = [];
const ddsOversized = [];
const pngOversized = [];
const ddsUncompressed = [];
const isPow2 = (n) => n > 0 && (n & (n - 1)) === 0;

for (const f of texFiles) {
  if (f.relLower.endsWith('.dds')) {
    ddsCount++; ddsBytes += f.size;
    const fd = fs.openSync(f.full, 'r');
    const buf = Buffer.alloc(148);
    fs.readSync(fd, buf, 0, 148, 0);
    fs.closeSync(fd);
    if (buf.toString('ascii', 0, 4) === 'DDS ') {
      const h = buf.readUInt32LE(12);
      const w = buf.readUInt32LE(16);
      const mips = buf.readUInt32LE(28);
      const pfFlags = buf.readUInt32LE(80);
      let fmt = 'UNKNOWN';
      if (pfFlags & 0x4) {
        const fourcc = buf.toString('ascii', 84, 88);
        if (fourcc === 'DX10') {
          const dxgi = buf.readUInt32LE(128);
          fmt = `DX10(dxgi=${dxgi})`;
        } else fmt = fourcc;
      } else {
        const bpp = buf.readUInt32LE(88);
        fmt = `UNCOMPRESSED_${bpp}bpp`;
        ddsUncompressed.push({ rel: f.rel, w, h, mb: +(f.size / 1024 / 1024).toFixed(2) });
      }
      ddsFormats[fmt] = (ddsFormats[fmt] || 0) + 1;
      if (mips <= 1 && w >= 256 && h >= 256) ddsNoMips.push({ rel: f.rel, w, h, fmt, mb: +(f.size / 1024 / 1024).toFixed(2) });
      if (!isPow2(w) || !isPow2(h)) ddsNpot.push({ rel: f.rel, w, h });
      if (w > 2048 || h > 2048) ddsOversized.push({ rel: f.rel, w, h, fmt, mb: +(f.size / 1024 / 1024).toFixed(2) });
    }
  } else if (f.relLower.endsWith('.png')) {
    pngCount++; pngBytes += f.size;
    const fd = fs.openSync(f.full, 'r');
    const buf = Buffer.alloc(24);
    fs.readSync(fd, buf, 0, 24, 0);
    fs.closeSync(fd);
    if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') {
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      if (w > 2048 || h > 2048 || f.size > 2 * 1024 * 1024) {
        pngOversized.push({ rel: f.rel, w, h, mb: +(f.size / 1024 / 1024).toFixed(2) });
      }
    }
  }
}
console.log(`  DDS: ${ddsCount} files (${(ddsBytes/1024/1024).toFixed(2)} MB) | Formats: ${JSON.stringify(ddsFormats)}`);
console.log(`  DDS uncompressed: ${ddsUncompressed.length}, no-mips (>=256): ${ddsNoMips.length}, NPOT: ${ddsNpot.length}, >2048px: ${ddsOversized.length}`);
if (ddsUncompressed.length) console.log('    Uncompressed DDS sample:', ddsUncompressed.slice(0, 8));
if (ddsNoMips.length) console.log('    No-mips DDS sample:', ddsNoMips.slice(0, 8));
if (ddsOversized.length) console.log('    >2048px DDS sample:', ddsOversized.sort((a,b)=>b.mb-a.mb).slice(0, 10));
console.log(`  PNG: ${pngCount} files (${(pngBytes/1024/1024).toFixed(2)} MB) | >2048px or >2MB: ${pngOversized.length}`);
if (pngOversized.length) console.log('    Large PNG sample:', pngOversized.sort((a,b)=>b.mb-a.mb).slice(0, 10));

// Duplicate file content check in MAIN (textures + meshes + sounds) via SHA-256!
const hashGroups = new Map();
for (const f of [...meshFiles, ...texFiles, ...[...layerFiles.main.values()].filter(x => x.relLower.startsWith('sounds/') && x.relLower.endsWith('.ogg'))]) {
  if (f.size < 1024) continue;
  const h = crypto.createHash('sha1').update(fs.readFileSync(f.full)).digest('hex');
  if (!hashGroups.has(h)) hashGroups.set(h, []);
  hashGroups.get(h).push(f);
}
let dupGroups = 0, dupExtraFiles = 0, dupWastedBytes = 0;
const topDups = [];
for (const [, grp] of hashGroups) {
  if (grp.length > 1) {
    dupGroups++;
    dupExtraFiles += grp.length - 1;
    const wasted = grp[0].size * (grp.length - 1);
    dupWastedBytes += wasted;
    topDups.push({ count: grp.length, eachKB: +(grp[0].size/1024).toFixed(1), wastedMB: +(wasted/1024/1024).toFixed(2), sample: grp.slice(0, 3).map(x => x.rel) });
  }
}
console.log(`  Exact binary duplicate assets in MAIN: ${dupGroups} groups, ${dupExtraFiles} redundant copies, ${(dupWastedBytes/1024/1024).toFixed(2)} MB wasted`);
for (const d of topDups.sort((a,b)=>b.wastedMB-a.wastedMB).slice(0, 10)) {
  console.log(`    ${d.count}x (${d.eachKB}KB each, ${d.wastedMB}MB wasted): ${d.sample.join(', ')}`);
}

// 7. AUDIO AUDIT IN MAIN
console.log('\n=== 7. AUDIO AUDIT IN MAIN ===');
const oggFiles = [...layerFiles.main.values()].filter(f => f.relLower.startsWith('sounds/') && f.relLower.endsWith('.ogg'));
const soundFiles = [...layerFiles.main.values()].filter(f => f.relLower.startsWith('sounds/') && f.relLower.endsWith('.sound'));
const totalOggMB = oggFiles.reduce((s, f) => s + f.size, 0) / (1024 * 1024);
const largeNonStreaming = [];
const soundGroups = {};
for (const sf of soundFiles) {
  const d = readJson(sf.full);
  soundGroups[d.sound_group || '(none)'] = (soundGroups[d.sound_group || '(none)'] || 0) + 1;
  const stem = path.basename(sf.relLower, '.sound');
  const ogg = layerFiles.main.get(`sounds/${stem}.ogg`);
  if (ogg && ogg.size > 1024 * 1024 && !d.is_streaming) {
    largeNonStreaming.push({ rel: sf.rel, oggMB: +(ogg.size/1024/1024).toFixed(2), group: d.sound_group });
  }
}
console.log(`  OGGs: ${oggFiles.length} (${totalOggMB.toFixed(2)} MB), .sound defs: ${soundFiles.length}`);
console.log(`  Sound groups: ${JSON.stringify(soundGroups)}`);
console.log(`  Large (>1MB) OGGs without is_streaming=true: ${largeNonStreaming.length}`, largeNonStreaming.slice(0, 10));
// Check voice / dialogue sound coverage per faction in player.sounds!
console.log('  Player dialogue/music coverage:');
for (const pid of ['sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_goauld_baal', 'sgr_wraith', 'sgr_asurans', 'sgr_ori', 'sgr_tauri']) {
  const pl = getEnt('player', pid).data;
  const uiSnds = pl.sounds?.user_interface_sounds || {};
  const totalSnds = Object.keys(uiSnds).length;
  const dialogueSnds = Object.values(uiSnds).filter(x => x?.is_dialogue).length;
  const customSgrSnds = Object.values(uiSnds).filter(x => typeof x?.sound === 'string' && (x.sound.includes('sgr') || x.sound.includes('ancients') || x.sound.includes('asgard') || x.sound.includes('goauld') || x.sound.includes('wraith') || x.sound.includes('tauri') || x.sound.includes('ori') || x.sound.includes('asuran'))).length;
  console.log(`    ${pid.padEnd(16)}: ui_sounds=${totalSnds}, dialogue=${dialogueSnds}, stargate_custom=${customSgrSnds}`);
}

// 8. LOCALIZATION & LORE QUALITY AUDIT (Leftover Vanilla Sins 2 terms + Terminology consistency!)
console.log('\n=== 8. LOCALIZATION & LORE QUALITY AUDIT ===');
const mainEn = readJson(path.join(ROOTS.main, 'localized_text', 'en.localized_text'));
const mainFr = readJson(path.join(ROOTS.main, 'localized_text', 'fr.localized_text'));

const vanillaTerms = /\b(TEC|Advent|Vasari|Kol\b|Sova\b|Marza\b|Ragnarov|Kultorask|Kortul|Vorastra|Ankylon|Coronata|Eradica|Trader Emergency Coalition|Phase Space|Psi Power)\b/i;
const vanillaHitsFr = [];
const vanillaHitsEn = [];
for (const [k, v] of Object.entries(mainFr)) {
  if (typeof v === 'string' && vanillaTerms.test(v)) vanillaHitsFr.push({ k, v: v.slice(0, 120) });
}
for (const [k, v] of Object.entries(mainEn)) {
  if (typeof v === 'string' && vanillaTerms.test(v)) vanillaHitsEn.push({ k, v: v.slice(0, 120) });
}
console.log(`  Vanilla Sins 2 terms found in MAIN FR: ${vanillaHitsFr.length}, MAIN EN: ${vanillaHitsEn.length}`);
for (const h of vanillaHitsFr.slice(0, 15)) console.log(`    [FR] ${h.k}: ${h.v}`);
for (const h of vanillaHitsEn.slice(0, 10)) console.log(`    [EN] ${h.k}: ${h.v}`);

// Terminology consistency in FR (ZPM vs E2PZ, Stargate vs Porte des Étoiles, Anciens vs Lantiens, Ori vs Oris)
const termCountsFr = {
  ZPM: 0, E2PZ: 0, Stargate: 0, Porte_des_Etoiles: 0,
  Anciens: 0, Lantiens: 0, Oris: 0, Ori_sing: 0,
  Hive: 0, Ruche: 0, Wraiths: 0, Wraith_sing: 0,
  Naquadah: 0, Naqahdah: 0,
};
for (const v of Object.values(mainFr)) {
  if (typeof v !== 'string') continue;
  if (/\bZPM\b/.test(v)) termCountsFr.ZPM++;
  if (/\bE2PZ\b/.test(v)) termCountsFr.E2PZ++;
  if (/\bStargate\b/i.test(v)) termCountsFr.Stargate++;
  if (/Porte des [EÉeé]toiles/i.test(v)) termCountsFr.Porte_des_Etoiles++;
  if (/\bAnciens?\b/.test(v)) termCountsFr.Anciens++;
  if (/\bLantiens?\b/i.test(v)) termCountsFr.Lantiens++;
  if (/\bOris\b/.test(v)) termCountsFr.Oris++;
  if (/\bOri\b/.test(v)) termCountsFr.Ori_sing++;
  if (/\bHive\b/i.test(v)) termCountsFr.Hive++;
  if (/\bRuche/i.test(v)) termCountsFr.Ruche++;
  if (/\bWraiths\b/.test(v)) termCountsFr.Wraiths++;
  if (/\bWraith\b/.test(v)) termCountsFr.Wraith_sing++;
  if (/\bNaquadah\b/i.test(v)) termCountsFr.Naquadah++;
  if (/\bNaqahdah\b/i.test(v)) termCountsFr.Naqahdah++;
}
console.log('  FR terminology distribution:', JSON.stringify(termCountsFr));

// Check for mojibake / encoding glitches or untranslated English phrases in FR
const mojibakeFr = Object.entries(mainFr).filter(([, v]) => typeof v === 'string' && /Ã©|Ã¨|Ã |â€™|â€œ|/.test(v));
console.log(`  FR mojibake/encoding glitches: ${mojibakeFr.length}`);
if (mojibakeFr.length) console.log('    Samples:', mojibakeFr.slice(0, 10));

fs.writeFileSync(path.join(OUT_DIR, '13_assets_and_lore.json'), JSON.stringify({
  ddsFormats, ddsUncompressed, ddsNoMips, ddsNpot, ddsOversized, pngOversized,
  topDups: topDups.sort((a,b)=>b.wastedMB-a.wastedMB).slice(0, 30),
  largeNonStreaming, soundGroups, vanillaHitsFr, vanillaHitsEn, termCountsFr, mojibakeFr,
}, null, 2));
