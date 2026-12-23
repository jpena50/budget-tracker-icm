# S4. Budgets

**Purpose:** Set optional monthly limits and see what's left in each category.
**Story:** US-3.

## Layout
1. Title "Budgets" + month switcher.
2. Summary card: "Budgeted $1,350.00 · Spent $1,040.10 · Left $309.90" (only budgeted categories counted).
3. **Budgeted categories** list. Each row:
   - Category name · "$396.02 of $450.00"
   - Progress bar: accent under 90%, warning color at 90–100% with tag `Almost there`, expense color over 100% with tag `Over budget`.
   - Big right-aligned "Left: **$53.98**", or "**$40.00 over budget**" (expense color, never "You failed").
   - **Edit** button → inline editor (below).
4. **No budget** list (expense categories without a budget): name · "Spent $80.00" · **Set budget** button. (No "remaining" shown, per US-3.)
5. Footer link "Manage categories →" → S13.
6. Income categories are not listed (schema decision 4).

**Inline budget editor** (replaces the row): label "Monthly budget for Groceries", amount input, buttons **Save** · **Cancel** · and, when a budget exists, **Remove budget** (text button). Hint: "Applies from this month on, until you change it." Editing is only allowed when the selected month is the current month (schema writes the current month's record); on other months the Edit buttons are replaced by muted text "Budgets for past months are kept as they were."

**Desktop:** Budgeted list on the left column, No-budget list on the right.

## Wireframe
```
┌─────────────────────────────────┐
│ Budgets       ‹ November 2026 › │
│ Budgeted $1,350 · Spent $1,040 …│
├─────────────────────────────────┤
│ Groceries      $396.02 of $450  │
│ ████████████████░░  Left $53.98 │
│                          [Edit] │
│ Eating Out     $162.00 of $150  │
│ ██████████████████ $12.00 over  │
│ [Over budget]            [Edit] │
├─────────────────────────────────┤
│ No budget                       │
│ Gas       Spent $80.00 [Set budget]
│ Utilities Spent $98.00 [Set budget]
├─────────────────────────────────┤
│              Manage categories →│
└─────────────────────────────────┘
```

## Empty / error states
| Condition | Shows |
|-----------|-------|
| No budgets set | Summary card replaced by: "Budgets are optional. Set a monthly limit on any category to see how much you have left." Every category appears under "No budget" with **Set budget**. |
| No expense categories | "You don't have any expense categories yet." Button **Add a category** → S13. |
| Budget amount invalid | "Enter an amount greater than $0, or remove the budget." |
