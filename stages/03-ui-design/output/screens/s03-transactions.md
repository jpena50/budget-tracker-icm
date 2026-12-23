# S3. Transactions

**Purpose:** See, find, edit, and delete every transaction for a month.
**Stories:** US-1, US-4, US-7 (Auto-added tag).

## Layout
1. Title "Transactions" + month switcher.
2. Summary line: "Income +$1,600.00 · Spent −$1,280.10 · Net +$319.90".
3. Filters row: Type `<select>` (All · Expenses · Income), Category `<select>` (All + each category), checkbox "Only auto-added". A **Clear filters** link appears when any filter is set.
4. List grouped by date, newest first. Date header: "Sun, Nov 22". Each row: category name (bold) · note (muted, truncated) · tags (`Auto-added`, `Marked paid`) · amount right-aligned (`+$1,600.00` income color / `−$38.00` expense color). Tap a row → S2 in edit mode.

**Desktop:** same list as a table: Date · Category · Note · Tags · Amount, with a per-row **Edit** link. Filters sit above the table in one row.

## Wireframe
```
┌─────────────────────────────────┐
│ Transactions  ‹ November 2026 › │
│ +$1,600.00 · −$1,280.10 · +$319.90
│ [All ▾] [All categories ▾] ☐ Only auto-added
├─────────────────────────────────┤
│ Sun, Nov 22                     │
│ Groceries  weekly shop  −$64.18 │
├─────────────────────────────────┤
│ Fri, Nov 13                     │
│ Income  [Auto-added] +$1,600.00 │
│ Streaming [Auto-added]  −$15.49 │
└─────────────────────────────────┘
```

## Empty states
| Condition | Shows |
|-----------|-------|
| No transactions ever | "No transactions yet. Add your first one — it takes a few seconds." Button **Add expense**. |
| None in selected month | "Nothing recorded for November." Button **Add expense**. |
| Filters match nothing | "No transactions match these filters." Link **Clear filters**. |
