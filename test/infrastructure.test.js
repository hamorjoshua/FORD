import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, openRegion, moveTruck, advanceDay, forecastDay, OPENING_GRACE_DAYS } from '../src/sim.js';

// Most tests run in a region that has been open for a while, past its opening grace.
const settled = state => ({ ...state, regionOpened: {} });
const north = () => settled(openRegion(newGame(0), 'north'));
const clear = { projectedWeather: 'clear', projectedRegionWeather: { north: 'clear', front: 'clear' }, breakdownRoll: () => 1 };
const day = (state, weather = 'clear') => advanceDay(state, { ...clear, projectedRegionWeather: { north: weather, front: 'clear' } });

test('a newly opened region gives its suppliers two days before shortfalls count', () => {
  let state = openRegion(newGame(0, { pacing: false }), 'north');
  const opened = state.day;
  for (let n = 1; n <= OPENING_GRACE_DAYS; n++) {
    state = day(state);
    assert.equal(state.nodes.pinecrest.infrastructure.missed, 0);
    assert.match(state.report.infrastructure.pinecrest.change, new RegExp('count from day ' + (opened + OPENING_GRACE_DAYS + 1)));
  }
  state = day(state);
  assert.equal(state.nodes.pinecrest.infrastructure.missed, 1);
  state = day(state);
  assert.ok(state.nodes.pinecrest.infrastructure.recovery > 0);
  assert.ok(state.report.events.some(e => e.nodeId === 'pinecrest' && e.title.includes('supply failure')));
});

test('forecast warns without advancing the grace counter and failures start after dispatch', () => {
  const start = north();
  const forecast = forecastDay(start, clear);
  assert.equal(start.nodes.pinecrest.infrastructure, undefined);
  assert.match(forecast.infrastructure.pinecrest.change, /At risk/);
  assert.ok(forecast.events.some(e => e.nodeId === 'pinecrest' && e.detail.includes('Fuel 0/4')));
  const first = day(start);
  assert.deepEqual(first.report.infrastructure, forecast.infrastructure);
  const second = day(first);
  assert.equal(second.nodes.pinecrest.infrastructure.missed, 2);
  assert.equal(second.report.loadingStock.ridgemill.materials, 52);
  assert.match(second.report.infrastructure.ridgemill.change, /Mill stopped from day 4/);
  second.nodes.pinecrest.stock.food = 0; // Leave room to measure half output without hitting storage.
  const third = day(second);
  assert.equal(third.report.loadingStock.pinecrest.food, 14);
  assert.equal(third.report.loadingStock.ridgemill.materials, 52);
  assert.equal(third.report.loadingStock.oilworks.heatingFuel, 62);
});

test('the mill restarts after two supplied days, including across a save reload', () => {
  let state = day(day(north()));
  state = moveTruck(JSON.parse(JSON.stringify(state)), 1, 'hollow-ridgemill-heatingFuel');
  state.nodes.hollow.stock.heatingFuel = 40;
  state.nodes.ridgemill.stock.materials = 0;
  state = day(state);
  assert.equal(state.nodes.ridgemill.infrastructure.missed, 0);
  assert.equal(state.nodes.ridgemill.infrastructure.recovery, 1);
  state = day(state);
  assert.equal(state.report.loadingStock.ridgemill.materials, 0);
  assert.equal(state.nodes.ridgemill.infrastructure.recovery, 0);
  assert.ok(state.report.events.some(e => e.nodeId === 'ridgemill' && e.title.includes('restored')));
  assert.equal(day(state).report.loadingStock.ridgemill.materials, 26);
});

test('Oilworks requires food and materials but no fuel', () => {
  const state = north();
  const short = day(state).report.infrastructure.oilworks;
  assert.match(short.cause, /Food/);
  assert.match(short.cause, /Materials/);
  assert.doesNotMatch(short.cause, /Fuel/);
  const supplied = moveTruck(moveTruck(state, 2, 'summit-oilworks-food'), 3, 'summit-oilworks-materials');
  assert.equal(day(supplied).nodes.oilworks.infrastructure.missed, 0);
});

