Stage 04 fixed three bugs on 2026-12-23 (`bugs.md` BUG-1 to BUG-3): open tabs no longer overwrite each other, Payday counts only what a card still owes, and damaged backups are refused. No design or schema change.

_Stage 04 output · 2026-11-22, last revised 2026-12-23 · Status: **approved by human 2026-12-23** (bug-fix pass). The Decision K pass was approved 2026-11-27._

## Revision 2026-12-23 (5): Decision N (card payments capped at what's owed)

CR-8. Status: **approved by human 2026-12-23**. No schema change. This closes known gap 2 of the bug-fix revision below.

| File | Change |
|------|--------|
| `js/ledger.js` | Payday's calculation of what a card payment will really be is now also used by Bills & Income, its Overdue group, and "Due soon". It also says which payment is the last one. Payments of $0 are left out. |
| `js/ui-home.js`, `js/ui-recurring.js`, `js/ui-recurring-month.js` | Show that amount, and "Final payment for {card}" in Bills & Income. |
| `tests/card-payment-tests.js` | **New.** 9 tests, run by `run-tests.js`. |

### How it was checked
- **Logic tests:** all 59 pass (50 earlier, 9 new). One checks that the amounts shown match what the app then posts.
- **Browser** (headless Chrome, `file://`, sample data with Main Card owing $30.00, today = 2026-11-22): Home, the 3 Bills & Income views and Payday at 1280px, and Month at 390px. Also Mark paid, which recorded $30.00 and stopped the bill. 0 errors.

### Deviations and known gaps
1. No deviations from the design.
2. As designed, later payments are missing if the card is still being used and its balance isn't updated.

## Revision 2026-12-23 (4): Decision M (fix a past month's budget)

Step 6 of `improvement-plan.md`, CR-7. Status: **approved by human 2026-12-23**. The shape of the data didn't change. The budget rule in `schema.md` was corrected to allow fixes, with the human's approval.

| File | Change |
|------|--------|
| `js/budgets.js` | **New.** Writes budget entries, works out which months a fix reaches, and names them. |
| `js/ui-budgets.js` | "Fix a budget" and Done in the summary card, and the "Change the budget for" choice in the editor. |
| `index.html` | Loads `budgets.js`. |
| `styles.css` | Radio buttons no longer shrink when their label wraps. This applies to every form with radio buttons. |
| `tests/budget-tests.js` | **New.** 10 tests, run by `run-tests.js`. |

### How it was checked
- **Logic tests:** all 50 pass (40 earlier, 10 new).
- **Browser** (headless Chrome, `file://`, sample data, today = 2026-11-22): Budgets at 1280px and 390px. Both choices, removing and adding a budget, the bad-amount error, an unchanged save, Done, changing month, leaving the screen, the + form on top, a future month, a refresh, and the corrected amount on Home. 0 errors.

### Also fixed, because the new editor shares the code
1. After Save or Remove budget, the editor stayed open even though the change was saved. It now closes.
2. An editor left open on the current month stayed open when you switched to another month, but still saved to the current month. It now closes when the month changes.

### Deviations and known gaps
None from the design. Fixing a month has no Undo, as designed.

## Revision 2026-12-23 (3): Decision L (bar chart on Home)

Step 5 of `improvement-plan.md`, CR-6. Status: **approved by human 2026-12-23**. No schema change. This replaces the v1 chart described in deviation 9 at the end of this log.

| File | Change |
|------|--------|
| `js/charts.js` | The donut, legend, tooltip and "Other" grouping are replaced by `spendingBars` and `emptyBars` (still hand-drawn SVG). |
| `js/ui-home.js` | The "Where money went" card uses them. |
| `styles.css` | Bar styles replace the donut and legend styles. The 8 category colors are removed, since nothing else used them. |

