# S14. Settings & Backup

**Purpose:** Set the pay schedule and protect data.
**Stories:** US-8 (pay schedule); backup per Decision A.

## Layout
1. Title "Settings".
2. **Pay schedule card** (US-8):
   - "How often you're paid" — select: Weekly · Every 2 weeks · Twice a month · Monthly
   - Weekly / Every 2 weeks: "One payday you know" — date input
   - Twice a month: "Paydays" two selects (default 1 and 15, Q4)
   - Monthly: "Payday" day-of-month select (Q6 hint for ≥ 29)
   - Preview: "Next payday: **Fri, Nov 27**, then Dec 11, Dec 25."
   - **Save pay schedule**
   - If a calculator paycheck exists with a different schedule: muted note "Your Paycheck in Bills & Income uses a different schedule. **Edit paycheck**."
3. **Categories** row: "Manage categories →" (S13).
4. **Backup card** (Decision A):
   - Text: "Your data lives only in this browser. Clearing browser data erases it. Download a backup now and then."
   - **Download backup** → saves `budget-tracker-backup-2026-11-22.json`.
   - **Restore from backup** → file picker (`.json`). Confirm: "Replace everything with the backup from Nov 1, 2026? Your current data will be replaced." → **Replace my data**.
   - Muted: "Last backup: never" / "Last backup: Nov 10" (stored in-browser only).
5. **About** (muted): "Budget Tracker v1 · Everything stays on this device."

## Wireframe
```
┌─────────────────────────────────┐
│ Settings                        │
├─────────────────────────────────┤
│ Pay schedule                    │
│ How often [ Every 2 weeks ▾ ]   │
│ One payday you know [2026-11-13]│
│ Next payday: Fri Nov 27, then … │
│ [ Save pay schedule ]           │
├─────────────────────────────────┤
│ Manage categories →             │
├─────────────────────────────────┤
│ Backup                          │
│ Your data lives only in this    │
│ browser…                        │
│ [Download backup] [Restore…]    │
│ Last backup: never              │
└─────────────────────────────────┘
```

## Empty / error states
| Condition | Shows |
|-----------|-------|
| No pay schedule | Fields blank, preview: "Pick how often you're paid to see your next paydays." |
| Payday date empty | "Pick a payday you know, like your last one." |
| Restore: not valid JSON / wrong shape | "That file isn't a Budget Tracker backup. Nothing was changed." |
| Restore: from a newer version | "This backup is from a newer version of Budget Tracker and can't be opened here. Nothing was changed." |
| Download fails | "Couldn't create the backup file. Try again." |
