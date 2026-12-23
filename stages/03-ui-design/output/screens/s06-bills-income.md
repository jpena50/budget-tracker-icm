# S6. Bills & Income (recurring)

**Purpose:** See every bill and paycheck on one page, by week (next 4 weeks), by month, or by pay period. Settle manual items and manage what repeats.
**Stories:** US-7, US-8 (bills feed the payday window).
**Redesigned by Decision F (CR-1, 2026-11-23); laid out as horizontal week cards by Decision H (2026-11-24); given a 4 weeks / Month toggle by Decision I (CR-2, 2026-11-24); given a third view, Pay period, by Decision J (CR-3, 2026-11-24).** The v1 tabbed version is kept in `_archive/screens-v1.md`, the vertical-list version of F is in `_archive/screens-v2.md`, the version before the toggle is in `_archive/screens-v3.md`, and the two-view version is in `_archive/screens-v4.md`. Decision H changes only the layout. The period, rows, statuses, totals and navigation rules below are unchanged from F. The **Month view** (Decision I) and the **Pay period view** (Decision J) are in `s06-bills-income-views.md`, and both reuse the same row, status and Overdue rules.

## View toggle (Decisions I and J)
- A three-option segmented switch `[ 4 weeks | Month | Pay period ]` sits **above the navigation row** on every screen size: a full-width row under the title on mobile (three equal segments, about 110px each on a 375px phone), and at the left of the toolbar on desktop.
- Built as three buttons in a group (aria-label "View"), with `aria-pressed` on the selected one. The selected option has an accent fill with white text, and the others have an accent outline. Each is at least 44px tall.
- **4 weeks** (default) shows the week-card view below. **Month** shows the Month view. **Pay period** shows the Pay period view.
- The choice is kept **for the session only**, and S6 opens on **4 weeks** after a reload. No schema change.
- Each view keeps its own position: switching to another view and back returns to the same window, month, or set of pay periods.

## The period
- A **period** is 4 calendar weeks, **Sunday to Saturday**. By default it starts on the Sunday of the current week. With today = Mon Nov 23, 2026, the period is **Sun Nov 22 – Sat Dec 19**.
- **Navigation row:** `«  ‹   Nov 22 – Dec 19   ›  »`
  - `‹` `›` move the window **1 week** (aria-label "Back 1 week" / "Forward 1 week").
  - `«` `»` move the window **4 weeks** (aria-label "Back 4 weeks" / "Forward 4 weeks").
  - **This period** button: shown only when the window does not start on the current week's Sunday. It jumps back to the default.
- **Back limit:** the window can't start earlier than the Sunday of the week holding the **earliest transaction linked to a recurring item** (`recurringId` not null). If there is no such transaction, the limit is the current week. At the limit, `‹` and `«` are disabled. If `«` would go past the limit, it stops at the limit.
- **Forward:** no limit.
- The selected window is kept for the session (like the month switcher) and resets to the default on reload.

## What rows appear (one row per occurrence)
Recurring rows are grouped by the occurrence's **due date** (`occurrenceDate`), not the date it was paid. One-time income rows are sorted by their transaction `date`.
1. **Settled recurring occurrences:** every transaction with a `recurringId` whose `occurrenceDate` falls in the window. These include stopped items, so the past stays accurate. The row shows the **transaction's actual amount**.
2. **Unsettled recurring occurrences:** for each **active** item, every schedule date from its `nextDueDate` onward that falls in the window. The row shows the item's **current amount**, except for card payments (see below). A weekly or bi-weekly item gets one row per date.
3. Past occurrences with no transaction and dated before the item's `nextDueDate` are **not shown**. Examples: an auto-added transaction the user deleted, or dates before the item existed. Past weeks show only what actually happened.
4. **One-time income transactions:** any `Transaction` with `type: "income"` and `recurringId: null` whose `date` falls in the window. These rows are always settled; no "unsettled" state applies. The row shows the transaction's actual amount. Applies to all three views (4 weeks, Month, Pay period). One-time expense transactions are not shown (they belong in S3 Transactions).

**Card payments are capped at what the card owes** _(Decision N; applies to all three views and the Overdue group)_. An unsettled card payment shows the smaller of the monthly payment and what the card will owe on that date: the balance plus interest up to then, minus any earlier unpaid payments. This is the same amount S9 Payday shows. Once the card would be paid off, later payments are **not shown**. It assumes no new charges on the card. Updating the balance in S10 updates the rows.

Example: Main Card owes $30.00 at 24.99%, and the payment is $100.00 a month. The next payment shows −$30.62, and there are no payment rows after it.

