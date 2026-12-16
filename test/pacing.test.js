import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptContract, advanceDay, forecastDay, newGame, FIRST_OFFER_DAY, FIRST_RAIN_DAY, OPENING_CLEAR_DAYS, DISRUPTIONS, networkNotices, seasonalChange, seasonStart, PACED_SEASON_START, CALM_ROADS_UNTIL } from '../src/sim.js';
import { RIVAL_DAY, LEGACY_RIVAL_DAY } from '../src/rival.js';
import { HINTS, nextHint, seedHints } from '../src/dispatch/hints.js';

const run = (state, day) => { while (state.day < day) state = advanceDay(state); return state; };
const tidewayTook = state => Object.values(state.nodes).some(n => Object.values(n.tideway ?? {}).length);

test('a new game opens with clear days, then rain, and the forecast shows it the evening before', () => {
  let state = newGame(0);
  assert.equal(state.pacing, true);
  for (let day = 1; day <= OPENING_CLEAR_DAYS; day++) {
    assert.equal(state.weather, 'clear', 'day ' + day);
    if (day === OPENING_CLEAR_DAYS) assert.equal(forecastDay(state).weather, 'rain');
    state = advanceDay(state);
  }
  assert.equal(state.day, FIRST_RAIN_DAY);
  assert.equal(state.weather, 'rain');
});

test('later weather follows the same draws as before pacing', () => {
  const paced = run(newGame(0), 30);
  const legacy = run(newGame(0, { pacing: false }), 30);
  assert.equal(paced.weather, legacy.weather);
  assert.equal(paced.seed, legacy.seed);
});

test('bookings start on day 6 in a paced game and on day 1 in the old opening', () => {
  let state = newGame(0);
  while (state.day < FIRST_OFFER_DAY) {
    assert.deepEqual(state.offers, [], 'day ' + state.day);
    state = advanceDay(state);
  }
  assert.ok(state.offers.length > 0);
  assert.ok(newGame(0, { pacing: false }).offers.length > 0);
});

test('Tideway bids from day 4 in a paced game, announced the day before', () => {
  let state = run(newGame(0), RIVAL_DAY - 1);
  assert.ok(state.report.events.some(e => /Tideway begins bidding/.test(e.title)));
  assert.ok(!tidewayTook(state));
  state = advanceDay(state);
  assert.ok(tidewayTook(state));
});

test('a save from before pacing keeps Tideway on day 16', () => {
  const { pacing, ...old } = newGame(0);
  const state = run(old, LEGACY_RIVAL_DAY - 1);
  assert.ok(!tidewayTook(state));
  assert.ok(tidewayTook(advanceDay(state)));
});

test('tips are unique and open with the office, then the clock', () => {
  assert.equal(new Set(HINTS.map(h => h.id)).size, HINTS.length);
  let state = newGame(0);
  const forecast = forecastDay(state);
  assert.equal(nextHint(state, forecast).id, 'welcome');
  state = { ...state, readMemos: ['welcome'] };
  assert.equal(nextHint(state, forecast).id, 'clock');
  assert.equal(nextHint({ ...state, hintsOff: true }, forecast), null);
});

test('the rain tip shows the evening before the first rain', () => {
  let state = run(newGame(0), OPENING_CLEAR_DAYS);
  state = { ...state, readMemos: HINTS.filter(h => h.id !== 'rain').map(h => h.id) };
  assert.equal(nextHint(state, forecastDay(state))?.id, 'rain');
});

test('an older save files the tips that already apply but keeps the ones still to come', () => {
  const { pacing, ...old } = run(newGame(0, { pacing: false }), 20);
  const seeded = seedHints(old, forecastDay(old));
  assert.equal(seeded.hintEdition, 1);
  for (const id of ['welcome', 'clock', 'board', 'season']) assert.ok(seeded.readMemos.includes(id), id);
  assert.ok(!seeded.readMemos.includes('north'));
  assert.ok(!seeded.readMemos.includes('front'));
  const fresh = newGame(0);
  assert.deepEqual(seedHints(fresh, forecastDay(fresh)).readMemos, []);
});

test('the Tideway warning comes a day before the first transfer', () => {
  let state = newGame(0);
  let warned = null, lost = null;
  while (state.day < 40 && lost === null) {
    state = advanceDay(state);
    const tip = nextHint({ ...state, readMemos: HINTS.filter(h => h.id !== 'rival').map(h => h.id) }, forecastDay(state));
    if (warned === null && tip?.id === 'rival') warned = state.day;
    if (state.report.events.some(e => /shifts freight to Tideway/.test(e.title))) lost = state.day;
  }
  assert.ok(lost !== null, 'an untouched opening loses freight to Tideway');
  assert.equal(warned, lost - 1);
});

test('the first booking is one the trucks as they stand can meet', () => {
  for (const seed of [88913, 17, 42, 101, 2025, 123456]) {
    let state = { ...newGame(0), seed };
    while (state.day < FIRST_OFFER_DAY) state = advanceDay(state);
    assert.equal(state.offers.length, 1, 'seed ' + seed);
    const [offer] = state.offers;
    assert.equal(offer.kind, 'standard');
    assert.ok(offer.first && offer.quantity > 0);
    let run = acceptContract(state, offer.id);
    while (run.contracts.find(c => c.id === offer.id).status === 'active') run = advanceDay(run);
    assert.equal(run.contracts.find(c => c.id === offer.id).status, 'completed', 'seed ' + seed);
  }
});

