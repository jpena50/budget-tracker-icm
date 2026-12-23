# S5. Compare (this month vs last)

**Purpose:** Tell at a glance whether this month is better or worse than last.
**Story:** US-6.

## Layout
1. Title "This month vs last" + month switcher (compares selected month M with M−1).
2. Table header: (blank) · "November" · "October" · "Change".
3. Rows: **Income**, **Spent**, **Net**, then a divider and one row per expense category that has spending in either month (sorted by this month's amount).
4. Change cell: "+$45.00 / +12%". Color shows whether it's good: spending down or income up = income color; spending up or income down = expense color. A category with $0 last month shows "+$45.00 / new" (no percent, per schema rule "Δ% only when last > 0").

**Mobile:** each row stacks: name on one line, then "Nov $396.02 · Oct $663.26", then the change.

## Wireframe
```
┌─────────────────────────────────────────┐
│ This month vs last   ‹ November 2026 ›  │
├───────────┬──────────┬──────────┬───────┤
│           │ November │ October  │ Change│
│ Income    │ $1,600.00│ $4,880.00│ −$3,280 / −67%
│ Spent     │ $1,280.10│ $2,481.64│ −$1,201.54 / −48%
│ Net       │   $319.90│ $2,398.36│ …     │
├───────────┼──────────┼──────────┼───────┤
│ Groceries │   $396.02│   $663.26│ −$267.24 / −40%
│ Gas       │    $80.00│     $0.00│ +$80.00 / new
└───────────┴──────────┴──────────┴───────┘
 Note: November isn't over yet.
```
When M is the current month, a muted note under the table: "November isn't over yet, so these numbers will change."

## Empty states
| Condition | Shows |
|-----------|-------|
| Last month has no transactions | Only the "November" column is shown, with the message "No data for October, so there's nothing to compare yet." (No percentages.) |
| Neither month has transactions | "No transactions in November or October yet." Button **Add expense**. |
