import test from 'node:test';
import assert from 'node:assert/strict';
import { swipeTarget, visiblePositions, wrapIndex } from '../src/lib/carousel.ts';

test('both ends of the collection loop without an invalid bottle', () => {
  assert.equal(wrapIndex(-1, 4), 3);
  assert.equal(wrapIndex(4, 4), 0);
  assert.equal(wrapIndex(-401, 4), 3);
});
test('a tap or incomplete slow drag does not accidentally change the bottle', () => {
  assert.equal(swipeTarget(2, 0, 0), 2);
  assert.equal(swipeTarget(2, 6, 2), 2);
  assert.equal(swipeTarget(2, 35, 0.1), 2);
});
test('long drags and short deliberate flicks move one bottle in the swipe direction', () => {
  assert.equal(swipeTarget(3, -180, -0.2), 4);
  assert.equal(swipeTarget(0, 180, 0.2), -1);
  assert.equal(swipeTarget(2, -24, -0.8), 3);
  assert.equal(swipeTarget(2, 24, 0.8), 1);
});
test('reversing an interrupted transition snaps around its nearest bottle', () => {
  assert.equal(swipeTarget(1.7, 100, 0.5), 1);
  assert.equal(swipeTarget(1.3, -100, -0.5), 2);
});
test('visible layers cover both directions and preserve back-to-front ordering', () => {
  const before = visiblePositions(3);
  const after = visiblePositions(4);
  assert.equal(new Set(before).size, before.length);
  assert.ok(before.includes(4) && before.includes(2));
  assert.equal(before.filter((p) => after.includes(p)).length, 7);
  assert.ok(before.every((p, i) => i === 0 || p < before[i - 1]));
});
