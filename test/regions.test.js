// The valley company opens the north: one cash balance, one fleet, two regions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advanceDay, openRegion, moveTruck, assignRoadTruck, makeMainRoute, migrateFleet, truckLane, roster, forecastWeek, catchUp, AWAY_BLOCK_MS, REGIONS, regionOf } from '../src/sim.js';

test('the valley is home and the north waits to be opened', () => {
  assert.deepEqual(REGIONS.map(r => r.id), ['valley', 'north', 'front']);
  const state = newGame(0);
  assert.ok(state.nodes.crossroads && !state.nodes.summit);
  assert.equal(regionOf('hollow').id, 'north');
});

test('an opened region runs on the shared fleet and cash alongside the valley', () => {
  let state = openRegion(newGame(0), 'north');
  assert.ok(state.nodes.summit && state.nodes.hollow && state.lanes['summit-hollow-food']);
  assert.equal(state.nodes.summit.stock.food, 18);
  // Send two reserve-or-valley trucks north.
  const [a, b] = roster(state, 'cedar-crossroads');
  state = moveTruck(moveTruck(state, a.id, 'pinecrest-summit'), b.id, 'summit-frostport-food');
  let northFood = 0;
  for (let day = 0; day < 20; day++) {
    state = advanceDay(state);
    northFood += state.report.marketDeliveries.frostport.food;
    assert.ok(state.nodes.summit.stock.food <= 50 && state.nodes.hollow.stock.materials <= 70);
  }
  assert.ok(northFood > 0, 'food reached Frostport');
  const [, next] = forecastWeek(state, 2);
  assert.ok('summit' in next.depotDemand && 'crossroads' in next.depotDemand);
  const { away } = catchUp(state, state.savedAt + AWAY_BLOCK_MS * 3);
  assert.equal(away.blocks, 3);
});

test('invitations arrive at the closing cash threshold, including the last day’s profit', () => {
  for (const [id, state, threshold] of [
    ['north', newGame(0), 18000],
    ['front', openRegion(newGame(0), 'north'), 38000],
  ]) {
    const next = cash => advanceDay({ ...state, cash }, { breakdownRoll: () => 1 });
    const opening = threshold - next(state.cash).report.profit;
    assert.equal(next(opening - 1).regionOffers?.[id], undefined);
    assert.equal(next(opening).regionOffers[id], state.day + 1);
  }
});

test('invitations persist across low cash and each purchase charges once, in world order', async () => {
  const { newGame, advanceDay, buyRegion } = await import('../src/sim.js');
  let state = advanceDay({ ...newGame(0), cash: 70000 });
  assert.equal(state.regionOffers.north, state.day);
  assert.equal(state.regionOffers.front, undefined);
  const broke = { ...state, cash: 0 };
  assert.equal(buyRegion(broke, 'north'), broke);
  const opened = buyRegion(state, 'north');
  assert.equal(opened.cash, state.cash - 9000);
  assert.equal(buyRegion(opened, 'north'), opened);
  state = advanceDay(opened);
  assert.equal(state.regionOffers.front, state.day);
  assert.equal(buyRegion(state, 'front').cash, state.cash - 13000);
});

test('regional draws preserve the Valley stream and tomorrow agrees with the dispatch', async () => {
  const sim = await import('../src/sim.js');
  let valley = sim.newGame(0), world = sim.openRegion(sim.openRegion(valley, 'north'), 'front');
  for (let i = 0; i < 45; i++) {
    const prediction = sim.forecastDay(world);
    valley = sim.advanceDay(valley);
    world = sim.advanceDay(world);
    assert.deepEqual(prediction.regionWeather, world.regionWeather);
    assert.equal(world.seed, valley.seed);
    assert.equal(world.weather, valley.weather);
    assert.equal(world.nodes.frostport.tideway, undefined);
  }
});

test('snow equipment, depot loading, closures and fuel costs follow the lane origin', async () => {
  const sim = await import('../src/sim.js');
  let state = sim.openRegion(sim.openRegion(sim.newGame(0), 'north'), 'front');
  state = sim.moveTruck(state, 1, 'summit-frostport-food');
  state = sim.moveTruck(state, 2, 'east-garrison-food');
  const forecast = (north, front) => sim.forecastDay(state, { projectedWeather: 'clear', projectedRegionWeather: { north, front } });
  const run = forecast('snow', 'shelling');
  assert.equal(run.lanes['summit-frostport-food'].truckCapacity, 9);
  assert.equal(run.lanes['east-garrison-food'].blocked, 'closed');
  assert.equal(run.lanes['summit-frostport-food'].fuel, Math.round(67 * 2 * sim.FUEL_RATE * 1.2));
  state = sim.fitChains(state, 1);
  assert.equal(forecast('snow', 'clear').lanes['summit-frostport-food'].truckCapacity, 12);
  assert.equal(sim.depotLoadingLimit(forecast('clear', 'air-raid'), 'dump-west'), 16);
  assert.equal(sim.iceSpaces('standard', { km: 150, cargo: 'food' }, 'deep-freeze'), 0);
  assert.ok(forecast('deep-freeze', 'clear').demand.frostport.heatingFuel > forecast('clear', 'clear').demand.frostport.heatingFuel);
  assert.equal(sim.truckPayload('standard', { from: 'dump-east', cargo: 'ammunition' }, 'clear', true), 0);
});

