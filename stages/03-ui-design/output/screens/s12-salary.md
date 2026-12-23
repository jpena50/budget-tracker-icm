# S12. Salary Calculator

**Purpose:** Turn gross salary into take-home pay per paycheck.
**Story:** US-9 (and Q3: create/update the paycheck).

## Layout
1. Title "Salary Calculator".
2. **Inputs card:**
   - "Yearly salary (before taxes)" — amount input
   - "How often you're paid" — select: Weekly · Every 2 weeks (default) · Twice a month · Monthly
   - If Twice a month: "Paydays" two selects, default 1 and 15 (Q4)
   - "Deductions" — segmented toggle: **One total %** (default) · **Itemized**
     - One total %: field "Total taken out (taxes, benefits, etc.)" `%`, hint "Not sure? 20–25% is common."
     - Itemized: list of rows `[Name] [  %]  $X.XX  ✕`, starting with Federal, State, FICA blank; button "+ Add deduction". Running total "Total: 20.65%".
3. **Result card** (updates live as you type):
   - "Gross per paycheck **$2,000.00**"
   - Itemized only: one line per deduction "Federal (10%) −$200.00"
   - "Take-home per paycheck **$1,600.00**" (28px, income color)
   - Muted: "That's about $3,466.67 a month." (net × periods ÷ 12)
4. Buttons: **Save** (saves the calculator) · **Set as my paycheck** (saves and creates/updates the recurring income). The second opens a short confirm: "Add a **Paycheck** of $1,600.00 every 2 weeks to your income? Next payday: [date input, default from pay schedule if set]. Add it automatically? [toggle, default on]" → **Add paycheck** / **Update paycheck**. Also offers checkbox "Use this as my pay schedule for Payday" (checked if no pay schedule yet).
5. If a paycheck already exists from the calculator: muted line "Linked to your **Paycheck** in Bills & Income." and the button reads **Update my paycheck**.

## Wireframe
```
┌─────────────────────────────────┐
│ Salary Calculator               │
├─────────────────────────────────┤
│ Yearly salary (before taxes)    │
│ [$ 52,000.00        ]           │
│ How often you're paid           │
│ [ Every 2 weeks    ▾ ]          │
│ Deductions [One total %][Itemized]
│ Total taken out  [ 20 ] %       │
├─────────────────────────────────┤
│ Gross per paycheck   $2,000.00  │
│ Take-home per paycheck          │
│              $1,600.00          │
│ About $3,466.67 a month         │
├─────────────────────────────────┤
│ [ Save ]  [ Set as my paycheck ]│
└─────────────────────────────────┘
```

## Empty / error states
| Condition | Shows |
|-----------|-------|
| Never saved (`salary` null) | Inputs blank except defaults (Every 2 weeks, One total %). Result card: "Enter your yearly salary to see your take-home pay." Buttons disabled. |
| Salary invalid | "Enter your yearly salary, like 52,000." |
| A % outside 0–100 | "Enter a percent between 0 and 100." |
| Total deductions ≥ 100% | "Deductions add up to 100% or more, so there'd be nothing left. Check the numbers." Result shows "—". |
| Itemized with no rows | "Add at least one deduction, or switch to One total %." |