### How it was checked
- **Logic tests:** all 40 pass. None were added, because the numbers behind the chart didn't change.
- **Browser** (headless Chrome, `file://`, today = 2026-11-22): Home with sample data at 1280px and 390px. At 390px, also a month with 11 categories, a $12,345.67 amount and a very long name, and a month with no spending. Bar lengths match the amounts, nothing overflows, and there were 0 errors.
- Only Home was opened. No other screen uses the chart code or its styles.

### Deviations and known gaps
1. A bar is never shorter than 2px, so a tiny amount next to a very large one is drawn slightly too long.
2. A share under 0.5% shows as "0%", as it did before.

## Revision 2026-12-23 (2): tests for the v1 logic checks

Step 4 of `improvement-plan.md`. Status: **approved by human 2026-12-23**. Only tests were added. The app's code didn't change.

- `app/tests/schema-tests.js` (**new**): 28 tests of the rules and worked numbers in `schema.md`. `run-tests.js` runs them with the 12 bug tests, 40 in total. All pass.
- The v1 log says 25 checks but names only some of them. All the named ones are covered. The rest were written from `schema.md`, so they may not match the lost scripts one for one.
- The tests were also run on copies of the app with mistakes added on purpose, to confirm they fail when the math is wrong.
- **Not covered:** the screens, and the Bills & Income week, month and pay period math from the later revisions below.

## Revision 2026-12-23: bug fixes (BUG-1 to BUG-3)

| File | Change |
|------|--------|
| `js/storage.js` | BUG-1: every save first picks up what another tab saved, then applies the change to that. A change that fails (e.g. the item was deleted in another tab) saves nothing and shows a message. BUG-3: restoring a backup checks bills, cards, card history, budgets, pay schedule and salary. |
| `js/app.js` | BUG-1: the screen updates when another tab saves, or when you return to the tab. |
| `js/ui-common.js` | BUG-1: Undo is refused if anything else was saved after the delete, because it restores the whole document. |
| `js/ledger.js`, `js/ui-payday.js` | BUG-2: a card payment is capped at the balance plus interest due by then, minus earlier unpaid payments. A payment that would be $0 isn't listed. |
| `tests/run-tests.js` | **New.** 12 logic tests. Run `node app/tests/run-tests.js` from the project folder. The app itself still needs no install or build. |

### How it was checked
- **Logic tests:** 7 of the 12 failed before the fixes. All 12 pass now.
- **Browser** (headless Chrome, `file://`, sample data, 1400px): all 11 screens and the 3 Bills & Income views open. Adding through the form, Undo, and refusing a damaged backup work. 0 errors. The second tab was simulated by writing to localStorage directly. Phone width wasn't checked, and no layout changed.

### Deviations and known gaps
1. **New messages, not in screens.md:** "This backup is damaged and can't be restored. Nothing was changed.", "Couldn't undo. Something else was saved since.", and "Your last change wasn't saved. The item may have been changed or deleted in another tab."
2. **Bills & Income and Home's "Due soon" still show the full card payment**, as screens.md says ("the item's current amount"). So they can differ from Payday when a card is almost paid off. Changing that needs a design decision.
3. **Editing the same item in two tabs:** the last save wins for that item.
4. **An open inline edit** (e.g. a budget amount being typed) is reset if another tab saves at that moment.
5. The stricter backup check runs on restore only, not on load, so it can't lock anyone out of existing data.

## Revision 2026-11-27: Decision K (S6 one-time income, settled rows open S2)

**Why:** `screens.md` was revised and approved on 2026-11-27 for CR-4 (Decision K). There was no `bugs.md` and no schema change.

| File | Change |
|------|--------|
| `js/ledger.js` | `occurrencesBetween` also returns one-time income (`type: "income"`, `recurringId: null`) by its transaction `date`, with status `onetime`, `item: null`, and a row `name` (the note, or the category name). Every row now has `name`, and same-day sorting uses it. One-time expenses are left out. Totals pick these rows up automatically. |
| `js/ui-recurring.js` | `One-time` status tag (muted, same style as `Auto-added`). `rowProps`: settled rows (`Auto-added`, `Paid`, `Received`, `One-time`) go to `#/tx/{id}` (S2); unsettled rows still go to `#/recurring/{id}` (S7). Rows show `row.name`. `noteLines` returns nothing for a one-time row. |
| `js/ui-recurring-month.js` | Month rows show `row.name` (the 4 weeks and Pay period views share `weekRow`, so they pick it up too). |
| `js/ui-transaction-form.js` | S2's link info: the item name is now a link, `Rent →`, that opens S7. One-time transactions have no link info. If the recurring item was deleted, the line still reads "a recurring item", without a link. |

