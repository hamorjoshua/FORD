import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, openRegion, advanceDay, forecastDay, moveTruck, depotLoadingLimit,
  networkNotices, DISRUPTIONS, activeLanes } from '../src/sim.js';

const start = () => openRegion(openRegion(newGame(0), 'north'), 'front');
const clear = { projectedWeather: 'clear', projectedRegionWeather: { north: 'clear', front: 'clear' }, breakdownRoll: () => 1 };
const next = s => advanceDay(s, clear);

test('Front freight alone earns no retainer, each complete critical order earns its share', () => {
  let s = moveTruck(start(), 1, 'east-garrison-food');
  const food = next(s).report;
  assert.ok(food.marketDeliveries.garrison.food > 0);
  assert.equal(food.retainer.paid, 0);
  s = moveTruck(s, 9, 'dump-east-garrison-ammunition');
  for (const id of [1, 2]) s = moveTruck(s, id, 'dump-west-field-hospital-medicine');
  s.nodes['dump-east'].stock.ammunition = 24;
  for (const [medicine, paid] of [[1, 75], [24, 150]]) {
    s.nodes['dump-west'].stock.medicine = medicine;
    const { report, cash } = next(s);
    assert.equal(report.retainer.paid, paid);
    assert.deepEqual(forecastDay(s, clear).retainer, report.retainer);
    assert.equal(cash - s.cash, report.revenue - report.fuel - report.service + report.contracts);
  }
});

test('a temporary ammunition requisition shares the daily retainer', () => {
  let s = start();
  while (s.day < 25 && !s.frontCampaign.job) s = next(s);
  while (s.day < s.frontCampaign.job.start - 1) s = next(s);
  s = moveTruck(s, 9, 'dump-east-garrison-ammunition');
  s.nodes['dump-east'].stock.ammunition = 24;
  const { retainer } = next(s).report;
  assert.equal(retainer.orders.length, 3);
  assert.equal(retainer.met, 1);
  assert.equal(retainer.paid, 50);
});

test('regional pools rotate independently, replay from saves and leave Valley notices unchanged', () => {
  let valley = newGame(0), world = start();
  const draws = { north: [], front: [] };
  while (world.day < 80) {
    valley = next(valley);
    const previous = world;
    world = next(world);
    const notices = networkNotices(world);
    assert.deepEqual(notices.filter(n => !DISRUPTIONS[n.kind].region), networkNotices(valley));
    for (const n of notices) {
      const { region, days } = DISRUPTIONS[n.kind];
      assert.ok(n.end >= world.day);
      if (!region || n.announced !== world.day) continue;
      assert.deepEqual(networkNotices(next(JSON.parse(JSON.stringify(previous)))), notices);
      assert.equal(n.start, world.day + 2);
      assert.equal(n.end, n.start + days - 1);
      assert.notEqual(draws[region].at(-1), n.kind);
      draws[region].push(n.kind);
    }
  }
  for (const pool of Object.values(draws)) {
    assert.ok(pool.length >= 6);
    for (const i of [0, 3]) assert.equal(new Set(pool.slice(i, i + 3)).size, 3);
  }
});

test('regional crew limits, supplier losses and closures apply only on affected days and roads', () => {
  const s = start();
  const normal = forecastDay(s, clear);
  const forecast = (...kinds) => forecastDay({ ...s, disruptions: kinds.map(kind =>
    ({ kind, announced: 1, start: 2, end: 3 })) }, clear);
  const limited = forecast('north-crew', 'front-crew');
  assert.equal(depotLoadingLimit(limited, 'summit'), 24);
  assert.equal(depotLoadingLimit(limited, 'railhead'), 32);
  assert.equal(depotLoadingLimit(limited, 'crossroads'), depotLoadingLimit(normal, 'crossroads'));
  assert.equal(depotLoadingLimit({ ...limited, day: 4 }, 'summit'), Infinity);
  const reduced = forecast('north-repairs', 'front-clinic');
  assert.equal(normal.produced.heatingFuel - reduced.produced.heatingFuel, 10);
  assert.equal(normal.produced.medicine - reduced.produced.medicine, 6);
  const closed = forecast('north-slip', 'front-shift');
  for (const { id, from, to } of activeLanes(s)) {
    const affected = [from, to].includes('dump-west') || [from, to].sort().join('/') === 'hollow/summit';
    assert.equal(Boolean(closed.closedRoads[id]), affected, id);
  }
});
