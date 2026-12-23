Change requests for stage 03. S6 Bills & Income: CR-1 (the 4-week view, designed as Decisions F and H), CR-2 (the 4 weeks / Month toggle, designed as Decision I and built), CR-3 (a third "Pay period" view, designed as Decision J and built), CR-4 (one-time income and settled-row navigation, designed as Decision K and built), and CR-5 (delete or skip a single bill occurrence, cancelled). S1 Home: CR-6 (bar chart, designed as Decision L and built). S4 Budgets: CR-7 (fix a past month's budget, designed as Decision M and built). S6 and S1: CR-8 (cap card payments at what's owed, designed as Decision N and built).

_How a request moves from **requested** to **done** is in `/CONTEXT.md` under "Loops". The older entries below say to archive `screens.md` before changing it. Don't do that any more: git keeps the history. `screens.md` is now an index, and the Decisions are in `output/screens/decisions.md`._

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

---

## CR-4: S6 shows one-time income, and settled rows open the transaction editor

_Written 2026-11-27 during stage 04 review · Requested by the human · Status: **done / implemented**: designed as Decision K, built in stage 04 and approved by the human 2026-11-27_

### Why
Two related gaps surfaced during real use of the Pay period view:

1. **One-time income not visible.** The human added a one-time income transaction (a larger-than-usual paycheck with the difference entered as a separate transaction) and it did not appear in the Pay period view — or in the 4-week or Month views. Those views only show recurring occurrences, so any manual income transaction that has no `recurringId` is invisible in S6.

2. **Editing a row's amount changes all future occurrences.** When the human taps any row in the Pay period view, S7 (the recurring item editor) opens. Editing the amount there changes `amountCents` on the recurring item, which updates the displayed amount for every unsettled future occurrence — not just the one the human wanted to fix. For a row that is already settled (auto-added or marked received), the transaction already has its own stored amount; the human should be taken to the transaction editor so only that one entry changes.

### What the human asked for
- One-time income transactions added from S2 (the Add Transaction form) should appear as rows in S6 — in the 4-week, Month, and Pay period views — when their date falls within the shown window.
- Tapping a **settled** row (status `Auto-added` or `Paid`/`Received`) should open that specific transaction in the transaction editor (S2 edit), not S7. Only tapping an **unsettled** row should continue to open S7.

### What should stay the same
- **Data / schema:** no change. One-time transactions are already `Transaction` objects with `recurringId: null`; no new fields are needed.
- **Unsettled rows:** tapping them still opens S7, as before.
- **Mark paid / Mark received buttons:** unchanged. They only appear on the earliest unsettled manual occurrence.
- **S7, S8, S9 Payday, S1 Due soon, and all other screens:** unchanged.
- **Overdue group:** overdue items come from active manual recurring items only; one-time transactions cannot be overdue and are not shown there.
- **Back limit:** unchanged. It is still driven by the earliest recurring transaction's due date. One-time transactions do not affect it.

### Open questions for stage 03 to settle (ask the human)
1. **Row appearance:** a one-time income row has no recurring item, so it has no schedule description or "From salary calculator" note. The name shown should be the transaction's note (if any) or its category name. Is that the right label, or should there be a visual distinction (e.g. a small "One-time" tag)?
2. **Totals:** one-time income rows are included in the period totals (`Income · Bills · Net`) and in each pay period card's `In · Out · Left after bills`. Is that correct?
3. **Which views:** should one-time income appear in all three S6 views (4 weeks, Month, Pay period), or only in Pay period where the human noticed the gap?
4. **Settled row navigation:** when the human taps a settled recurring row and lands on the transaction editor, is there a way they still need to reach S7 from that row? Or is the recurring item always reachable from S7's list (`#/recurring`)?

### Record as
Decision **K** in screens.md: "S6 shows one-time income rows; settled rows open the transaction editor."

---

## CR-5: Delete a single bill occurrence from S6 without stopping the recurring bill

_Written 2026-11-27 during stage 04 review (Decision K pass) · Requested by the human · Status: **cancelled**: withdrawn by the human 2026-11-27 before stage 03 designed it. No Decision L, no screens.md change, no code change. Kept for the record._

### Why
The human wants to remove one occurrence of a bill from Bills & Income (for example, one month's water bill that won't happen or was entered twice) without deleting or stopping the recurring bill itself. Today the only options on S7 are editing the item for every future date or stopping it.

### What the human asked for
- From S6, delete **one** bill row. The recurring bill keeps going on its schedule, and every other occurrence stays as it is.

### What already works after Decision K (stage 03 should confirm this is enough for settled rows)
- **Settled rows** (`Auto-added`, `Paid`, `Received`) open S2, which already has **Delete**. Deleting that transaction removes the row: a date before the item's `nextDueDate` with no transaction is not shown (Decision F, rule 3), and catch-up does not post it again. The recurring item is untouched.
- So the gap is mainly the **unsettled** rows (`Upcoming`, `Overdue`). They open S7, which can only edit or stop the whole item.

