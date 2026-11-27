# Stage 04 — Build (Layer 2 contract)

## Purpose
Write the working app in `/app`, exactly as designed.

## Inputs (read only these)
| File | Why |
|------|-----|
| `../02-data-model/output/schema.md` | Data shape and storage |
| `../02-data-model/output/sample-data.json` | For a "Load sample data" button |
| `../03-ui-design/output/screens.md` | What to build |
| `/_shared/conventions.md` | Code rules |
| `/_shared/style-guide.md` | Colors, type, spacing |
| `../05-test-review/output/bugs.md` | **Only if it exists** — fix these first |

Do NOT re-read spec.md; the design already encodes it. If the design seems wrong, ask.

## Process
1. If `bugs.md` exists: fix those bugs only, then skip to step 5.
2. Build in this order, checking each works before moving on:
   a. `storage.js` (load/save/export/import, schemaVersion)
   b. `index.html` + `styles.css` skeleton and navigation
   c. One screen at a time, in the order listed in screens.md
   d. Charts last
3. Add a "Load sample data" button in Settings for testing.
4. Keep files small and named per conventions.
5. Log what you did.

## Outputs
- `/app/` — `index.html`, `styles.css`, `js/*.js`
- `output/build-log.md` — date, what was built or fixed, any deviations from the design and why, known gaps

## Done when
- [ ] `app/index.html` opens by double-click with no errors in the browser console
- [ ] Every screen in screens.md exists
- [ ] Data survives a page refresh
- [ ] build-log.md lists any deviations
- [ ] Human has clicked through it and said "approved"

Then STOP. Tell the human: "Stage 04 ready for review."
