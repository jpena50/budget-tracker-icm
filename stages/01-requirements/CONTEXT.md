# Stage 01 — Requirements (Layer 2 contract)

## Purpose
Turn the human's rough notes into a clear, testable feature spec.

## Inputs (read only these)
| File | Why |
|------|-----|
| `references/my-notes.md` | The human's raw wishes |
| `references/*` (anything else here) | Examples, screenshots, old spreadsheet |
| `/CLAUDE.md` tech stack section | So features fit the stack |

Do NOT read `_shared/style-guide.md` or any other stage. Visuals come later.

## Process
1. Read the notes. List anything ambiguous and **ask the human** before writing.
2. Group features into **Must have (v1)**, **Nice to have (later)**, **Out of scope**.
3. Write each Must-have as a user story with acceptance criteria:
   > As a user, I can add an expense so that I know where money went.
   > - Given I enter amount, category, date → it appears in the list
   > - Amount must be > 0
4. Keep v1 small. If there are more than ~8 Must-haves, propose cuts.

## Outputs
- `output/spec.md` containing:
  - One-paragraph summary
  - Must / Nice / Out-of-scope lists
  - User stories with acceptance criteria (numbered: US-1, US-2…)
  - Open questions (if any remain)

## Done when
- [ ] Every Must-have has acceptance criteria someone could test
- [ ] Nothing in the spec contradicts the tech stack
- [ ] Human has reviewed and said "approved"

Then STOP. Tell the human: "Stage 01 ready for review."
