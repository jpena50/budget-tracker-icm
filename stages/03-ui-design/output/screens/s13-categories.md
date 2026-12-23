# S13. Categories

**Purpose:** Add, rename, and delete categories.
**Story:** US-2.

## Layout
1. Title "Categories" + button **+ Add category**.
2. Two sections: **Spending** (expense kind) and **Income**. Each row: name · "12 transactions" (muted) · **Rename** · **Delete** (icon buttons with labels on desktop).
3. **Add category** inline form at the top: "Name" text (max 40) · "Type" toggle **Spending** · **Income** · **Add**.
4. **Rename** turns the row into an inline text field with **Save** · **Cancel**.
5. **Delete:**
   - Unused category: confirm dialog "Delete Gas?" → **Delete**.
   - Used category (has transactions, recurring items, or budgets): dialog "**Gas** is used by 12 transactions and 1 bill. Move them to another category first." Select "Move to" (same-kind categories only) → **Move and delete**. (US-2)

## Wireframe
```
┌─────────────────────────────────┐
│ Categories       [+ Add category]
├─────────────────────────────────┤
│ Spending                        │
│ Groceries   24 tx  [Rename][Delete]
│ Gas          6 tx  [Rename][Delete]
├─────────────────────────────────┤
│ Income                          │
│ Income      12 tx  [Rename][Delete]
└─────────────────────────────────┘

┌ Delete Gas? ──────────────────┐
│ Gas is used by 6 transactions │
│ and 1 bill. Move them to:     │
│ [ Rent/Housing ▾ ]            │
│ [Cancel]   [Move and delete]  │
└───────────────────────────────┘
```

## Empty / error states
| Condition | Shows |
|-----------|-------|
| A section has no categories | "No spending categories." / "No income categories." + **Add one** |
| Deleting the last category of a kind that is in use | "Gas is the only spending category. Add another one first so its transactions have somewhere to go." Only **Cancel** + **Add category**. |
| Name empty | "Enter a name." |
| Name taken (case-insensitive) | "You already have a category called Groceries." |
| Name > 40 | Prevented by `maxlength`. |
