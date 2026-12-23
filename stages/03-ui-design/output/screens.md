# Budget Tracker — v1 Screens

_Stage 03 output · 2026-11-22 · Status: **approved by human 2026-11-22** (decisions A–E accepted as written) · **Revised 2026-11-23 for CR-1 (S6, Decision F) and nav order (Decision G): approved by human 2026-11-23** · **Revised 2026-11-24 for Decision H (S6 week cards): approved by human 2026-11-24** · **Revised 2026-11-24 for CR-2 (S6 4 weeks / Month toggle, Decision I): approved by human 2026-11-24** · **Revised 2026-11-24 for CR-3 (S6 Pay period view, Decision J): approved by human 2026-11-24** (defaults in J accepted as written) · **Revised 2026-11-27 for CR-4 (S6 one-time income and settled-row navigation, Decision K): approved by human 2026-11-27**. Earlier approved versions are in `_archive/screens-v1.md` (original), `_archive/screens-v2.md` (with Decisions F and G), `_archive/screens-v3.md` (with Decision H), `_archive/screens-v4.md` (with Decision I), and `_archive/screens-v5.md` (with Decision J)._

Inputs used: `01-requirements/output/spec.md` (approved), `02-data-model/output/schema.md` (approved), `_shared/style-guide.md`.

The app is a single page (`app/index.html`). Screens are switched with hash routes (`#/home`, `#/transactions`, …), which work on `file://`. Amounts are shown as US dollars with two decimals (Q5), e.g. `$1,112.01`, always with `font-variant-numeric: tabular-nums`.
 
---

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

---

## S1. Home (Dashboard)

**Purpose:** One glance at where I stand this month and before payday.
**Stories:** US-4 (totals), US-5 (chart), US-8 (payday), US-3 (budget summary), US-6 (compare summary), US-7 (due soon), US-10 (total debt).

### Layout (top to bottom)
1. Screen title "Home" + month switcher.
2. Catch-up notice (only when something was posted).
3. **Totals card** (US-4): three numbers in a row — "Income" (income color), "Spent" (expense color), "Net" (income color if ≥ 0, expense color if < 0, with sign).
4. **Payday card** (US-8, always shows the *current* pay period, not the selected month):
   - "Next payday: **Fri, Nov 27** (in 5 days)"
   - "Available now: $1,112.01"
   - "Bills before payday: $138.00 (2 unpaid)"
   - "Left after bills: **$974.01**" (big number; expense color + text "short by $X" if negative)
   - Link "See bills →" → S9.
5. **Spending by category card** (US-5): title "Where money went", a donut chart (SVG), and a legend list: color dot · category name · amount · share (e.g. "Groceries  $396.02  31%"), sorted largest first. Link "See transactions →" → S3 for that month.
6. **Budgets card** (US-3): up to 5 budgeted categories, most-used first, each as a progress bar with "$53.98 left of $450.00" or "$40.00 over budget". Link "All budgets →" → S4.
7. **This month vs last card** (US-6, short form): Income, Spent, Net with Δ, e.g. "Spent  $1,280.10 vs $2,481.64  −$1,201.54 / −48%". Link "Full comparison →" → S5.
8. **Due soon card** (US-7): next 5 unsettled recurring items (overdue first). Each row: name · amount · tag (`Overdue` / `Due Nov 25`) · **Mark paid** button for manual items (opens S8). Link "All bills & income →" → S6.
9. **Debt card** (US-10): "Total card debt: $2,822.02" + "Interest this month: $XX.XX". Link "Cards →" → S10. Hidden if there are no cards.

**Desktop (≥700px):** Totals card spans both columns. Left column: Payday, Due soon, Debt. Right column: Spending chart, Budgets, Compare.

### Wireframe (mobile)
```
┌─────────────────────────────────┐
│ Home          ‹ November 2026 › │
├─────────────────────────────────┤
│ While you were away: 2 items    │
│ were added automatically. See ✕ │
├─────────────────────────────────┤
│  Income     Spent       Net     │
│ +$1,600.00 −$1,280.10 +$319.90  │
├─────────────────────────────────┤
│ Next payday: Fri, Nov 27 (5 d)  │
│ Available now        $1,112.01  │
│ Bills before payday    $138.00  │
│ Left after bills                │
│              $974.01            │
│                    See bills →  │
├─────────────────────────────────┤
│ Where money went                │
│     ╭───╮   ● Rent     $1,100 … │
│    (  ◯  )  ● Groceries  $396 … │
│     ╰───╯   ● Gas         $80 … │
│                See transactions→│
├─────────────────────────────────┤
│ Budgets                         │
│ Groceries ████████░░ $53.98 left│
│ Eating Out ██████████ $12 over  │
│                   All budgets → │
├─────────────────────────────────┤
│ This month vs last …            │
├─────────────────────────────────┤
│ Due soon                        │
│ Water   $38.00 [Overdue] [Mark paid]
│ Main Card $100 [Due Nov 25][Mark paid]
├─────────────────────────────────┤
│ Total card debt   $2,822.02     │
├─────────────────────────────────┤
│ Home  Trans  Bills  Budg  More (+)
└─────────────────────────────────┘
```

### Empty states
| Part | Condition | Shows |
|------|-----------|-------|
| Whole screen | No transactions, no recurring items, no cards (first run) | One welcome card instead of the cards above: "Welcome! Let's get your money in one place." Three buttons: **Add your first expense** (S2) · **Set up your paycheck** (S12) · **Add a bill** (S7). Small text: "Everything stays on this device. Nothing is sent anywhere." |
| Totals | No transactions in selected month | `$0.00` for all three + muted "Nothing recorded for November yet." |
| Payday | `paySchedule` is null | "Set your pay schedule to see what's due before payday." Button **Set up pay schedule** → S14. |
| Payday | Schedule set, no bills in window | "No bills due before your next payday." Left after bills = available. |
| Spending chart | No expenses in selected month (US-5) | Grey empty ring + "No spending recorded for November." Button **Add expense**. |
| Budgets | No budgets set | "Set a monthly limit on any category to see what's left." Button **Set a budget** → S4. |
| Compare | Last month has no transactions | "No data for October, so there's nothing to compare yet." |
| Due soon | No active recurring items | "Add rent, bills, or your paycheck so they show up here." Button **Add a bill** → S7. |
| Debt | No cards | Card hidden. |

---

## S2. Add / Edit Transaction (dialog)

**Purpose:** Record money in or out in a few seconds.
**Stories:** US-1, US-2 (category required), US-7 (editing auto-added items).

### Elements (top to bottom)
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

### Wireframe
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

### Empty / error states
| Condition | Message (under field) |
|-----------|-----------------------|
| Amount empty | "Enter an amount." |
| Amount not a number / ≤ 0 | "Enter an amount greater than $0." |
| Category not chosen | "Pick a category." |
| No categories of this kind exist | Select replaced by: "No income categories yet." + **Add one** (inline field) |
| Date empty / invalid | "Pick a date." |
| Note > 120 chars | Prevented by `maxlength`; counter "120/120" shows in muted text near the limit. |
| Edit route with unknown id | Dialog shows "That transaction doesn't exist anymore." + **Close**. |

---

## S3. Transactions

**Purpose:** See, find, edit, and delete every transaction for a month.
**Stories:** US-1, US-4, US-7 (Auto-added tag).

