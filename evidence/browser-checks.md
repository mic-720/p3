


 # P3 real-browser checks (not covered by the fixed suite)

These checks are run by hand in a real browser at http://127.0.0.1:4310. Record the date and browser for each one. The "Observed" column records the results of the checks performed.

| Check | Steps | Expected | Observed (date, browser) |
|---|---|---|---|
| Loading | `npm run serve -- --mode timeout`; click Hint | "Loading advice..." and Hint disabled; move buttons still work | Loading message appeared, Hint was disabled, and move buttons remained available. (2026-12-01, Google Chrome on Linux) |
| Unavailable server | Load the page with `--mode success`; stop the server (Ctrl+C); click Hint, then East | "Advice unavailable; keep playing."; East still moves | Hint request failed after the server was stopped. The message "Advice unavailable; keep playing." appeared. East moved the player to (1,0), with 5 moves remaining and score 0. (2026-12-01, Google Chrome on Linux) |
| Stale state (move) | `--mode timeout`; click Hint, then move before it returns | "State changed while waiting; request fresh advice."; old advice not shown | Clicked Hint and then East while the request was pending. Player moved to (1,0), moves decreased to 5, and the stale-response message appeared. (2026-12-01, Google Chrome on Linux) |
| Stale state (reset) | `--mode timeout`; East, click Hint, then Reset before it returns | Same stale message; the reset state (0,0), 6 moves is kept | Reset during a pending request restored (0,0), 6 moves and score 0. The stale-response message appeared. (2026-12-01, Google Chrome on Linux) |
| Advice does not move | `--mode success`; note the moves remaining and position; click Hint | Same moves remaining, position, score and collected | After clicking Hint, the player's position remained (0,0), moves remained 6, and score remained 0. The hint was displayed without changing the game state. (2026-12-02, Google Chrome on Linux) |
| Your visible change | `--mode success`, initial state | Allowed moves line lists east and south. Reason line explains why the suggested east is permitted | Allowed moves displayed east and south. The hint showed east with the explanation "Explore the open eastern square." The reason line confirmed that east is permitted from (0,0). (2026-12-02, Google Chrome on Linux) |

Known gap: None of the listed browser checks remain unverified. Advice-does-not-move and the reason line were also manually verified.

## Screenshots

### 1. Initial game and hint

![Initial game and hint](browser-hint.png)

### 2. Unavailable server

![Unavailable server](server-unavailable.png)

### 3. Stale response

![Stale response](stale-response.png)

### 4. Reset during pending request

![Reset evidence](browser-reset.png)