# Stage 05 — Test & Review (Layer 2 contract)

## Purpose
Check the app against what the human asked for (the spec plus later change requests) — with fresh eyes.

Run this stage in a **new session** so you have no memory of building it.

## Inputs (read only these)
| File | Why |
|------|-----|
| `../01-requirements/output/spec.md` | The source of truth for "correct" |
| `../03-ui-design/change-requests.md` | What the human asked to change since. Where it differs from the spec, it wins |
| `/app/` | The thing being tested |
| `../04-build/output/build-log.md` | Known gaps and deviations |
| `output/bugs.md` | **If it exists:** bugs found earlier |

Do NOT read the design (`screens.md` or `screens/`) or schema. Test against what the user asked for, not what was built.

## Process
1. For every user story (US-#), check each acceptance criterion: **Pass / Fail / Can't tell**.
2. For every change request marked **done** (CR-#), check each point under "What the human asked for" and "What should stay the same" the same way.
   - If it has no "asked for" section, use its "Why" and "Requested layout".
   - A later change request wins over an earlier one.
   - Sketches and open questions aren't criteria. Where the answer isn't in the file, use **Can't tell** and ask the human.
   - Skip entries that aren't done.
3. Run `node app/tests/run-tests.js`, and re-check the bugs marked fixed in `bugs.md`.
4. Try to break it: empty inputs, negative amounts, huge numbers, a month with no data,
   refresh mid-edit, export then import.
5. Check money math with a few hand-calculated examples.
6. Note anything confusing to a first-time user.

## Outputs
- `output/test-report.md` — table of US-# or CR-# × criterion × result, plus the test run and notes
- `output/bugs.md` — only real failures, each with: steps to reproduce, expected, actual, severity (high/med/low). Keep earlier entries and continue their numbering

## Done when
- [ ] Every acceptance criterion and every done change request has a result
- [ ] Every Fail has a matching entry in bugs.md
- [ ] Human has reviewed

Then STOP. Tell the human either:
- "No bugs — v1 is done," or
- "N bugs found. Set active stage to 04-build to fix them."