test('a paced fleet meets its first workshop warning around day 11, one truck at a time', async () => {
  const { wearKm, WEAR_WARNING } = await import('../src/upkeep.js');
  let state = newGame(0);
  while (!state.fleet.some(t => wearKm(t) >= WEAR_WARNING)) state = advanceDay(state);
  assert.ok(state.day >= 10 && state.day <= 12, 'day ' + state.day);
  assert.equal(state.fleet.filter(t => wearKm(t) >= WEAR_WARNING).length, 1);
  // The old opening keeps its used fleet (No. 8 started at 3,750 km before day 1's run).
  assert.ok(newGame(0, { pacing: false }).fleet[7].wear > 3750);
});

test('a paced game keeps the roads calm until day 20 and starts the seasons on day 22', () => {
  for (const seed of [88913, 17, 42, 101, 2025, 123456]) {
    let state = { ...newGame(0), seed, incidentSeed: undefined };
    const seen = new Map();
    while (state.day < 40) {
      state = advanceDay(state);
      for (const n of networkNotices(state)) if (!DISRUPTIONS[n.kind].region) seen.set(n.kind + n.start, n);
    }
    const notices = [...seen.values()].sort((a, b) => a.announced - b.announced);
    assert.ok(notices.length, `seed ${seed} has road notices`);
    assert.match(notices[0].kind, /^repairs-/, `seed ${seed}: the first notice is a road repair`);
    for (const n of notices.filter(n => n.announced < CALM_ROADS_UNTIL)) {
      assert.ok(!['harvest', 'depot'].includes(n.kind), `seed ${seed}: no crew or harvest shortage before day 20`);
      assert.ok(!notices.some(o => o !== n && o.announced < CALM_ROADS_UNTIL && o.start <= n.end && n.start <= o.end),
        `seed ${seed}: no overlapping notices before day 20`);
    }
  }
  const state = newGame(0);
  assert.equal(seasonStart(state), PACED_SEASON_START);
  for (let day = 1; day < PACED_SEASON_START; day++) assert.equal(seasonalChange(day, 'northmarket', 'materials', seasonStart(state)), 0);
  assert.ok([...Array(42).keys()].some(i => seasonalChange(PACED_SEASON_START + i, 'northmarket', 'materials', seasonStart(state)) !== 0));
  assert.equal(seasonStart(newGame(0, { pacing: false })), 15);
});

test('purchases and the workshop stay hidden until they matter, and stay shown after', async () => {
  const { shows, revealControls, PURCHASES_DAY } = await import('../src/dispatch/unlocks.js');
  let state = revealControls(newGame(0));
  assert.ok(!shows(state, 'buy') && !shows(state, 'workshop'));
  let workshopDay;
  while (state.day < 30) {
    state = revealControls(advanceDay(state));
    assert.equal(shows(state, 'buy'), state.day >= PURCHASES_DAY);
    if (!workshopDay && shows(state, 'workshop')) workshopDay = state.day;
  }
  assert.ok(workshopDay >= 8 && workshopDay <= 14, `workshop appears with the first wear warning (day ${workshopDay})`);
  const overhauled = { ...state, fleet: state.fleet.map(t => ({ ...t, wear: 0 })) };
  assert.ok(shows(revealControls(overhauled), 'workshop'), 'a shown control stays shown');
  assert.ok(shows(newGame(0, { pacing: false }), 'buy') && shows(newGame(0, { pacing: false }), 'workshop'));
});

test('paced games give a new region three grace days of clear weather', async () => {
  const { openRegion, PACED_GRACE_DAYS } = await import('../src/sim.js');
  for (const region of ['north', 'front']) {
    let state = openRegion(newGame(0, { pacing: true }), region);
    const opened = state.day;
    // Even a forecast that projects snow is overridden while the region settles in.
    const snowy = { projectedRegionWeather: { north: 'snow', front: 'rain' }, breakdownRoll: () => 1 };
    for (let n = 1; n <= PACED_GRACE_DAYS; n++) {
      state = advanceDay(state, snowy);
      assert.equal(state.regionWeather[region], 'clear', region + ' day ' + n);
      for (const status of Object.values(state.report.infrastructure))
        if (status.change?.startsWith('Shortfalls')) assert.match(status.change, new RegExp('count from day ' + (opened + PACED_GRACE_DAYS + 1)));
    }
    state = advanceDay(state, snowy);
    assert.notEqual(state.regionWeather[region], 'clear', region + ' after grace');
  }
});

test('after the welcome tips, at most one tip appears a day', async () => {
  const { readHint } = await import('../src/dispatch/hints.js');
  let state = newGame(0);
  const seen = {};
  while (state.day < 40) {
    state = advanceDay(state);
    const forecast = forecastDay(state);
    for (let hint; (hint = nextHint(state, forecast));) {
      state = readHint(state, hint.id);
      if (!hint.tutorial) seen[state.day] = (seen[state.day] ?? 0) + 1;
    }
  }
  assert.ok(Object.keys(seen).length > 5);
  for (const [day, n] of Object.entries(seen)) assert.equal(n, 1, 'day ' + day);
  // The depot tip waits for the opening days to pass.
  assert.ok(!HINTS.find(h => h.id === 'priority').applies({ ...state, day: 3 }, forecastDay(state)));
});
