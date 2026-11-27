# Stage 03 — UI Design (Layer 2 contract)

## Purpose
Decide every screen and interaction in words before writing code.

## Inputs (read only these)
| File                                | Why                         |
| ----------------------------------- | --------------------------- |
| `../01-requirements/output/spec.md` | What screens must do        |
| `../02-data-model/output/schema.md` | What data each screen shows |
| `/_shared/style-guide.md`           | Look and feel               |
|                                     |                             |

Do NOT read sample-data.json here — the schema is enough.

## Process
1. List the screens (likely: Dashboard, Add/Edit Transaction, Transactions list, Budgets, Settings/Backup).
2. For each screen describe:
   - Purpose (one line) and which user stories it serves
   - Layout top-to-bottom, mobile and desktop
   - Every element: label text, input type, button text
   - Empty state (no data yet) and error states
3. Describe navigation between screens.
4. Include a simple ASCII wireframe per screen.

## Outputs
- `output/screens.md` — one section per screen as above, plus a navigation map

## Done when
- [ ] Every Must-have user story is reachable from some screen
- [ ] Every screen has an empty state
- [ ] Colors and copy follow the style guide
- [ ] Human has reviewed and said "approved"

Then STOP. Tell the human: "Stage 03 ready for review."
