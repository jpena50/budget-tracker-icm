# S2. Add / Edit Transaction (dialog)

**Purpose:** Record money in or out in a few seconds.
**Stories:** US-1, US-2 (category required), US-7 (editing auto-added items).

## Elements (top to bottom)
| Element | Type | Label / text | Rules |
|---------|------|--------------|-------|
| Title | heading | "Add expense" / "Add income" / "Edit expense" / "Edit income" | Changes with the type toggle |
| Type | segmented toggle (2 buttons) | **Expense** · **Income** | Default Expense. Switching type clears category if it's the wrong kind. |
| Amount | amount input, autofocus | "Amount" | Required, > 0 |
| Category | `<select>` | "Category" | Required. Only categories of the matching kind (schema). Last option: "+ New category…" opens an inline text field "New category name" + **Add** (validates like S13). |
| Date | `type="date"` | "Date" | Default today |
| Note | `type="text"`, maxlength 120 | "Note (optional)" | Placeholder "e.g. Sold old bike" |
| Link info (edit only, if linked to a recurring item) | muted text + link | "Auto-added from **[Rent →]** (due Nov 1)." or "Marked paid for **[Water →]** (due Oct 18)." The item name (and arrow) is a link that opens S7 for that recurring item. | Editing the transaction never changes the link. |
| Primary button | button | "Save expense" / "Save income" | |
| Secondary | button | "Save and add another" (add mode only) | Keeps type, category, and date; clears amount and note. |
| Delete (edit only) | text button, expense color | "Delete" | Confirm dialog. For linked items, the body adds: "This won't add it again automatically." |
| Cancel | `✕` / Esc | | |

After save: dialog closes, toast "Expense saved.", all totals update immediately.

## Wireframe
```
┌──────────────────────────────┐
│ Add expense               ✕  │
│ [ Expense ][  Income  ]      │
│ Amount                       │
│ [$ ____________ ]            │
│ Category                     │
│ [ Groceries            ▾ ]   │
│ Date                         │
│ [ 2026-11-22 ]               │
│ Note (optional)              │
│ [ e.g. Sold old bike     ]   │
│                              │
│ [     Save expense      ]    │
│   Save and add another       │
└──────────────────────────────┘
```

## Empty / error states
| Condition | Message (under field) |
|-----------|-----------------------|
| Amount empty | "Enter an amount." |
| Amount not a number / ≤ 0 | "Enter an amount greater than $0." |
| Category not chosen | "Pick a category." |
| No categories of this kind exist | Select replaced by: "No income categories yet." + **Add one** (inline field) |
| Date empty / invalid | "Pick a date." |
| Note > 120 chars | Prevented by `maxlength`; counter "120/120" shows in muted text near the limit. |
| Edit route with unknown id | Dialog shows "That transaction doesn't exist anymore." + **Close**. |