### What should stay the same (unless stage 03 finds a reason not to)
- The recurring item, its amount, and its schedule. Other occurrences, S8 Mark paid, S1, S9 Payday, and the other screens.
- Totals: a removed occurrence no longer counts in S6 totals, Payday "Bills before payday", or Home "Due soon".

### Open questions for stage 03 to settle (ask the human)
1. **Which rows:** only unsettled rows (Upcoming/Overdue), only settled ones, or both? For settled rows, is S2's existing Delete enough, or should there be a delete action directly in S6?
2. **Wording:** "Delete this one", "Skip this one", or "Skip Dec 18"? For a bill that will never happen, "Skip" may be clearer than "Delete", because no transaction exists yet.
3. **Where the action lives:** a button or menu on the row, an action inside S7 (e.g. "Skip only Dec 18" next to Stop), or a choice when the row is tapped ("Edit this bill" / "Skip this date")?
4. **Which dates can be skipped:**
   - **Only the earliest unsettled date** (the same one Mark paid acts on). This needs **no schema change**: skipping just moves `nextDueDate` to the next schedule date, the same way Mark paid does but without creating a transaction.
   - **Any future date** (e.g. skip March while it's still November). This needs a **schema change** (e.g. a list of skipped dates on the recurring item), so stage 02 would have to run first, with a `schemaVersion` bump and a migration.
5. **Automatic bills:** can an upcoming automatic bill be skipped before catch-up posts it? Or does the user just delete the auto-added transaction afterwards (already possible)?
6. **Undo and confirm:** a confirm dialog, or an Undo toast like other deletes (Decision E)?
7. **Showing skipped dates:** hide the skipped row completely, or keep it as a muted "Skipped" row so the gap is visible? Can a skip be undone later (e.g. from S7)?
8. **Income:** does this apply to recurring income rows too (e.g. skip one paycheck)?

### Record as
Decision **L** in screens.md: "A single S6 occurrence can be skipped/deleted without stopping the recurring item." Archive the current approved version to `_archive/screens-v6.md` before writing the new one. If question 4 picks "any future date", run stage 02 (schema) before stage 03.

---

## CR-6: Home's spending chart uses bars instead of a donut

_Written 2026-12-23 for step 5 of `improvement-plan.md` · Requested by the human in Decision C (2026-11-22) · Status: **done**: designed as Decision L, built in stage 04 and approved by the human 2026-12-23_

### Why
The human answered Decision C with "I prefer bars", but the first build had the donut.

### What the human asked for
- Bars instead of the donut for spending by category on Home (S1).

### What should stay the same
- The numbers behind the chart, the schema, and every other card and screen.

### Open questions
None. The choices the request left open are listed as defaults in Decision L.

---

## CR-7: Correct a past month's budget

_Written 2026-12-23 for step 6 of `improvement-plan.md` · Requested by the human in Decision D (2026-11-22) · Status: **done**: designed as Decision M, built in stage 04 and approved by the human 2026-12-23_

### Why
The human answered Decision D with "there should be an option to override this to allow fixes if there is an error in the previous month." The first build left it out, so a wrong budget in a past month can't be corrected.

### What the human asked for
- A way to correct the budget of a past month on Budgets (S4).

### What should stay the same
- Past months are read-only unless you choose to fix one.
- Editing the current month, the shape of the data, and every other screen.

### Questions settled with the human (2026-12-23)
1. **Which months does a fix change?** Choose each time: only that month, or that month and later ones.
2. **How do you start a fix?** A "Fix a budget" link first, then the Edit buttons appear.

### Note for the build
- `stages/02-data-model/output/schema.md` says a budget change is always written to the *current* month's record. Corrected 2026-12-23, with the human's approval, to allow fixes. The fields don't change.

---

## CR-8: Card payments show only what the card owes

_Written 2026-12-23 from the open question in `improvement-plan.md` · Requested by the human · Status: **done**: designed as Decision N, built in stage 04 and approved by the human 2026-12-23_

### Why
When a card owes less than its monthly payment, Payday shows what will really be paid (since the BUG-2 fix), but Bills & Income and Home's "Due soon" still show the full payment. Bills & Income also keeps listing payments after the card would be paid off, so its bills are overstated and Net is too low.

### What the human asked for
- Cap card payments at what's owed on Bills & Income (S6) and Home's "Due soon" (S1), as Payday does.

### What should stay the same
- What gets recorded when a payment posts or is marked paid, rows that are already paid, the schema, and every other screen.

### Questions settled with the human (2026-12-23)
1. **Is it OK that later payments disappear if the card is still being used?** Yes. The human chose the cap after this was explained.
