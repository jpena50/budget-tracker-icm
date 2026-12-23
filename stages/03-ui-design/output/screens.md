# Budget Tracker — v1 Screens

Index of the approved design. The design itself is in `screens/`, one file per screen.

| File | What |
|------|------|
| `screens/shared.md` | Colors, layout, shared components, app-wide errors, navigation map (cited as "§0" and "§1") |
| `screens/decisions.md` | Design decisions (A, B, C…) and the human's answers |
| `screens/s01-home.md` | S1. Home (Dashboard) |
| `screens/s02-transaction-form.md` | S2. Add / Edit Transaction (dialog) |
| `screens/s03-transactions.md` | S3. Transactions |
| `screens/s04-budgets.md` | S4. Budgets |
| `screens/s05-compare.md` | S5. Compare (this month vs last) |
| `screens/s06-bills-income.md` | S6. Bills & Income (recurring): shared rules and the 4 weeks view |
| `screens/s06-bills-income-views.md` | S6. Month and Pay period views |
| `screens/s07-recurring-form.md` | S7. Add / Edit Recurring Item (dialog) |
| `screens/s08-mark-paid.md` | S8. Mark Paid / Mark Received (dialog) |
| `screens/s09-payday.md` | S9. Payday |
| `screens/s10-credit-cards.md` | S10. Credit Cards |
| `screens/s11-card-form.md` | S11. Add / Edit Card (dialog) |
| `screens/s12-salary.md` | S12. Salary Calculator |
| `screens/s13-categories.md` | S13. Categories |
| `screens/s14-settings-backup.md` | S14. Settings & Backup |

## Approval history

_Stage 03 output · 2026-11-22 · Status: **approved by human 2026-11-22** (decisions A–E accepted as written) · **Revised 2026-11-23 for CR-1 (S6, Decision F) and nav order (Decision G): approved by human 2026-11-23** · **Revised 2026-11-24 for Decision H (S6 week cards): approved by human 2026-11-24** · **Revised 2026-11-24 for CR-2 (S6 4 weeks / Month toggle, Decision I): approved by human 2026-11-24** · **Revised 2026-11-24 for CR-3 (S6 Pay period view, Decision J): approved by human 2026-11-24** (defaults in J accepted as written) · **Revised 2026-11-27 for CR-4 (S6 one-time income and settled-row navigation, Decision K): approved by human 2026-11-27** · **Revised 2026-12-23 for CR-6 (S1 bar chart, Decision L): approved by human 2026-12-23** · **Revised 2026-12-23 for CR-7 (S4 past-month budget fixes, Decision M): approved by human 2026-12-23** · **Revised 2026-12-23 for CR-8 (S6 and S1 card payments capped, Decision N): approved by human 2026-12-23**. Earlier approved versions are in `_archive/screens-v1.md` (original), `_archive/screens-v2.md` (with Decisions F and G), `_archive/screens-v3.md` (with Decision H), `_archive/screens-v4.md` (with Decision I), and `_archive/screens-v5.md` (with Decision J)._

Inputs used: `01-requirements/output/spec.md` (approved), `02-data-model/output/schema.md` (approved), `_shared/style-guide.md`.

## Story coverage check

| Must-have | Reached from | Screens |
|-----------|--------------|---------|
| US-1 Quick entry (add/edit/delete) | `+` button on every screen; tap any transaction | S2, S3 |
| US-2 Categories | S4 footer, S14, inline "+ New category" in S2 | S13, S2 |
| US-3 Budget per category | Home budgets card; nav | S4, S1 |
| US-4 Monthly totals | Home; Transactions summary | S1, S3 |
| US-5 Spending chart | Home | S1 |
| US-6 This vs last month | Home compare card; nav | S5, S1 |
| US-7 Recurring auto/manual | Home "Due soon"; nav "Bills" | S6, S7, S8, S1 |
| US-8 Payday window | Home payday card; nav | S9, S14, S1 |
| US-9 Salary calculator | nav "More → Salary"; empty states on S1, S6, S9 | S12 |
| US-10 Card debt | Home debt card; nav | S10, S11 |

All 14 screens/dialogs have an empty state defined.
