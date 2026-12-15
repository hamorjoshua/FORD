import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MAPS } from '../src/maps/index.js';
import { allLanes, regionOf } from '../src/sim.js';

function checkPainting(region, state, expected) {
  const image = MAPS[region].atlas.imageFor(state);
  assert.equal(image, expected);
  assert.ok(existsSync(new URL('../src/art/print/' + image, import.meta.url)), image);
}

test('Valley paintings cover every combination regardless of opening order', () => {
  const sites = ['fairhaven', 'quarry', 'westbank'];
  for (let mask = 0; mask < 8; mask++) {
    const open = sites.filter((_, i) => mask & (1 << i));
    const nodes = Object.fromEntries([...open].reverse().map(id => [id, {}]));
    checkPainting('valley', { nodes }, 'valley-' + (open.join('+') || 'base') + '.webp');
  }
});

test('Spring Pass changes the painting without adding a town, Ridge Dump adds a town', () => {
  checkPainting('north', { lanes: {} }, 'north-base.webp');
  checkPainting('north', { lanes: { 'spring-pass': { trucks: 0 } } }, 'north-spring.webp');
  checkPainting('front', { nodes: {} }, 'front-base.webp');
  checkPainting('front', { nodes: { 'ridge-dump': {} } }, 'front-ridge.webp');
});

test('all cargo lanes follow the same road between shared painted junctions', () => {
  const roads = new Map();
  for (const { id, from, to } of allLanes) {
    const { tracks, hubs } = regionOf(from).atlas;
    const path = tracks[id];
    assert.ok(path?.length > 2, id);
    assert.deepEqual(path[0], hubs[from], id);
    assert.deepEqual(path.at(-1), hubs[to], id);
    const key = [from, to].sort().join('/');
    const ordered = from < to ? path : [...path].reverse();
    if (roads.has(key)) assert.deepEqual(ordered, roads.get(key), id);
    else roads.set(key, ordered);
  }
});
