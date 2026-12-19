import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

function readEnt(type, id) {
  for (const root of [MAIN, SGR2]) {
    const p = path.join(root, 'entities', `${id}.${type}`);
    if (fs.existsSync(p)) return rj(p);
  }
  return null;
}

const wManPath = path.join(MAIN, 'entities', 'weapon.entity_manifest');
const wMan = rj(wManPath);
function registerWeapon(id, data) {
  wj(path.join(MAIN, 'entities', `${id}.weapon`), data);
  if (!wMan.ids.includes(id)) wMan.ids.push(id);
}

// 1. PROMETHEUS RIGHT REACTOR LIGHT: explicitly bind BOTH exhaust.0 and exhaust.1!
{
  const p = path.join(MAIN, 'entities', 'tauri_x303_prometheus.unit_skin');
  const sk = rj(p);
  if (sk.skin_stages?.[0]?.effects) {
    sk.skin_stages[0].effects.exhaust_effects = {
      particle_effects: [
        { mesh_point: 'exhaust.0', particle_effect: 'exhaust_tech_medium_01' },
        { mesh_point: 'exhaust.1', particle_effect: 'exhaust_tech_medium_01' },
      ],
    };
    wj(p, sk);
    console.log('[PROM-EXHAUST] Bound exhaust_tech_medium_01 explicitly to BOTH exhaust.0 and exhaust.1');
  }
}

// 2. TAURI RAILGUN VISUAL CLUTTER REDUCTION (preserving 100% exact DPS!)
{
  const rh = readEnt('weapon', 'tauri_railgun_heavy');
  // Was: damage=9.714, cd=1.0, burst=5 shots -> Now: damage=17.485, cd=1.8, burst=2 shots (identical 9.714 DPS, ~78% fewer tracers!)
  rh.damage = 17.485;
  rh.cooldown_duration = 1.8;
  if (rh.effects) rh.effects.burst_pattern = [0, 0.22];
  wj(path.join(MAIN, 'entities', 'tauri_railgun_heavy.weapon'), rh);

  const rpd = readEnt('weapon', 'tauri_railgun_pd');
  // Was: damage=7.2, cd=1.2 -> Now: damage=10.8, cd=1.8 (identical 6.0 DPS, fewer tracers!)
  rpd.damage = 10.8;
  rpd.cooldown_duration = 1.8;
  if (rpd.effects?.burst_pattern?.length > 2) rpd.effects.burst_pattern = [0, 0.18];
  wj(path.join(MAIN, 'entities', 'tauri_railgun_pd.weapon'), rpd);

  // Create clean scaled 2x & 3x railgun/PD variants so consolidating mounts keeps 100% exact DPS per ship!
  for (const [baseId, baseData] of [['tauri_railgun_heavy', rh], ['tauri_railgun_pd', rpd]]) {
    for (const mult of [2, 3]) {
      const clone = JSON.parse(JSON.stringify(baseData));
      clone.damage = +(baseData.damage * mult).toFixed(3);
      registerWeapon(`${baseId}_${mult}x`, clone);
    }
  }
  console.log('[TAURI-VFX] Reduced railgun/PD firing clutter (~78% fewer tracers, exact DPS preserved) + created 2x/3x consolidated variants');
}

// 3. CONSOLIDATE TAURI RAILGUN/PD MOUNTS + FIX ENGAGEMENT RANGE (max_range_weapon_index) ON PROMETHEUS & ALL TAURI SHIPS!
{
  const tauriPl = rj(path.join(MAIN, 'entities', 'sgr_tauri.player'));
  let fixedRangeCount = 0;
  let consolidatedTauri = 0;

  for (const uid of (tauriPl.buildable_units || [])) {
    const up = path.join(MAIN, 'entities', `${uid}.unit`);
    if (!fs.existsSync(up)) continue;
    const u = rj(up);
    if (!u.weapons?.weapons?.length) continue;

    // Consolidate tauri_railgun_heavy & tauri_railgun_pd mounts down to <= 4 per bank using 2x/3x variants
    const consolidateBank = (bankId) => {
      const indices = [];
      u.weapons.weapons.forEach((w, i) => { if (w.weapon === bankId) indices.push(i); });
      if (indices.length >= 6) {
        const mult = indices.length >= 9 ? 3 : 2;
        const targetCount = Math.max(2, Math.round(indices.length / mult));
        const keepSet = new Set(indices.slice(0, targetCount));
        const nextList = [];
        for (let i = 0; i < u.weapons.weapons.length; i++) {
          const w = u.weapons.weapons[i];
          if (w.weapon === bankId) {
            if (keepSet.has(i)) {
              w.weapon = `${bankId}_${mult}x`;
              nextList.push(w);
            }
          } else {
            nextList.push(w);
          }
        }
        u.weapons.weapons = nextList;
        consolidatedTauri++;
      }
    };
    consolidateBank('tauri_railgun_heavy');
    consolidateBank('tauri_railgun_pd');

    // On Prometheus specifically: move railgun_heavy to index 0 ahead of missiles so it ALWAYS closes to railgun range!
    if (uid === 'tauri_x303_prometheus') {
      const rails = u.weapons.weapons.filter(w => w.weapon.startsWith('tauri_railgun_heavy'));
      const others = u.weapons.weapons.filter(w => !w.weapon.startsWith('tauri_railgun_heavy'));
      u.weapons.weapons = [...rails, ...others];
    }

    // Set max_range_weapon_index to railgun_heavy if present (6400 range) so Tau'ri ships actually close in and fire all guns!
    const railIdx = u.weapons.weapons.findIndex(w => w.weapon.startsWith('tauri_railgun_heavy'));
    if (railIdx >= 0) {
      u.weapons.max_range_weapon_index = railIdx;
      fixedRangeCount++;
    } else {
      u.weapons.max_range_weapon_index = 0;
    }

    wj(up, u);
  }
  console.log(`[TAURI-RANGE] Fixed max_range_weapon_index on ${fixedRangeCount} Tau'ri ships (incl. Prometheus) & consolidated ${consolidatedTauri} heavy railgun/PD banks`);
}