test('saves with the old fuel booking carry depot fuel back to the supplier on the same round trip', () => {
  const options = { breakdownRoll: () => 1, projectedRegionWeather: { north: 'clear' } };
  for (const [lane, depot, cargo] of [
    ['pinecrest-summit', 'summit', 'heatingFuel'],
    ['ridgemill-hollow', 'hollow', 'heatingFuel'],
  ]) {
    const state = moveTruck(openRegion(newGame(0), 'north'), 1, lane);
    state.nodes[depot].stock[cargo] = 3;
    const unbooked = advanceDay(state, options);
    state.lanes[lane].backhaul = true;
    const booked = advanceDay(state, options);
    const run = booked.report.lanes[lane];
    assert.equal(run.trucks[0].returnLoad, 3);
    assert.equal(booked.nodes[depot].stock[cargo], unbooked.nodes[depot].stock[cargo] - 3);
    const town = lane === 'pinecrest-summit' ? 'pinecrest' : 'ridgemill';
    assert.equal(booked.report.marketDeliveries[town].heatingFuel, 3);
    assert.ok(booked.cash > unbooked.cash);
    assert.equal(run.fuel, unbooked.report.lanes[lane].fuel);
    state.nodes[depot].stock[cargo] = 20;
    const full = advanceDay(state, options).report;
    assert.equal(full.lanes[lane].trucks[0].returnLoad, Math.min(8, full.orders[town].heatingFuel));
    state.nodes[depot].stock[cargo] = 0;
    assert.equal(advanceDay(state, options).report.lanes[lane].trucks[0].returnLoad ?? 0, 0);
  }
});

test('Frostport imports fuel, ships surplus and orders only uncovered fuel during a freeze', () => {
  const outbound = 'frostport-summit-heatingFuel', inbound = 'summit-frostport-heatingFuel';
  let state = openRegion(newGame(0), 'north');
  delete state.lanes[outbound]; // A save from before the port shipped fuel.
  state = advanceDay(state, { projectedRegionWeather: { north: 'deep-freeze' } });
  state = moveTruck(moveTruck(state, 1, outbound), 2, inbound);
  const day = weather => advanceDay(state, { projectedRegionWeather: { north: weather }, breakdownRoll: () => 1 });
  const open = day('clear').report;
  assert.ok(open.imports.frostport.imported > open.imports.frostport.used);
  assert.equal(open.orders.frostport.heatingFuel, 0);
  assert.ok(open.lanes[outbound].quantity > 0);
  assert.equal(open.lanes[inbound].quantity, 0);
  const frozen = day('deep-freeze').report;
  assert.equal(frozen.imports.frostport.imported, 0);
  assert.ok(frozen.lanes[inbound].quantity > 0);
  state.nodes.frostport.stock.heatingFuel = 4;
  const reserve = day('deep-freeze').report;
  assert.equal(reserve.orders.frostport.heatingFuel, frozen.orders.frostport.heatingFuel - 4);
  state = day('deep-freeze');
  assert.equal(day('clear').report.orders.frostport.heatingFuel, 0);
});

test('one US 41 truck can serve both directions for one round trip', () => {
  const outbound = 'summit-frostport-food', reverse = 'frostport-summit-heatingFuel';
  const state = moveTruck(openRegion(newGame(0), 'north'), 1, outbound);
  const options = { projectedRegionWeather: { north: 'clear' }, breakdownRoll: () => 1 };
  const baseline = advanceDay(state, options);
  const paired = assignRoadTruck(state, 1, reverse);
  const day = advanceDay(paired, options);
  const primary = day.report.lanes[outbound].trucks.find(t => t.id === 1);
  const secondary = day.report.lanes[reverse].trucks.find(t => t.id === 1);
  assert.ok(primary.loaded > 0 && secondary.loaded > 0);
  assert.equal(secondary.backhauling, true);
  assert.equal(primary.returnLoad, secondary.loaded);
  assert.equal(day.report.fuel, baseline.report.fuel);
  assert.equal(day.fleet[0].km, baseline.fleet[0].km);
  assert.equal(day.nodes.summit.stock.heatingFuel - baseline.nodes.summit.stock.heatingFuel, secondary.loaded);
  assert.equal(baseline.nodes.frostport.stock.heatingFuel - day.nodes.frostport.stock.heatingFuel, secondary.loaded);
  assert.deepEqual(roster(assignRoadTruck(paired, 1, reverse), outbound).map(t => t.id), [1]);
  assert.equal(advanceDay(moveTruck(paired, 1, 'idle'), options).report.lanes[reverse].assigned, 0);
});