### How it was checked (headless Chrome, `file://`, sample data plus one no-note $25 income and one $9.99 expense on Nov 20, today = Fri 2026-11-27)
- **Ledger:** October has exactly one one-time row, "Sold old bike" +$80.00 on Oct 12. A one-time income with no note is labeled with its category ("Income"). The one-time expense never appears. Rows stay date-sorted. Adding the $25 income raises the totals by exactly $25 and leaves Bills unchanged. The Overdue list doesn't change.
- **Month view, October:** "Sold old bike" shows the One-time tag and the muted text, with `+$80.00` in the income color. It sits on Mon Oct 12 above Electric (income first). The month line is Income +$4,880.00 · Bills −$1,471.86 · Net +$3,408.14. That Income matches October's ledger total, which the bike was missing from before.
- **Tap behavior:** the one-time row opens S2 for `tx_0040`, with no link info. Closing it returns to S6. The Auto-added Rent row opens S2 with "Auto-added from **Rent →** (due Oct 1)." The link opens S7 (`#/recurring/rec_rent`) and leaves only one dialog open. An unsettled row (Water) still opens S7.
- **Other views:** 4 weeks (starting Oct 11) shows "Sold old bike" and tapping it opens S2. Pay period (Nov 13 card) includes the Nov 20 one-time row: In +$1,625.00 · Out −$213.49 · Left after bills +$1,411.51.
- Data was in localStorage after the save. **0 errors, 0 `console.error`.** Screenshot checked at 1280px (Month view, October).

### Deviations and interpretations (Decision K)
1. **Row label when the note is empty:** the category name, as designed. If the category was deleted, it uses the existing category-name fallback.
2. **The back limit is unchanged** (as Decision K says), so it still comes from recurring transactions only. One-time income dated before the earliest recurring transaction can't be reached in S6. It's still in S3. In the sample data this never happens.
3. **The S2 → S7 link closes S2 without asking**, even if you've typed changes. This is how the hash router already treats a route change while a dialog is open. Save first if you want to keep the edits.
4. **Screen reader label:** settled rows read "Edit transaction: {name}" and unsettled rows read "Edit {name}", so the two tap targets are told apart.
5. **Testing tool changed:** gjs and Firefox are no longer on this machine, so this pass used headless Chrome. The 390px screenshot was not usable because headless Chrome draws narrow windows wider than asked. The mobile layout is unchanged because no CSS changed.

## Revision 2026-11-24 (3): Decision J (S6 Pay period view)

**Why:** `screens.md` was revised and approved on 2026-11-24 for CR-3 (Decision J). There was no `bugs.md` and no schema change. The view choice and the shown pay periods are kept for the session only, in app state.

| File | Change |
|------|--------|
| `js/ledger.js` | `payPeriodStart` (the payday on or before a date), `payPeriods` (n periods `[payday, next payday − 1]`, S9's window rule), `recurringBackLimitPay` (the pay period holding the earliest linked transaction's due date, never later than the current one). |
| `js/ui-recurring.js` | Toggle now has `[ 4 weeks \| Month \| Pay period ]`. The week carousel takes its own labels, region name, hint, and position callback, so the Pay period view can reuse it. Week rows can show full dates (`Tue Dec 1`). Both are exposed on `BT.s6`. |
| `js/ui-recurring-pay.js` | **New.** Pay period view: `« ‹ Nov 13 – Jan 7 › »` (1 / 4 pay periods), **This period**, back limit, totals line, Overdue group, 4 pay period cards (`Paid Fri Nov 13`, range with "· This period", In/Out, **Left after bills**, the "See Payday" note on the current card only), "Nothing due this pay period.", the whole-window empty state, and the no-schedule card (**Set up pay schedule** → Settings, "Or use the salary calculator"). |
| `index.html` | Script tag for `ui-recurring-pay.js` (after `ui-recurring-month.js`). |
| `styles.css` | Pay card range line, accent "This period", Payday note. The toggle's mobile padding is tighter so three segments fit (119px each at 390px). |

