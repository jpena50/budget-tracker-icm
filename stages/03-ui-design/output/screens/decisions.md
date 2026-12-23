# Design decisions

Design choices and the human's answers to them. Add new ones at the end, under the next free letter.

**A. Backup (export/import) in v1?** The schema left this to stage 03. I put it in S14 because the spec warns localStorage can be wiped and it's small (one download button, one file picker). If you'd rather keep v1 to Must-haves only, S14 loses the Backup card and becomes "Pay schedule" only.
-I want to incorporate export/import functionality

**B. "Almost there" threshold.** The style guide has a "near budget" warning color, but no rule for when it applies. I used **90% or more of the budget spent**.
-This is fine.

**C. Chart type.** Spending by category is a **donut** with a legend list (amount + share). A horizontal bar list is easier to read and to draw; say so if you'd prefer bars.
I prefer bars _(Missed in the first build, which had the donut. Replaced by Decision L.)_

**D. Budget editing only on the current month.** The schema writes budgets into the current month's record, so on past/future months the budget Edit buttons are hidden. OK? That is fine generally, but there should be an option to override this to allow fixes if there is an error in the previous month. _(Missed in the first build. Designed as Decision M.)_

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

**L. Spending by category is a bar chart, not a donut.** _(CR-6, 2026-12-23; the human's answer to Decision C. Defaults accepted by the human 2026-12-23.)_
- One row per category, largest first: name · amount · share, with a horizontal bar under the text. The largest category's bar fills the width, and the others are drawn in proportion to it.
- **Defaults I chose, accepted by the human 2026-12-23:**
  1. All bars are one color (the accent green, like the budget bars). The name is on every row, so a color per category isn't needed.
  2. Every category is listed. The donut grouped any past the first 8 into "Other".
  3. The total in the middle of the donut and the hover tooltip are gone. The total is in the Totals card, and every row already shows its numbers.
  4. The empty state shows three grey bars instead of a grey ring.
- Unchanged: the card's title, link and empty-state text, the numbers, all other screens, and the schema.

**M. A past month's budget can be corrected.** _(CR-7, 2026-12-23; the human's answer to Decision D. The first two points were chosen by the human, and the defaults accepted, 2026-12-23.)_
- **Way in:** past months stay read-only until you tap **Fix a budget for {month}** on S4.
- **Which months change:** the editor asks each time: only that month, or that month and later ones until the category's next budget entry.
- **Budget history:** "only that month" may also add an entry to the following month, holding the budget that month already has. Without it, the fix would carry forward. No amount shown for any other month changes.
- **Defaults I chose, accepted by the human 2026-12-23:**
  1. "Only {month}" is preselected every time, and the second option names the months it will change.
  2. When the next month already has its own entry, the choice is hidden, because both options would do the same thing.
  3. A fix can also add a budget to a past month that had none, or remove one.
  4. Any past month can be fixed, not only the previous one.
  5. The note about past months moves from the bottom of the list into the summary card, so the button is visible without scrolling.
  6. There is no Undo or "corrected" mark. To reverse a fix, fix the month again.
- Unchanged: editing the current month, future months (not editable), the shape of the data (no `schemaVersion` change), and every other screen. Home's budgets card shows corrected amounts for past months without any change to it.

**N. Card payments are capped at what the card owes on every screen.** _(CR-8, 2026-12-23; the human chose the cap and accepted the defaults the same day.)_
- S6 (all three views and the Overdue group) and S1 "Due soon" show the same amount S9 Payday already does: the monthly payment, or what the card will owe on that date if that's less. Totals follow the row amounts.
- S6 doesn't list payments after the card would be paid off.
- **Known limit:** the app doesn't track card purchases, so this assumes no new charges. If the card is still being used, later payments can be missing until its balance is updated in S10.
- **Defaults I chose, accepted by the human 2026-12-23:**
  1. The last payment's note in S6 reads "Final payment for Main Card" instead of "Payment for Main Card". It also shows when the last payment happens to be the full amount. Home and Payday don't get this note.
  2. S8 Mark paid still opens with the regular payment filled in. Its hint already says how much will really be recorded.
- Unchanged: what gets recorded, paid rows, S7, S8, S9, S10, and the schema.
