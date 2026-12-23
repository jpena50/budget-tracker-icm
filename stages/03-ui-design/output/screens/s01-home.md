# S1. Home (Dashboard)

**Purpose:** One glance at where I stand this month and before payday.
**Stories:** US-4 (totals), US-5 (chart), US-8 (payday), US-3 (budget summary), US-6 (compare summary), US-7 (due soon), US-10 (total debt).

## Layout (top to bottom)
1. Screen title "Home" + month switcher.
2. Catch-up notice (only when something was posted).
3. **Totals card** (US-4): three numbers in a row — "Income" (income color), "Spent" (expense color), "Net" (income color if ≥ 0, expense color if < 0, with sign).
4. **Payday card** (US-8, always shows the *current* pay period, not the selected month):
   - "Next payday: **Fri, Nov 27** (in 5 days)"
   - "Available now: $1,112.01"
   - "Bills before payday: $138.00 (2 unpaid)"
   - "Left after bills: **$974.01**" (big number; expense color + text "short by $X" if negative)
   - Link "See bills →" → S9.
5. **Spending by category card** (US-5, Decision L): title "Where money went", then one row per category, largest first: category name · amount · share (e.g. "Groceries  $396.02  20%"), with a horizontal bar (SVG, accent color) under the text. The largest category's bar fills the width and the others are drawn in proportion to it. Link "See transactions →" → S3 for that month.
6. **Budgets card** (US-3): up to 5 budgeted categories, most-used first, each as a progress bar with "$53.98 left of $450.00" or "$40.00 over budget". Link "All budgets →" → S4.
7. **This month vs last card** (US-6, short form): Income, Spent, Net with Δ, e.g. "Spent  $1,280.10 vs $2,481.64  −$1,201.54 / −48%". Link "Full comparison →" → S5.
8. **Due soon card** (US-7): next 5 unsettled recurring items (overdue first). Each row: name · amount (a card payment is capped at what the card owes, as in S6, Decision N) · tag (`Overdue` / `Due Nov 25`) · **Mark paid** button for manual items (opens S8). Link "All bills & income →" → S6.
9. **Debt card** (US-10): "Total card debt: $2,822.02" + "Interest this month: $XX.XX". Link "Cards →" → S10. Hidden if there are no cards.

**Desktop (≥700px):** Totals card spans both columns. Left column: Payday, Due soon, Debt. Right column: Spending chart, Budgets, Compare.

## Wireframe (mobile)
```
┌─────────────────────────────────┐
│ Home          ‹ November 2026 › │
├─────────────────────────────────┤
│ While you were away: 2 items    │
│ were added automatically. See ✕ │
├─────────────────────────────────┤
│  Income     Spent       Net     │
│ +$1,600.00 −$1,280.10 +$319.90  │
├─────────────────────────────────┤
│ Next payday: Fri, Nov 27 (5 d)  │
│ Available now        $1,112.01  │
│ Bills before payday    $138.00  │
│ Left after bills                │
│              $974.01            │
│                    See bills →  │
├─────────────────────────────────┤
│ Where money went                │
│ Rent/Housing     $1,100.00  55% │
│ ███████████████████████████████ │
│ Groceries          $396.02  20% │
│ ███████████                     │
│ Gas                $172.99   9% │
│ █████                           │
│                See transactions→│
├─────────────────────────────────┤
│ Budgets                         │
│ Groceries ████████░░ $53.98 left│
│ Eating Out ██████████ $12 over  │
│                   All budgets → │
├─────────────────────────────────┤
│ This month vs last …            │
├─────────────────────────────────┤
│ Due soon                        │
│ Water   $38.00 [Overdue] [Mark paid]
│ Main Card $100 [Due Nov 25][Mark paid]
├─────────────────────────────────┤
│ Total card debt   $2,822.02     │
├─────────────────────────────────┤
│ Home  Trans  Bills  Budg  More (+)
└─────────────────────────────────┘
```

## Empty states
| Part | Condition | Shows |
|------|-----------|-------|
| Whole screen | No transactions, no recurring items, no cards (first run) | One welcome card instead of the cards above: "Welcome! Let's get your money in one place." Three buttons: **Add your first expense** (S2) · **Set up your paycheck** (S12) · **Add a bill** (S7). Small text: "Everything stays on this device. Nothing is sent anywhere." |
| Totals | No transactions in selected month | `$0.00` for all three + muted "Nothing recorded for November yet." |
| Payday | `paySchedule` is null | "Set your pay schedule to see what's due before payday." Button **Set up pay schedule** → S14. |
| Payday | Schedule set, no bills in window | "No bills due before your next payday." Left after bills = available. |
| Spending chart | No expenses in selected month (US-5) | Three grey bars + "No spending recorded for November." Button **Add expense**. |
| Budgets | No budgets set | "Set a monthly limit on any category to see what's left." Button **Set a budget** → S4. |
| Compare | Last month has no transactions | "No data for October, so there's nothing to compare yet." |
| Due soon | No active recurring items | "Add rent, bills, or your paycheck so they show up here." Button **Add a bill** → S7. |
| Debt | No cards | Card hidden. |