### How it was checked (headless Firefox, `file://`, sample data, today = Tue 2026-11-24)
- **Default:** Nov 13 – Jan 7, cards Nov 13–26 (current), Nov 27–Dec 10, Dec 11–24, Dec 25–Jan 7. The current card matches S9's window (last payday Nov 13, next Nov 27). Totals Income +$6,400.00 · Bills −$2,773.97 · Net +$3,626.03. Current card: In +$1,600.00 · Out −$213.49 · Left after bills +$1,386.51. The overdue Water (Nov 18) is in the Overdue group and in its card, counted once. Mark paid shows on Water, Main Card payment (Nov 25) and Electric (Dec 12) only.
- **Navigation:** `›` → Nov 27 – Jan 21, `»` → Jan 22 – Mar 18, **This period** returns. Back limit is Fri Aug 21 (holds Rent Sep 1, the earliest linked transaction); there `‹ «` are disabled with "No earlier bills or income recorded."
- **View memory:** 4 weeks (moved to Nov 29 – Dec 26), Month and Pay period (moved to Sep 4 – Oct 29) each keep their own position after switching around.
- **Schedule change (S14):** changing the schedule while the view was moved forward returns it to the current pay period. Semi-monthly 1st/15th → Nov 15–30, Dec 1–14, …; monthly on the 31st → Oct 31, Nov 30, Dec 31, Jan 31 (end-of-month rule); weekly → 7-day cards (a payless week shows In $0.00 and a negative Left after bills).
- **Empty states:** no schedule → the set-up card, footer kept. All stopped with no linked transactions → "Nothing due Nov 13 – Jan 7.", $0.00 totals, `‹ «` disabled.
- **Mobile (390px):** toggle full width, 44px tall; region "Pay periods", dots labeled "Pay period Nov 13 – Nov 26" etc., hint "Swipe for more pay periods"; a dot scrolls to its card. Tapping a row opens S7; "See Payday" links to `#/payday`.
- **0 errors, 0 `console.error`.** Screenshots checked at 390px and 1280px.

### Deviations and interpretations (Decision J)
1. **"Schedule changed" is detected by comparing the schedule** stored with the shown window to the current one, so any edit in S14 (or a restored backup) resets the view. No message is shown, as the design says.
2. **The current card's paycheck row can come after bills**: rows sort by date, so when the pay schedule and the paycheck item disagree (e.g. semi-monthly schedule, bi-weekly paycheck item), the paycheck sits on its own date. With matching schedules it's first, as designed.
3. **Card date lines always show the month** (`Fri Nov 13`), as the design asks, so on narrow desktop columns the date sometimes sits on its own line above the name. This is the same wrapping rule as the week cards.
4. **Leaving S6 and returning keeps the chosen view** (Pay period) for the session, as with Month. A reload opens on 4 weeks.

## Revision 2026-11-24 (2): Decision I (S6 4 weeks / Month toggle)

**Why:** `screens.md` was revised and approved on 2026-11-24 for CR-2 (Decision I). There was no `bugs.md` and no schema change. The view choice and the shown month are kept for the session only, in app state.

