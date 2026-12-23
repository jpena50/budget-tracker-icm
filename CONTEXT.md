# Routing (Layer 1)

## Active stage
**05-test-review**

(The human updates this line after approving each stage.)

Stages 01–04 are approved, including the 2026-12-23 bug fixes. Stage 05 has never been run in full.
If the human asks for a step in `improvement-plan.md`, do that step instead of the active stage.

## Pipeline
| # | Stage | Produces | Feeds into |
|---|-------|----------|------------|
| 01 | requirements | `output/spec.md` | 02, 03, 05 |
| 02 | data-model | `output/schema.md`, `output/sample-data.json` | 03, 04 |
| 03 | ui-design | `output/screens.md` (index), `output/screens/` (and `change-requests.md`) | 04, 05 |
| 04 | build | code in `/app`, `output/build-log.md` | 05 |
| 05 | test-review | `output/test-report.md`, `output/bugs.md` | 04 (loop) |

## How to proceed
1. Open `stages/<active stage>/CONTEXT.md`.
2. Follow its contract exactly.
3. When its "Done when" list is met, report back and stop.

## Loops
**Bugs:** if stage 05 finds bugs, the human sets the active stage back to **04-build**. Stage 04 fixes the open entries in `stages/05-test-review/output/bugs.md`.

**Changes to the app:** each one is an entry (CR-#) in `stages/03-ui-design/change-requests.md`.
1. Write down what the human asked for. Status: **requested**.
2. The human sets the active stage to **03-ui-design**. Stage 03 designs it. Once the human approves, status: **designed**.
   (If it changes the data's shape, run 02-data-model first.)
3. The human sets the active stage to **04-build**. Stage 04 builds only that change. If the human approves, status: **done**. If not, status: **needs refinement**, with what's wrong, and it goes back to step 2.
4. Stage 05 tests every **done** change request.

A dropped request is marked **cancelled** and kept for the record.

**Large new features:** copy `stages/` into `features/<feature-name>/` and run 01–05 for that feature only.
