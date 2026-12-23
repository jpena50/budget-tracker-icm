# S7. Add / Edit Recurring Item (dialog)

**Purpose:** Create or change a repeating bill or income.
**Story:** US-7.

## Elements
| Element | Type | Label / text | Rules |
|---------|------|--------------|-------|
| Title | heading | "Add bill" / "Add income" / "Edit bill" / "Edit income" | |
| Type | segmented toggle | **Bill** · **Income** | Locked in edit mode |
| Name | text, maxlength 40 | "Name" | Placeholder "e.g. Rent". Required. |
| Amount | amount input | "Amount" | Required, > 0 |
| Category | select | "Category" | Matching kind; default "Income" for income |
| How often | select | "How often" | Bills: **Monthly** only (shown as fixed text "Monthly"). Income: Weekly · Every 2 weeks · Twice a month · Monthly |
| Day of month | select 1–31 | "Day of the month" | Monthly. Hint when ≥ 29: "In shorter months this falls on the last day." (Q6) |
| Two days | two selects | "First day" / "Second day" | Twice a month; default 1 and 15 (Q4); must be different, sorted |
| Next date | date | "Next due date" (bill) / "Next payday" (income) | Weekly / every 2 weeks: this is the anchor. Monthly / twice a month: must fall on a chosen day; default = next matching date. |
| Mode | radio (2) | "When it's due:" ◉ **Add it automatically** — "Good for autopay and direct deposit." ○ **I'll mark it paid** / **I'll mark it received** — "Good for bills you pay by hand." | Required, default Automatic |
| Edit note (edit only) | muted text | "Changes apply to future payments only. Past transactions stay as they are." | |
| Card note (card payment only) | muted text | "This is the payment for **Main Card**. Change the amount in Credit Cards." | Amount and category locked, link → S11 |
| Save | button | "Save bill" / "Save income" | |
| Stop (edit only) | text button | "Stop this bill" / "Stop this income" | Confirm: "Stop {name}? It won't be added anymore. Past transactions are kept." Sets `active:false`. Not offered for card payments (stopped by deleting the card). |

## Wireframe
```
┌──────────────────────────────┐
│ Add bill                  ✕  │
│ [  Bill  ][ Income ]         │
│ Name      [ e.g. Rent      ] │
│ Amount    [$ ___________ ]   │
│ Category  [ Rent/Housing ▾ ] │
│ How often   Monthly          │
│ Day of the month [ 1 ▾ ]     │
│ Next due date [2026-12-01]   │
│ When it's due:               │
│ ◉ Add it automatically       │
│ ○ I'll mark it paid          │
│ [        Save bill       ]   │
└──────────────────────────────┘
```

## Error states
| Condition | Message |
|-----------|---------|
| Name empty | "Give it a name." |
| Amount invalid | "Enter an amount greater than $0." |
| Twice a month, same day twice | "Pick two different days." |
| Next date doesn't match the schedule | "This date isn't on the 15th. Pick a date that matches, or change the day." |
| Automatic with next date in the past | Allowed, with warning text: "This is in the past. When you save, the missed payments will be added automatically." |
