# Stage 02 — Data Model (Layer 2 contract)

## Purpose
Design how the app's data is shaped and stored, before any UI or code.

## Inputs (read only these)
| File | Why |
|------|-----|
| `../01-requirements/output/spec.md` | What the data must support |
| `/_shared/conventions.md` (Money + Data safety sections) | Cents, dates, versioning |
| `/CLAUDE.md` tech stack section | localStorage limits |

## Process
1. List every entity the spec implies (likely: Transaction, Category, Budget, Settings).
2. For each: fields, type, required?, example value, and which user story (US-#) needs it.
3. Show relationships (e.g. Transaction.categoryId → Category.id).
4. Define the localStorage layout: key names and the top-level JSON shape, incl. `schemaVersion`.
5. Walk through every Must-have user story and confirm the model can answer it
   (e.g. "money left in Groceries this month" = budget − sum of matching transactions).
6. Generate realistic sample data.

## Outputs
- `output/schema.md` — entities, fields table, relationships, storage layout, story-coverage check
- `output/sample-data.json` — ~3 months of believable transactions across 6–8 categories, valid against the schema

## Done when
- [ ] Every Must-have user story is covered in the coverage check
- [ ] All money is integer cents; all dates are `YYYY-MM-DD`
- [ ] sample-data.json matches schema.md exactly
- [ ] Human has reviewed and said "approved"

Then STOP. Tell the human: "Stage 02 ready for review."