test('northern supply trucks can bring heating fuel back from the oilworks and Hollow', () => {
  for (const [outbound, reverse, source] of [
    ['summit-oilworks-food', 'oilworks-summit-heatingFuel', 'oilworks'],
    ['summit-oilworks-materials', 'oilworks-summit-heatingFuel', 'oilworks'],
    ['summit-hollow-food', 'hollow-summit-heatingFuel', 'hollow'],
  ]) {
    const state = moveTruck(openRegion(newGame(0), 'north'), 1, outbound);
    const options = { projectedRegionWeather: { north: 'clear' }, breakdownRoll: () => 1 };
    state.nodes.hollow.stock.heatingFuel = 10; // More than one standard truck carries.
    const unpaired = advanceDay(state, options);
    const paired = advanceDay(assignRoadTruck(state, 1, reverse), options);
    const outward = paired.report.lanes[outbound].trucks[0];
    assert.ok(outward.loaded > 0);
    assert.equal(outward.returnCargo, 'heatingFuel');
    assert.equal(outward.returnLoad, 8);
    assert.equal(paired.report.lanes[reverse].trucks[0].backhauling, true);
    assert.equal(paired.nodes[source].stock.heatingFuel, unpaired.nodes[source].stock.heatingFuel - 8);
    assert.equal(paired.nodes.summit.stock.heatingFuel, unpaired.nodes.summit.stock.heatingFuel + 8);
    assert.equal(paired.report.fuel, unpaired.report.fuel);
  }
});

test('supplier towns need operating fuel without bookings, and a return delivery fills the supplier order', () => {
  const options = { projectedRegionWeather: { north: 'clear' }, breakdownRoll: () => 1 };
  for (const [town, depot, outward] of [
    ['pinecrest', 'summit', 'pinecrest-summit'],
    ['ridgemill', 'hollow', 'ridgemill-hollow'],
    ['oilworks', 'summit', 'oilworks-summit-heatingFuel'],
  ]) {
    const state = moveTruck(openRegion(newGame(0), 'north'), 1, outward);
    const baseline = advanceDay(state, options);
    const demand = baseline.report.orders[town].heatingFuel;
    assert.ok(demand >= 4);
    assert.equal(baseline.report.marketDeliveries[town].heatingFuel, 0);
    const paired = assignRoadTruck(state, 1, depot + '-' + town + '-heatingFuel');
    const day = advanceDay(paired, options);
    assert.equal(day.report.marketDeliveries[town].heatingFuel, demand);
    assert.equal(day.report.lanes[outward].trucks[0].returnLoad, demand);
    assert.equal(day.report.fuel, baseline.report.fuel);
    assert.ok(!day.report.shortage.some(s => s.nodeId === town && s.cargo === 'heatingFuel'));
    for (const t of paired.fleet) t.shopDays = 2;
    assert.equal(advanceDay(paired, options).report.marketDeliveries[town].heatingFuel, 0);
  }
});

test('making a return the main route swaps only that truck and keeps a single round trip', () => {
  const main = 'summit-frostport-food', reverse = 'frostport-summit-heatingFuel';
  let state = openRegion(newGame(0), 'north');
  for (const id of [1, 2]) state = assignRoadTruck(moveTruck(state, id, main), id, reverse);
  const before = structuredClone(state);
  const swapped = makeMainRoute(state, 1, reverse);
  assert.deepEqual(state, before);
  assert.equal(truckLane(swapped, 1), reverse);
  assert.equal(swapped.lanes[reverse].returns[1], main);
  assert.deepEqual(swapped.lanes[main].returns, { 2: reverse });
  assert.equal(swapped.lanes[main].trucks, 1);
  assert.equal(swapped.lanes[reverse].trucks, 1);
  assert.deepEqual(roster(swapped, 'idle'), roster(state, 'idle'));
  assert.equal(makeMainRoute(swapped, 1, reverse), swapped);
  assert.equal(makeMainRoute(state, 1, 'summit-hollow-food'), state);
  const options = { projectedRegionWeather: { north: 'clear' }, breakdownRoll: () => 1 };
  const day = advanceDay(swapped, options);
  assert.equal(day.fleet[0].km, advanceDay(state, options).fleet[0].km);
  assert.ok(day.report.lanes[main].trucks.some(t => t.id === 1 && t.backhauling));
  const restored = makeMainRoute(swapped, 1, main);
  assert.equal(truckLane(restored, 1), main);
  assert.deepEqual(restored.lanes[main].returns, state.lanes[main].returns);
});

test('migration removes obsolete backhaul flags and preserves explicit return jobs', () => {
  const state = moveTruck(openRegion(newGame(0), 'north'), 1, 'pinecrest-summit');
  const main = 'summit-frostport-food', reverse = 'frostport-summit-heatingFuel';
  const paired = assignRoadTruck(moveTruck(state, 2, main), 2, reverse);
  paired.lanes['pinecrest-summit'].backhaul = true;
  paired.lanes[main].backhaul = true;
  paired.lanes[reverse].backhaul = false;
  const migrated = migrateFleet(paired);
  assert.ok(Object.values(migrated.lanes).every(l => !('backhaul' in l)));
  assert.equal(migrated.lanes['pinecrest-summit'].returns[1], 'summit-pinecrest-heatingFuel');
  assert.equal(migrated.lanes[main].returns[2], reverse);
  assert.equal(paired.lanes[main].backhaul, true);
  assert.deepEqual(migrateFleet(migrated), migrated);
});