### Layout
1. Title "Transactions" + month switcher.
2. Summary line: "Income +$1,600.00 · Spent −$1,280.10 · Net +$319.90".
3. Filters row: Type `<select>` (All · Expenses · Income), Category `<select>` (All + each category), checkbox "Only auto-added". A **Clear filters** link appears when any filter is set.
4. List grouped by date, newest first. Date header: "Sun, Nov 22". Each row: category name (bold) · note (muted, truncated) · tags (`Auto-added`, `Marked paid`) · amount right-aligned (`+$1,600.00` income color / `−$38.00` expense color). Tap a row → S2 in edit mode.

**Desktop:** same list as a table: Date · Category · Note · Tags · Amount, with a per-row **Edit** link. Filters sit above the table in one row.

### Wireframe
```
┌─────────────────────────────────┐
│ Transactions  ‹ November 2026 › │
│ +$1,600.00 · −$1,280.10 · +$319.90
│ [All ▾] [All categories ▾] ☐ Only auto-added
├─────────────────────────────────┤
│ Sun, Nov 22                     │
│ Groceries  weekly shop  −$64.18 │
├─────────────────────────────────┤
│ Fri, Nov 13                     │
│ Income  [Auto-added] +$1,600.00 │
│ Streaming [Auto-added]  −$15.49 │
└─────────────────────────────────┘
```

### Empty states
| Condition | Shows |
|-----------|-------|
| No transactions ever | "No transactions yet. Add your first one — it takes a few seconds." Button **Add expense**. |
| None in selected month | "Nothing recorded for November." Button **Add expense**. |
| Filters match nothing | "No transactions match these filters." Link **Clear filters**. |

---

## S4. Budgets

**Purpose:** Set optional monthly limits and see what's left in each category.
**Story:** US-3.

### Layout
1. Title "Budgets" + month switcher.
2. Summary card: "Budgeted $1,350.00 · Spent $1,040.10 · Left $309.90" (only budgeted categories counted).
3. **Budgeted categories** list. Each row:
   - Category name · "$396.02 of $450.00"
   - Progress bar: accent under 90%, warning color at 90–100% with tag `Almost there`, expense color over 100% with tag `Over budget`.
   - Big right-aligned "Left: **$53.98**", or "**$40.00 over budget**" (expense color, never "You failed").
   - **Edit** button → inline editor (below).
4. **No budget** list (expense categories without a budget): name · "Spent $80.00" · **Set budget** button. (No "remaining" shown, per US-3.)
5. Footer link "Manage categories →" → S13.
6. Income categories are not listed (schema decision 4).

