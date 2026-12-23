# S10. Credit Cards

**Purpose:** Watch card debt go down and know when each card is paid off.
**Story:** US-10.

## Layout
1. Title "Credit Cards" + button **+ Add card** (→ S11).
2. **Total card debt** card: "$2,822.02" (28px, text color — not red; debt isn't shamed) + "across 2 cards" + "Interest this month: $55.12".
3. One card per credit card:
   - Name (20px) · **Edit** link (→ S11)
   - "Balance **$2,298.92**"
   - "APR 24.99% · Payment $100.00/month (Manual, due the 25th)"
   - "Interest added this month: $47.93"
   - "Paid off by: **about Sep 2029**"
   - "Interest still to pay: **about $1,104.00**"
   - Small history link "History ▸" expands a list of card events: date · "Interest +$47.93" / "Payment −$100.00" / "Balance changed to $X" · balance after.
   - **Warning** (warning color box with ⚠ icon) when payment ≤ monthly interest: "At $40.00 a month this card won't get paid off — interest is $47.93 a month. Paying more than $47.93 a month will start bringing it down." Payoff and interest rows show "—".
   - Paid off (balance $0): check icon + "Paid off" in accent color. Payment bill is stopped (schema decision 3).

## Wireframe
```
┌─────────────────────────────────┐
│ Credit Cards        [+ Add card]│
├─────────────────────────────────┤
│ Total card debt                 │
│ $2,822.02  across 2 cards       │
│ Interest this month: $55.12     │
├─────────────────────────────────┤
│ Main Card                 Edit  │
│ Balance            $2,298.92    │
│ APR 24.99% · $100.00/mo, 25th   │
│ Interest this month   $47.93    │
│ Paid off by       ~Sep 2029     │
│ Interest still to pay ~$1,104   │
│ History ▸                       │
├─────────────────────────────────┤
│ Store Card                Edit  │
│ ⚠ At $10/month this card won't  │
│   get paid off — interest is…   │
└─────────────────────────────────┘
```

## Empty states
| Condition | Shows |
|-----------|-------|
| No cards | "Track your credit cards here and watch the balance go down each month." Button **Add a card**. |
| No events yet (card just added) | History: "No interest or payments yet. The first update is on Nov 25." |
