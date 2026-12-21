import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadAllGameData, PLAYABLE_FACTIONS, FACTION_LABELS } from './data_loader.mjs';
import { MAP_SIZES } from './match_engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const d = loadAllGameData();
const r = JSON.parse(fs.readFileSync(path.join(__dirname, 'simulation_results.json'), 'utf8'));

console.log('=== A. PER-FACTION REAL SUPPLY-NORMALIZED COMBAT & ECO METRICS ===');
for (const fid of PLAYABLE_FACTIONS) {
  const f = d.factions[fid];
  const ships = Object.values(f.units).filter(u =>
    ['corvette', 'frigate', 'cruiser', 'superheavy', 'capital', 'titan'].includes(u.role) &&
    !u.isScout && !u.isColonyShip && (u.totalBaseDps + u.squadCap > 0)
  );
  const avg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const dpsSup = avg(ships.map(u => (u.totalBaseDps + u.squadCap * 28) / Math.max(1, u.supply)));
  const ehpSup = avg(ships.map(u => { const l = u.levels[0]; return (l.hull + l.armor + l.shield) / Math.max(1, u.supply); }));
  const costSup = avg(ships.map(u => (u.price.credits + u.price.metal * 2.5 + u.price.crystal * 3.5) / Math.max(1, u.supply)));
  const maxSup = f.supplyLevels.length ? f.supplyLevels[f.supplyLevels.length - 1].maxSupply : (f.isWraithSupply ? 9999 : 0);
  const civLab = Object.values(f.units).find(u => u.role === 'civ_lab');
  const hi = f.homeIncome;
  console.log(
    FACTION_LABELS[fid].padEnd(9),
    '| DPS+SC/s:', dpsSup.toFixed(2).padStart(5),
    '| EHP/s:', ehpSup.toFixed(0).padStart(4),
    '| EqCost/s:', costSup.toFixed(0).padStart(4),
    '| HomeInc:', `${hi.credits}/${hi.metal}/${hi.crystal}`.padEnd(14),
    '| MaxSup:', String(maxSup).padStart(4),
    '| LabCost:', civLab ? `${civLab.price.credits}/${civLab.price.metal}/${civLab.price.crystal}`.padEnd(12) : 'N/A         ',
    '| Techs:', Object.keys(f.research).length
  );
}

console.log('\n=== B. 1v1 WINRATE BY PHASE, MAP SIZE & DOCTRINE ===');
for (const fid of PLAYABLE_FACTIONS) {
  const v = r.v1[fid];
  const p = o => (o && o.g) ? ((o.w / o.g) * 100).toFixed(0).padStart(3) + '%' : '  - ';
  const mapStr = MAP_SIZES.map(m => `${m}: ${p(v.byMap[m])}`).join(' ');
  console.log(
    FACTION_LABELS[fid].padEnd(9),
    '| <25m:', p(v.byPhase.early_lt25), `(${v.byPhase.early_lt25.g})`,
    '25-45m:', p(v.byPhase.mid_25_45), `(${v.byPhase.mid_25_45.g})`,
    '45-70m:', p(v.byPhase.late_45_70), `(${v.byPhase.late_45_70.g})`,
    '70m+:', p(v.byPhase.superlate_70p), `(${v.byPhase.superlate_70p.g})`,
    '|', mapStr,
    '| Rush:', p(v.byDoctrine.rush), 'Bal:', p(v.byDoctrine.balanced), 'Tech:', p(v.byDoctrine.tech_boom), 'Carr:', p(v.byDoctrine.carrier_swarm), 'Fort:', p(v.byDoctrine.fortress)
  );
}

console.log('\n=== C. 1v1 PAIRWISE MATRIX (% winrate of ROW vs COL) ===');
console.log('          ' + PLAYABLE_FACTIONS.map(f => FACTION_LABELS[f].slice(0, 6).padStart(7)).join(''));
for (const fA of PLAYABLE_FACTIONS) {
  let row = FACTION_LABELS[fA].padEnd(10);
  for (const fB of PLAYABLE_FACTIONS) {
    if (fA === fB) row += '    -  ';
    else {
      const m = r.matrix1v1[fA][fB];
      row += ((m.w / Math.max(1, m.g)) * 100).toFixed(0).padStart(6) + '%';
    }
  }
  console.log(row);
}

console.log('\n=== D. FFA TELEMETRY ===');
for (const fid of PLAYABLE_FACTIONS) {
  const f = r.ffa[fid];
  console.log(
    FACTION_LABELS[fid].padEnd(9),
    '| Win:', ((f.wins / f.games) * 100).toFixed(1).padStart(5) + '%',
    '| EndPls:', (f.sumPlanetsEnd / f.games).toFixed(1).padStart(4),
    '| PkPls:', (f.sumPeakPlanets / f.games).toFixed(1).padStart(4),
    '| Tech:', (f.sumTechs / f.games).toFixed(1).padStart(4),
    '(T' + (f.sumMaxTier / f.games).toFixed(2) + ')',
    '| SB:', (f.sumStarbases / f.games).toFixed(1).padStart(4),
    '| K/D:', (f.sumSupKilled / Math.max(1, f.sumSupLost)).toFixed(2)
  );
}

