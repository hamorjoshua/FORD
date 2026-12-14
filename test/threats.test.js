import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, openRegion, advanceDay, forecastDay, forecastWeek, activeLanes, moveTruck,
  assignRoadTruck, makeMainRoute, truckLane, migrateFleet } from '../src/sim.js';
import { currentThreat } from '../src/threats.js';
import front from '../src/maps/front.js';

const options = { projectedWeather: 'clear', projectedRegionWeather: { front: 'clear' }, breakdownRoll: () => 1 };
const next = state => advanceDay(state, options);
const start = () => openRegion(openRegion(newGame(0), 'north'), 'front');
function until(state, day) {
  while (state.day < day) state = next(state);
  return state;
}
function firstOrder() {
  const state = start();
  const warned = until(state, state.frontCampaign.next - 3);
  return until(warned, currentThreat(warned).start - 1);
}
const active = (state, id) => activeLanes(state).some(l => l.id === id);

test('opening the Front starts an independent clock, including for older saves', () => {
  const valley = until(newGame(0), 20);
  assert.equal(valley.frontCampaign, undefined);
  const state = openRegion(valley, 'front');
  delete state.frontCampaign;
  const restored = migrateFleet(state);
  assert.ok(restored.frontCampaign.next >= 33 && restored.frontCampaign.next <= 35);
  assert.deepEqual(migrateFleet(restored), restored);
  assert.equal(next(restored).seed, next(valley).seed);
});

test('sustained Fort Ash shortfalls advance the warning and lengthen the order', () => {
  const state = start();
  const early = state.frontCampaign.next - 3;
  const weak = until(state, early);
  const supplied = moveTruck(state, 9, 'dump-east-garrison-ammunition');
  supplied.nodes['dump-east'].stock.ammunition = 24;
  let strong = supplied;
  while (strong.day < state.frontCampaign.next) {
    strong.nodes['dump-east'].stock.ammunition = 24;
    strong = next(strong);
    if (strong.day === early) assert.equal(currentThreat(strong), null);
  }
  const a = currentThreat(weak), b = currentThreat(strong);
  assert.equal(a.issued, early);
  assert.equal(b.issued - a.issued, 3);
  assert.equal(a.end - a.start, b.end - b.start + 2);
  assert.equal(a.start - a.issued, 3);
  assert.ok(!active(weak, a.lane));
  assert.ok(weak.report.events.some(e => e.title.includes('supply notice')));
  assert.equal(forecastDay(weak).demand[a.node], undefined);
});

test('an unfilled order escalates, destroys stock, closes both directions and reopens', () => {
  const state = firstOrder();
  const { node, cargo, lane, road } = currentThreat(state);
  assert.ok(active(state, lane));
  const first = next(state);
  assert.equal(first.report.orders[node][cargo], 6);
  const snapshot = JSON.stringify(first);
  const forecast = forecastDay(first, options);
  assert.equal(JSON.stringify(first), snapshot);
  const failed = next(JSON.parse(snapshot));
  assert.deepEqual(forecast.threat, failed.report.threat);
  assert.equal(failed.report.threat.loss.quantity, 20);
  assert.equal(failed.nodes[node].stock.materials, 60);
  const closed = next(failed);
  assert.equal(closed.report.orders[node][cargo], 10);
  for (const id of [lane, road]) {
    assert.equal(closed.report.lanes[id].blocked, 'closed');
    assert.equal(next(closed).report.lanes[id].blocked, 'closed');
    assert.notEqual(next(next(closed)).report.lanes[id].blocked, 'closed');
  }
});

