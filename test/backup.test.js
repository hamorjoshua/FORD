import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advanceDay } from '../src/sim.js';
import { backupText, readBackup, backupName, backupSummary } from '../src/backup.js';

test('a backup round-trips the whole game and resumes without catching up', () => {
  let state = newGame(0);
  while (state.day < 5) state = advanceDay(state);
  const text = backupText({ ...state, mapId: 'valley', gameId: 'a' });
  const { save, error } = readBackup(text);
  assert.equal(error, undefined);
  assert.equal(save.day, state.day);
  assert.equal(save.cash, state.cash);
  assert.deepEqual(save.fleet, state.fleet);
  assert.equal(save.backup, undefined);
  assert.equal(save.speed, 0);
  assert.ok(Date.now() - save.savedAt < 1000, 'savedAt is now, so no away time is simulated');
  assert.equal(backupName(state), 'trucks-and-stuff-day-5.json');
  assert.match(backupSummary(state), /^Day 5 · \$[\d,]+ · 9 trucks$/);
});

test('files that are not backups are refused with a plain reason', () => {
  assert.match(readBackup('not json').error, /not a Trucks & Stuff backup/);
  assert.match(readBackup('{"day":3}').error, /not a Trucks & Stuff backup/);
  const state = newGame(0);
  const newer = JSON.parse(backupText(state)); newer.version = 2;
  assert.match(readBackup(JSON.stringify(newer)).error, /newer version/);
  const damaged = JSON.parse(backupText(state)); delete damaged.fleet;
  assert.match(readBackup(JSON.stringify(damaged)).error, /damaged/);
});