| File | Change |
|------|--------|
| `js/ledger.js` | `earliestLinkedOccurrence` (shared by both back limits) and `recurringBackLimitMonth`: the month of the earliest linked transaction's due date, never later than the current month. |
| `js/ui-recurring.js` | View toggle (a group labeled "View", `aria-pressed`, 4 weeks by default). Row helpers shared with the new file: `canMark`, `noteLines`, `rowProps` (week rows unchanged). Exposed as `BT.s6`. In Month view it hands off to `BT.s6.monthView`. |
| `js/ui-recurring-month.js` | **New.** Month view: `‹ November 2026 ›` switcher with S6's own month, **This month**, a back limit (`‹` disabled with "No earlier bills or income recorded."), a month line, the Overdue group (current month only), one date-sorted list with a date header for each day, the today marker, and "Nothing due in {Month}." + **Back to this month**. |
| `index.html` | Script tag for `ui-recurring-month.js` (after `ui-recurring.js`). |
| `styles.css` | Toggle: full width on mobile, left of the toolbar on desktop. Month list: 2–3 line rows on mobile, and on desktop a table with fixed columns (Date · Name · Amount · Status · action) and column headings. |

### How it was checked (headless Firefox, `file://`, sample data, today = Tue 2026-11-24)
- **Toggle:** S6 opens on 4 weeks. Month → back to 4 weeks returns to the same window (moved to Nov 29 – Dec 26 first, still there after the round trip), and the Month view keeps its month (September) too. Leaving S6 and returning keeps the chosen view. Buttons are 44px tall, and the toggle is full width (346px) at 390px.
- **November:** 10 rows from Sun Nov 1 to Fri Nov 27. Month line Income +$3,200.00 · Bills −$1,454.23 · Net +$1,745.77. The overdue Water (Nov 18) is in the Overdue group and in the list, and is counted once. The today marker "Today · Tue Nov 24" sits before Wed Nov 25. Mark paid shows on Water (Nov 18) and Main Card payment (Nov 25).
- **Back limit:** October → September, then `‹` is disabled with the description. No today marker or Overdue group outside the current month.
- **Same-day rows:** Sep 18 shows Paycheck then Water under one date (income first).
- **Future (March 2027):** only Upcoming rows. Electric and Water have no Mark paid, because it goes only on the earliest unsettled occurrence.
- **Tapping a row** opens S7. **Empty** (all stopped, no linked transactions): "Nothing due in November.", $0.00 line, `‹` disabled.
- 4-week view unchanged: Nov 22 – Dec 19, Net +$1,799.52, as in the earlier pass.
- **0 errors, 0 `console.error`.** Screenshots checked at 390px and 1280px for both views.
- **Fixed during testing:** the desktop column headings showed on mobile.

### Deviations and interpretations (Decision I)
1. **Today marker when every row is past:** the design puts it "before the first date on or after today". If the current month has no such date, it goes at the end of the list.
2. **Paid with a different paid date** reads "[Paid] Paid Nov 13", the same status as the week cards.
3. **Month view code is in its own file** (`ui-recurring-month.js`) to keep `ui-recurring.js` small. It uses the same row and status helpers, so both views stay in step.

## Revision 2026-11-24: Decision H (S6 week cards)

**Why:** `screens.md` was revised and approved on 2026-11-24 (Decision H, layout only). There was no `bugs.md` and no schema change. The period, rows, statuses, Mark paid rule, totals math and Overdue group logic (all in `ledger.js`) are untouched.

| File | Change |
|------|--------|
| `js/ui-recurring.js` | The weeks are now a list of **week cards** (`Week of Nov 22`, accent "This week", In/Out then Net at 13px, two-line rows, "Nothing due this week."). On mobile: a carousel region "Weeks in this period" with a 4-dot pager (one button per week, aria-label "Week of …", 44px tap area) and "Swipe for more weeks". It opens on the current week's card, goes back to the first card after `‹ › « »` or **This period**, and keeps its card when the screen redraws after a save (e.g. Mark paid). Keyboard focus moving into a card scrolls that card into view. F's summary card is removed: the period totals are in the toolbar, and the explainer and Stopped (n) are in a footer row. |
| `styles.css` | S6 section rewritten. Under 700px: scroll-snap carousel, cards 85% wide so the next one peeks in, and the page grows to the tallest card. 700–1023px: 2×2 grid. 1024px and up: 4 columns. Desktop: no pager, the current week gets a 2px accent outline, the toolbar shows the totals on the right with Net bold at 18px, and the footer is a row. |

