// Regression checks against the actual mod files. Run after rebuilding both generators.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadAllGameData } from '../simulator/data_loader.mjs';
import { buildCombatUnitInstance, computeFactionModifiers, resolveTacticalBattle } from '../simulator/combat_engine.mjs';
import overlay from './overlay.cjs';

const { entity, own } = overlay;
const { factions: { sgr_tauri: earth, sgr_wraith: wraith } } = loadAllGameData();
const ship = (f, id, ...tech) => buildCombatUnitInstance(f.units[id], f, computeFactionModifiers(f, new Set(tech)));
const close = (x, y) => assert(Math.abs(x - y) < 1e-6, x + ' != ' + y);

test('Todd restores both pools once a second, for a finite duration at every rank', () => {
  const id = 'sgr90_todd_pack';
  const values = Object.fromEntries(entity(id, 'action_data_source').action_values.map(x => [x.action_value_id, x.action_value]));
  const buff = entity(id + '_0', 'buff');
  const [timer] = buff.time_actions;
  assert(buff.make_dead_on_all_finite_time_actions_done);
  assert.equal(timer.execution_interval_value, 'fixed_one');
  assert.equal(buff.stacking_limit.stacking_limit, 'fixed_one');
  const seconds = values[timer.execution_interval_count_value].values;
  assert.deepEqual(seconds, [12, 13, 14, 14, 15]);
  const [action] = timer.action_group.actions;
  assert.equal(action.destination_unit.unit_type, 'current_spawner');
  for (const pool of ['hull', 'armor']) {
    const op = action.operators.find(x => x.affect_type === pool + '_only');
    const rate = values[op.repair_value];
    assert.equal(rate.transform_type, 'per_max_' + pool + '_points');
    assert.equal(rate.transform_unit.unit_type, action.destination_unit.unit_type);
    assert.equal(rate.ratio.ratio_type, 'per_spell_power');
    assert.equal(rate.values.length, seconds.length);
    close(rate.values[0] * seconds[0], 0.12);
    close(rate.values.at(-1) * seconds.at(-1), 0.24);
  }
});

test('Simulated repair follows the recipient, excludes capital ships and stops at maximum', () => {
  const caster = ship(wraith, 'wraith_cruiser_todd_hive');
  const escort = ship(wraith, 'wraith_cruiser_heavy');
  const other = ship(earth, 'tauri_bc304_daedalus');
  const enemy = ship(earth, 'tauri_bc304');
  const ability = caster.abilities.find(x => x.id === 'sgr90_todd_pack');
  for (const u of [caster, escort, other, enemy]) Object.assign(u, {
    weapons: [], squadrons: [], abilities: [], speed: 0, maxRange: 20000,
    hullRegen: 0, armorRegen: 0, shieldRegen: 0, hull: u.maxHull * 0.5, armor: u.maxArmor - 5
  });
  caster.abilities = [ability];
  ability.cdLeft = 0;
  const { stats } = resolveTacticalBattle([caster, escort, other], [enemy], {
    allowRetreatA: false, allowRetreatB: false, maxSeconds: 30, rng: () => 0.5
  });
  const healed = escort.maxHull * ability.renewal.hull * ability.renewal.seconds;
  assert(healed > 0);
  close(escort.hull, escort.maxHull * 0.5 + healed);
  close(escort.armor, escort.maxArmor);
  close(other.hull, other.maxHull * 0.5);
  close(stats.abHeal[0], healed + 5);
  assert.equal(escort.renewals.size, 0);
});

test('Wraith regeneration is additive. Named fleet bonuses apply only to the intended ships', () => {
  const heavy = 'wraith_cruiser_heavy';
  close(ship(wraith, heavy, 'wraith_research_upgrade_hull_regen_0').hullRegen - ship(wraith, heavy).hullRegen, 1.5);
  const morpheus = 'tauri_frigate_morpheus';
  close(ship(earth, morpheus, 'sgr89_tauri_fleet_2').maxArmor, ship(earth, morpheus).maxArmor * 1.15);
  const standard = 'tauri_bc304';
  close(ship(earth, standard, 'sgr89_tauri_fleet_3').hullRegen, ship(earth, standard).hullRegen);
  const daedalus = ship(earth, 'tauri_bc304_daedalus', 'sgr89_tauri_fleet_3');
  close(daedalus.hullRegen, 2.4);
  close(daedalus.armorRegen, 3.2);
});

test('The Tau’ri shield burst requires research and only covers capitals', () => {
  const tech = 'tauri_research_zonal_barrier';
  const capital = ship(earth, 'tauri_bc304', tech);
  assert.equal(ship(earth, 'tauri_bc304').burstPct, 0);
  assert.equal(ship(earth, 'tauri_frigate_morpheus', tech).burstPct, 0);
  close(capital.burstPct, 0.30);
  close(capital.burstCd, 44);
  for (const dictionary of own) assert.match(dictionary[entity(tech, 'research_subject').description], /44\s*s/);
});
