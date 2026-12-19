import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

// 1. Update uniforms/player_ai.uniforms:
//    - Diversify strategy_pool (50% sgr87_coordination, 25% ares_strategy_trident, 25% ares_strategy_dominate)
//    - Promote supply_research (p=2, 0.58), research_track_demand (p=3, min_tier=2, min_sec=300),
//      required_planet_tracks (p=3), planet_surveys_exotic (p=3), first_exotic_factory (p=2)
{
  const p = path.join(MAIN, 'uniforms', 'player_ai.uniforms');
  const ai = rj(p);

  ai.strategy_pool = [
    { personality: 'sgr87_coordination', weight: 0.5 },
    { personality: 'ares_strategy_trident', weight: 0.25 },
    { personality: 'ares_strategy_dominate', weight: 0.25 },
  ];

  const entries = ai.priority_scheduler?.entries || [];
  let updated = 0;
  for (const e of entries) {
    if (e.id === 'supply_research') {
      e.priority = 2;
      if (e.doctrine) e.doctrine.used_supply_fraction = 0.58;
      updated++;
    } else if (e.id === 'research_track_demand') {
      e.priority = 3;
      if (e.doctrine) {
        e.doctrine.min_research_seconds_remaining = 300;
        e.doctrine.min_research_tier = 2;
      }
      updated++;
    } else if (e.id === 'required_planet_tracks') {
      e.priority = 3;
      updated++;
    } else if (e.id === 'planet_surveys_exotic') {
      e.priority = 3;
      updated++;
    } else if (e.id === 'military_research_idle') {
      e.priority = 2;
      updated++;
    }
  }
  wj(p, ai);
  console.log(`[P0-B] Updated player_ai.uniforms (strategy_pool=3, scheduler entries tuned=${updated})`);
}

// 2. Per-faction priority_scheduler_overrides tuning to eliminate military-lab supply deadlocks & credit starvation
function upsertOverride(entries, newEntry) {
  const idx = entries.findIndex(e => e.id === newEntry.id);
  if (idx >= 0) entries[idx] = newEntry;
  else entries.push(newEntry);
}

const factionMilLabs = {
  sgr_ori: 'ori_orbital_lab_military',
  sgr_ancients: 'ancients_orbital_lab_military',
  sgr_asurans: 'asurans_orbital_lab_military',
  sgr_goauld: 'goauld_orbital_lab_military',
  sgr_goauld_baal: 'goauld_orbital_lab_military',
  sgr_asgard: 'asgard_orbital_lab_military',
  sgr_tauri: 'tauri_orbital_lab_military',
  sgr_wraith: 'wraith_orbital_lab_military',
};

for (const [pid, milLab] of Object.entries(factionMilLabs)) {
  const pp = path.join(MAIN, 'entities', `${pid}.player`);
  const pl = rj(pp);
  if (!pl.ai) pl.ai = {};
  if (!pl.ai.priority_scheduler_overrides) pl.ai.priority_scheduler_overrides = { entries: [] };
  const entries = pl.ai.priority_scheduler_overrides.entries;

  // Ensure every faction prioritizes supply research + research track demand + military lab floor!
  upsertOverride(entries, {
    id: 'supply_research',
    priority: 2,
    doctrine: { type: 'supply_utilization', used_supply_fraction: 0.58 },
  });
  upsertOverride(entries, {
    id: 'research_track_demand',
    priority: 3,
    doctrine: { type: 'research_demand', min_research_seconds_remaining: 300, min_research_tier: 2 },
  });
  upsertOverride(entries, {
    id: 'required_planet_tracks',
    priority: 3,
    doctrine: { type: 'required_planet_track' },
  });
  upsertOverride(entries, {
    id: 'military_labs_floor',
    priority: 3,
    not_before_seconds: 600,
    doctrine: {
      type: 'structure_list',
      structures: [milLab],
      max_per_world: 2,
      max_total: 10,
      own_faction_only: true,
      admit_beside_other_invoices: true,
      release_requests_without_slots: true,
    },
  });

  // Specific faction anti-stall fixes proved by logs:
  if (pid === 'sgr_ori') {
    upsertOverride(entries, {
      id: 'exotic_throughput',
      priority: 3,
      doctrine: { type: 'exotic_throughput', min_factories: 3 },
    });
  } else if (pid === 'sgr_asurans') {
    upsertOverride(entries, {
      id: 'exotic_throughput',
      priority: 3,
      doctrine: { type: 'exotic_throughput', min_factories: 4 },
    });
  } else if (pid === 'sgr_ancients') {
    upsertOverride(entries, {
      id: 'planet_surveys_exotic',
      priority: 2,
      doctrine: { type: 'pending_survey', requires_exotic_shortage: true },
    });
    // Ensure early frigate/corvette buildup so Ancients don't sit at 8/540 supply saving for Aurora
    upsertOverride(entries, {
      id: 'fleet_mix',
      priority: 2,
      doctrine: {
        type: 'fleet_mix',
        build_kind_quotas: [
          { build_kind: 'corvette', count: 8 },
          { build_kind: 'frigate', count: 8 },
          { build_kind: 'cruiser', count: 4 },
        ],
      },
    });
  } else if (pid === 'sgr_goauld' || pid === 'sgr_goauld_baal') {
    // Fix chronic Goa'uld credit starvation vs 60k metal / 50k crystal overflow (ANO-25)
    upsertOverride(entries, {
      id: 'commerce_track_starved',
      priority: 2,
      doctrine: { type: 'commerce_income', credit_income_ceiling_per_second: 24 },
    });
    upsertOverride(entries, {
      id: 'trade_port_capacity',
      priority: 3,
      doctrine: { type: 'trade_port_capacity', min_trade_ports: 4, max_trade_ports: 12 },
    });
  }

  wj(pp, pl);
  console.log(`[P0-B] Tuned AI scheduler overrides for ${pid} (entries=${entries.length})`);
}

// 3. Smooth starter colony capital exotic price (3 -> 2 exotics) on ancients_capital_colony, asurans_capital_colony, ori_prior_ship
//    to prevent early AI capital-ship exotic deadlocks (matches Tau'ri Prometheus = 2 exotics)
for (const uid of ['ancients_capital_colony', 'asurans_capital_colony', 'ori_prior_ship']) {
  const up = path.join(MAIN, 'entities', `${uid}.unit`);
  if (!fs.existsSync(up)) continue;
  const u = rj(up);
  if (Array.isArray(u.build?.exotic_price)) {
    u.build.exotic_price = [
      { exotic_type: 'utility', count: 1 },
      { exotic_type: 'economic', count: 1 },
    ];
    wj(up, u);
    console.log(`[P0-B] Smoothed starter colony capital exotic_price (3->2) on ${uid}.unit`);
  }
}
