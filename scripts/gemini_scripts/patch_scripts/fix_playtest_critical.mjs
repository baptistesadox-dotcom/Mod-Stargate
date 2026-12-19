import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

// 1. FIX ALL 6 PLANET RESEARCH LAB ITEMS: unit_modifiers -> planet_modifiers!
const brokenLabs = [
  'tauri_planet_area51_mil_lab.unit_item',
  'tauri_planet_sgc_astro_lab.unit_item',
  'asurans_planet_lab_civ_small.unit_item',
  'asurans_planet_lab_mil_small.unit_item',
  'ori_planet_scriptorium_civ.unit_item',
  'ori_planet_scriptorium_mil.unit_item',
];
for (const f of brokenLabs) {
  const p = path.join(MAIN, 'entities', f);
  const d = rj(p);
  if (d.unit_modifiers && !d.planet_modifiers) {
    d.planet_modifiers = d.unit_modifiers;
    delete d.unit_modifiers;
    wj(p, d);
    console.log(`[LAB-FIX] Renamed unit_modifiers -> planet_modifiers in ${f}`);
  }
}

// 2. FIX MARKETS IN SECTOR: Add metal_market, crystal_market, exotic_market to Stargate merchant/friendly NPCs!
const EXOTIC_MARKET_DEF = (weight) => ({
  market_weight: weight,
  exotic_types: [
    { exotic_name: 'defense', exotic_definition: { sell_credits_amount: 750 } },
    { exotic_name: 'economic', exotic_definition: { sell_credits_amount: 750 } },
    { exotic_name: 'offense', exotic_definition: { sell_credits_amount: 750 } },
    { exotic_name: 'ultimate', exotic_definition: { sell_credits_amount: 1500 } },
    { exotic_name: 'utility', exotic_definition: { sell_credits_amount: 750 } },
  ],
});

const npcMarketConfigs = {
  sgr_npc_travelers: { metal: 10, crystal: 10, exotic: 10 },
  sgr_npc_tollan: { metal: 5, crystal: 10, exotic: 10 },
  sgr_npc_ursini: { metal: 10, crystal: 5, exotic: 5 },
  sgr_npc_free_jaffa: { metal: 10, crystal: 5, exotic: 0 },
  sgr_npc_aschen: { metal: 5, crystal: 10, exotic: 5 },
};

for (const [nid, cfg] of Object.entries(npcMarketConfigs)) {
  const p = path.join(MAIN, 'entities', `${nid}.player`);
  const d = rj(p);
  d.npc.metal_market = { market_weight: cfg.metal, sell_price: 1.5, buy_price: 3.0 };
  d.npc.crystal_market = { market_weight: cfg.crystal, sell_price: 1.5, buy_price: 3.0 };
  d.npc.exotic_market = EXOTIC_MARKET_DEF(cfg.exotic);
  wj(p, d);
  console.log(`[MARKET-FIX] Added metal/crystal/exotic markets to ${nid}.player`);
}

// 3. FIX LUCIAN ALLIANCE (pirate_npc) IN NPC REPUTATION PANEL: add "pirate_npc" to uniforms/player.uniforms!
{
  const p = path.join(MAIN, 'uniforms', 'player.uniforms');
  const d = rj(p);
  if (Array.isArray(d.npc_players_with_reputation) && !d.npc_players_with_reputation.includes('pirate_npc')) {
    d.npc_players_with_reputation.push('pirate_npc');
    wj(p, d);
    console.log('[PIRATE-FIX] Added pirate_npc (Alliance Lucienne) back to npc_players_with_reputation in uniforms/player.uniforms');
  }
}

// 4. FIX ALL 14 FREE *_research_v7_*.research_subject MISSING PRICE!
const tierPrices = {
  0: { price: { credits: 450, metal: 75, crystal: 75 } },
  1: { price: { credits: 750, metal: 150, crystal: 150 } },
  2: { price: { credits: 1300, metal: 300, crystal: 300 } },
  3: { price: { credits: 2100, metal: 500, crystal: 500 }, exotic_price: [{ exotic_type: 'offense', count: 1 }] },
  4: { price: { credits: 3200, metal: 800, crystal: 800 }, exotic_price: [{ exotic_type: 'ultimate', count: 1 }, { exotic_type: 'offense', count: 1 }] },
};
let pricedCount = 0;
for (const f of fs.readdirSync(path.join(MAIN, 'entities')).filter(x => x.endsWith('.research_subject'))) {
  const p = path.join(MAIN, 'entities', f);
  const d = rj(p);
  const pr = d.price;
  const sum = pr ? (pr.credits || 0) + (pr.metal || 0) + (pr.crystal || 0) : 0;
  if (!pr || sum === 0) {
    const t = Math.min(4, Math.max(0, d.tier || 0));
    d.price = { ...tierPrices[t].price };
    if (tierPrices[t].exotic_price && (!d.exotic_price || d.exotic_price.length === 0)) {
      d.exotic_price = tierPrices[t].exotic_price;
    }
    wj(p, d);
    pricedCount++;
    console.log(`[PRICE-FIX] Set tier-${t} price on ${f}: ${JSON.stringify(d.price)}`);
  }
}
console.log(`[PRICE-FIX] Total free research subjects fixed: ${pricedCount}`);

// 5. FIX ORI CRUSADE NPC (sgr_npc_ori_crusade.player): purge all Ancient/Asuran units/structures -> pure Ori!
{
  const p = path.join(MAIN, 'entities', 'sgr_npc_ori_crusade.player');
  const d = rj(p);
  d.race = 'sgr_ori';
  d.buildable_units = (d.buildable_units || []).map(u => u === 'ancients_frigate_scout' ? 'ori_scout' : u);
  d.structures = [
    'ori_orbital_factory_frigate',
    'ori_orbital_repair_platform',
    'ori_orbital_hangar_defense',
    'ori_orbital_defense_flame',
    'ori_orbital_supergate',
  ];
  d.buildable_strikecraft = ['ori_fighter'];
  if (d.structure_builder) {
    d.structure_builder.ship = 'ori_constructor';
  }
  if (d.starting_units_in_gravity_well?.required_units) {
    const mapUnit = {
      sgr_asuran_orbital_factory_frigate: 'ori_orbital_factory_frigate',
      ancients_orbital_repair_platform: 'ori_orbital_repair_platform',
      ancients_orbital_hangar_defense: 'ori_orbital_hangar_defense',
      ancients_orbital_spacegate: 'ori_orbital_supergate',
    };
    for (const r of d.starting_units_in_gravity_well.required_units) {
      if (mapUnit[r.unit]) r.unit = mapUnit[r.unit];
    }
  }
  wj(p, d);
  console.log('[ORI-NPC-FIX] Replaced all Ancient/Asuran leaks in sgr_npc_ori_crusade.player with pure Ori race/units/structures');
}
