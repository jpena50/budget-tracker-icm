# S8. Mark Paid / Mark Received (dialog)

**Purpose:** Settle one occurrence of a manual item, with an editable amount.
**Story:** US-7 (and US-10 when it's a card payment).

## Elements
| Element | Type | Text |
|---------|------|------|
| Title | heading | "Mark **Water** paid" / "Mark **Paycheck** received" |
| Context | muted text | "For the one due **Wed, Nov 18**." (always the earliest unsettled one) |
| Amount | amount input, prefilled with item amount | "Amount paid" / "Amount received" |
| Date | date, default today | "Date paid" / "Date received" |
| Note | text, optional | "Note (optional)" |
| Card hint (card payment only) | muted text | "This also lowers Main Card's balance." If amount > balance: "Main Card only owes $45.10, so we'll record $45.10." |
| Confirm button | button | "Mark paid" / "Mark received" |
| Cancel | text button | "Cancel" |

After confirm: toast "Water marked paid.", the item's next due date moves forward, totals update.

## Wireframe
```
┌──────────────────────────────┐
│ Mark Water paid           ✕  │
│ For the one due Wed, Nov 18. │
│ Amount paid  [$ 38.00     ]  │
│ Date paid    [2026-11-22]    │
│ Note (optional) [         ]  │
│ [       Mark paid        ]   │
│          Cancel              │
└──────────────────────────────┘
```

## Empty / error states
| Condition | Shows |
|-----------|-------|
| Nothing left to settle (opened from a stale screen) | "This is already paid. Nothing to do." + **Close** |
| Amount invalid | "Enter an amount greater than $0." |
