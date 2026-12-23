# S6. Bills & Income: Month and Pay period views

The other two views of S6. Read `s06-bills-income.md` first: "the 4-week view", "Totals above" and the row rules here refer to that file. It also holds the empty and error states for all three views.

## Month view (Decision I)
Shown when the View toggle is on **Month**. It lists every bill and income for one calendar month as **one date-sorted list**, without week cards.

**The month**
- **Month switcher:** `‹  November 2026  ›`. Arrows step one month (aria-label "Previous month" / "Next month"). It opens on the **current month**. A **This month** link appears when another month is shown and jumps back.
- This month is S6's own. It is **not** shared with the month selected on Home, Transactions, and Budgets, so Month view always opens on the current month. The selected month is kept for the session and resets on reload.
- **Back limit:** the same rule as the 4-week view, by month. You can't go earlier than the month holding the earliest transaction linked to a recurring item. If there is none, the limit is the current month. At the limit `‹` is disabled (not hidden), with the aria-description "No earlier bills or income recorded." **Forward:** no limit.

**Rows, statuses, Mark paid:** the same as the 4-week view (What rows appear, Row status, Row content), with the window set to the 1st through the last day of the month. Rows are grouped by due date, and days outside the month never appear. Tapping a settled row opens S2 and an unsettled row opens S7 (Decision K), and Mark paid / Mark received opens S8.

**Totals:** one **month line** under the switcher: `Income +$3,200.00 · Bills −$1,313.49 · Net +$1,886.51`. The sums and colors follow the same rules as the period line. There are no per-week totals in this view.

**Overdue group:** the same rule as the 4-week view. It appears only when the shown month contains today, and it lists every overdue manual occurrence, including those from before the month. An overdue row inside the month also appears in the list and counts once in the month line. One from an earlier month is not counted.

**The list (one card, surface white)**
- **Date headers:** `Sun, Nov 1` (muted, 14px, semibold), one for each day that has rows. Under each header, rows are sorted income before bills, then by name.
- **Rows on mobile:** two lines, like the week-card rows. Line 1 is the name (bold) with the amount on the right (sign and color). Line 2 is the status on the left with the optional **Mark paid / Mark received** button on the right. A card-payment or salary-calculator note goes on a third muted line. Thin dividers separate the rows.
- **Today marker:** in the current month only, a thin accent line labeled "Today · Mon Nov 23" sits before the first date on or after today. Past rows above it keep their muted settled look.
- **Desktop (700px and up):** one full-width card laid out as a table: **Date** · **Name** · **Amount** (right-aligned) · **Status** · action button. The date shows only on the first row of each day, and the today marker spans the full width. The toolbar row holds the View toggle, the month switcher, and **This month** on the left, with the month line on the right (Net bold, 18px).
- Footer (explainer + **▸ Stopped (n)**) is unchanged from the 4-week view.

## Wireframe (month view, mobile)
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

## Wireframe (month view, desktop)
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

## Pay period view (Decision J)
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

**Rows, statuses, Mark paid:** the same as the 4-week view (What rows appear, Row status, Row content), with the window set to the first day of the first pay period through the last day of the fourth. Rows are grouped by due date. Tapping a settled row opens S2 and an unsettled row opens S7 (Decision K), and Mark paid / Mark received opens S8. Because a pay period can cross a month, row dates always include the month: `Tue Dec 1`.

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

## Wireframe (pay period view, mobile)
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

## Wireframe (pay period view, desktop, 1024px and up)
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
