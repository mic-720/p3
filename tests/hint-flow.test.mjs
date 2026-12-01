// Own integration checks: the hint handler with the reference board, using controlled clients.
// Expected results come from the board facts: at the start (0,0) the permitted moves are east and south,
// so the deterministic fallback (first permitted in N,E,S,W order) is east.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleHint } from '../dist/handler.js';
import { initialState } from '../dist/rules.js';
import { failingClient, fixedClient, hangingClient } from '../dist/clients.js';

const FALLBACK_TEXT = 'A permitted next move.';
const move = (direction, explanation) => ({ action: { type: 'move', direction }, explanation });
const startBody = () => ({ boardId: 'reference', state: initialState(), stateVersion: 0 });

test('permitted hint from the model is accepted and returned as display data', async () => {
  const body = startBody();
  const client = fixedClient(move('south', 'The square to the south is open.'));
  const envelope = await handleHint(body, { requestId: 'req-permitted', client });
  assert.equal(envelope.source, 'model');
  assert.equal(envelope.requestId, 'req-permitted');
  assert.equal(envelope.hint.action.direction, 'south');
  assert.equal(client.calls.length, 1);
});

test('advice leaves the posted position, moves, score and collected items unchanged', async () => {
  const body = startBody();
  const before = structuredClone(body);
  await handleHint(body, { requestId: 'req-unchanged', client: fixedClient(move('east', 'East is open.')) });
  assert.deepEqual(body, before);
});

test('valid-shaped but illegal direction falls back to the first permitted move (east)', async () => {
  const envelope = await handleHint(startBody(), {
    requestId: 'req-illegal',
    client: fixedClient(move('north', 'Go north off the board.')),
  });
  assert.equal(envelope.source, 'fallback');
  assert.deepEqual(envelope.hint, move('east', FALLBACK_TEXT));
});

test('timeout returns the deterministic fallback and does not hang the request', async () => {
  const envelope = await handleHint(startBody(), {
    requestId: 'req-timeout',
    client: hangingClient(),
    timeoutMs: 20,
  });
  assert.equal(envelope.source, 'fallback');
  assert.deepEqual(envelope.hint, move('east', FALLBACK_TEXT));
});

test('provider failure returns the deterministic fallback', async () => {
  const envelope = await handleHint(startBody(), { requestId: 'req-provider', client: failingClient() });
  assert.equal(envelope.source, 'fallback');
  assert.equal(envelope.hint.action.direction, 'east');
});

test('no permitted action (completed game) returns null and makes no model call', async () => {
  const body = {
    boardId: 'reference',
    state: { position: { x: 2, y: 2 }, movesRemaining: 2, score: 10, collected: ['t1'], status: 'won' },
    stateVersion: 0,
  };
  const client = fixedClient(move('north', 'Anything.'));
  const envelope = await handleHint(body, { requestId: 'req-none', client });
  assert.equal(envelope.hint, null);
  assert.equal(envelope.source, 'fallback');
  assert.equal(client.calls.length, 0, 'no model call when nothing is permitted');
});
