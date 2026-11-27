# Stage 05 — Test & Review (Layer 2 contract)

## Purpose
Check the app against the original spec — with fresh eyes.

Run this stage in a **new session** so you have no memory of building it.

## Inputs (read only these)
| File | Why |
|------|-----|
| `../01-requirements/output/spec.md` | The source of truth for "correct" |
| `/app/` | The thing being tested |
| `../04-build/output/build-log.md` | Known gaps and deviations |

Do NOT read the design or schema. Test against what the user asked for, not what was built.

## Process
1. For every user story (US-#), check each acceptance criterion: **Pass / Fail / Can't tell**.
2. Try to break it: empty inputs, negative amounts, huge numbers, a month with no data,
   refresh mid-edit, export then import.
3. Check money math with a few hand-calculated examples.
4. Note anything confusing to a first-time user.

## Outputs
- `output/test-report.md` — table of US-# × criterion × result, plus notes
- `output/bugs.md` — only real failures, each with: steps to reproduce, expected, actual, severity (high/med/low)

## Done when
- [ ] Every acceptance criterion has a result
- [ ] Every Fail has a matching entry in bugs.md
- [ ] Human has reviewed

Then STOP. Tell the human either:
- "No bugs — v1 is done," or
- "N bugs found. Set active stage to 04-build to fix them."
