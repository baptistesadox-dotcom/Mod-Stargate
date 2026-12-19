import fs from 'fs';
import path from 'path';

const MAIN = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const SGR2 = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987';
const MEM  = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4527333';
const BASE = 'C:/Program Files (x86)/Steam/steamapps/common/Sins2';
const LAYERS_ORIG = [SGR2, MEM, BASE];

function readJson(rel, layers = LAYERS_ORIG) {
  for (const l of layers) {
    const p = path.join(l, rel);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  return null;
}

function saveMain(rel, obj) {
  fs.writeFileSync(path.join(MAIN, rel), JSON.stringify(obj, null, 4) + '\n', 'utf8');
}

function roundDec(v, d = 3) { const f = Math.pow(10, d); return Math.round(v * f) / f; }
const WPN_BAL_KEYS = ['damage', 'dps', 'cooldown_duration', 'penetration', 'range', 'bypass_shields_chance', 'burst_pattern', 'beam_duration'];

let syncedClones = 0;
let syncedInPlaceAsgard = 0;

// 1. Sync ALL <base>__<uid>.weapon clones for ANY original SGR2 Base-4 unit (Ancients, Asgard, Goa'uld, Wraith)
for (const fn of fs.readdirSync(path.join(MAIN, 'entities'))) {
  if (!/^(ancients|asgard|goauld|wraith)_.*\.weapon$/.test(fn) || !fn.includes('__')) continue;
  const stem = fn.slice(0, -7);
  const [baseW, uid] = stem.split('__');
  const origUnitPath = path.join(SGR2, 'entities', `${uid}.unit`);
  const origW = readJson(`entities/${baseW}.weapon`, LAYERS_ORIG);
  if (!fs.existsSync(origUnitPath) || !origW) continue;

  const origU = JSON.parse(fs.readFileSync(origUnitPath, 'utf8'));
  const curU  = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities', `${uid}.unit`), 'utf8'));
  const origCnt = (origU.weapons && origU.weapons.weapons || []).filter(w => w.weapon === baseW).length;
  const curCnt  = (curU.weapons && curU.weapons.weapons || []).filter(w => w.weapon === stem).length;
  if (!origCnt || !curCnt) continue;

  const ratio = origCnt / curCnt;
  const m = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities', fn), 'utf8'));
  for (const k of WPN_BAL_KEYS) {
    if (origW[k] !== undefined) m[k] = JSON.parse(JSON.stringify(origW[k]));
    else delete m[k];
  }
  if (m.damage !== undefined) m.damage = roundDec(m.damage * ratio, 3);
  if (m.dps !== undefined) m.dps = roundDec(m.dps * ratio, 3);
  saveMain(`entities/${fn}`, m);
  syncedClones++;
}

// 2. Sync ancients_titan_atlantis_drone -> exact original SGR2 ancients_drone balance
{
  const origW = readJson('entities/ancients_drone.weapon', LAYERS_ORIG);
  const m = JSON.parse(fs.readFileSync(path.join(MAIN, 'entities/ancients_titan_atlantis_drone.weapon'), 'utf8'));
  for (const k of WPN_BAL_KEYS) {
    if (origW[k] !== undefined) m[k] = JSON.parse(JSON.stringify(origW[k]));
    else delete m[k];
  }
  saveMain('entities/ancients_titan_atlantis_drone.weapon', m);
  syncedClones++;
}

// 3. Sync in-place consolidated exclusive weapons on Asgard original SGR2 units (odin, heimdall, danieljackson, titan_thor, etc.)
for (const fn of fs.readdirSync(path.join(SGR2, 'entities'))) {
  if (!fn.startsWith('asgard_') || !fn.endsWith('.unit')) continue;
  const mainUnitPath = path.join(MAIN, 'entities', fn);
  if (!fs.existsSync(mainUnitPath)) continue;
  const origU = JSON.parse(fs.readFileSync(path.join(SGR2, 'entities', fn), 'utf8'));
  const curU  = JSON.parse(fs.readFileSync(mainUnitPath, 'utf8'));
  const origCounts = {}, curCounts = {};
  for (const w of (origU.weapons && origU.weapons.weapons || [])) origCounts[w.weapon] = (origCounts[w.weapon] || 0) + 1;
  for (const w of (curU.weapons && curU.weapons.weapons || [])) curCounts[w.weapon] = (curCounts[w.weapon] || 0) + 1;

  for (const [wid, cCnt] of Object.entries(curCounts)) {
    if (wid.includes('__')) continue;
    const oCnt = origCounts[wid];
    if (!oCnt || oCnt === cCnt) continue;
    const origW = readJson(`entities/${wid}.weapon`, LAYERS_ORIG);
    const mainWPath = path.join(MAIN, 'entities', `${wid}.weapon`);
    if (!origW || !fs.existsSync(mainWPath)) continue;
    const ratio = oCnt / cCnt;
    const m = JSON.parse(fs.readFileSync(mainWPath, 'utf8'));
    for (const k of WPN_BAL_KEYS) {
      if (origW[k] !== undefined) m[k] = JSON.parse(JSON.stringify(origW[k]));
      else delete m[k];
    }
    if (m.damage !== undefined) m.damage = roundDec(m.damage * ratio, 3);
    if (m.dps !== undefined) m.dps = roundDec(m.dps * ratio, 3);
    saveMain(`entities/${wid}.weapon`, m);
    syncedInPlaceAsgard++;
  }
}

// 4. Fine-tune goauld_titan_baal to match original SGR2 goauld_titan_anubis (19k EHP, ~31.5k cost)
{
  const p = path.join(MAIN, 'entities/goauld_titan_baal.unit');
  const u = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const lv of u.health.levels) {
    if (lv.max_hull_points) lv.max_hull_points = Math.round(lv.max_hull_points * 1.40 / 10) * 10;
    if (lv.max_armor_points) lv.max_armor_points = Math.round(lv.max_armor_points * 1.40 / 10) * 10;
    if (lv.max_shield_points) lv.max_shield_points = Math.round(lv.max_shield_points * 1.40 / 10) * 10;
  }
  u.build.price = { credits: 12000, metal: 2800, crystal: 2400 };
  saveMain('entities/goauld_titan_baal.unit', u);
}

console.log({ syncedClones, syncedInPlaceAsgard });
