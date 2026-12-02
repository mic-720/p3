# P3 · Reviewed game with contextual hints (treasure hunt)

The Week 3 treasure hunt with a hint feature. The page shows the moves the rules allow from the current
position, and when a hint is offered it explains why that move is permitted. Asking for a hint never
changes the game: only the move buttons do. All hint responses come from deterministic local stubs, so no
model, API key or network access is needed.

## Run the game

```bash
npm ci                                  # once: installs the pinned TypeScript 5.9.3
npm run serve                           # builds, then serves http://127.0.0.1:4310 (Ctrl+C stops it)
npm run serve -- --mode validation      # other modes: timeout, malformed, provider-failure, irrelevant
```

Modes: `success` (default), `validation` (an illegal but well-formed suggestion), `timeout`, `malformed`,
`provider-failure`, `irrelevant` (a legal move with an unrelated explanation). To use another port, add
`-- --port 4311`.

## Run the tests

```bash
npm test                                # compile, then the 29 supplied adapter checks
node --test tests/*.test.mjs            # compile first, then all 48 checks (supplied + added)
npm run fixtures                        # rule evaluator against fixtures F01–F11
```

Results recorded in `evidence/`: 29 of 29 supplied checks pass, and 48 of 48 pass in total.

## What was added to the supplied starter

| File | Purpose |
|---|---|
| `src/presentation.ts` | Pure functions: `allowedMovesView(board, state)` (permitted directions and their text) and `permittedHintReason(board, state, direction)` (why a direction is permitted, or `null`). They never change the game state |
| `browser/hint-state.mjs` | `isHintResponseCurrent(requestVersion, currentVersion)`: decides whether a hint response is still for the current game state |
| `browser/app.mjs`, `browser/index.html` | Show the allowed moves and the reason line. Clear advice when a move is made. Discard a response that arrives after the state has changed. Refuse to show advice the rules do not permit |
| `tests/presentation.test.mjs` | 10 tests for the presentation functions: normal and boundary positions, no state change, and reason text |
| `tests/hint-flow.test.mjs` | 6 tests: an illegal direction falls back to the first permitted move, timeout, provider failure, no permitted action, and state unchanged after advice |
| `tests/stale-response.test.mjs` | 3 tests for `isHintResponseCurrent` |

The supplied rules, validator, fallback, server and fixed tests are unchanged.

## Evidence

Records are in [`evidence/`](evidence/):

- `evidence.md`: milestones, the bounded refactor, and the failure-to-event links.
- `evaluation-record.md`: advice for five states, with the automatic legality check and the human
  usefulness judgment kept in separate columns.
- `browser-checks.md`: manual browser checks (loading, unavailable server, stale state after a move and
  after a reset, advice not changing the game, and the visible allowed-moves and reason lines), with
  screenshots.
- `review-record.md`: local review. Not a hosted pull request, and no partner review has been recorded.
- `assistance-record.md`: what AI assistance was used for.

## Limits

- Advice comes from local stubs. The records make no claim about the quality of a real model.
- The page rendering is checked by hand, not by unit tests. Only the logic behind it is tested.
- Events are written to the terminal only. There is no Grafana view.
