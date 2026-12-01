# W3.10 Lab brief — contextual hint design template

Copy this file into your working notes. Mark every runtime observation as **observed**, **predicted** or
**unverified (setup blocked)**. Use synthetic game state only.

## 1. Feature (8 min)

| Field | Your answer |
|---|---|
| Game | Treasure-hunt game|
| Player objective | Collect treasure t1 and reach the exit before the number of moves become 0.|
| One advice question (observable answer) | e.g. "Which permitted move can I try next?" |
| One example of useful advice (state + suggestion + why it helps) | At the starting position (0,0), the hint system can suggest East if it is permitted. The explanation should tell the player how this move helps with the objective. The player decides whether to make the move; the hint does not move the player automatically. |    |

### Initial game state

![Baseline game](evidence/baseline-game.png)

## 2. Boundary (10 min)

| Item | Your answer |
|---|---|
| Selected state fields posted by the browser | The browser sends the board ID, current game state and state version. The game state contains position, moves remaining, score, collected treasures and status. |
| Fields projected into model input | Board ID, player position (x and y), moves remaining and permitted actions (action type and direction). |
| Who derives permitted actions (file/function) | `src/rules.ts` — `allowedActions()`. The game rules independently calculate which moves are permitted(allowed or not). |
| Trace: browser client → handler → validator → event (files) | `browser/client.mjs` sends the request to `/api/hint` → `src/server.ts` routes it → `src/handler.ts` validates the request and calls the hint adapter → `src/request-hint.ts` selects model context → `src/validation.ts` validates the response and selects fallback when needed → `src/instrumentation.ts` records the outcome and timing. |
| Extra context your own game needs (if any) and the projection/contract/tests that change with it | The treasure-hunt game currently needs board ID, player position, moves remaining and permitted actions.|
| One component to integrate or refactor in P3 (name, interface, why bounded) | `src/presentation.ts` — `allowedMovesView()` and `permittedHintReason()`. These functions provide permitted-move information and explain why a suggested direction is legal. They receive the board and game state and return display information without modifying the game state. |

### Presentation component tests

![Presentation component tests](evidence//presentation-tests.png)

## 3. Acceptance examples (12 min)

| # | Initial state | Action / input | Observable result | Automatic check or human review? |
|---|---|---|---|---|
| A1 valid advice | Player at (0,0), 6 moves remaining, status playing | Click Hint; model returns permitted East advice | East is displayed with the explanation "Explore the open eastern square." The game state remains unchanged. | Automated hint-flow test and browser observation |
| A2 structurally valid illegal advice | Player at (0,0), 6 moves remaining, status playing | Model returns North suggestion, but North is not permitted | North is rejected. The fallback suggests East, which is permitted. | Automated evaluation test and browser observation |
| A3 timeout | Player at (0,0), 6 moves remaining, status playing | Click Hint; model client does not respond before the timeout | Timeout is recorded and fallback advice is displayed. The game state remains unchanged. | Automated timeout test and browser observation |
| A4 unavailable server | Player at (0,0), 6 moves remaining, status playing | Stop the advice server and click Hint | Browser displays "Advice unavailable; keep playing." The player can still click East and move to (1,0). | Browser observation |
| A5 unchanged state after advice | Player at (0,0), 6 moves remaining, score 0 | Click Hint and receive valid East advice | The hint is displayed, but position, score, collected treasures and moves remaining do not change. | Automated hint-flow test and browser observation |
| A6 null / no permitted action |Game completed; player at (2,2), status won | Click Hint| No permitted action; no move is suggested| Browser observation and automated presentation test|
| A7 stale response (move or reset while waiting) |Player at (0,0), 6 moves remaining |Click Hint, then East before response |Player moves to (1,0); old hint is discarded |Browser observation |
| A8 usefulness of an explanation | Player at (0,0), treasure t1 at (2,0), 6 moves remaining | Click Hint and receive East advice | The explanation says "Explore the open eastern square." It gives the player a reason for choosing East, which moves towards the treasure. | Human review |

Deterministic fallback order: North → East → South → West (and the result when no action is permitted: null hint, source fallback, and no model call)

### A1 and A5 — Successful hint

The system suggests a permitted East move without changing the game state.

![Successful hint](evidence//success-mode.png)

### A2 — Invalid advice rejected

The system rejects the invalid suggestion and provides East as fallback.

![Invalid advice fallback](evidence//validation-mode.png)

### A3 — Timeout handling

The system displays fallback advice when the hint request times out.

![Timeout handling](evidence//timeout-mode.png)

### A4 — Server unavailable

The player can continue playing even when the advice server is unavailable.

![Server unavailable](evidence//server-unavailable.png)

### A6 — No permitted action

The completed game does not receive an unnecessary move suggestion.

![No permitted action](evidence//no-permitted-actions.png)

### A7 — Stale response discarded

The old hint is discarded when the player changes the game state while waiting.

![Stale response](evidence//stale-response.png)


## 4. UI states

## 4. UI states

| Condition | Player sees | State/rule behaviour |
|---|---|---|
| Waiting | Loading advice... | Hint request is being processed. The game state does not change. |
| Valid current advice | Suggested: east - Explore the open eastern square. The page also explains why East is permitted. | The suggestion is checked against permitted moves. |
| Fails shape/legality | A fallback suggestion is displayed, such as East. | Invalid or illegal advice is rejected. The first permitted move in N, E, S, W order is selected. |
| Client timeout/failure | Fallback advice is displayed with source: fallback. | The request times out or the provider fails. The game state remains unchanged. |
| Server unreachable | Advice unavailable; keep playing. | Hint request fails, but the player can continue playing and rules are applied as earlier. |
| State changed during request | State changed while waiting; request fresh advice. | Old response is discarded; the current game state remains unchanged by the hint. |
| No permitted actions | No permitted action. | No model call is needed; fallback returns null and game state remains unchanged. |

## 5. Try the design (10 min)

| Mode | Displayed source | Displayed request ID | Terminal event (outcome, fallback) | Matches my criterion? |
|---|---|---|---|---|
| success | model| hint-3e71f4b5| Unverified — terminal event not captured yet  |Yes — legal east hint displayed; game state unchanged |
| validation | fallback| hint-44e185d7| Unverified — terminal event not captured| Yes — invalid advice was rejected and east was used as fallback|
| timeout | fallback| hint-5bf7b143 (first request)| timeout, fallback=true| Yes — timeout produced fallback advice|

Mismatches between my criteria and supplied behaviour / reference assumptions that change for my game: No mismatch was found. The supplied implementation suppports board rules.

## 6. Individual explanation (5 min)

- The advice server was stopped. When I clicked Hint, the browser displayed "Advice unavailable; keep playing." I then clicked East and the player moved successfully. This proves that gameplay does not depend on the advice server.
- Rejected north advice at (0,0): outcome recorded = The fallback selected is east which is playable; the player can still move because movement is handled locally by the game rules.
- Why displaying advice must not invoke the move operation: Advice should only guide the user. The player must decide and click a direction. Otherwise, the hint system would change the game without palyer's action.
- One difference between legal and useful advice: Legal advice follows the game rules. Useful advice also helps the player achieve the objective efficiently.
- One concrete acceptance criterion and the test or observation that establishes it: A hint should never suggest an illegal move.Like from the starting point is should not suggest north or west

## Support used

Independent / prompted / guided / not yet demonstrated; environment blocked (describe):
