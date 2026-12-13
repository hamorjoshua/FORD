// The valley company opens the north: one cash balance, one fleet, two regions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advanceDay, openRegion, moveTruck, assignRoadTruck, roster, forecastWeek, catchUp, AWAY_BLOCK_MS, REGIONS, regionOf } from '../src/sim.js';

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

test('invitations persist across low cash and each purchase charges once, in world order', async () => {
  const { newGame, advanceDay, buyRegion } = await import('../src/sim.js');
  let state = advanceDay({ ...newGame(0), cash: 70000 });
  assert.equal(state.regionOffers.north, state.day);
  assert.equal(state.regionOffers.front, undefined);
  const broke = { ...state, cash: 0 };
  assert.equal(buyRegion(broke, 'north'), broke);
  const opened = buyRegion(state, 'north');
  assert.equal(opened.cash, state.cash - 15000);
  assert.equal(buyRegion(opened, 'north'), opened);
  state = advanceDay(opened);
  assert.equal(state.regionOffers.front, state.day);
  assert.equal(buyRegion(state, 'front').cash, state.cash - 30000);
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
  assert.equal(run.lanes['summit-frostport-food'].fuel, Math.round(62 * 2 * sim.FUEL_RATE * 1.2));
  state = sim.fitChains(state, 1);
  assert.equal(forecast('snow', 'clear').lanes['summit-frostport-food'].truckCapacity, 12);
  assert.equal(sim.depotLoadingLimit(forecast('clear', 'air-raid'), 'dump-west'), 16);
  assert.equal(sim.iceSpaces('standard', { km: 150, cargo: 'food' }, 'deep-freeze'), 0);
  assert.ok(forecast('deep-freeze', 'clear').demand.frostport.heatingFuel > forecast('clear', 'clear').demand.frostport.heatingFuel);
  assert.equal(sim.truckPayload('standard', { from: 'dump-east', cargo: 'ammunition' }, 'clear', true), 0);
});

test('booked return loads use depot stock and earn freight on the existing round trip', () => {
  const options = { breakdownRoll: () => 1, projectedRegionWeather: { north: 'clear', front: 'clear' } };
  for (const [region, lane, depot, cargo] of [
    ['north', 'pinecrest-summit', 'summit', 'heatingFuel'],
    ['north', 'ridgemill-hollow', 'hollow', 'heatingFuel'],
    ['front', 'harlow-railhead', 'railhead', 'food'],
  ]) {
    const state = moveTruck(openRegion(openRegion(newGame(0), 'north'), region), 1, lane);
    const heating = region === 'north' ? 2 : 0;
    state.nodes[depot].stock[cargo] = 3 + heating;
    const unbooked = advanceDay(state, options);
    state.lanes[lane].backhaul = true;
    const booked = advanceDay(state, options);
    const run = booked.report.lanes[lane];
    assert.equal(run.trucks[0].returnLoad, 3);
    assert.equal(booked.nodes[depot].stock[cargo], unbooked.nodes[depot].stock[cargo] - 3);
    if (region === 'front') assert.equal(booked.cash - unbooked.cash, run.backhaul.revenue);
    else {
      const town = lane === 'pinecrest-summit' ? 'pinecrest' : 'ridgemill';
      assert.equal(booked.report.marketDeliveries[town].heatingFuel, 3);
      assert.ok(booked.cash > unbooked.cash);
    }
    assert.equal(run.fuel, unbooked.report.lanes[lane].fuel);
    if (cargo === 'heatingFuel') {
      state.nodes[depot].stock[cargo] = 20;
      const full = advanceDay(state, options).report;
      const town = lane === 'pinecrest-summit' ? 'pinecrest' : 'ridgemill';
      assert.equal(full.lanes[lane].trucks[0].returnLoad, Math.min(8, full.orders[town].heatingFuel));
    }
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
    state.nodes.hollow.stock.heatingFuel = 10; // Two for the depot, eight available for hauling.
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

test('operating fuel is required without bookings, and a return delivery fills the supplier order', () => {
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
    assert.deepEqual(day.report.depotHeat[depot], { need: 2, used: 2 });
    assert.equal(day.report.marketDeliveries[town].heatingFuel, demand);
    assert.equal(day.report.lanes[outward].trucks[0].returnLoad, demand);
    assert.equal(day.report.fuel, baseline.report.fuel);
    assert.ok(!day.report.shortage.some(s => s.nodeId === town && s.cargo === 'heatingFuel'));
    for (const t of paired.fleet) t.shopDays = 2;
    assert.equal(advanceDay(paired, options).report.marketDeliveries[town].heatingFuel, 0);
  }
});
