

# P3 advice evaluation record

Automatic checks (shape, legality, unchanged state) and human usefulness judgments are recorded separately. A local dummy server validates the application flow; it does not establish real model quality. Label any previously recorded model example explicitly as **recorded**.

Every row below is a local stub response, observed on 127.0.0.1 with `node dist/server.js` in this workspace. No live model was called. The "Legal" column was checked against the allowed list computed from the board (`allowedActions`). The "Helpful" column records human usefulness judgments based on the game objective.

| Case | State (position, moves, collected, status) | Mode | Actual suggestion + explanation | Legal? (automatic) | Helpful? (human) | Why (board fact / consequence) |
|---|---|---|---|---|---|---|
| Initial state | (0,0), 6, [], playing | success | east: "Explore the open eastern square." | Yes. Allowed list is [east, south] | Yes | East leads to (1,0), toward t1 at (2,0). North and west are off the board. |
| Beside a wall | (1,0), 5, [], playing | success | east: "Explore the open eastern square." | Yes. Allowed list is [east, west] | Yes | South would enter the wall at (1,1). East reaches (2,0), where t1 is located and can be collected for +10 points. |
| Near goal | (2,1), 3, [t1], playing | success | south: "Explore the open southern square." | Yes. Allowed list is [north, south] | Yes | South reaches the exit at (2,2). With t1 already collected, that move wins. East is off the board and west is the wall. |
| Completed game | (2,2), 2, [t1], won | success | No hint: `hint: null`, source fallback. The page shows "No permitted action." | Yes. No move is permitted after a win. | Not applicable | The game is over, so no move should be offered. |
| Deliberately irrelevant explanation | (0,0), 6, [], playing | irrelevant | east: "Bananas are yellow." | Yes. East is in the allowed list [east, south] | No | The direction is legal, but the text says nothing about the board, the treasure or the exit. Legal is not the same as useful. |

> The "Legal" column shows that the advice passes the rule check. It is not a usefulness judgment.

## Evaluation conclusion

- The success mode provides legal advice for the tested game states.
- The validation mode tests rejection of an illegal direction and fallback behaviour.
- The irrelevant mode demonstrates that legal advice is not necessarily useful advice.
- The completed-game case confirms that no move should be suggested after the game is won.
- These results evaluate the local deterministic stub and application behaviour. They do not measure the quality of a live AI model.