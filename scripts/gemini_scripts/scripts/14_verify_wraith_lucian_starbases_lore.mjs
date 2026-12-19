import fs from 'node:fs';
import path from 'node:path';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};
const LAYER_ORDER = ['main', 'sgr2', 'mem', 'base'];

function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}
function getEnt(type, id) {
  for (const layer of LAYER_ORDER) {
    const p = path.join(ROOTS[layer], 'entities', `${id}.${type}`);
    if (fs.existsSync(p)) return { layer, data: readJson(p) };
  }
  return null;
}

// 1. How does Wraith get fleet supply? Search ALL Wraith entities (main + sgr2) for "max_supply"!
console.log('=== 1. WRAITH MAX_SUPPLY SOURCES ===');
for (const layer of ['main', 'sgr2']) {
  const dir = path.join(ROOTS[layer], 'entities');
  for (const f of fs.readdirSync(dir)) {
    if (!f.includes('wraith')) continue;
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    if (txt.includes('max_supply')) {
      console.log(`  [${layer}] ${f}`);
      // print matching lines
      for (const line of txt.split('\n')) {
        if (line.includes('max_supply') || line.includes('"value"')) {
          if (line.includes('max_supply')) console.log('    ', line.trim());
        }
      }
    }
  }
}
// Also check Wraith planet_levels / planet_types in sgr_wraith.player!
const wPl = getEnt('player', 'sgr_wraith').data;
console.log('  sgr_wraith planet_types keys:', Object.keys(wPl.planet_types || {}));
const firstPt = Object.values(wPl.planet_types || {})[0];
console.log('  sgr_wraith sample planet_type:', JSON.stringify(firstPt).slice(0, 600));
// Check if Wraith starbase or capital or planet tracks grant supply
console.log('  sgr_wraith planet_levels:', JSON.stringify(wPl.planet_levels)?.slice(0, 500));

// 2. Check pirate_light_frigate, pirate_siege_frigate, pirate_heavy_cruiser layers & skins & weapons!
console.log('\n=== 2. LUCIAN ALLIANCE (PIRATE_NPC) UNITS ===');
for (const uid of ['pirate_light_frigate', 'pirate_siege_frigate', 'pirate_heavy_cruiser', 'pirate_capital_ship']) {
  const u = getEnt('unit', uid);
  if (!u) continue;
  const sk = u.data.skins?.[0] ? getEnt('unit_skin', u.data.skins[0]) : null;
  const weapons = (u.data.weapons?.weapons || []).map(w => w.weapon);
  console.log(`  ${uid} [${u.layer}] skin=${u.data.skins?.[0]}[${sk?.layer}] mesh=${sk?.data?.skin_stages?.[0]?.unit_mesh?.mesh} weapons=${[...new Set(weapons)].join(', ')}`);
}

// 3. Check Starbase items for Asurans, Ori, Tau'ri, Ancients, Asgard, Goa'uld, Wraith!
console.log('\n=== 3. STARBASE COMPONENT ITEMS ===');
for (const pid of ['sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_wraith', 'sgr_asurans', 'sgr_ori', 'sgr_tauri']) {
  const p = getEnt('player', pid).data;
  const sbItems = (p.ship_components || []).filter(x => x.includes('starbase') || x.includes('_sb_') || x.includes('hades') || x.includes('gaia') || x.includes('ori_sb'));
  const weapGranting = [];
  for (const itId of sbItems) {
    const it = getEnt('unit_item', itId)?.data;
    if (it?.weapons?.length || JSON.stringify(it || {}).includes('weapon_modifiers') || JSON.stringify(it || {}).includes('damage')) {
      weapGranting.push(`${itId}(weaps=${it?.weapons?.length || 0})`);
    }
  }
  console.log(`  ${pid.padEnd(14)}: sbItems=${sbItems.length} | combat/weapon=${weapGranting.join(', ')}`);
}

// 4. Check ALL 8 PlayerFactionDescription & PlayerRaceDescription in EN & FR!
console.log('\n=== 4. FACTION DESCRIPTIONS (EN & FR) ===');
const mainEn = readJson(path.join(ROOTS.main, 'localized_text', 'en.localized_text'));
const mainFr = readJson(path.join(ROOTS.main, 'localized_text', 'fr.localized_text'));
for (const k of Object.keys(mainFr).filter(x => x.includes('PlayerFactionDescription') || x.includes('asurans_faction') || x.includes('baal_faction') || x.includes('PlayerFactionName'))) {
  console.log(`  [FR] ${k}: ${mainFr[k]}`);
  if (mainEn[k]) console.log(`  [EN] ${k}: ${mainEn[k]}`);
}

// 5. Check the 2 artifacts in galaxy_generator.uniforms!
console.log('\n=== 5. STARGATE ARTIFACTS ===');
for (const art of ['sgr_sangraal_ship_artifact', 'sgr_thors_hammer_planet_artifact']) {
  const it = getEnt('unit_item', art);
  console.log(`  ${art} [${it?.layer}]:`, JSON.stringify(it?.data)?.slice(0, 400));
}

// 6. Check if FR has ANY real mojibake (fixed regex!)
const realMojibake = Object.entries(mainFr).filter(([, v]) => typeof v === 'string' && /(Ã©|Ã¨|Ã |Ãª|Ã®|Ã´|Ã»|Ã§|â€™|â€œ|â€|Â|)/.test(v));
console.log(`\n=== 6. REAL FR MOJIBAKE CHECK ===\n  Count: ${realMojibake.length}`, realMojibake.slice(0, 10));

// 7. Check Asgard, Ancients, Goa'uld, Wraith, Asurans, Ori, Tau'ri planet colonization unlocks & homeworld economy!
console.log('\n=== 7. HOME PLANETS & COLONIZATION ===');
for (const pid of ['sgr_ancients', 'sgr_asgard', 'sgr_goauld', 'sgr_goauld_baal', 'sgr_wraith', 'sgr_asurans', 'sgr_ori', 'sgr_tauri']) {
  const p = getEnt('player', pid).data;
  console.log(`  ${pid.padEnd(16)}: home=${p.home_planet?.unit}, extRates=${JSON.stringify(p.asteroid_extraction_rates)}, trade=${JSON.stringify(p.trade)}, planetTypesCount=${Object.keys(p.planet_types || {}).length}`);
}

// 8. Check Wraith planet_components / structures / buffs for supply (search MEM too!)
console.log('\n=== 8. CHECK MEM & SGR2 BUFF SUPPLY MODIFIERS ===');
for (const layer of ['main', 'sgr2', 'mem']) {
  const dir = path.join(ROOTS[layer], 'entities');
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.buff') && !f.endsWith('.unit_item')) continue;
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    if (txt.includes('max_supply')) {
      console.log(`  [${layer}] ${f}`);
    }
  }
}
