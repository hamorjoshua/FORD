import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, acceptContract, advanceDay, projectBooking, moveTruck } from '../src/sim.js';

const play = (state, id) => {
  let day = acceptContract(state, id);
  while (day.contracts.find(c => c.id === id).status === 'active') day = advanceDay(day, { announce: false, breakdownRoll: () => 1 });
  return day.contracts.find(c => c.id === id);
};

test('the booking outlook matches how the booking actually ends', () => {
  const state = newGame(0, { pacing: false });
  for (const offer of state.offers) {
    const outlook = projectBooking(acceptContract(state, offer.id), offer.id);
    const result = play(state, offer.id);
    assert.equal(outlook.met, result.status === 'completed', offer.id);
    assert.equal(outlook.delivered, result.delivered, offer.id);
  }
});

test('the opening Northmarket food booking is short at the starting dispatch, and an extra truck meets it', () => {
  const state = newGame(0, { pacing: false });
  const id = 'day-1-northmarket-food';
  const short = projectBooking(acceptContract(state, id), id);
  assert.equal(short.met, false);
  assert.ok(short.delivered < short.quantity);
  const helped = moveTruck(state, 9, 'crossroads-northmarket-food');
  assert.equal(projectBooking(acceptContract(helped, id), id).met, true);
});