S7, S8, Home "Due soon", Payday and the schema were not touched.

### How it was checked (headless Firefox, `file://`, sample data, today = Tue 2026-11-24)
- **Desktop 1280–1366px:** 4 equal columns, aligned at the top, and the current week outlined. Totals are Income +$3,200.00 · Bills −$1,400.48 · Net +$1,799.52, the same as the 11-23 build. Week totals: Nov 22 Net +$1,500.00, Nov 29 −$1,100.00, Dec 6 +$1,453.01, Dec 13 −$53.49. The Overdue group (Water, Nov 18) is a full-width card. Pager hidden.
- **900px:** 2 columns (Nov 22, Nov 29 on top; Dec 6, Dec 13 below), no pager.
- **390px:** cards 304px wide (≈291px on a 375px phone). Checks that passed:
  - A dot scrolls to its card.
  - Swiping updates the active dot (0 and 3).
  - `›` moves the window and resets to card 1.
  - **This period** resets to card 1.
  - A data change keeps card 2.
  - Leaving and coming back opens on the current week, including when that is card 2 (after moving the window back 1 week).
  - Focusing a row in card 4 scrolls to it.
  - Tapping a row opens S7.
- **Only stopped items:** past settled rows still show in their cards, and Stopped (9) is expanded by default.
- **0 errors, 0 `console.error`** in every run. Screenshots checked at 390, 900 and 1280px.
- **Fixed during testing:** the pager showed on desktop, and in 4 narrow columns names split mid-word ("Re/nt"). Now the amount moves to its own line instead, as in the desktop wireframe.

### Deviations and interpretations (Decision H)
1. **Dates inside a card:** the design's examples disagree ("Wed 25", "Sun 13", but also "Fri Dec 11"). Rule used: show only the day number, and add the month when the date is in a different month from the card's Sunday, e.g. "Tue Dec 1" in Week of Nov 29. The Overdue group keeps full dates ("Wed Nov 18").
2. **Overdue group row layout** keeps the 11-23 row (date · name with tag · amount · Mark paid) on both mobile and desktop. That already matches both wireframes closely, so it wasn't rebuilt.
3. **Carousel position after a save** is kept (e.g. after Mark paid in week 3, you stay on week 3). The design only covered opening the screen and changing the window, and jumping back after every save would be disorienting.
4. **Tall-card gap on mobile:** as the design says, the carousel is as tall as its tallest card. With the sample data, week 3 is tallest, so a blank space shows under a shorter card 1, above the pager. That's working as designed. If it bothers you on the phone, stage 03 could change the rule (for example, the pager above the cards).

### Still open from before
Decision C (bars instead of the donut) and Decision D (past-month budget override) are still as described in the 11-23 open question below.

## Revision 2026-11-23: CR-1 (S6 redesign) and nav order

**Why:** `screens.md` was revised and approved on 2026-11-23 (Decisions F and G). No `bugs.md` existed, and there was no schema change.