test('a supplied Harlow job pays for a paired return and expires without losing the pickup', () => {
  const state = firstOrder();
  const { lane, road, end } = currentThreat(state);
  let plan = assignRoadTruck(moveTruck(state, 9, road), 9, lane);
  while (plan.day < end) {
    plan.nodes.railhead.stock.materials = 0;
    plan.nodes.railhead.stock.ammunition = 20;
    plan.serviceDue = 0;
    plan = next(plan);
    if (!plan.report.threat.closed) {
      assert.equal(plan.report.lanes[lane].quantity, 6);
      assert.equal(plan.report.lanes[road].trucks[0].returnLoad, 6);
    }
    assert.equal(plan.report.threat.loss, undefined);
    assert.equal(plan.report.threat.daily, 6);
  }
  assert.equal(currentThreat(plan), null);
  assert.equal(truckLane(plan, 9), road);
  assert.equal(plan.lanes[road].returns[9], undefined);
  assert.equal(active(plan, lane), false);
  assert.ok(plan.report.events.some(e => e.title.includes('return job ended')));
  assert.equal(forecastDay(plan).lanes[lane], undefined);
});

test('expiry preserves a reversed permanent job and releases standalone trucks', () => {
  let state = firstOrder();
  const { lane, road, end } = currentThreat(state);
  state = until(state, end - 1);
  state = makeMainRoute(assignRoadTruck(moveTruck(state, 9, road), 9, lane), 9, lane);
  state = moveTruck(state, 2, lane);
  state.priority = state.serviceLane = lane;
  const week = forecastWeek(state);
  assert.ok(week[0].markets['harlow-rail']);
  assert.equal(week[1].markets['harlow-rail'], undefined);
  const done = next(state);
  assert.equal(truckLane(done, 9), road);
  assert.equal(truckLane(done, 2), 'idle');
  assert.equal(done.priority, null);
  assert.equal(done.serviceLane, null);
  assert.equal(done.lanes[lane], undefined);
});

test('the full rotation includes both convoy needs, production losses and the Millbrook outbreak', () => {
  let state = start();
  const seen = new Set();
  for (let i = 0; i < 160; i++) {
    state = next(state);
    const t = state.report.threat;
    if (!t) continue;
    seen.add(t.id);
    assert.ok(state.report.orders[t.node][t.cargo] > 0);
    assert.equal(Object.keys(state.report.lanes).filter(id => front.threats.some(x => x.lane === id)).length, 1);
    if (['dispensary', 'stores'].includes(t.node)) assert.ok(state.report.outputFactors[t.node] <= 0.5);
    if (t.outbreak) {
      assert.ok(state.report.orders.millbrook.food > 0);
      assert.equal(state.report.closedRoads[t.road], undefined);
      assert.equal(state.report.threat.loss, undefined);
    }
  }
  assert.deepEqual([...seen], front.threats.map(t => t.id));
});

test('a brief raid can interrupt a healthy road without causing a missed day or destroying stock', () => {
  const state = firstOrder();
  state.frontCampaign.seed = 2000; // Next independent draw falls in the one-day raid range.
  const { lane, road } = currentThreat(state);
  const hit = next(state);
  assert.equal(hit.report.threat.closed, 1);
  assert.equal(hit.report.threat.loss, undefined);
  assert.equal(currentThreat(hit).missed, 0);
  for (const id of [road, lane]) {
    assert.equal(hit.report.lanes[id].blocked, 'closed');
    assert.notEqual(next(hit).report.lanes[id].blocked, 'closed');
  }
});

test('a temporary Railhead return draws only the ammunition left after forward dumps', () => {
  const state = firstOrder();
  const { lane, road } = currentThreat(state);
  state.fleet.find(t => t.id === 1).type = 'flatbed';
  state.nodes.railhead.stock.ammunition = 14;
  const paired = assignRoadTruck(moveTruck(state, 9, road), 9, lane);
  const plan = moveTruck(paired, 1, 'railhead-dump-east-ammunition');
  plan.priority = lane;
  const report = forecastDay(plan, options);
  assert.equal(report.lanes['railhead-dump-east-ammunition'].quantity, 12);
  assert.equal(report.lanes[lane].quantity, 2);
  assert.equal(report.allocations[lane].ahead, 'Forward dumps');
});
