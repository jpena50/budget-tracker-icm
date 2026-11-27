Change requests for stage 03 on S6 Bills & Income: CR-1 (the 4-week view, designed as Decisions F and H), CR-2 (the 4 weeks / Month toggle, designed as Decision I and built), and CR-3 (a third "Pay period" view, designed as Decision J and built).

## CR-1: S6 Bills & Income shows the next 4 weeks, grouped by week

_Written 2026-11-23 during stage 04 review · Requested by the human · Status: **done**: designed as Decision F (2026-11-23), laid out as week cards by Decision H (2026-11-24)_

### Why
Right now S6 splits bills and income into two tabs, and each item shows only its next date. The human wants to see all bills and income coming up on one page, laid out week by week.

### What stays the same
- **Data:** no schema change. Each occurrence's date comes from the item's schedule. Whether it's paid or received comes from the transaction with the matching `(recurringId, occurrenceDate)`, the same rule S9 Payday uses.
- **S7 Edit recurring and S8 Mark paid are unchanged.** Tapping a row opens S7, and "Mark paid" / "Mark received" opens S8.
- **Other screens:** S1 "Due soon" and S9 Payday are unchanged.

### Requested layout (starting sketch, to be refined)

```
Bills & Income                                   [+ Add recurring]
‹  Nov 23 – Dec 20  ›   [This period]
Income +$4,000.00 · Bills −$2,310.00 · Net +$1,690.00

Overdue (only if any)
  Sat Nov 15  Water        −$12.34   Overdue          [Mark paid]

Week of Nov 23                In +$2,000.00 · Out −$150.00 · Net +$1,850.00
  Thu Nov 27  Paycheck   +$2,000.00  Automatic · Upcoming
  Fri Nov 28  Visa payment −$150.00  Manual · Upcoming   [Mark paid]
Week of Nov 30   …
Week of Dec 7    …
Week of Dec 14   …

▸ Stopped (1)
```

- Income and bills share one list, sorted by date within each week. Each item uses its own sign and color, following the style guide.
- An item that repeats weekly or every two weeks gets one row per date, so the totals match what will actually happen.
- Each row's status is one of:
  - **Received / Paid:** a transaction is linked to that date.
  - **Auto-added:** an automatic item that has posted.
  - **Upcoming:** not due yet.
  - **Overdue:** a manual item past its due date that hasn't been settled.
- Past periods show what was actually paid or received. Future periods show what's expected.
- **Replaces:** the Bills/Income tabs and the separate "Needs attention" box. Overdue items move into the Overdue group above.
- **Kept:** the "Stopped (n)" section and the Automatic/Manual explainer.

### States to design
- **No recurring items at all:** keep the current first-run empty state ("Add rent, bills, and your paycheck once…").
- **A week with nothing due:** "Nothing due this week."
- **A whole period with nothing due:** a short message, plus a button to jump back to the current period.

### Open questions for stage 03 to settle (ask the human)
1. **Start day:** does the view start today, or on the Monday or Sunday of this week? Starting on a weekday makes the weeks line up with a calendar. Starting today puts nothing in the past.
2. **Arrows:** do ‹ › move four weeks at a time or one week at a time? And how far back can you go: to the first transaction, or without limit?
3. **Overdue items:** separate group at the top (as sketched), or only shown inside their own week? This also matters when the overdue date is earlier than the period shown.
4. **Totals:** each week gets its own in/out/net, the whole period gets one total line, or both (as sketched)?
5. **Desktop layout:** one list (as sketched), or Income and Bills side by side within each week?

### Record as
Decision **F** in screens.md: "S6 shows the next 4 weeks instead of Bills/Income tabs." Archive the approved version to `_archive/screens-v1.md` before writing the new one.

---

## CR-2: S6 Bills & Income gets a toggle to a current-month view

_Written 2026-11-24 during stage 04 review · Requested by the human · Status: **done**: designed as Decision I, built in stage 04 and approved by the human 2026-11-24_

### Why
The human likes the 4-week week-card view (Decisions F and H) and wants to keep it. They also want to flip S6 to a view of **the current month only**, to see everything due this calendar month in one place.

### What the human asked for
- A **toggle switch** on S6 that changes between the existing 4-week view and a **month view**.
- The month view shows the **current month only**.
- The 4-week view stays as it is now.

