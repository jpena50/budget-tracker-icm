# S9. Payday

**Purpose:** See exactly what's due before the next paycheck and what will be left.
**Story:** US-8.

## Layout
1. Title "Payday".
2. **Summary card:**
   - "Last payday **Fri, Nov 13** · Next payday **Fri, Nov 27** (in 5 days)"
   - "Available now" $1,112.01 — help text under it (muted): "Money in minus money out since your last payday." (Q1)
   - "Bills still due" −$138.00
   - "Left after bills" **$974.01** (28px). If negative: expense color and "You're short by $X before payday." (friendly, no blame).
3. **Bills before payday** list, ordered by due date. Row: name · due date · amount · status:
   - `Paid` tag (accent outline) — already has a transaction; row shown muted with "Paid Nov 14". Not counted in the total.
   - `Overdue` tag + **Mark paid** (manual, earlier than today)
   - `Due Nov 25` + **Mark paid** (manual)
   - `Automatic · Nov 25` (auto, not yet posted)
   - Footer: "Total still due: $138.00".
4. Footer line: "Pay schedule: every 2 weeks on Fridays. **Change**" → S14.

**Desktop:** summary card left column, bills list right column.

## Wireframe
```
┌─────────────────────────────────┐
│ Payday                          │
├─────────────────────────────────┤
│ Last Fri Nov 13 · Next Fri Nov 27
│ Available now        $1,112.01  │
│  Money in minus money out since │
│  your last payday.              │
│ Bills still due        −$138.00 │
│ Left after bills                │
│              $974.01            │
├─────────────────────────────────┤
│ Bills before payday             │
│ Streaming Nov 13 $15.49 [Paid]  │
│ Internet  Nov 15 $60.00 [Paid]  │
│ Water     Nov 18 $38.00 [Overdue] [Mark paid]
│ Main Card Nov 25 $100.00 [Due]  [Mark paid]
│ Total still due        $138.00  │
├─────────────────────────────────┤
│ Pay schedule: every 2 weeks… Change
└─────────────────────────────────┘
```

## Empty states
| Condition | Shows |
|-----------|-------|
| `paySchedule` null | "Tell us when you get paid and we'll show what's due before then." Button **Set up pay schedule** → S14. Small link "Or use the salary calculator" → S12. |
| No bills in window | "No bills due before your next payday." (accent text). Left after bills = available. |
| No transactions since last payday | Available shows $0.00 with hint "Nothing recorded since your last payday." |
