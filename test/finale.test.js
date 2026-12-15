import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advanceDay, buyRegion, FINALE, finaleService, finaleMet, REGIONS } from '../src/sim.js';

const day = (fill, critical, size = 1) => ({
  ...Object.fromEntries(REGIONS.map(r => [r.id, [Math.round(fill * 100) * size, 100 * size]])),
  critical: [Math.round(critical * 10) * size, 10 * size],
});

test('the final contract counts only once the last region is open', () => {
  let state = newGame(Date.UTC(2026, 0, 1));
  for (let i = 0; i < 3; i++) state = advanceDay(state, { announce: false, breakdownRoll: () => 1 });
  assert.equal(state.finale, undefined);
});

test('the window must be full and every measure at its target', () => {
  const full = (fill, critical) => finaleService({ finale: { window: Array(FINALE.window).fill(day(fill, critical)) } });
  assert.ok(finaleMet(full(FINALE.fill, FINALE.critical)));
  assert.ok(!finaleMet(full(FINALE.fill - 0.01, 1)));
  assert.ok(!finaleMet(full(1, FINALE.critical - 0.1)));
  const short = finaleService({ finale: { window: Array(FINALE.window - 1).fill(day(1, 1)) } });
  assert.ok(!finaleMet(short));
});

test('meeting the contract records a grade by day and the day carries on afterwards', () => {
  let state = newGame(Date.UTC(2026, 0, 1));
  const last = REGIONS.at(-1);
  state = { ...state, day: 150, cash: 1e6, regionOffers: Object.fromEntries(REGIONS.slice(1).map(r => [r.id, 1])) };
  for (const r of REGIONS.slice(1)) state = buyRegion(state, r.id);
  assert.ok(state.nodes[last.nodes[0].id]);
  // Thirteen heavy perfect days outweigh whatever the newly opened regions manage on the fourteenth.
  state.finale = { window: Array(FINALE.window - 1).fill(day(1, 1, 1000)) };
  const next = advanceDay(state, { announce: false, breakdownRoll: () => 1 });
  assert.equal(finaleService(next).days, FINALE.window);
  assert.equal(next.finale.completed.day, 151);
  assert.equal(next.finale.completed.grade, 'Gold');
  assert.ok(next.history.some(e => e.title === 'The Office of Transport completes your contract'));
  const after = advanceDay(next, { announce: false, breakdownRoll: () => 1 });
  assert.deepEqual(after.finale.completed, next.finale.completed);
  const late = advanceDay({ ...state, day: 200 }, { announce: false, breakdownRoll: () => 1 });
  assert.equal(late.finale.completed.grade, 'Bronze');
});
