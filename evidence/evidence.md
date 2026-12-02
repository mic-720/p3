# P3 evidence record (keep it short)

Pair / personal branch: `p3-personal` (synthetic identifiers only)

| Milestone | Commit | Command(s) run | Actual result | Observed / unverified |
|---|---|---|---|---|
| Baseline (`make test CANDIDATE=project/game`) | Initial project commit: `4040db0` | `make test CANDIDATE=project/game` | 29 supplied adapter checks passed. | Observed. |
| Refactor: interface + normal/boundary tests | `4040db0` (no separate refactor commit recorded) | `node --test tests/*.test.mjs` | Added `src/presentation.ts` with `allowedMovesView` and `permittedHintReason`, plus presentation tests. The module and its tests are included in the project. | Developed. |
| Hint integrated (state unchanged after advice) | `4040db0` (no separate integration commit recorded) | `node --test tests/*.test.mjs`; manual browser checks | Tests cover hint handling and state non-mutation. In the browser, clicking Hint displayed advice without changing position, moves or score. | Browser check completed on 2026-12-02 using Google Chrome on Linux. |
| Peer trace browser → adapter → validator → display | No separate commit recorded | Code inspection | The request, handler, validation and presentation flow has been inspected. | A separate peer trace/review is not yet recorded. |
| Rejection, fallback, UI failure states, stale discard | `4040db0` (no separate failure-handling commit recorded) | `node --test tests/*.test.mjs`; manual browser checks | Tests cover illegal directions, timeout, provider failure, no-action states and stale responses. Malformed responses are covered by the supplied test H03. Browser checks also covered unavailable advice and stale responses after a move or reset. | Browser checks completed on 2026-12-02 using Google Chrome on Linux. |
| Own unit/integration checks (`node --test tests/*.test.mjs`) | No separate test commit recorded | `node --test tests/*.test.mjs` | 48 tests passed, 0 failed. | Observed. This includes supplied tests and tests added during our work; it does not mean all 48 were written by me.|
| Seeded failure trace: request ID linked to terminal event | Validation and timeout modes tested using local deterministic stubs | Sent POST requests to `/api/hint` and captured the `x-request-id` response header and JSONL event records | Validation: request ID `hint-3325264c`, outcome `validation-failure`, latency 4.26 ms, fallback `true`. Timeout: request ID `hint-bd7fb136`, outcome `timeout`, latency 2006.24 ms, fallback `true`. Both returned HTTP 200 and the deterministic East fallback hint. The request IDs matched the corresponding terminal and event-file records. | `run/validation.jsonl`, `run/timeout.jsonl`; tested on 2026-12-02. |
| PR / local review decision | Not recorded | Not recorded | No independent peer review decision recorded yet. | Unverified. |
| Release candidate in local host (URL, restart command) | No separate release commit recorded | `npm run serve -- --mode success` | Game started successfully and opened in Chrome at `http://127.0.0.1:4310`. | Observed on 2026-12-02 using Google Chrome on Linux. |
## Bounded refactor

- **Component and interface:** Added `src/presentation.ts`.
  - `allowedMovesView(board, state)` returns the permitted directions and their presentation text.
  - `permittedHintReason(board, state, direction)` returns a reason when the direction is permitted, or `null` when it is not.
- **Exactly what changed from supplied code:** Added a presentation module and its tests. These files were developed during our work with AI assistance; they were not present in the supplied starter directory.
- **Tests (normal, boundary) and their independent expectations:** Presentation tests cover normal positions, walls, corners, near-goal positions, completed games and state non-mutation. They also check valid and invalid hint directions.

## Failure linked to its event

| Mode | Request ID | Displayed result | Terminal event line | Cause |
| :--- | :--- | :--- | :--- | :--- |
| validation | `hint-3325264c` | HTTP 200; fallback hint suggested East. Source: `fallback`. | `{"requestId":"hint-3325264c","latencyMs":4.256091000000197,"outcome":"validation-failure","fallback":true}` | The advice response suggested an invalid direction. Validation rejected it and the handler returned the deterministic fallback. |
| timeout | `hint-bd7fb136` | HTTP 200; fallback hint suggested East. Source: `fallback`. | `{"requestId":"hint-bd7fb136","latencyMs":2006.236288,"outcome":"timeout","fallback":true}` | The advice request did not complete within the configured 2000 ms timeout, so the handler returned the deterministic fallback. |

## Screenshot evidence

### 1. Baseline and presentation module
- [Baseline game](baseline-game.png)
- [Presentation module tests](presentation-tests.png)

### 2. Hint feature and browser checks
- [Successful hint displayed](browser-hint.png)
- [Hint cleared after movement](browser-move-clears-hint.png)
- [Game after reset](browser-reset.png)
- [Stale response handling](stale-response.png)
- [Server unavailable](server-unavailable.png)

### 3. Failure scenarios
- [Success mode](success-mode.png)
- [Validation failure mode](validation-mode.png)
- [Timeout mode](timeout-mode.png)
- [No permitted actions](no-permitted-actions.png)

## Unfinished criteria (honest list)

- Complete and record the peer trace/review if required by the assignment.
- Review the evidence file and commit the final changes.