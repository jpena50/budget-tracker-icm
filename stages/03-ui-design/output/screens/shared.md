# Shared rules and navigation

Rules that apply to every screen, and how the screens connect.

The app is a single page (`app/index.html`). Screens are switched with hash routes (`#/home`, `#/transactions`, …), which work on `file://`. Amounts are shown as US dollars with two decimals (Q5), e.g. `$1,112.01`, always with `font-variant-numeric: tabular-nums`.
 
## 0. Global design rules (apply to every screen)

### Colors and tokens (from the style guide)
| Token       | Value     | Used for                                                         |
| ----------- | --------- | ---------------------------------------------------------------- |
| `--bg`      | `#F7F7F5` | Page background                                                  |
| `--surface` | `#FFFFFF` | Cards, panels, dialogs                                           |
| `--text`    | `#1F2328` | Body text                                                        |
| `--muted`   | `#6B7280` | Labels, hints, dates, empty-state text                           |
| `--accent`  | `#2F6F5E` | Primary buttons, links, active nav item, focus ring              |
| `--income`  | `#2F6F5E` | Income amounts (`+$1,600.00`)                                    |
| `--expense` | `#B4483A` | Expense amounts (`−$38.00`), over-budget amounts, delete buttons |
| `--warning` | `#C98A1B` | Near budget, overdue bills, "never paid off" warning             |

Color is never the only signal: income amounts get a `+`, expenses a `−`, and every warning has a text label or icon too.

### Type and layout
- System font stack; body 16px; screen titles 24px; card titles 20px; big numbers 28px.
- Mobile-first. **Under 700px:** single column, bottom tab bar. **700px and up:** left sidebar nav, content in two columns where noted.
- Cards: white, 10px radius, soft shadow (`0 1px 3px rgba(0,0,0,.06)`), 16px padding on mobile, 24px on desktop; 16px gap between cards.
- Tap targets at least 44px high. All inputs have visible `<label>`s.

### Shared components
- **Month switcher** — `‹  November 2026  ›`. Arrows step one month. A "This month" link appears when you're not on the current month. Used on Home, Transactions, Budgets. The selected month is shared across those three screens for the session.
- **Amount input** — `type="text" inputmode="decimal"` with a `$` prefix. Accepts `12`, `12.5`, `12.50`, `1,200.00`. Stored as cents.
- **Toast** — small bar at the bottom for 4 seconds after a save or delete: "Expense saved." / "Transaction deleted. **Undo**".
- **Confirm dialog** — used before every delete. Title "Delete {thing}?", body explains what happens, buttons **Cancel** (secondary) and **Delete** (expense color).
- **Tags** — small rounded pills: `Auto-added` (muted), `Paid` (accent outline), `Overdue` (warning), `Due {date}` (muted), `Over budget` (expense).
- **Form errors** — red (`--expense`) text directly under the field, plus the field border turns red. The form does not save until fixed. Focus moves to the first error.

### App-wide error states
| Situation | What the user sees |
|-----------|--------------------|
| localStorage unavailable (private mode, blocked) | Full-width banner on every screen: "Your browser isn't letting this app save data, so changes will be lost when you close it. Try a normal (not private) window." |
| Save fails (`QuotaExceededError`) | Banner: "Couldn't save — your browser's storage is full. Your last change wasn't saved." The change is rolled back in the UI. |
| Data from a newer app version (`schemaVersion` too high) | Banner: "This data was saved by a newer version of Budget Tracker. You can look, but changes are turned off so nothing gets damaged." All add/edit buttons disabled. |
| Stored data can't be read (corrupt JSON) | Full screen: "We couldn't read your saved data." Buttons: **Start fresh** (with confirm) · **Download the raw data** (saves the raw string to a file so nothing is lost). |

### Catch-up notice
After the app catches up on load (US-7, US-10), if anything was posted a dismissible notice shows at the top of Home:
"While you were away: 3 items were added automatically and interest was applied to 1 card. **See them**" → opens Transactions filtered to `Auto-added`.

---

## 1. Navigation map

### Screens
| # | Screen | Route | Stories |
|---|--------|-------|---------|
| S1 | Home (Dashboard) | `#/home` | US-3, US-4, US-5, US-6, US-8, US-7 (due soon), US-10 (total debt) |
| S2 | Add / Edit Transaction (dialog) | `#/tx/new`, `#/tx/{id}` | US-1, US-2 |
| S3 | Transactions | `#/transactions` | US-1, US-4, US-7 (auto-added tag) |
| S4 | Budgets | `#/budgets` | US-3 |
| S5 | Compare (this month vs last) | `#/compare` | US-6 |
| S6 | Bills & Income (recurring) | `#/recurring` | US-7, US-8 |
| S7 | Add / Edit Recurring Item (dialog) | `#/recurring/new`, `#/recurring/{id}` | US-7 |
| S8 | Mark Paid / Mark Received (dialog) | — (opened in place) | US-7 |
| S9 | Payday | `#/payday` | US-8 |
| S10 | Credit Cards | `#/cards` | US-10 |
| S11 | Add / Edit Card (dialog) | `#/cards/new`, `#/cards/{id}` | US-10 |
| S12 | Salary Calculator | `#/salary` | US-9 |
| S13 | Categories | `#/categories` | US-2 |
| S14 | Settings & Backup | `#/settings` | US-8 (pay schedule), backup (see Decision A) |

### Nav bar
- **Mobile (bottom tab bar, 5 items):** Home · Bills · Transactions · Budgets · More
  - "More" opens a list: Payday · Compare · Credit Cards · Salary · Categories · Settings & Backup
- **Desktop (left sidebar, 240px):** Home · Bills & Income · Transactions · Budgets · Compare · Payday · Credit Cards · Salary · Categories · Settings & Backup
- **Add button:** a round `+` floating button (accent, bottom-right above the tab bar on mobile; top of the sidebar as "**+ Add**" on desktop). Visible on every screen. Opens S2.

### Flow diagram
```
                      ┌────────────── + Add (everywhere) ──────────────┐
                      ▼                                                │
 ┌──────────┐   ┌───────────┐                                          │
 │ S1 Home  │──▶│ S2 Add/   │◀── tap row ── S3 Transactions ◀──────────┤
 └────┬─────┘   │ Edit Tx   │                                          │
      │         └───────────┘                                          │
      ├─ Budgets card ─────────────▶ S4 Budgets ─ "Manage categories" ─▶ S13 Categories
      ├─ Chart "See details" ──────▶ S3 (filtered to month)
      ├─ Compare card ─────────────▶ S5 Compare
      ├─ Payday card ──────────────▶ S9 Payday ─ "Set up pay schedule" ─▶ S14 Settings
      │                                  └─ Mark paid ─▶ S8
      ├─ Due soon card ────────────▶ S6 Bills & Income ─▶ S7 Add/Edit Recurring
      │                                  └─ Mark paid ─▶ S8
      └─ Debt card ────────────────▶ S10 Credit Cards ─▶ S11 Add/Edit Card
                                                          (creates payment bill in S6)
 S12 Salary ── "Set as my paycheck" ──▶ creates/updates paycheck in S6
 S14 Settings ── pay schedule, backup; links to S13 Categories
```

Dialogs (S2, S7, S8, S11) are full-screen sheets on mobile and centered 480px modals on desktop. Closing returns to the screen underneath. `Esc` and a `✕` button close them; if the form has unsaved changes, ask "Discard changes?" first.