test('unfuelled snowploughs extend a blizzard closure in both directions by one day', () => {
  const storm = day(north(), 'blizzard');
  const delayed = day(storm);
  for (const id of ['pinecrest-summit', 'summit-pinecrest-heatingFuel', 'ridgemill-hollow', 'hollow-ridgemill-heatingFuel']) {
    assert.equal(delayed.report.lanes[id].blocked, 'closed');
    assert.notEqual(day(delayed).report.lanes[id].blocked, 'closed');
  }
});

test('stored fuel protects Frostport and a prolonged freeze closes its road for only one day', () => {
  const start = north();
  start.nodes.frostport.stock.heatingFuel = 4;
  const protectedDay = day(start, 'deep-freeze');
  assert.equal(protectedDay.nodes.frostport.infrastructure.missed, 0);
  const failed = day(day(protectedDay, 'deep-freeze'), 'deep-freeze');
  const closed = day(failed, 'deep-freeze');
  const reopened = day(closed, 'deep-freeze');
  for (const id of ['summit-frostport-food', 'summit-frostport-materials', 'summit-frostport-heatingFuel', 'frostport-summit-heatingFuel']) {
    assert.equal(closed.report.lanes[id].blocked, 'closed');
    assert.notEqual(reopened.report.lanes[id].blocked, 'closed');
  }
});

test('Front shortages disrupt services while leaving critical resupply routes open', () => {
  const start = settled(openRegion(north(), 'front'));
  const first = day(start);
  const second = day(first);
  assert.equal(second.report.lanes['east-hospital-food'].blocked, 'closed');
  assert.equal(second.report.loadingStock['convoy-yard'].food, first.nodes['convoy-yard'].stock.food + 15);
  for (const id of ['dump-east-garrison-ammunition', 'dump-west-field-hospital-medicine'])
    assert.notEqual(second.report.lanes[id].blocked, 'closed');
  start.nodes['dump-east'].stock.ammunition = 24;
  start.nodes['dump-west'].stock.medicine = 24;
  start.fleet[0].type = 'flatbed';
  const supplied = moveTruck(moveTruck(moveTruck(start, 1, 'dump-east-garrison-ammunition'), 2, 'dump-west-field-hospital-medicine'), 3, 'dump-west-field-hospital-medicine');
  const safe = day(supplied);
  assert.equal(safe.nodes.garrison.infrastructure.missed, 0);
  assert.equal(safe.nodes['field-hospital'].infrastructure.missed, 0);
});

test('Alder Falls affects Spring Pass only after opening, leaving the Hollow route available', () => {
  const start = day(day(north()));
  assert.equal(start.report.closedRoads['spring-pass'], undefined);
  start.lanes['spring-pass'] = { trucks: 0, ids: [] };
  const closed = day(day(day(start)));
  assert.equal(closed.report.lanes['spring-pass'].blocked, 'closed');
  assert.notEqual(closed.report.lanes['hollow-alderfalls-heatingFuel'].blocked, 'closed');
});

test('a supplied day resets the grace period and a relapse interrupts recovery', () => {
  let state = day(north());
  state = day(moveTruck(state, 1, 'summit-pinecrest-heatingFuel'));
  assert.equal(state.nodes.pinecrest.infrastructure.missed, 0);
  state = day(moveTruck(state, 1, 'idle'));
  assert.equal(state.nodes.pinecrest.infrastructure.recovery, 0);
  state = day(state);
  state.nodes.summit.stock.heatingFuel = 40;
  state = day(moveTruck(state, 1, 'summit-pinecrest-heatingFuel'));
  assert.equal(state.nodes.pinecrest.infrastructure.recovery, 1);
  state = day(moveTruck(state, 1, 'idle'));
  assert.equal(state.nodes.pinecrest.infrastructure.recovery, 2);
});