| File | Change |
|------|--------|
| `index.html` | Sidebar: Home · Bills & Income · Transactions · Budgets · Compare · … Tab bar: Home · Bills · Transactions · Budgets · More (Decision G) |
| `js/util.js` | `weekStart(date)`: the Sunday of a date's week |
| `js/ledger.js` | `occurrencesBetween` (one row per occurrence in a date window: settled rows from linked transactions, unsettled rows from active items' `nextDueDate` on), `occurrenceTotals`, `recurringBackLimit` |
| `js/ui-recurring.js` | Rewritten for the new S6: `« ‹ Nov 22 – Dec 19 › »` navigation, **This period**, back limit, period totals, Overdue group, four week sections with In/Out/Net, row statuses, Mark paid on the earliest unsettled occurrence only, explainer, Stopped (n). Desktop: two columns with a sticky "This period" summary card |
| `styles.css` | New S6 section at the end (layout, week headings, occurrence rows) |

S7, S8, Home "Due soon", and Payday were not touched, as Decision F says.

### How it was checked
- **Logic (gjs, today = 2026-11-23, sample data):** the default window is Nov 22 – Dec 19. It has 9 rows: Income +$3,200.00 · Bills −$1,400.48 · Net +$1,799.52. Water's Nov 18 overdue is before the window, so it appears only in the Overdue group and is not in the period total (as F says). Its Dec 18 row is "Manual · Upcoming" with no button. The back limit is Sun Aug 30, and that window shows only settled (Auto-added/Paid) rows. A deleted auto-added transaction doesn't come back as a row. No duplicate (item, date) rows. Far-future windows work. All checks pass.
- **Browser (headless Firefox, `file://`):** » moves to Dec 20 – Jan 16, shows **This period**, and hides the Overdue group because today is outside the window. **This period** returns to Nov 22. Stepping back stops at Aug 30 – Sep 26 with ‹ « disabled and the tooltip "No earlier bills or income recorded." Mark paid on the overdue Water (Nov 18) shows "Water marked paid." and removes the Overdue group, and the Dec 18 row gets the button. Tapping a row opens S7. Empty state (no items) and stopped-only data render correctly. Home and Payday are unchanged ($974.01 left after bills). **0 errors, 0 `console.error`.**
- Screenshots checked at 390px and 1280px.

### Deviations and interpretations (S6)
1. **Back limit uses the earliest linked transaction's due date** (`occurrenceDate`), not its paid date. Rows are grouped by due date, so this guarantees the earliest row can be reached. The limit is never later than the current week, even if every linked transaction is in the future.
2. **Only stopped items:** the design says future weeks show "Nothing due this week." When the whole window is empty (for example the default window), the more specific rule "Nothing due Nov 22 – Dec 19." applies instead. Week sections appear whenever the window has at least one row.
3. **A $0.00 total** (for example "In $0.00") is shown in normal text, not green or red.
4. **A row from a stopped card-payment bill** opens S7 in its stopped ("Restart …") state, as the design says. There's still no Restart button for it in the Stopped list, because card bills restart from Credit Cards (unchanged from v1).

### Open question for you (not changed in this pass)
The approved screens.md has your notes under **Decision C** ("I prefer bars") and **Decision D** ("there should be an option to override this to allow fixes ... in the previous month"). The status line says A–E were "accepted as written", and S1/S4 still describe the donut and current-month-only editing. So the v1 build has the donut and no override. If you want bars and/or a past-month budget override, say so. D needs a small design addition in stage 03 first: how the override works and what it writes to the budget history.

## What was built (v1, 2026-11-22)

Open `app/index.html` by double-clicking it. There is no install and no build step.

| File | Responsibility |
|------|----------------|
| `index.html` | Page shell: sidebar (desktop), tab bar + `+` button (mobile), script tags |
| `styles.css` | Style-guide tokens, mobile-first layout (one column under 700px, sidebar + two columns above) |
| `js/util.js` | Money (integer cents), dates (`YYYY-MM-DD`, DST-safe day math), IDs, safe DOM builder |
| `js/storage.js` | The one localStorage key, `commit()` (atomic save + rollback), `schemaVersion`, migrations hook, export/import, validation |
| `js/schedule.js` | Occurrence math for weekly / bi-weekly / semi-monthly / monthly, incl. the 29th–31st rule (Q6) |
| `js/ledger.js` | Read-only questions: totals, spending by category, budgets, compare, payday window, overdue items |
| `js/recurring.js` | Catch-up (auto posting + card interest in date order), Mark paid, card simulation, salary math |
| `js/charts.js` | Hand-drawn SVG donut + legend (S1) |
| `js/ui-common.js` | Month switcher, toast with Undo, dialogs, confirm, form fields, tags |
| `js/ui-*.js` | One file per screen (S6 rewritten 2026-11-23, see above): home, transaction-form, transactions, budgets, compare, recurring, recurring-forms (S7 + S8), payday, cards (S10 + S11), salary, categories, settings |
| `js/app.js` | Load → catch-up → hash router, app-wide banners, midnight re-run |
| `js/sample-data.js` | Copy of `stages/02-data-model/output/sample-data.json` for **Settings → Load sample data** |

## How it was checked

- **Logic tests** (run with `gjs`, because Node isn't installed): 25 checks against the schema's worked numbers with today = 2026-11-22. All pass. They include: Groceries Nov $53.98 left / Oct −$213.26; Oct income $4,880.00, expenses $2,481.64, net $2,398.36; Nov 7 chart categories; Groceries Nov vs Oct −$267.24; payday 11-13 → 11-27, available $1,112.01, still due $138.00, **left after bills $974.01**; Water overdue; salary $2,000.00 → $1,600.00; total debt $2,822.02; spec card example interest $20.00 → balance $920.00; catch-up after 3 months away posts each month once and re-running posts nothing; a 31st bill falls on Feb 28 and returns to Mar 31. Running catch-up on the sample changes nothing.
- **Browser run** (headless Firefox, `file://`): every screen rendered empty and with sample data, every dialog opened (including "doesn't exist" ids), adding an expense through the form, the bad-amount error, Mark paid on Water (left after bills → $961.67 as expected), data present in localStorage after the save, and opening a dialog by hash route. **0 errors, 0 `console.error`.**
- Screenshots checked at 390px (phone) and 1280px (desktop) for Home, Transactions, Budgets, Bills form, Credit Cards, Salary.

## Deviations from the design, and why

1. **Plain `<script>` tags with one `BT` namespace, not ES modules.** Browsers block module scripts on `file://`, and the app must open by double-click.
2. **Sample data is a `.js` copy of `sample-data.json`.** `fetch()` of local files is blocked on `file://`. If the JSON changes, regenerate `js/sample-data.js` from it.
3. **Settings has a "Testing" card** with **Load sample data** (required by this stage) and **Erase everything** (my addition, so you can return to the first-run state while testing). Both ask for confirmation first.
4. **Card payment bills (S7):** the payment **day** is locked too, not only amount and category. Changing it there would split the bill's day from the card's interest day. The note says "Change the amount or day in Credit Cards."
5. **Budgets on a future month:** screens.md only covered past months. Future months show "You can set budgets for the current month. They carry forward to future months." instead of Edit buttons.
6. **Stopped bills → Restart** opens the edit form titled "Restart {name}", with the next due date blank so you pick it (as S6 described). Stopped card-payment bills have no Restart. They restart when the card's balance is edited above $0.
7. **Deleting a category that has budgets:** budgets move to the target category, except for a month where the target already has its own budget. In that case the target's budget is kept. The design didn't cover this clash.
8. **Undo (decision E)** is offered after deleting a transaction, a card, or a category. It restores the data as it was just before the delete.
9. **Chart (decision C):** built as the approved donut. Following the data-viz guidance: each category keeps a fixed color month to month (assigned by category, not by rank), segments have 2px gaps, the legend lists amount and share (so color is never the only signal), and hovering shows a tooltip. Categories beyond 8 fold into "Other". That guidance prefers **ranked horizontal bars** over donuts for comparing close values. Easy to swap if you'd like.

## Known gaps

- Testing was automated plus screenshots. No one has clicked through by hand yet (your step).
- The payday window counts paid bills by `(recurringId, occurrenceDate)`. A bill whose auto-added transaction you deleted is left out of "Bills before payday" entirely (it's neither owed nor paid). This matches the schema's pointer rule.
- Deleting or editing a card-payment transaction does not change the card balance (schema decision 2). Fix it by editing the card's balance.
- The backup's "Last backup" date is stored only in this browser.
- No dark mode (the style guide defines light colors only).