**Inline budget editor** (replaces the row): label "Monthly budget for Groceries", amount input, buttons **Save** · **Cancel** · and, when a budget exists, **Remove budget** (text button). Hint: "Applies from this month on, until you change it." Editing is only allowed when the selected month is the current month (schema writes the current month's record); on other months the Edit buttons are replaced by muted text "Budgets for past months are kept as they were."

**Desktop:** Budgeted list on the left column, No-budget list on the right.

### Wireframe
```
┌─────────────────────────────────┐
│ Budgets       ‹ November 2026 › │
│ Budgeted $1,350 · Spent $1,040 …│
├─────────────────────────────────┤
│ Groceries      $396.02 of $450  │
│ ████████████████░░  Left $53.98 │
│                          [Edit] │
│ Eating Out     $162.00 of $150  │
│ ██████████████████ $12.00 over  │
│ [Over budget]            [Edit] │
├─────────────────────────────────┤
│ No budget                       │
│ Gas       Spent $80.00 [Set budget]
│ Utilities Spent $98.00 [Set budget]
├─────────────────────────────────┤
│              Manage categories →│
└─────────────────────────────────┘
```

### Empty / error states
| Condition | Shows |
|-----------|-------|
| No budgets set | Summary card replaced by: "Budgets are optional. Set a monthly limit on any category to see how much you have left." Every category appears under "No budget" with **Set budget**. |
| No expense categories | "You don't have any expense categories yet." Button **Add a category** → S13. |
| Budget amount invalid | "Enter an amount greater than $0, or remove the budget." |

---

## S5. Compare (this month vs last)

**Purpose:** Tell at a glance whether this month is better or worse than last.
**Story:** US-6.

### Layout
1. Title "This month vs last" + month switcher (compares selected month M with M−1).
2. Table header: (blank) · "November" · "October" · "Change".
3. Rows: **Income**, **Spent**, **Net**, then a divider and one row per expense category that has spending in either month (sorted by this month's amount).
4. Change cell: "+$45.00 / +12%". Color shows whether it's good: spending down or income up = income color; spending up or income down = expense color. A category with $0 last month shows "+$45.00 / new" (no percent, per schema rule "Δ% only when last > 0").

**Mobile:** each row stacks: name on one line, then "Nov $396.02 · Oct $663.26", then the change.

### Wireframe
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

### Empty states
| Condition | Shows |
|-----------|-------|
| Last month has no transactions | Only the "November" column is shown, with the message "No data for October, so there's nothing to compare yet." (No percentages.) |
| Neither month has transactions | "No transactions in November or October yet." Button **Add expense**. |

---

## S6. Bills & Income (recurring)

**Purpose:** See every bill and paycheck on one page, by week (next 4 weeks), by month, or by pay period. Settle manual items and manage what repeats.
**Stories:** US-7, US-8 (bills feed the payday window).
**Redesigned by Decision F (CR-1, 2026-11-23); laid out as horizontal week cards by Decision H (2026-11-24); given a 4 weeks / Month toggle by Decision I (CR-2, 2026-11-24); given a third view, Pay period, by Decision J (CR-3, 2026-11-24).** The v1 tabbed version is kept in `_archive/screens-v1.md`, the vertical-list version of F is in `_archive/screens-v2.md`, the version before the toggle is in `_archive/screens-v3.md`, and the two-view version is in `_archive/screens-v4.md`. Decision H changes only the layout. The period, rows, statuses, totals and navigation rules below are unchanged from F. The **Month view** (Decision I) and the **Pay period view** (Decision J) each have their own section after the 4-week wireframes, and both reuse the same row, status and Overdue rules.

### View toggle (Decisions I and J)
- A three-option segmented switch `[ 4 weeks | Month | Pay period ]` sits **above the navigation row** on every screen size: a full-width row under the title on mobile (three equal segments, about 110px each on a 375px phone), and at the left of the toolbar on desktop.
- Built as three buttons in a group (aria-label "View"), with `aria-pressed` on the selected one. The selected option has an accent fill with white text, and the others have an accent outline. Each is at least 44px tall.
- **4 weeks** (default) shows the week-card view below. **Month** shows the Month view. **Pay period** shows the Pay period view.
- The choice is kept **for the session only**, and S6 opens on **4 weeks** after a reload. No schema change.
- Each view keeps its own position: switching to another view and back returns to the same window, month, or set of pay periods.

### The period
- A **period** is 4 calendar weeks, **Sunday to Saturday**. By default it starts on the Sunday of the current week. With today = Mon Nov 23, 2026, the period is **Sun Nov 22 – Sat Dec 19**.
- **Navigation row:** `«  ‹   Nov 22 – Dec 19   ›  »`
  - `‹` `›` move the window **1 week** (aria-label "Back 1 week" / "Forward 1 week").
  - `«` `»` move the window **4 weeks** (aria-label "Back 4 weeks" / "Forward 4 weeks").
  - **This period** button: shown only when the window does not start on the current week's Sunday. It jumps back to the default.
- **Back limit:** the window can't start earlier than the Sunday of the week holding the **earliest transaction linked to a recurring item** (`recurringId` not null). If there is no such transaction, the limit is the current week. At the limit, `‹` and `«` are disabled. If `«` would go past the limit, it stops at the limit.
- **Forward:** no limit.
- The selected window is kept for the session (like the month switcher) and resets to the default on reload.

### What rows appear (one row per occurrence)
Recurring rows are grouped by the occurrence's **due date** (`occurrenceDate`), not the date it was paid. One-time income rows are sorted by their transaction `date`.
1. **Settled recurring occurrences:** every transaction with a `recurringId` whose `occurrenceDate` falls in the window. These include stopped items, so the past stays accurate. The row shows the **transaction's actual amount**.
2. **Unsettled recurring occurrences:** for each **active** item, every schedule date from its `nextDueDate` onward that falls in the window. The row shows the item's **current amount**. A weekly or bi-weekly item gets one row per date.
3. Past occurrences with no transaction and dated before the item's `nextDueDate` are **not shown**. Examples: an auto-added transaction the user deleted, or dates before the item existed. Past weeks show only what actually happened.
4. **One-time income transactions:** any `Transaction` with `type: "income"` and `recurringId: null` whose `date` falls in the window. These rows are always settled; no "unsettled" state applies. The row shows the transaction's actual amount. Applies to all three views (4 weeks, Month, Pay period). One-time expense transactions are not shown (they belong in S3 Transactions).

### Row status (exactly one per row)
| Status | When | Shown as |
|--------|------|----------|
| **Paid** / **Received** | A transaction with `source "marked-paid"` is linked | Tag `Paid` / `Received` (accent outline). If the paid date differs from the due date, muted "Paid Nov 26" / "Received Nov 28". Row text muted. |
| **Auto-added** | A transaction with `source "auto"` is linked | Tag `Auto-added` (muted). Row text muted. |
| **Upcoming** | Unsettled, due date ≥ today | Muted "Automatic · Upcoming" or "Manual · Upcoming". Upcoming automatic items due today don't exist, because catch-up posts them. |
| **Overdue** | Unsettled **manual** occurrence, due date < today | Tag `Overdue` (warning color + text) |
| **One-time** | A one-time income transaction (`recurringId: null`) | Tag `One-time` (muted, same style as `Auto-added`). Row text muted. |

**Mark paid / Mark received** (→ S8) appears **only on the earliest unsettled occurrence** of each manual item, because S8 always settles the earliest one. For example, if Water is overdue for Nov 18, its Dec 18 row shows "Manual · Upcoming" with no button.

### Row content
`Fri Nov 27   Paycheck   +$1,600.00   [status]   [Mark …]`
- Weekday + date (muted, tabular) · name (bold) · amount with sign and color (income `+` in `--income`, bill `−` in `--expense`) · status · optional button.
- Card payments: muted second line "Payment for **Main Card**" (link → S10). Paycheck created by S12: muted "From salary calculator".
- **Tap behavior:** tapping a row (not its button): **settled** rows (status `Auto-added`, `Paid`, `Received`, or `One-time`) open **S2** (the transaction editor) for that specific transaction. **Unsettled** rows (status `Upcoming` or `Overdue`) open **S7** for that recurring item. A transaction-backed row from a stopped item opens S2. One-time income rows always open S2.

### Totals
- **Period line** under the navigation row: `Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51`.
- **Week totals:** `In +$1,600.00 · Out −$100.00 · Net +$1,500.00`, shown under the heading of each week card (see Week cards).
- Sums use the **row amounts**: actual amounts for settled rows, expected amounts for unsettled rows. Net = In − Out. A negative net uses `--expense` color with a `−` sign. Wording stays neutral, with no blame.
- An overdue occurrence **inside** the window counts once, in its own week and in the period total. An overdue occurrence **before** the window shows only in the Overdue group and is **not** in the period total.

### Week cards (Decision H)
Each of the window's 4 weeks is a **week card** (surface white, 10px radius, soft shadow, 16px padding). The cards sit **side by side horizontally**, oldest on the left.
- **Card heading:** `Week of Nov 22` (bold). On the current week's card, a second line "This week" appears in accent color, and on desktop the card gets a 2px accent outline.
- **Card totals:** `In +$1,600.00 · Out −$100.00` and on the next line `Net +$1,500.00` (13px, tabular). The rules are the same as in Totals above.
- **Rows:** the week's rows stacked inside the card and split by thin dividers. They're sorted by date, then income before bills, then name. Each row has two lines: line 1 is `Wed 25  Main Card  −$100.00`, and line 2 is the status on the left with the optional **Mark paid / Mark received** button on the right. A card-payment or salary-calculator note goes on a third muted line. Row content and tap behavior are the same as in Row content above.
- **Empty week:** the card stays, with its totals at $0.00 and the muted line "Nothing due this week."

### Layout (mobile, under 700px, top to bottom)
1. Title "Bills & Income" + button **+ Add recurring** (→ S7). Under it, the full-width **View toggle** `[ 4 weeks | Month | Pay period ]` (Decisions I and J).
2. Navigation row + **This period** (when shown). This is unchanged from F: `‹ ›` move the window 1 week and `« »` move it 4 weeks.
3. Period totals line.
4. **Overdue** group as a card. It shows only when the window contains today and at least one manual occurrence is overdue. Heading "Overdue" with a subtotal ("−$38.00"). It lists **every** overdue manual occurrence, including those from before the window, oldest first, each with its `Overdue` tag and **Mark paid**. Overdue rows inside the window **also** appear in their week card (Decision F: both places).
5. **Week carousel:** the 4 week cards in one horizontal row that **swipes sideways**.
   - Each card is about 85% of the screen width (≈290px on a 375px phone), so the next card peeks in from the right edge. That peek is the cue that you can swipe.
   - Cards snap into place (CSS `scroll-snap`). The carousel scrolls on its own, without moving the page. Each card can be as tall as it needs, and the page grows to fit the tallest one.
   - When the screen opens, the carousel sits on the **current week's card**. After `‹ ›` or `« »` change the window, it goes back to the first card.
   - **Pager** below the carousel: 4 dots, with the visible card's dot wider and in accent color, plus a muted hint "Swipe for more weeks". Each dot is a button (aria-label "Week of Nov 29", 44px tap area) that scrolls to its card.
   - Accessibility: the carousel is a labeled region ("Weeks in this period"), and each card is a list item. Keyboard focus moving into a card scrolls it into view.
6. Explainer text (muted, can be dismissed once): "**Automatic** items are added on their due date. **Manual** items wait for you to press Mark paid."
7. Collapsed **▸ Stopped (n)**: inactive items, muted, each with a **Restart** button (sets `active: true`; S7 asks for the next due date). Hidden when n = 0.

### Layout (desktop, 700px and up)
One column, full width. It **replaces F's right-hand summary column**.
1. Title row: "Bills & Income" + **+ Add recurring**.
2. **Toolbar row:** the **View toggle**, then the navigation row and **This period**, on the left. The period totals on the right: `Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51`, with Net in bold at 18px.
3. **Overdue** group (same content as on mobile), as a full-width card with one row per item.
4. **Week cards as columns:** CSS grid with 16px gaps, aligned to the top so each card is as tall as its own rows.
   - **1024px and up:** 4 columns, all four weeks side by side.
   - **700–1023px:** 2 columns, with weeks 1–2 on top and 3–4 below. Four columns would be too narrow for row text and buttons.
   - No swiping and no pager on desktop.
5. Footer row: the explainer on the left and **▸ Stopped (n)** on the right.

### Wireframe (mobile)
```
┌──────────────────────────────────────┐
│ Bills & Income        [+ Add recurring]
│ [ ▐4 weeks▌ |  Month  | Pay period ] │
├──────────────────────────────────────┤
│ «  ‹    Nov 22 – Dec 19    ›  »      │
│ Income +$3,200.00 · Bills −$1,313.49 │
│ Net +$1,886.51                       │
├──────────────────────────────────────┤
│ Overdue                      −$38.00 │
│ Wed Nov 18  Water   −$38.00 [Overdue]│
│                          [Mark paid] │
├──────────────────────────────────────┤
│ ┌──────────────────────────────┐ ┌───│  ← swipe ←
│ │ Week of Nov 22               │ │ We│
│ │ This week                    │ │ No│
│ │ In +$1,600.00 · Out −$100.00 │ │ In│
│ │ Net +$1,500.00               │ │ Ne│
│ │──────────────────────────────│ │───│
│ │ Wed 25  Main Card   −$100.00 │ │ Tu│
│ │ Manual · Upcoming [Mark paid]│ │ Au│
│ │ Payment for Main Card        │ │   │
│ │──────────────────────────────│ │   │
│ │ Fri 27  Paycheck  +$1,600.00 │ │   │
│ │ Automatic · Upcoming         │ │   │
│ └──────────────────────────────┘ └───│
│      ━━  •  •  •   Swipe for more weeks
├──────────────────────────────────────┤
│ Automatic items are added on their   │
│ due date. Manual items wait for you… │
│ ▸ Stopped (1)                        │
└──────────────────────────────────────┘
```
_The rows are examples based on sample items mentioned in the schema, not the full sample data. The second card (Week of Nov 29, Rent −$1,100.00) peeks in from the right edge. Visual mockup: https://claude.ai/artifact/2DDmSUKyUwR2fbTNNM67ic (Option 2)._

### Wireframe (desktop, 1024px and up)
```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ Bills & Income                                                     [+ Add recurring] │
│ [▐4 weeks▌|Month|Pay period]  « ‹ Nov 22 – Dec 19 › »   Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51
├──────────────────────────────────────────────────────────────────────────────────────┤
│ [Overdue]  Water  Wed Nov 18  −$38.00  [Mark paid]                                   │
├─────────────────────┬─────────────────────┬─────────────────────┬────────────────────┤
│╔═══════════════════╗│ Week of Nov 29      │ Week of Dec 6       │ Week of Dec 13     │
│║ Week of Nov 22    ║│                     │                     │                    │
│║ This week         ║│ In $0.00            │ In +$1,600.00       │ In $0.00           │
│║ In +$1,600.00     ║│ Out −$1,100.00      │ Out $0.00           │ Out −$113.49       │
│║ Out −$100.00      ║│ Net −$1,100.00      │ Net +$1,600.00      │ Net −$113.49       │
│║ Net +$1,500.00    ║│─────────────────────│─────────────────────│────────────────────│
│║───────────────────║│ Tue Dec 1  Rent     │ Fri Dec 11 Paycheck │ Sun 13 Streaming   │
│║ Wed 25 Main Card  ║│          −$1,100.00 │          +$1,600.00 │            −$15.49 │
│║          −$100.00 ║│ Automatic · Upcoming│ Automatic · Upcoming│ Tue 15 Internet    │
│║ Manual [Mark paid]║│                     │                     │            −$60.00 │
│║ Fri 27 Paycheck   ║│                     │                     │ Fri 18 Water       │
│║        +$1,600.00 ║│                     │                     │            −$38.00 │
│║ Automatic         ║│                     │                     │ Manual · Upcoming  │
│╚═══════════════════╝│                     │                     │                    │
├─────────────────────┴─────────────────────┴─────────────────────┴────────────────────┤
│ Automatic items are added on their due date. Manual items wait…        ▸ Stopped (1) │
└──────────────────────────────────────────────────────────────────────────────────────┘
```
_Between 700 and 1023px the same cards wrap into 2 columns: Nov 22 and Nov 29 on top, Dec 6 and Dec 13 below. The double outline marks the current week's accent border._

### Month view (Decision I)
Shown when the View toggle is on **Month**. It lists every bill and income for one calendar month as **one date-sorted list**, without week cards.

**The month**
- **Month switcher:** `‹  November 2026  ›`. Arrows step one month (aria-label "Previous month" / "Next month"). It opens on the **current month**. A **This month** link appears when another month is shown and jumps back.
- This month is S6's own. It is **not** shared with the month selected on Home, Transactions, and Budgets, so Month view always opens on the current month. The selected month is kept for the session and resets on reload.
- **Back limit:** the same rule as the 4-week view, by month. You can't go earlier than the month holding the earliest transaction linked to a recurring item. If there is none, the limit is the current month. At the limit `‹` is disabled (not hidden), with the aria-description "No earlier bills or income recorded." **Forward:** no limit.

**Rows, statuses, Mark paid:** the same as the 4-week view (What rows appear, Row status, Row content), with the window set to the 1st through the last day of the month. Rows are grouped by due date, and days outside the month never appear. Tapping a row opens S7, and Mark paid / Mark received opens S8.

**Totals:** one **month line** under the switcher: `Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51`. The sums and colors follow the same rules as the period line. There are no per-week totals in this view.

**Overdue group:** the same rule as the 4-week view. It appears only when the shown month contains today, and it lists every overdue manual occurrence, including those from before the month. An overdue row inside the month also appears in the list and counts once in the month line. One from an earlier month is not counted.

**The list (one card, surface white)**
- **Date headers:** `Sun, Nov 1` (muted, 14px, semibold), one for each day that has rows. Under each header, rows are sorted income before bills, then by name.
- **Rows on mobile:** two lines, like the week-card rows. Line 1 is the name (bold) with the amount on the right (sign and color). Line 2 is the status on the left with the optional **Mark paid / Mark received** button on the right. A card-payment or salary-calculator note goes on a third muted line. Thin dividers separate the rows.
- **Today marker:** in the current month only, a thin accent line labeled "Today · Mon Nov 23" sits before the first date on or after today. Past rows above it keep their muted settled look.
- **Desktop (700px and up):** one full-width card laid out as a table: **Date** · **Name** · **Amount** (right-aligned) · **Status** · action button. The date shows only on the first row of each day, and the today marker spans the full width. The toolbar row holds the View toggle, the month switcher, and **This month** on the left, with the month line on the right (Net bold, 18px).
- Footer (explainer + **▸ Stopped (n)**) is unchanged from the 4-week view.

### Wireframe (month view, mobile)
```
┌──────────────────────────────────────┐
│ Bills & Income        [+ Add recurring]
│ [  4 weeks  | ▐Month▌ | Pay period ] │
├──────────────────────────────────────┤
│ ‹        November 2026        ›      │
│ Income +$3,200.00 · Bills −$1,313.49 │
│ Net +$1,886.51                       │
├──────────────────────────────────────┤
│ Overdue                      −$38.00 │
│ Wed Nov 18  Water   −$38.00 [Overdue]│
│                          [Mark paid] │
├──────────────────────────────────────┤
│ Sun, Nov 1                           │
│ Rent                      −$1,100.00 │
│ Auto-added                           │
│──────────────────────────────────────│
│ Fri, Nov 13                          │
│ Paycheck                  +$1,600.00 │
│ Auto-added                           │
│ Streaming                    −$15.49 │
│ Auto-added                           │
│──────────────────────────────────────│
│ Sun, Nov 15                          │
│ Internet                     −$60.00 │
│ [Paid]                               │
│──────────────────────────────────────│
│ Wed, Nov 18                          │
│ Water                        −$38.00 │
│ [Overdue]                [Mark paid] │
│━━━━━━ Today · Mon Nov 23 ━━━━━━━━━━━━│
│ Wed, Nov 25                          │
│ Main Card                   −$100.00 │
│ Manual · Upcoming        [Mark paid] │
│ Payment for Main Card                │
│──────────────────────────────────────│
│ Fri, Nov 27                          │
│ Paycheck                  +$1,600.00 │
│ Automatic · Upcoming                 │
├──────────────────────────────────────┤
│ Automatic items are added on their   │
│ due date. Manual items wait for you… │
│ ▸ Stopped (1)                        │
└──────────────────────────────────────┘
```
_The rows are examples based on sample items mentioned in the schema, not the full sample data._

### Wireframe (month view, desktop)
```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ Bills & Income                                                     [+ Add recurring] │
│ [4 weeks|▐Month▌|Pay period]  ‹ November 2026 ›  Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51
├──────────────────────────────────────────────────────────────────────────────────────┤
│ [Overdue]  Water  Wed Nov 18  −$38.00  [Mark paid]                                   │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ Date         Name                         Amount   Status                            │
│ Sun, Nov 1   Rent                     −$1,100.00   Auto-added                        │
│ Fri, Nov 13  Paycheck                 +$1,600.00   Auto-added                        │
│              Streaming                   −$15.49   Auto-added                        │
│ Sun, Nov 15  Internet                    −$60.00   [Paid]                            │
│ Wed, Nov 18  Water                       −$38.00   [Overdue]             [Mark paid] │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━ Today · Mon Nov 23 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ Wed, Nov 25  Main Card                  −$100.00   Manual · Upcoming     [Mark paid] │
│              Payment for Main Card                                                   │
│ Fri, Nov 27  Paycheck                 +$1,600.00   Automatic · Upcoming              │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ Automatic items are added on their due date. Manual items wait…        ▸ Stopped (1) │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### Pay period view (Decision J)
Shown when the View toggle is on **Pay period**. It looks like the 4-week view's week cards (Decision H), except that each card is **one pay period** instead of one calendar week. Each card shows which bills a paycheck has to cover.

**The pay periods**
- Paydays come from **`settings.paySchedule`**, the same schedule S9 Payday uses and S14 edits. They follow the schema's occurrence rules (weekly, bi-weekly, semi-monthly, or monthly, with the end-of-month rule).
- A pay period runs **from one payday through the day before the next payday**. This is S9's window `[lastPayday, nextPayday)`, so a bill due **on** a payday goes in the card that payday starts, with the paycheck that arrives that day.
- With the sample schedule (bi-weekly from Fri Sep 4) and today = Mon Nov 23, the current pay period is **Fri Nov 13 – Thu Nov 26**.
- The view shows **4 pay periods**. By default the first card is the **pay period that contains today**, followed by the next 3: Nov 13 – Nov 26, Nov 27 – Dec 10, Dec 11 – Dec 24, Dec 25 – Jan 7. How long the window is depends on the schedule: 4 weeks for weekly pay, about 8 weeks for bi-weekly, about 2 months for semi-monthly, and 4 months for monthly.
- Pay periods come only from the schedule. Income rows inside a card come from recurring income items, as in the other views. If the paycheck isn't set up as a recurring item, its card still exists but has no paycheck row, and **In** shows only the income items that fall in that period.

**Navigation row:** `«  ‹   Nov 13 – Jan 7   ›  »`
- `‹` `›` move the window **1 pay period** (aria-label "Back 1 pay period" / "Forward 1 pay period").
- `«` `»` move it **4 pay periods** (aria-label "Back 4 pay periods" / "Forward 4 pay periods").
- **This period** button: shown only when the window doesn't start on the current pay period. It jumps back to the default.
- **Back limit:** the same rule as the 4-week view, by pay period. The window can't start earlier than the pay period that holds the earliest transaction linked to a recurring item. If there is none, the limit is the current pay period. At the limit `‹` and `«` are disabled (not hidden). **Forward:** no limit.
- The position is kept for the session. If the pay schedule is changed in S14, the periods are recalculated and the view goes back to the current pay period.

**Rows, statuses, Mark paid:** the same as the 4-week view (What rows appear, Row status, Row content), with the window set to the first day of the first pay period through the last day of the fourth. Rows are grouped by due date. Tapping a row opens S7, and Mark paid / Mark received opens S8. Because a pay period can cross a month, row dates always include the month: `Tue Dec 1`.

**Pay period cards** (built like the week cards in Decision H: white surface, 10px radius, soft shadow, 16px padding)
- **Heading:** `Paid Fri Nov 27` (bold), and under it the range in muted text, `Nov 27 – Dec 10`. On the current period's card the range line ends with "· This period" in accent color, and on desktop the card gets a 2px accent outline.
- **Card totals:** `In +$1,600.00 · Out −$1,100.00` and on the next line **`Left after bills +$500.00`** (13px, tabular). Left after bills = In − Out, using the same row-amount rules as Totals above. A negative value uses `--expense` color with a `−` sign, worded neutrally.
- **Current card only:** a muted note under the totals: "Paycheck minus bills, before everyday spending. **See Payday**" (link → S9). S9's "Left after bills" also subtracts groceries and other non-recurring spending, so the two numbers differ, and this note explains why.
- **Rows:** the same two-line rows as the week cards. They're sorted by date, then income before bills, then name, so the paycheck row is normally first.
- **Empty pay period:** the card stays, with totals at $0.00 and the muted line "Nothing due this pay period."

**Totals line** under the navigation row: `Income +$6,400.00 · Bills −$2,626.98 · Net +$3,773.02`, for the whole 4-period window. It follows the same rules as the 4-week period line.

**Overdue group:** the same rule as F and I. It appears only when the window contains today, and it lists every overdue manual occurrence, including those from before the window. An overdue row inside the window also appears in its card and counts once.

**Mobile:** the same swipe carousel and pager as H (cards at about 85% width, snap scrolling, 4 dots). The hint reads "Swipe for more pay periods", the dots' aria-labels read "Pay period Nov 27 – Dec 10", and the region is labeled "Pay periods". The carousel opens on the current pay period's card.

**Desktop:** the same as H. The toolbar holds the View toggle, the navigation row and **This period** on the left, and the totals line on the right. Cards appear as 4 columns at 1024px and up, and 2×2 between 700 and 1023px. The footer (explainer + **▸ Stopped (n)**) is unchanged.

### Wireframe (pay period view, mobile)
```
┌──────────────────────────────────────┐
│ Bills & Income        [+ Add recurring]
│ [ 4 weeks |  Month  | ▐Pay period▌ ] │
├──────────────────────────────────────┤
│ «  ‹    Nov 13 – Jan 7     ›  »      │
│ Income +$6,400.00 · Bills −$2,626.98 │
│ Net +$3,773.02                       │
├──────────────────────────────────────┤
│ Overdue                      −$38.00 │
│ Wed Nov 18  Water   −$38.00 [Overdue]│
│                          [Mark paid] │
├──────────────────────────────────────┤
│ ┌──────────────────────────────┐ ┌───│  ← swipe ←
│ │ Paid Fri Nov 13              │ │ Pa│
│ │ Nov 13 – Nov 26 · This period│ │ No│
│ │ In +$1,600.00 · Out −$213.49 │ │ In│
│ │ Left after bills +$1,386.51  │ │ Le│
│ │ Paycheck minus bills, before │ │   │
│ │ everyday spending. See Payday│ │   │
│ │──────────────────────────────│ │───│
│ │ Fri Nov 13 Paycheck +$1,600.00 │ Fr│
│ │ Auto-added                   │ │ Au│
│ │ Fri Nov 13 Streaming −$15.49 │ │ Tu│
│ │ Auto-added                   │ │ Au│
│ │ Sun Nov 15 Internet  −$60.00 │ │   │
│ │ [Paid]                       │ │   │
│ │ Wed Nov 18 Water     −$38.00 │ │   │
│ │ [Overdue]        [Mark paid] │ │   │
│ │ Wed Nov 25 Main Card −$100.00│ │   │
│ │ Manual · Upcoming [Mark paid]│ │   │
│ │ Payment for Main Card        │ │   │
│ └──────────────────────────────┘ └───│
│   ━━  •  •  •  Swipe for more pay periods
├──────────────────────────────────────┤
│ Automatic items are added on their   │
│ due date. Manual items wait for you… │
│ ▸ Stopped (1)                        │
└──────────────────────────────────────┘
```
_The rows are examples based on sample items mentioned in the schema, not the full sample data. The second card (Paid Fri Nov 27, Nov 27 – Dec 10: Paycheck +$1,600.00, Rent −$1,100.00, Left after bills +$500.00) peeks in from the right edge._

### Wireframe (pay period view, desktop, 1024px and up)
```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ Bills & Income                                                     [+ Add recurring] │
│ [4 weeks|Month|▐Pay period▌]  « ‹ Nov 13 – Jan 7 › »   Income +$6,400.00 · Bills −$2,626.98 · Net +$3,773.02
├──────────────────────────────────────────────────────────────────────────────────────┤
│ [Overdue]  Water  Wed Nov 18  −$38.00  [Mark paid]                                   │
├─────────────────────┬─────────────────────┬─────────────────────┬────────────────────┤
│╔═══════════════════╗│ Paid Fri Nov 27     │ Paid Fri Dec 11     │ Paid Fri Dec 25    │
│║ Paid Fri Nov 13   ║│ Nov 27 – Dec 10     │ Dec 11 – Dec 24     │ Dec 25 – Jan 7     │
│║ Nov 13 – Nov 26   ║│ In +$1,600.00       │ In +$1,600.00       │ In +$1,600.00      │
│║ · This period     ║│ Out −$1,100.00      │ Out −$113.49        │ Out −$1,200.00     │
│║ In +$1,600.00     ║│ Left after bills    │ Left after bills    │ Left after bills   │
│║ Out −$213.49      ║│ +$500.00            │ +$1,486.51          │ +$400.00           │
│║ Left after bills  ║│─────────────────────│─────────────────────│────────────────────│
│║ +$1,386.51        ║│ Fri Nov 27 Paycheck │ Fri Dec 11 Paycheck │ Fri Dec 25 Paycheck│
│║ See Payday        ║│          +$1,600.00 │          +$1,600.00 │         +$1,600.00 │
│║───────────────────║│ Automatic · Upcoming│ Sun Dec 13 Streaming│ Fri Dec 25 Main Card
│║ Fri Nov 13 Paycheck║ Tue Dec 1 Rent      │             −$15.49 │           −$100.00 │
│║ Fri Nov 13 Streaming║        −$1,100.00 │ Tue Dec 15 Internet │ Manual · Upcoming  │
│║ Sun Nov 15 Internet║ Automatic · Upcoming│             −$60.00 │ Fri Jan 1 Rent     │
│║ Wed Nov 18 Water  ║│                     │ Fri Dec 18 Water    │         −$1,100.00 │
│║   [Overdue][Mark paid]                    │             −$38.00 │                    │
│║ Wed Nov 25 Main Card                      │ Manual · Upcoming   │                    │
│║   Manual [Mark paid]                      │                     │                    │
│╚═══════════════════╝│                     │                     │                    │
├─────────────────────┴─────────────────────┴─────────────────────┴────────────────────┤
│ Automatic items are added on their due date. Manual items wait…        ▸ Stopped (1) │
└──────────────────────────────────────────────────────────────────────────────────────┘
```
_Amounts and statuses in the first card are shortened to fit the sketch. Between 700 and 1023px the same cards wrap into 2×2. The double outline marks the current pay period's accent border._

### Empty states
| Condition | Shows |
|-----------|-------|
| No recurring items at all (active or stopped) | Unchanged from v1: "Add rent, bills, and your paycheck once, and the app keeps track of them every month." Buttons **Add a bill** · **Set up my paycheck** (→ S12). No View toggle, navigation row, or totals. |
| Month view: the month has no rows (and no Overdue group) | The list card is replaced by: "Nothing due in November." If it isn't the current month, it adds the button **Back to this month**. The month line shows $0.00. |
| A week with no rows | The week card stays (totals all $0.00), with the muted line "Nothing due this week." On mobile it stays in the carousel and keeps its pager dot. |
| The whole window has no rows (and no Overdue group) | The week cards (carousel and pager on mobile, columns on desktop) are replaced by one message: "Nothing due Nov 22 – Dec 19." If the window isn't the default, it adds the button **Back to this period**. The totals line shows $0.00. |
| Pay period view: `paySchedule` is null | The option stays in the toggle. Choosing it replaces the navigation row, totals, Overdue group, and cards with one card: "Tell us when you get paid to see your bills by paycheck." Button **Set up pay schedule** (→ S14) and the small link "Or use the salary calculator" (→ S12), the same pattern as S9's empty state. The footer stays. |
| Pay period view: a pay period with no rows | The card stays (totals all $0.00), with the muted line "Nothing due this pay period." On mobile it keeps its pager dot. |
| Pay period view: the whole window has no rows (and no Overdue group) | The cards are replaced by: "Nothing due Nov 13 – Jan 7." If the window isn't the default, it adds the button **Back to this period**. The totals line shows $0.00. |
| No overdue items | Overdue group hidden. |
| Only stopped items | Window shows past settled rows only. Future weeks say "Nothing due this week." Stopped (n) is expanded by default. |

### Error states
| Condition | Shows |
|-----------|-------|
| Mark paid opened for an occurrence that's already settled (stale screen) | Handled by S8 ("This is already paid. Nothing to do.") and S6 refreshes. |
| At the back limit | `‹` `«` disabled (not hidden), with tooltip / aria-description "No earlier bills or income recorded." The same applies to `‹` in Month view and to `‹` `«` in Pay period view. |
| Pay schedule changed in S14 while the Pay period view was showing a different window | The periods are recalculated from the new schedule and the view returns to the current pay period. No message is needed. |

---

## S7. Add / Edit Recurring Item (dialog)

**Purpose:** Create or change a repeating bill or income.
**Story:** US-7.

### Elements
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

### Wireframe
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

### Error states
| Condition | Message |
|-----------|---------|
| Name empty | "Give it a name." |
| Amount invalid | "Enter an amount greater than $0." |
| Twice a month, same day twice | "Pick two different days." |
| Next date doesn't match the schedule | "This date isn't on the 15th. Pick a date that matches, or change the day." |
| Automatic with next date in the past | Allowed, with warning text: "This is in the past. When you save, the missed payments will be added automatically." |

---

## S8. Mark Paid / Mark Received (dialog)

**Purpose:** Settle one occurrence of a manual item, with an editable amount.
**Story:** US-7 (and US-10 when it's a card payment).

### Elements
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

### Wireframe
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

### Empty / error states
| Condition | Shows |
|-----------|-------|
| Nothing left to settle (opened from a stale screen) | "This is already paid. Nothing to do." + **Close** |
| Amount invalid | "Enter an amount greater than $0." |

---

## S9. Payday

**Purpose:** See exactly what's due before the next paycheck and what will be left.
**Story:** US-8.

### Layout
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

### Wireframe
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

### Empty states
| Condition | Shows |
|-----------|-------|
| `paySchedule` null | "Tell us when you get paid and we'll show what's due before then." Button **Set up pay schedule** → S14. Small link "Or use the salary calculator" → S12. |
| No bills in window | "No bills due before your next payday." (accent text). Left after bills = available. |
| No transactions since last payday | Available shows $0.00 with hint "Nothing recorded since your last payday." |

---

## S10. Credit Cards

**Purpose:** Watch card debt go down and know when each card is paid off.
**Story:** US-10.

### Layout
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

### Wireframe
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

### Empty states
| Condition | Shows |
|-----------|-------|
| No cards | "Track your credit cards here and watch the balance go down each month." Button **Add a card**. |
| No events yet (card just added) | History: "No interest or payments yet. The first update is on Nov 25." |

---

## S11. Add / Edit Card (dialog)

**Purpose:** Add or change a card and its monthly payment.
**Story:** US-10 (and Q2: creates the payment bill).

### Elements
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

### Error states
| Condition | Message |
|-----------|---------|
| Name empty | "Give the card a name." |
| Balance invalid | "Enter $0 or more." |
| APR invalid | "Enter a rate between 0% and 100%." |
| Payment invalid | "Enter a payment greater than $0." |
| Payment ≤ interest | Not blocking. Preview shows the warning from S10. |

---

## S12. Salary Calculator

**Purpose:** Turn gross salary into take-home pay per paycheck.
**Story:** US-9 (and Q3: create/update the paycheck).

### Layout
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

### Wireframe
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

### Empty / error states
| Condition | Shows |
|-----------|-------|
| Never saved (`salary` null) | Inputs blank except defaults (Every 2 weeks, One total %). Result card: "Enter your yearly salary to see your take-home pay." Buttons disabled. |
| Salary invalid | "Enter your yearly salary, like 52,000." |
| A % outside 0–100 | "Enter a percent between 0 and 100." |
| Total deductions ≥ 100% | "Deductions add up to 100% or more, so there'd be nothing left. Check the numbers." Result shows "—". |
| Itemized with no rows | "Add at least one deduction, or switch to One total %." |

---

## S13. Categories

**Purpose:** Add, rename, and delete categories.
**Story:** US-2.

### Layout
1. Title "Categories" + button **+ Add category**.
2. Two sections: **Spending** (expense kind) and **Income**. Each row: name · "12 transactions" (muted) · **Rename** · **Delete** (icon buttons with labels on desktop).
3. **Add category** inline form at the top: "Name" text (max 40) · "Type" toggle **Spending** · **Income** · **Add**.
4. **Rename** turns the row into an inline text field with **Save** · **Cancel**.
5. **Delete:**
   - Unused category: confirm dialog "Delete Gas?" → **Delete**.
   - Used category (has transactions, recurring items, or budgets): dialog "**Gas** is used by 12 transactions and 1 bill. Move them to another category first." Select "Move to" (same-kind categories only) → **Move and delete**. (US-2)

### Wireframe
```
┌─────────────────────────────────┐
│ Categories       [+ Add category]
├─────────────────────────────────┤
│ Spending                        │
│ Groceries   24 tx  [Rename][Delete]
│ Gas          6 tx  [Rename][Delete]
├─────────────────────────────────┤
│ Income                          │
│ Income      12 tx  [Rename][Delete]
└─────────────────────────────────┘

┌ Delete Gas? ──────────────────┐
│ Gas is used by 6 transactions │
│ and 1 bill. Move them to:     │
│ [ Rent/Housing ▾ ]            │
│ [Cancel]   [Move and delete]  │
└───────────────────────────────┘
```

### Empty / error states
| Condition | Shows |
|-----------|-------|
| A section has no categories | "No spending categories." / "No income categories." + **Add one** |
| Deleting the last category of a kind that is in use | "Gas is the only spending category. Add another one first so its transactions have somewhere to go." Only **Cancel** + **Add category**. |
| Name empty | "Enter a name." |
| Name taken (case-insensitive) | "You already have a category called Groceries." |
| Name > 40 | Prevented by `maxlength`. |

---

## S14. Settings & Backup

**Purpose:** Set the pay schedule and protect data.
**Stories:** US-8 (pay schedule); backup per Decision A.

### Layout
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

### Wireframe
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

### Empty / error states
| Condition | Shows |
|-----------|-------|
| No pay schedule | Fields blank, preview: "Pick how often you're paid to see your next paydays." |
| Payday date empty | "Pick a payday you know, like your last one." |
| Restore: not valid JSON / wrong shape | "That file isn't a Budget Tracker backup. Nothing was changed." |
| Restore: from a newer version | "This backup is from a newer version of Budget Tracker and can't be opened here. Nothing was changed." |
| Download fails | "Couldn't create the backup file. Try again." |

---

## Story coverage check

| Must-have | Reached from | Screens |
|-----------|--------------|---------|
| US-1 Quick entry (add/edit/delete) | `+` button on every screen; tap any transaction | S2, S3 |
| US-2 Categories | S4 footer, S14, inline "+ New category" in S2 | S13, S2 |
| US-3 Budget per category | Home budgets card; nav | S4, S1 |
| US-4 Monthly totals | Home; Transactions summary | S1, S3 |
| US-5 Spending chart | Home | S1 |
| US-6 This vs last month | Home compare card; nav | S5, S1 |
| US-7 Recurring auto/manual | Home "Due soon"; nav "Bills" | S6, S7, S8, S1 |
| US-8 Payday window | Home payday card; nav | S9, S14, S1 |
| US-9 Salary calculator | nav "More → Salary"; empty states on S1, S6, S9 | S12 |
| US-10 Card debt | Home debt card; nav | S10, S11 |

All 14 screens/dialogs have an empty state defined.

---

## Decisions for you to confirm

**A. Backup (export/import) in v1?** The schema left this to stage 03. I put it in S14 because the spec warns localStorage can be wiped and it's small (one download button, one file picker). If you'd rather keep v1 to Must-haves only, S14 loses the Backup card and becomes "Pay schedule" only.
-I want to incorporate export/import functionality

**B. "Almost there" threshold.** The style guide has a "near budget" warning color, but no rule for when it applies. I used **90% or more of the budget spent**.
-This is fine.

**C. Chart type.** Spending by category is a **donut** with a legend list (amount + share). A horizontal bar list is easier to read and to draw; say so if you'd prefer bars.
I prefer bars

**D. Budget editing only on the current month.** The schema writes budgets into the current month's record, so on past/future months the budget Edit buttons are hidden. OK? That is fine generally, but there should be an option to override this to allow fixes if there is an error in the previous month.

**E. Undo on delete.** The delete toast offers **Undo** for 4 seconds (on top of the confirm dialog). Drop it if you want stage 04 smaller.
This is a good idea, keep it.

**F. S6 shows the next 4 weeks instead of Bills/Income tabs.** _(CR-1, 2026-11-23; answers from the human, same day)_
- Weeks run **Sunday–Saturday**. The default window starts on the Sunday of the current week.
- `‹ ›` move 1 week and `« »` move 4 weeks. **This period** resets the window. Going back stops at the week of the first transaction linked to a recurring item. Going forward has no limit.
- Overdue manual items appear **both** in a top "Overdue" group (including ones from before the window) and in their own week. Each is counted once in the totals.
- Totals: one **period** line plus In/Out/Net on **each week**.
- Desktop: one date-sorted list on the left, and a summary column on the right (period totals, explainer, Stopped). _(Layout replaced by Decision H.)_
- Replaces the Bills/Income tabs and the "Needs attention" box. S7, S8, S1 "Due soon", and S9 Payday are unchanged. There is no schema change.

**G. Bills & Income comes right after Home in the nav.** _(Human, 2026-11-23)_ Mobile tab bar: Home · Bills · Transactions · Budgets · More. Desktop sidebar: Home · Bills & Income · Transactions · Budgets · Compare · Payday · Credit Cards · Salary · Categories · Settings & Backup. Screen numbers (S1–S14) are unchanged.

**H. S6 week cards laid out horizontally.** _(Human, 2026-11-24; chosen from the three mockups at https://claude.ai/artifact/2DDmSUKyUwR2fbTNNM67ic, Option 2)_
- Each of the 4 weeks is a **week card**, and the cards run side by side horizontally instead of stacking as one vertical list.
- **Mobile:** the cards form a swipeable carousel (about 85% card width with the next card peeking in, snap scrolling, a 4-dot pager). It opens on the current week. The navigation row (`‹ › « »`, This period) is unchanged.
- **Desktop:** 4 card columns at 1024px and up, 2×2 between 700 and 1023px. F's right-hand summary column is removed: period totals move into the toolbar next to the navigation row, and the explainer and Stopped (n) move to a footer row.
- Unchanged from F: the period, rows, statuses, Mark paid rule, totals math, the Overdue group, empty-state wording, S7/S8/S1/S9, and the schema.

**I. S6 gets a 4 weeks / Month toggle.** _(CR-2, 2026-11-24; answers from the human, same day)_
- **Toggle:** a segmented switch `[ 4 weeks | Month ]` above the navigation row: a full-width row under the title on mobile, and at the left of the toolbar on desktop.
- **Month navigation:** a `‹ November 2026 ›` switcher that opens on the current month, with a **This month** link. It uses the same back limit as the 4-week view and has no forward limit. _(The human chose this over a fixed current-month view.)_
- **Layout:** **one date-sorted list** with date headers, chosen over week cards and a calendar grid. Mobile uses two-line rows and desktop uses a table. A "Today" marker appears in the current month.
- **Edge days:** days from the previous or next month never appear.
- **Totals:** one month line (`Income · Bills · Net`). Per-week totals don't apply to a list.
- **Default and memory:** S6 opens on **4 weeks**. The choice is kept for the session only. No schema change.
- **Overdue group:** the same rule as F. It shows when the shown month contains today, and it includes overdue items from earlier months. _(Not asked separately. Applied as CR-2 proposed.)_
- **Defaults I chose, for you to confirm:** (1) S6's month is its own and is not shared with the Home/Transactions/Budgets month switcher, so it always opens on the current month. (2) Each view remembers its own position when you toggle between them. (3) The "Today" marker in the list.
- Unchanged: the 4-week view (F, H), rows, statuses, Mark paid rule, S7, S8, S1 "Due soon", S9 Payday, and the schema.

**J. S6 gets a third view, Pay period.** _(CR-3, 2026-11-24; answers from the human, same day)_
- **Toggle:** `[ 4 weeks | Month | Pay period ]`. It still opens on **4 weeks** and is kept for the session only.
- **Boundaries:** paydays come from `settings.paySchedule` (S9/S14). A card runs from a payday through the day before the next one, the same as S9, so a bill due on a payday goes with that payday's card.
- **No pay schedule:** the option stays and shows a setup prompt (→ S14, with a link to S12), matching S9's empty state.
- **How many:** 4 pay periods, starting with the one that contains today.
- **Card heading and totals:** `Paid Fri Nov 27` / `Nov 27 – Dec 10`, then `In · Out` and **Left after bills**. The paycheck stays a normal row at the top of the card.
- **Defaults I chose, accepted by the human 2026-11-24** (CR-3 questions 5, 7, 8 and 9, plus two new points):
  1. `‹ ›` move 1 pay period and `« »` move 4. **This period** returns to the default. The back limit follows the same rule as F and I, and there is no forward limit.
  2. The Overdue group uses the same rule as F and I.
  3. Mobile uses the same swipe carousel and 4-dot pager as H. Desktop uses 4 columns, or 2×2 between 700 and 1023px.
  4. The view is remembered for the session only and opens on 4 weeks after a reload (CR-3 Q9).
  5. **New: the current card has a note linking to S9.** The card's "Left after bills" is paycheck minus recurring bills. S9's figure also subtracts everyday spending (sample: $1,386.51 on the card vs $974.01 on S9). The note "Paycheck minus bills, before everyday spending. See Payday" explains the gap. Alternatively, the card label could be renamed (e.g. "After bills").
  6. **New:** if the pay schedule changes in S14, the view goes back to the current pay period.
- Unchanged: the 4 weeks and Month views, rows, statuses, Mark paid rule, S7, S8, S1 "Due soon", S9 Payday, and the schema.

**K. S6 shows one-time income rows; settled rows open the transaction editor.** _(CR-4, 2026-11-27; human confirmed Q1 and Q4, 2026-11-27)_
- **One-time income:** any `Transaction` with `type: "income"` and `recurringId: null` whose `date` falls in the window appears as a row in all three S6 views. One-time expense transactions are not shown (they belong in S3 Transactions).
- **Row label and tag:** the transaction's `note` if set, otherwise the category name. Status tag: muted **One-time** (same style as `Auto-added`). Amount in `--income` color with `+` sign. The row is sorted with income rows on its date.
- **Totals:** one-time income rows are included in the period/month/card totals (Income · Bills · Net and In · Out · Left after bills), the same as any other income row.
- **Tap behavior change:** tapping a **settled** row (status `Auto-added`, `Paid`, `Received`, or `One-time`) now opens **S2** (the transaction editor) for that specific transaction, not S7. Tapping an **unsettled** row (status `Upcoming` or `Overdue`) still opens **S7**. This applies to all three views.
- **Link back to S7 from S2:** when S2 opens from a settled recurring row, the existing "Link info" line is updated: the item name becomes a link that opens S7 (e.g. `"Auto-added from [Rent →] (due Nov 1)."`). One-time rows show no link info (there is no recurring item).
- **Overdue group:** one-time transactions cannot be overdue and are never shown there.
- **Back limit and schema:** unchanged.
- Unchanged: the 4 weeks, Month, and Pay period layouts; S7, S8, S9 Payday, S1 Due soon, all other screens; the schema.