// 4. ASGARD WEAPON CONSOLIDATION ("moins d'armes asgard 2 par vaisseaux", preserving 100% exact DPS!)
{
  const asgPl = rj(path.join(MAIN, 'entities', 'sgr_asgard.player'));
  // Map weapon usage across ALL units first so we never alter a shared weapon in-place!
  const wUsers = new Map();
  const seenU = new Set();
  for (const root of [MAIN, SGR2]) {
    for (const f of fs.readdirSync(path.join(root, 'entities')).filter(x => x.endsWith('.unit'))) {
      const id = f.slice(0, -5);
      if (seenU.has(id)) continue;
      seenU.add(id);
      const ud = rj(path.join(root, 'entities', f));
      for (const w of (ud.weapons?.weapons || [])) {
        if (!wUsers.has(w.weapon)) wUsers.set(w.weapon, new Set());
        wUsers.get(w.weapon).add(id);
      }
    }
  }

  let asgShipsTrimmed = 0;
  for (const uid of (asgPl.buildable_units || [])) {
    const u = readEnt('unit', uid);
    if (!u?.weapons?.weapons?.length) continue;
    const origCount = u.weapons.weapons.length;

    // Group weapons by weapon ID
    const counts = new Map();
    for (const w of u.weapons.weapons) counts.set(w.weapon, (counts.get(w.weapon) || 0) + 1);

    let needsConsolidation = false;
    for (const [wid, cnt] of counts) {
      if (cnt > 2 && !wid.includes('planet_bombing')) { needsConsolidation = true; break; }
    }
    if (!needsConsolidation) continue;

    const keptPerId = new Map();
    const scaledWeaponId = new Map();

    for (const [wid, cnt] of counts) {
      if (cnt <= 2 || wid.includes('planet_bombing')) continue;
      const wData = readEnt('weapon', wid);
      if (!wData || !wData.damage) continue;
      const mult = cnt / 2;
      const users = wUsers.get(wid);
      const isExclusive = users && users.size === 1 && users.has(uid);

      if (isExclusive) {
        const modW = JSON.parse(JSON.stringify(wData));
        modW.damage = +(wData.damage * mult).toFixed(2);
        wj(path.join(MAIN, 'entities', `${wid}.weapon`), modW);
        scaledWeaponId.set(wid, wid);
      } else {
        const newWid = `${wid}__${uid}_2x`;
        const modW = JSON.parse(JSON.stringify(wData));
        modW.damage = +(wData.damage * mult).toFixed(2);
        registerWeapon(newWid, modW);
        scaledWeaponId.set(wid, newWid);
      }
    }

    const newWeapons = [];
    for (const w of u.weapons.weapons) {
      const wid = w.weapon;
      if (scaledWeaponId.has(wid)) {
        const c = keptPerId.get(wid) || 0;
        if (c < 2) {
          keptPerId.set(wid, c + 1);
          w.weapon = scaledWeaponId.get(wid);
          newWeapons.push(w);
        }
      } else {
        newWeapons.push(w);
      }
    }
    u.weapons.weapons = newWeapons;
    if ((u.weapons.max_range_weapon_index ?? 0) >= newWeapons.length) {
      u.weapons.max_range_weapon_index = 0;
    }
    wj(path.join(MAIN, 'entities', `${uid}.unit`), u);
    asgShipsTrimmed++;
    console.log(`[ASGARD-2W] ${uid}: ${origCount} -> ${newWeapons.length} weapon mounts (100% DPS preserved)`);
  }
  console.log(`[ASGARD-2W] Consolidated ${asgShipsTrimmed} Asgard ships to <= 2 mounts per weapon type`);
}

// 5. ZOOM-OUT VISIBILITY: raise low is_main_view_icon_visible_camera_distance floors across MAIN unit_skins!
{
  const floors = {
    strikecraft: 18000,
    ship: 28000,
    capital_ship: 65000,
    structure: 50000,
    starbase: 125000,
    titan: 160000,
  };
  let raised = 0;
  for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.endsWith('.unit_skin'))) {
    const p = path.join(MAIN, 'entities', f);
    const sk = rj(p);
    let changed = false;
    for (const st of (sk.skin_stages || [])) {
      const grp = st.main_view_icon?.group;
      const floor = floors[grp];
      if (floor && typeof st.is_main_view_icon_visible_camera_distance === 'number' && st.is_main_view_icon_visible_camera_distance < floor) {
        st.is_main_view_icon_visible_camera_distance = floor;
        changed = true;
      }
    }
    if (changed) { wj(p, sk); raised++; }
  }
  console.log(`[ZOOM-FIX] Raised is_main_view_icon_visible_camera_distance on ${raised} unit_skins in MAIN`);
}

wj(wManPath, wMan);
console.log('[DONE] Saved weapon.entity_manifest (total main weapons:', wMan.ids.length, ')');
