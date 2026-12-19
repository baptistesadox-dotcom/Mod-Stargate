import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));

function getEnt(type, id) {
  for (const [layer, root] of [['main', MAIN], ['sgr2', SGR2]]) {
    const p = path.join(root, 'entities', `${id}.${type}`);
    if (fs.existsSync(p)) return { layer, path: p, data: rj(p) };
  }
  return null;
}

// Map every weapon -> which units use it
const weaponUsers = new Map();
const seenUnits = new Set();
for (const root of [MAIN, SGR2]) {
  for (const f of fs.readdirSync(path.join(root, 'entities')).filter(x => x.endsWith('.unit'))) {
    const uid = f.slice(0, -5);
    if (seenUnits.has(uid)) continue;
    seenUnits.add(uid);
    const u = rj(path.join(root, 'entities', f));
    for (const w of (u.weapons?.weapons || [])) {
      if (!weaponUsers.has(w.weapon)) weaponUsers.set(w.weapon, new Set());
      weaponUsers.get(w.weapon).add(uid);
    }
  }
}

const TARGETS = [
  'tauri_titan_hephestus', 'tauri_bc305_titan', 'asgard_titan_thor', 'wraith_titan_superhive',
  'ancients_titan_atlantis', 'asurans_titan_epheus', 'ori_adria_titan', 'goauld_titan_anubis', 'goauld_titan_baal',
  'tauri_starbase_hades', 'asurans_starbase_gaia', 'ori_starbase', 'asgard_starbase',
  'tauri_f302', 'tauri_f302_bomber', 'ancients_puddlejumper', 'ancients_shuttle',
  'wraith_frigate_scourge', 'wraith_cruiser_destroyer', 'asurans_cruiser_tantillus', 'ancients_corvette_covert_puddlejumper',
];

for (const uid of TARGETS) {
  const u = getEnt('unit', uid);
  const byW = new Map();
  for (const w of (u.data.weapons?.weapons || [])) {
    byW.set(w.weapon, (byW.get(w.weapon) || 0) + 1);
  }
  console.log(`\n[${u.layer}] ${uid} (spd=${u.data.physics?.max_linear_speed}, levels=${u.data.health?.levels?.length}):`);
  for (const [wid, cnt] of byW) {
    const w = getEnt('weapon', wid);
    const users = [...(weaponUsers.get(wid) || [])];
    console.log(`  ${cnt}x ${wid} [${w?.layer}] dmg=${w?.data?.damage} cd=${w?.data?.cooldown_duration} sharedWith(${users.length}): ${users.length <= 3 ? users.join(',') : users.slice(0,3).join(',') + '...'}`);
  }
}