console.log('\n=== E. ARENA DAMAGE BREAKDOWN (T4) & TITAN STATS ===');
for (const fid of PLAYABLE_FACTIONS) {
  const a4 = r.arena[4][fid];
  const tot = Math.max(1, a4.sumGun + a4.sumSc + a4.sumAb);
  const tit = Object.values(d.factions[fid].units).find(u => u.role === 'titan');
  const tLv = tit ? tit.levels[0] : { hull: 0, armor: 0, shield: 0 };
  console.log(
    FACTION_LABELS[fid].padEnd(9),
    '| T4 WR:', ((a4.wins / a4.games) * 100).toFixed(1).padStart(5) + '%',
    '| Gun:', ((a4.sumGun / tot) * 100).toFixed(0).padStart(2) + '%',
    'SC:', ((a4.sumSc / tot) * 100).toFixed(0).padStart(2) + '%',
    'Ab:', ((a4.sumAb / tot) * 100).toFixed(0).padStart(2) + '%',
    '| AvgHeal:', Math.round(a4.sumHeal / a4.games),
    '| Titan:', tit ? `${tit.id}(sup=${tit.supply},dps=${tit.totalBaseDps.toFixed(0)},ehp=${Math.round(tLv.hull + tLv.armor + tLv.shield)},sc=${tit.squadCap})` : 'NONE'
  );
}

console.log('\n=== F. WHY DID WRAITH ONLY DO 8 TECHS? CHECK WRAITH LABS & RESEARCH COSTS ===');
const wf = d.factions.sgr_wraith;
console.log('Wraith startPlanetComps:', wf.startPlanetComps.map(c => c.id + ':' + JSON.stringify(c.planetMods)));
console.log('Wraith sample T0 techs:', Object.values(wf.research).filter(x => x.tier === 0).slice(0, 5).map(x => `${x.id}(${x.price.credits}/${x.price.metal}/${x.price.crystal},t=${x.time})`));
console.log('Ancients startCapUnits:', d.factions.sgr_ancients.startCapUnits, 'Asgard:', d.factions.sgr_asgard.startCapUnits, 'Asurans:', d.factions.sgr_asurans.startCapUnits);

console.log('\n=== G. STARBASE COST & PREREQS ===');
for (const fid of PLAYABLE_FACTIONS) {
  const f = d.factions[fid];
  const sb = Object.values(f.units).find(u => u.role === 'starbase');
  console.log(FACTION_LABELS[fid].padEnd(9), sb ? `${sb.id} price=${JSON.stringify(sb.price)} exo=${JSON.stringify(sb.exotics)} prereqs=${JSON.stringify(sb.prereqs)}` : 'NONE');
}

console.log('\n=== H. RESEARCH PRICES & TIMES PER FACTION ===');
for (const fid of PLAYABLE_FACTIONS) {
  const rs = Object.values(d.factions[fid].research);
  const avgCr = rs.reduce((s, x) => s + x.price.credits, 0) / rs.length;
  const avgM = rs.reduce((s, x) => s + x.price.metal, 0) / rs.length;
  const avgC = rs.reduce((s, x) => s + x.price.crystal, 0) / rs.length;
  const avgT = rs.reduce((s, x) => s + x.time, 0) / rs.length;
  console.log(FACTION_LABELS[fid].padEnd(9), `avgTechPrice: ${avgCr.toFixed(0)}/${avgM.toFixed(0)}/${avgC.toFixed(0)} | avgTime: ${avgT.toFixed(0)}s | tiers: ${[0,1,2,3,4].map(t => rs.filter(x => x.tier === t).length).join('/')}`);
}

console.log('\n=== I. TAURI REPAIR/SHIELD HEAL UNITS ===');
const healUnits = Object.values(d.factions.sgr_tauri.units).filter(u => u.abilities.some(a => a.kind === 'hull_repair' || a.kind === 'shield_restore'));
for (const u of healUnits) {
  console.log(' ', u.id.padEnd(28), u.role.padEnd(10), u.abilities.filter(a => a.kind === 'hull_repair' || a.kind === 'shield_restore').map(a => `${a.id}(${a.kind}:${Math.round(a.power)},cd=${a.cooldown})`).join(', '));
}

console.log('\n=== J. WRAITH PLANET TRACKS (terran) ===');
console.log(JSON.stringify(d.factions.sgr_wraith.planetTypes.terran));

