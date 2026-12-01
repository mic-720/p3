// Own tests for the extracted presentation boundary (src/presentation.ts).
// Expected values are derived by hand from the reference board: walls at (1,1); treasure t1 at (2,0);
// exit at (2,2); the grid is 3x3. Nothing here calls the function under test to pick an expectation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedMovesView, permittedHintReason } from '../dist/presentation.js';
import { REFERENCE_BOARD, initialState } from '../dist/rules.js';

const at = (x, y, movesRemaining, extra = {}) => ({
  position: { x, y }, movesRemaining, score: 0, collected: [], status: 'playing', ...extra,
});

// Normal input: the starting square (0,0) has the board edge to the north and west,
// so only east (1,0) and south (0,1) are open.
test('normal: start square permits east and south only', () => {
  const view = allowedMovesView(REFERENCE_BOARD, initialState());
  assert.deepEqual(view.directions, ['east', 'south']);
  assert.equal(view.text, 'Permitted moves: east, south.');
});

// Boundary: (1,0) is beside the wall at (1,1), so south is blocked; north is the board edge.
test('boundary: square beside the wall permits east and west only', () => {
  const view = allowedMovesView(REFERENCE_BOARD, at(1, 0, 5));
  assert.deepEqual(view.directions, ['east', 'west']);
});

// Boundary: near the exit (2,1) with t1 collected: north to (2,0), south to the exit (2,2);
// west is the wall (1,1); east is the board edge.
test('boundary: near-goal square permits north and south', () => {
  const view = allowedMovesView(REFERENCE_BOARD, at(2, 1, 3, { collected: ['t1'], score: 10 }));
  assert.deepEqual(view.directions, ['north', 'south']);
});

// Boundary: the south-east corner (2,2) has the edge to the east and south, leaving north and west.
test('boundary: corner square permits north and west only', () => {
  const view = allowedMovesView(REFERENCE_BOARD, at(2, 2, 2, { collected: ['t1'], score: 10 }));
  assert.deepEqual(view.directions, ['north', 'west']);
});

// Boundary: a completed game has no permitted action and says so.
test('boundary: completed game permits no moves', () => {
  const view = allowedMovesView(REFERENCE_BOARD, at(2, 2, 2, { collected: ['t1'], score: 10, status: 'won' }));
  assert.deepEqual(view.directions, []);
  assert.equal(view.text, 'No moves are permitted in this state.');
});

// Requirement: presentation never changes the state it is given.
test('presentation does not mutate board or state', () => {
  const state = at(1, 0, 5, { collected: ['t1'] });
  const boardBefore = structuredClone(REFERENCE_BOARD);
  const stateBefore = structuredClone(state);
  allowedMovesView(REFERENCE_BOARD, state);
  permittedHintReason(REFERENCE_BOARD, state, 'east');
  assert.deepEqual(REFERENCE_BOARD, boardBefore);
  assert.deepEqual(state, stateBefore);
});

// Hint reason: a permitted direction gets an explanation naming the square.
test('reason: east from the start is explained as permitted', () => {
  const reason = permittedHintReason(REFERENCE_BOARD, initialState(), 'east');
  assert.match(reason, /^East is permitted from \(0, 0\)/);
  assert.match(reason, /does not use a move/);
});

// Hint reason, illegal direction: north from the start is a board edge, so no explanation is given.
test('reason: north from the start is not permitted, so there is no explanation', () => {
  assert.equal(permittedHintReason(REFERENCE_BOARD, initialState(), 'north'), null);
});

// Hint reason, wall: south from (1,0) would enter the wall at (1,1).
test('reason: south into a wall is not permitted', () => {
  assert.equal(permittedHintReason(REFERENCE_BOARD, at(1, 0, 5), 'south'), null);
});

// Hint reason, completed game: nothing is permitted, even a direction that would be open otherwise.
test('reason: no explanation once the game is complete', () => {
  assert.equal(permittedHintReason(REFERENCE_BOARD, at(2, 2, 2, { collected: ['t1'], status: 'won' }), 'north'), null);
});
