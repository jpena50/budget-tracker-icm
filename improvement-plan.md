# Improvement plan

Fixes and upgrades from the workspace review on 2026-12-23. One step at a time, one fresh session per step.

**To continue in a new session, say:** `Do the next step in improvement-plan.md.`

**Rules for every step:** do only that step, stop for the human's review, and commit only when they approve. Then update the status here.

| Step | What | Status |
|---|---|---|
| 1 | Fix the three bugs in `stages/05-test-review/output/bugs.md` and save tests for them | done, approved 2026-12-23 |
| 2 | Fix the workflow | done, approved 2026-12-23 |
| 3 | Split `screens.md` into one file per screen | done, approved 2026-12-23 |
| 4 | Add the rest of the tests | done, approved 2026-12-23 |
| 5 | Bar chart for spending by category | done, approved 2026-12-23 |
| 6 | Past-month budget fixes | done, approved 2026-12-23 |

## Step 2: Fix the workflow
- Stage 03's Inputs don't list `change-requests.md` or the current `screens.md`, but the redesign loop needs both.
- Stage 04 has no path for a small approved change. It only covers a first build or `bugs.md`.
- Stage 05 reads only the original spec, so change requests are never tested. Stage 05 has also never been run in full.
- Set the active stage in `CONTEXT.md` to match the real state.
- `CLAUDE.md` folder map: add `data-backups/`, `app/tests/` and this file.
- Move `Backup v1/` to `_archive/`. Add a `.gitignore` for `data-backups/` (personal data, never commit it).
- Stop saving full copies of `screens.md` in `_archive/`. Git keeps the history.

## Step 3: Split `screens.md`
- It has 1,206 lines (the limit in `_shared/conventions.md` is about 300). Stage 04 loads about 37,000 tokens because of it.
- One file per screen, one for the shared rules and navigation, and one for the decisions (A to K). Update every contract that points to `screens.md`.

## Step 4: Add the rest of the tests
- The v1 build log describes 25 logic checks whose scripts were never saved. Rebuild them in `app/tests/`.

## Step 5: Bar chart
- Decision C in `stages/03-ui-design/output/screens/decisions.md`: the human wrote "I prefer bars", but the donut was built.

## Step 6: Past-month budget fixes
- Decision D in `stages/03-ui-design/output/screens/decisions.md`: the human asked for a way to correct a past month's budget. Design it first: how it works, and what it writes to the budget history.

## Open question (decide any time after step 2)
- Should Bills & Income and Home's "Due soon" cap a card payment at what's owed, as Payday now does? (Needs a small design change.) **Decided 2026-12-23: yes.** Done as CR-8 in `stages/03-ui-design/change-requests.md`.
