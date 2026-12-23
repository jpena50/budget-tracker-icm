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

**Inline budget editor** (replaces the row): label "Monthly budget for Groceries", amount input, buttons **Save** · **Cancel** · and, when a budget exists, **Remove budget** (text button). Hint: "Applies from this month on, until you change it." On past months the Edit and Set budget buttons are hidden until you choose to fix that month (see "Fixing a past month"). Future months can't be edited.

**Desktop:** Budgeted list on the left column, No-budget list on the right.

## Fixing a past month
_(Decision M)_

**Way in.** On a past month, the summary card has a second line: "Budgets for past months are kept as they were." and a text button **Fix a budget for October 2026**. Tapping it:
- shows the **Edit** and **Set budget** buttons on every row
- changes the line to "Fixing budgets for October 2026." with a **Done** button

Done, changing the month, or leaving the screen hides the buttons again. Saving a fix does not, so several can be fixed in a row.

**Editor.** The same inline editor, with these differences:
- Label: "Groceries budget for October 2026". The amount is the one that month has now.
- A radio group, "Change the budget for", replaces the hint:
  - **Only October 2026** (selected each time the editor opens)
  - The second option names the months it will change: **October and November 2026**, **August to November 2026**, or, when it reaches the current month, **October 2026 and every month after, including this month**.
- If the next month already has its own budget entry, both options would do the same thing. The radio group is replaced by the hint "Only October 2026 will change."
- **Save** and **Remove budget** both follow the selected option.
- Toast: "Budget saved for October 2026." or "Budget removed for October 2026." With the second option, the toast names the same months as the option.

**What it writes.** M is the month being fixed. An "entry" is a Budget record for that category.

| Choice | Written to the budget history |
|--------|-------------------------------|
| Only M | If the month after M has no entry, first add one there with the budget it has now (`null` if it has none). Then write M's entry. |
| M and later | Write M's entry only. It carries forward until the category's next entry. |

- "Write" means overwrite M's entry if there is one, or add it if not. **Remove budget** writes `null`.
- Everything goes in one save, so a failed save changes nothing.
- If the amount wasn't changed, Save closes the editor and writes nothing.

**Example.** Groceries has one entry, $450.00 from September, and today is in December. October is fixed to $400.00:

| Choice | Sep | Oct | Nov | Dec | Entries after |
|--------|-----|-----|-----|-----|---------------|
| Only October | $450 | **$400** | $450 | $450 | Sep 450, Oct 400, Nov 450 |
| October and later | $450 | **$400** | **$400** | **$400** | Sep 450, Oct 400 |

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

Fixing a past month, with the Groceries editor open:
```
┌─────────────────────────────────┐
│ Budgets        ‹ October 2026 › │
│ Budgeted $1,350 · Spent $1,520 …│
│ Fixing budgets for October 2026.│
│                          [Done] │
├─────────────────────────────────┤
│ Groceries budget for October 2026
│ [ $ 450.00                    ] │
│ Change the budget for           │
│ (•) Only October 2026           │
│ ( ) October 2026 and every month│
│     after, including this month │
│ [Save] [Cancel]  Remove budget  │
├─────────────────────────────────┤
│ Eating Out     $162.00 of $200  │
│ ██████████████░░░░  Left $38.00 │
│                          [Edit] │
└─────────────────────────────────┘
```

## Empty / error states
| Condition | Shows |
|-----------|-------|
| No budgets set | Summary card replaced by: "Budgets are optional. Set a monthly limit on any category to see how much you have left." Every category appears under "No budget" with **Set budget**. On a past month, the "Fix a budget" line still shows under the text. |
| No expense categories | "You don't have any expense categories yet." Button **Add a category** → S13. |
| Budget amount invalid | "Enter an amount greater than $0, or remove the budget." |
