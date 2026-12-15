import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advanceDay } from '../src/sim.js';
import { wearKm, WEAR_WARNING, OVERHAUL_COST } from '../src/upkeep.js';

const worn = () => {
  const state = newGame(Date.UTC(2026, 0, 1));
  state.fleet[0].wear = WEAR_WARNING + 500;
  state.fleet[1].wear = WEAR_WARNING + 900;
  return state;
};

test('the standing order books the most worn truck, one a day, through the accounts', () => {
  const state = { ...worn(), autoOverhaul: true };
  const day = advanceDay(state, { announce: false, breakdownRoll: () => 1 });
  const booked = day.fleet.filter(t => t.shopJob === 'overhaul');
  assert.deepEqual(booked.map(t => t.id), [state.fleet[1].id]);
  const off = advanceDay(worn(), { announce: false, breakdownRoll: () => 1 });
  assert.equal(day.report.service - off.report.service, OVERHAUL_COST);
  assert.ok(day.report.events.some(e => e.title === `Truck #${state.fleet[1].id} booked for overhaul`));
  const next = advanceDay(day, { announce: false, breakdownRoll: () => 1 });
  assert.equal(wearKm(next.fleet.find(t => t.id === state.fleet[1].id)), 0);
  assert.equal(next.fleet.find(t => t.id === state.fleet[0].id).shopJob, 'overhaul');
});

test('without the standing order no overhaul is booked', () => {
  const day = advanceDay(worn(), { announce: false, breakdownRoll: () => 1 });
  assert.ok(!day.fleet.some(t => t.shopJob === 'overhaul'));
});
