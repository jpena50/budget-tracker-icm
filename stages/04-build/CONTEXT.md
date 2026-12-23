# Stage 04 — Build (Layer 2 contract)

## Purpose
Write the working app in `/app`, exactly as designed.

## Inputs (read only these)
| File | Why |
|------|-----|
| `../02-data-model/output/schema.md` | Data shape and storage |
| `../02-data-model/output/sample-data.json` | For a "Load sample data" button |
| `../03-ui-design/output/screens.md` | Index of the design: shows which files to open |
| `../03-ui-design/output/screens/shared.md` | Rules for every screen, navigation |
| `../03-ui-design/output/screens/s##-*.md` | What to build. **Bug fixes and changes:** only the screens the job touches (S6 has two files) |
| `../03-ui-design/output/screens/decisions.md` | **Changes only:** the change request's Decision |
| `/_shared/conventions.md` | Code rules |
| `/_shared/style-guide.md` | Colors, type, spacing |
| `../05-test-review/output/bugs.md` | **If it exists:** bugs to fix |
| `../03-ui-design/change-requests.md` | **If it exists:** approved changes to build |
| `/app/` | **Bug fixes and changes:** the code to edit |

Do NOT re-read spec.md; the design already encodes it. If the design seems wrong, ask.

## Process
Do the first job below that applies, and only that one:

| Job | When |
|-----|------|
| **Bug fixes** | `bugs.md` has entries not marked fixed |
| **Approved change** | `change-requests.md` has an entry marked **designed** |
| **First build** | `/app` has no working app yet |

If none applies, stop and tell the human there's nothing to build.

### Bug fixes
1. For each logic bug, add a test to `/app/tests/` that fails.
2. Fix the open bugs only. Run `node app/tests/run-tests.js`; every test must pass.
3. Log what you did. When the human approves, mark each bug fixed in `bugs.md`, with the date.

### Approved change
1. Read the change request and its Decision in `decisions.md`. Build one change request at a time. If the design leaves something open, ask.
2. Change only the files it needs. If it changes logic, add tests. Run `node app/tests/run-tests.js`; every test must pass.
3. Open the affected screens and check them, plus any screen that shares the changed code.
4. Log what you did. After the human's review, set the change request's status to **done**, or to **needs refinement** with what's wrong.

### First build
1. Build in this order, checking each works before moving on:
   a. `storage.js` (load/save/export/import, schemaVersion)
   b. `index.html` + `styles.css` skeleton and navigation
   c. One screen at a time, in the order listed in screens.md
   d. Charts last
2. Add a "Load sample data" button in Settings for testing.
3. Keep files small and named per conventions.
4. Log what you did.

## Outputs
- `/app/` — `index.html`, `styles.css`, `js/*.js`, `tests/*.js`
- `output/build-log.md` — date, what was built or fixed, any deviations from the design and why, known gaps
- `../05-test-review/output/bugs.md` and `../03-ui-design/change-requests.md` — status only

## Done when
- [ ] `app/index.html` opens by double-click with no errors in the browser console
- [ ] First build: every screen in screens.md exists
- [ ] Bug fixes and changes: all tests pass, and nothing outside the job was changed
- [ ] Data survives a page refresh
- [ ] build-log.md lists any deviations
- [ ] Human has clicked through it and said "approved"

Then STOP. Tell the human: "Stage 04 ready for review."
