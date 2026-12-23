# S11. Add / Edit Card (dialog)

**Purpose:** Add or change a card and its monthly payment.
**Story:** US-10 (and Q2: creates the payment bill).

## Elements
| Element | Type | Label | Rules |
|---------|------|-------|-------|
| Title | heading | "Add card" / "Edit card" | |
| Name | text, max 40 | "Card name" | Placeholder "e.g. Main Card". Required. |
| Balance | amount input | "Amount owed now" | ≥ $0. In edit mode, changing it logs an adjustment; hint: "Changing this records a balance adjustment." |
| APR | text `inputmode="decimal"` with `%` suffix | "APR (interest rate)" | 0–100, up to 2 decimals |
| Payment | amount input | "Monthly payment" | > 0 |
| Payment day | select 1–31 | "Payment due on day" | Hint for ≥ 29 (Q6). Interest is applied on this day too. |
| Payment mode | radio | ◉ "Autopay — subtract it automatically" ○ "I'll mark it paid each month" | |
| Info | muted text | "We'll add **Main Card payment** to your bills so it shows up before payday." (add mode) | |
| Live preview | muted box | "Interest next month: about $47.93 · Paid off by about Sep 2029" or the never-paid-off warning | Updates as you type |
| Save | button | "Save card" | |
| Delete (edit only) | text button, expense color | "Delete card" | Confirm: "Delete Main Card? Its monthly payment bill will be stopped. Past payment transactions stay in your history." |

## Error states
| Condition | Message |
|-----------|---------|
| Name empty | "Give the card a name." |
| Balance invalid | "Enter $0 or more." |
| APR invalid | "Enter a rate between 0% and 100%." |
| Payment invalid | "Enter a payment greater than $0." |
| Payment ≤ interest | Not blocking. Preview shows the warning from S10. |