## Row status (exactly one per row)
| Status | When | Shown as |
|--------|------|----------|
| **Paid** / **Received** | A transaction with `source "marked-paid"` is linked | Tag `Paid` / `Received` (accent outline). If the paid date differs from the due date, muted "Paid Nov 26" / "Received Nov 28". Row text muted. |
| **Auto-added** | A transaction with `source "auto"` is linked | Tag `Auto-added` (muted). Row text muted. |
| **Upcoming** | Unsettled, due date ≥ today | Muted "Automatic · Upcoming" or "Manual · Upcoming". Upcoming automatic items due today don't exist, because catch-up posts them. |
| **Overdue** | Unsettled **manual** occurrence, due date < today | Tag `Overdue` (warning color + text) |
| **One-time** | A one-time income transaction (`recurringId: null`) | Tag `One-time` (muted, same style as `Auto-added`). Row text muted. |

**Mark paid / Mark received** (→ S8) appears **only on the earliest unsettled occurrence** of each manual item, because S8 always settles the earliest one. For example, if Water is overdue for Nov 18, its Dec 18 row shows "Manual · Upcoming" with no button.

## Row content
`Fri Nov 27   Paycheck   +$1,600.00   [status]   [Mark …]`
- Weekday + date (muted, tabular) · name (bold) · amount with sign and color (income `+` in `--income`, bill `−` in `--expense`) · status · optional button.
- Card payments: muted second line "Payment for **Main Card**" (link → S10). On the unsettled payment that brings the card to $0, it reads "Final payment for **Main Card**" (Decision N). Paycheck created by S12: muted "From salary calculator".
- **Tap behavior:** tapping a row (not its button): **settled** rows (status `Auto-added`, `Paid`, `Received`, or `One-time`) open **S2** (the transaction editor) for that specific transaction. **Unsettled** rows (status `Upcoming` or `Overdue`) open **S7** for that recurring item. A transaction-backed row from a stopped item opens S2. One-time income rows always open S2.

## Totals
- **Period line** under the navigation row: `Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51`.
- **Week totals:** `In +$1,600.00 · Out −$100.00 · Net +$1,500.00`, shown under the heading of each week card (see Week cards).
- Sums use the **row amounts**: actual amounts for settled rows, expected amounts for unsettled rows. Net = In − Out. A negative net uses `--expense` color with a `−` sign. Wording stays neutral, with no blame.
- An overdue occurrence **inside** the window counts once, in its own week and in the period total. An overdue occurrence **before** the window shows only in the Overdue group and is **not** in the period total.

## Week cards (Decision H)
Each of the window's 4 weeks is a **week card** (surface white, 10px radius, soft shadow, 16px padding). The cards sit **side by side horizontally**, oldest on the left.
- **Card heading:** `Week of Nov 22` (bold). On the current week's card, a second line "This week" appears in accent color, and on desktop the card gets a 2px accent outline.
- **Card totals:** `In +$1,600.00 · Out −$100.00` and on the next line `Net +$1,500.00` (13px, tabular). The rules are the same as in Totals above.
- **Rows:** the week's rows stacked inside the card and split by thin dividers. They're sorted by date, then income before bills, then name. Each row has two lines: line 1 is `Wed 25  Main Card  −$100.00`, and line 2 is the status on the left with the optional **Mark paid / Mark received** button on the right. A card-payment or salary-calculator note goes on a third muted line. Row content and tap behavior are the same as in Row content above.
- **Empty week:** the card stays, with its totals at $0.00 and the muted line "Nothing due this week."

## Layout (mobile, under 700px, top to bottom)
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

## Layout (desktop, 700px and up)
One column, full width. It **replaces F's right-hand summary column**.
1. Title row: "Bills & Income" + **+ Add recurring**.
2. **Toolbar row:** the **View toggle**, then the navigation row and **This period**, on the left. The period totals on the right: `Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51`, with Net in bold at 18px.
3. **Overdue** group (same content as on mobile), as a full-width card with one row per item.
4. **Week cards as columns:** CSS grid with 16px gaps, aligned to the top so each card is as tall as its own rows.
   - **1024px and up:** 4 columns, all four weeks side by side.
   - **700–1023px:** 2 columns, with weeks 1–2 on top and 3–4 below. Four columns would be too narrow for row text and buttons.
   - No swiping and no pager on desktop.
5. Footer row: the explainer on the left and **▸ Stopped (n)** on the right.

## Wireframe (mobile)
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

## Wireframe (desktop, 1024px and up)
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

## Empty states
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

## Error states
| Condition | Shows |
|-----------|-------|
| Mark paid opened for an occurrence that's already settled (stale screen) | Handled by S8 ("This is already paid. Nothing to do.") and S6 refreshes. |
| At the back limit | `‹` `«` disabled (not hidden), with tooltip / aria-description "No earlier bills or income recorded." The same applies to `‹` in Month view and to `‹` `«` in Pay period view. |
| Pay schedule changed in S14 while the Pay period view was showing a different window | The periods are recalculated from the new schedule and the view returns to the current pay period. No message is needed. |