### What should stay the same (unless stage 03 finds a reason not to)
- **Data:** no schema change expected. Month rows come from the same occurrence rules as F: settled rows from linked transactions, and unsettled rows from each active item's schedule from `nextDueDate` on.
- Row content, statuses, the Mark paid rule, tapping a row → S7, and S8 are unchanged.
- S1 "Due soon", S9 Payday, and the other screens are unchanged.

### Open questions for stage 03 to settle (ask the human)
1. **Toggle look and place:** a two-option switch such as `[ 4 weeks | Month ]` in the toolbar next to the navigation row? Where does it go on mobile?
2. **"Current month only":** is the month view fixed to the current month, with no arrows? Or does it get a month switcher (`‹ November 2026 ›`) like Home and Budgets, with the current month as the default?
3. **Month layout:** how is the month shown?
   - week cards for the weeks the month touches (4–6 cards, so partial weeks at the start and end)
   - one date-sorted list for the month
   - a calendar grid
4. **Partial weeks:** if weeks are used, are days from the previous or next month hidden, or shown muted and left out of the totals?
5. **Totals:** a month line (`Income · Bills · Net`), plus per-week totals if weeks are used?
6. **Overdue group:** same rule as F (shown when the view contains today, including overdue items from before the month)?
7. **Remembering the choice:** which view opens by default? Is the choice kept for the session only (like the window), or saved across reloads? Saving it would need a small schema addition in `settings`.
8. **Mobile:** if the month view uses cards, is it the same swipe carousel and pager as H, or a vertical stack?

### Record as
Decision **I** in screens.md: "S6 gets a 4 weeks / Month toggle." Archive the current approved version to `_archive/screens-v3.md` before writing the new one.

---

## CR-3: S6 Bills & Income gets a third view, "Pay period"

_Written 2026-11-24 during stage 04 review · Requested by the human · Status: **done**: designed as Decision J, built in stage 04 and approved by the human 2026-11-24_

### Why
The human wants to see S6 by paycheck as well as by week or month: which bills each paycheck has to cover. Every bill due after one paycheck arrives, up to the next one, is grouped with that paycheck.

### What the human asked for
- The View toggle gets a third option: `[ 4 weeks | Month | Pay period ]`.
- Pay period looks like the **4-week view's week cards** (Decision H). The difference is that each card is **one pay period** instead of one calendar week.
- A pay period runs from one paycheck to the next. Example: paid every other Friday, so a card runs from one payday to the day before the next one. It shows that paycheck and every bill due in that time.

### What should stay the same (unless stage 03 finds a reason not to)
- **Data:** no schema change expected. Paydays come from the existing pay schedule in `settings` (the one S9 Payday uses). Rows follow the same occurrence rules as F and I.
- Row content, statuses, the Mark paid rule, tapping a row → S7, and S8 are unchanged.
- The 4 weeks and Month views stay as they are. S1, S9 Payday, and the other screens are unchanged.

### Open questions for stage 03 to settle (ask the human)
1. **Period boundaries:** does a card run from payday through the day before the next payday (the S9 Payday rule)? Or does a bill due **on** a payday belong to the period that payday starts?
2. **Which paycheck defines the period:** the pay schedule in settings (S9/S12), or a recurring income item chosen by the user? What happens with more than one income item, or with irregular income?
3. **No pay schedule set:** is the option hidden or disabled, or does it show a prompt such as "Set up your paycheck" (→ S12)?
4. **How many cards:** a fixed number (e.g. 4 pay periods like the 4-week view), or as many as fit in a time span? Which card is current when the screen opens?
5. **Navigation:** do `‹ ›` move one pay period at a time? Is there a `« »` jump? Same back limit rule as F and I?
6. **Card heading and totals:** e.g. `Paid Fri Nov 27` / `Nov 27 – Dec 10`, with In / Out / Net. Should Net be framed as "left after bills" like S9 Payday? Should the card show the paycheck amount separately?
7. **Overdue group:** same rule as F and I (shown when the shown periods contain today)?
8. **Mobile:** same swipe carousel and pager as H?
9. **Remembering the choice:** still for the session only, opening on 4 weeks after a reload?

### Record as
Decision **J** in screens.md: "S6 gets a third view, Pay period." Archive the current approved version to `_archive/screens-v4.md` before writing the new one.
