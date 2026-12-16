import test from 'node:test';
import assert from 'node:assert/strict';
import { allocateStock } from '../src/allocation.js';
import { advanceDay, assignRoadTruck, forecastDay, moveTruck, newGame, openRegion, setPriority, MAP } from '../src/sim.js';

const clear = { projectedWeather: 'clear', projectedRegionWeather: { north: 'clear', front: 'clear' }, breakdownRoll: () => 1 };
const forecast = state => forecastDay(state, clear);

test('largest remainders and tied pallets are independent of lane order', () => {
  const claims = ['c', 'b', 'a'].map((to, i) => ({ to, order: [10, 5, 5][i], capacity: 12, tier: 0 }));
  const expected = new Map([['a', 2], ['b', 1], ['c', 3]]);
  assert.deepEqual(allocateStock(6, claims), expected);
  assert.deepEqual(allocateStock(6, claims.reverse()), expected);
  claims[2].capacity = 1;
  assert.deepEqual(allocateStock(6, claims), new Map([['a', 3], ['b', 2], ['c', 1]]));
});

test('Front depots exhaust each tier before the next and release unusable shares', () => {
  const groups = MAP.depots.railhead.allocation;
  const claims = ['millbrook', 'harlow-rail', 'garrison', 'dump-east'].map(to => ({
    to, order: 8, capacity: to === 'dump-east' ? 3 : 8,
    tier: groups.findIndex(g => g.nodes?.includes(to) || (g.kind === 'depot' && MAP.depots[to])),
  }));
  assert.deepEqual([...allocateStock(15, claims).values()], [0, 4, 8, 3]);
  claims[2].capacity = 0;
  assert.deepEqual([...allocateStock(15, claims).values()], [4, 8, 0, 3]);
});

test('Railhead divides food by free dump space independently of the crew queue', () => {
  const east = 'railhead-east-food', west = 'railhead-west-food';
  let state = openRegion(openRegion(newGame(0), 'north'), 'front');
  state = moveTruck(moveTruck(state, 1, east), 2, west);
  state.nodes.railhead.stock.food = 10;
  const report = forecast(state);
  assert.deepEqual([east, west].map(id => report.lanes[id].quantity), [6, 4]);
  assert.deepEqual(forecast(setPriority(state, west)).allocations, report.allocations);
  assert.deepEqual(advanceDay(state, clear).report.allocations, report.allocations);
  state.nodes['dump-east'].stock.food = 30;
  assert.equal(forecast(state).lanes[west].quantity, 10);
});

test('a paired return shares fuel with a main route and yields to a staffed depot shuttle', () => {
  const back = 'hollow-ridgemill-heatingFuel', main = 'hollow-alderfalls-heatingFuel';
  const shuttle = 'hollow-summit-heatingFuel';
  let state = moveTruck(openRegion(newGame(0, { pacing: false }), 'north'), 1, 'ridgemill-hollow');
  state = moveTruck(assignRoadTruck(state, 1, back), 2, main);
  state.nodes.hollow.stock.heatingFuel = 5;
  const report = forecast(state);
  assert.deepEqual([back, main].map(id => report.lanes[id].quantity), [2, 3]);
  assert.equal(report.lanes[back].trucks[0].backhauling, true);
  assert.deepEqual(forecast(setPriority(state, back)).allocations, report.allocations);
  const blocked = forecastDay(state, { ...clear, projectedRegionWeather: { north: 'blizzard' } });
  assert.equal(blocked.lanes[main].quantity, 5);
  state = moveTruck(state, 3, shuttle);
  const diverted = forecast(setPriority(state, main));
  assert.equal(diverted.lanes[shuttle].quantity, 5);
  assert.equal(diverted.lanes[main].quantity, 0);
  assert.equal(diverted.lanes[back].quantity, 0);
  assert.equal(diverted.allocations[main].ahead, 'Downstream depots');
});

test('crew priority changes loading during a stoppage without changing stock shares', () => {
  const state = newGame(0);
  state.disruptions = [{ kind: 'depot', start: 2, end: 3 }];
  const lane = 'crossroads-lakeside-food';
  const ordinary = forecast(state);
  const first = forecast(setPriority(state, lane));
  assert.deepEqual(first.allocations, ordinary.allocations);
  assert.ok(first.lanes[lane].quantity > ordinary.lanes[lane].quantity);
  for (const report of [ordinary, first]) {
    const loaded = report.shipments.filter(s => s.from === 'crossroads').reduce((n, s) => n + s.quantity, 0);
    assert.equal(loaded, 28);
  }
});

test('when the first pickup fills Summit, the arriving truck can use the absent truck’s return share', () => {
  let state = openRegion(newGame(0), 'north');
  for (const [i, town] of ['oilworks', 'frostport'].entries()) {
    state = moveTruck(state, i + 1, town + '-summit-heatingFuel');
    state = assignRoadTruck(state, i + 1, 'summit-' + town + '-food');
  }
  state.nodes.summit.stock.food = 5;
  state.nodes.summit.stock.heatingFuel = 39;
  const report = forecast(state);
  assert.equal(report.lanes['frostport-summit-heatingFuel'].quantity, 0);
  assert.equal(report.lanes['summit-frostport-food'].quantity, 0);
  assert.equal(report.lanes['summit-oilworks-food'].quantity, 5);
  assert.equal(report.allocations['summit-oilworks-food'].share, 5);
});
