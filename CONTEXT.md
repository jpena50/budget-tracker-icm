# Routing (Layer 1)

## Active stage
**03-ui-design**

(The human updates this line after approving each stage.)

## Pipeline
| # | Stage | Produces | Feeds into |
|---|-------|----------|------------|
| 01 | requirements | `output/spec.md` | 02, 03, 05 |
| 02 | data-model | `output/schema.md`, `output/sample-data.json` | 03, 04 |
| 03 | ui-design | `output/screens.md` | 04 |
| 04 | build | code in `/app`, `output/build-log.md` | 05 |
| 05 | test-review | `output/test-report.md`, `output/bugs.md` | 04 (loop) |

## How to proceed
1. Open `stages/<active stage>/CONTEXT.md`.
2. Follow its contract exactly.
3. When its "Done when" list is met, report back and stop.

## Loops
- If stage 05 finds bugs, the human sets the active stage back to **04-build**.
  Stage 04 then reads `stages/05-test-review/output/bugs.md` as an extra input.
- New features later: copy `stages/` into `features/<feature-name>/` and run 01–05 for that feature only.
- UI redesign, if the human wants changes modify only `stages/03-ui-design/change-requests.md` to include the changes requested by the human. The human changes the active stage back to **03-ui-design** If the human approves of the way this looks in stage 04-build, mark teh change request done/implemented otherwise note it needs refinement.