import test from 'node:test';
import assert from 'node:assert/strict';
import { isHintResponseCurrent } from '../browser/hint-state.mjs';

test('response is current when the game state has not changed', () => {
  assert.equal(isHintResponseCurrent(1, 1), true);
});

test('response is stale when a move changes the game state', () => {
  assert.equal(isHintResponseCurrent(1, 2), false);
});

test('response is stale when the game is reset while waiting', () => {
  assert.equal(isHintResponseCurrent(3, 4), false);
});
