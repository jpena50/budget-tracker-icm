# Stage 03 — UI Design (Layer 2 contract)

## Purpose
Decide every screen and interaction in words before writing code.

## Inputs (read only these)
| File                                | Why                         |
| ----------------------------------- | --------------------------- |
| `../01-requirements/output/spec.md` | What screens must do        |
| `../02-data-model/output/schema.md` | What data each screen shows |
| `/_shared/style-guide.md`           | Look and feel               |
| `change-requests.md`                | **Changes only:** what the human asked for |
| `output/screens.md`                 | **Changes only:** index of the approved design |
| `output/screens/shared.md`, `output/screens/decisions.md` | **Changes only:** rules for every screen, and past decisions |
| `output/screens/s##-*.md`           | **Changes only:** just the screens the change touches (S6 has two files) |

Do NOT read sample-data.json here — the schema is enough.

## Process
If `change-requests.md` has an entry marked **requested** or **needs refinement**, follow "Change". If `output/screens.md` doesn't exist yet, follow "First design". Otherwise stop and tell the human there's nothing to design.

### Change
1. Check that the current `output/screens.md` and `output/screens/` are committed in git. If not, ask the human first: git is the only copy of the old version. Don't save copies in `_archive/`.
2. Settle the entry's open questions with the human.
3. If it needs a change to the data's shape, stop and say stage 02 must run first.
4. Edit the affected files in `output/screens/` in place, only where the change needs it. Record it in `output/screens/decisions.md` under the next free Decision letter.
5. When the human approves, add a line to the approval history in `output/screens.md` and set the entry's status to **designed**, with the Decision letter and date.

### First design
1. List the screens (likely: Dashboard, Add/Edit Transaction, Transactions list, Budgets, Settings/Backup).
2. For each screen describe:
   - Purpose (one line) and which user stories it serves
   - Layout top-to-bottom, mobile and desktop
   - Every element: label text, input type, button text
   - Empty state (no data yet) and error states
3. Describe navigation between screens.
4. Include a simple ASCII wireframe per screen.

## Outputs
- `output/screens.md` — short index: the list of files, approval history, story coverage
- `output/screens/s##-<name>.md` — one file per screen as above. Split a screen in two if it passes ~300 lines
- `output/screens/shared.md` — rules for every screen, plus a navigation map
- `output/screens/decisions.md` — design decisions, by letter
- `change-requests.md` — for a change: the entry's status and the answers to its open questions

## Done when
- [ ] Every Must-have user story is reachable from some screen
- [ ] Every screen has an empty state
- [ ] Colors and copy follow the style guide
- [ ] For a change: the Decision is recorded, and nothing outside the change request was altered
- [ ] Human has reviewed and said "approved"

Then STOP. Tell the human: "Stage 03 ready for review."
