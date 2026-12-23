The first full stage 05 run found 11 bugs (6 medium, 5 low). The core math is right, all 59 logic tests pass, and the 3 earlier bugs stay fixed. The two open questions were answered by the human, and both are fine as built.

_Stage 05 output · 2026-12-23 · Status: **reviewed by human 2026-12-23**_

## How it was tested
- **Logic tests:** `node app/tests/run-tests.js`: 59 passed, 0 failed.
- **Browser:** the real app in headless Chrome over `file://`, with a separate empty profile, so your own data wasn't opened. The date was set to 2026-11-22 to match the sample data, then moved forward for the catch-up checks. No one has clicked through by hand.
- **Phone width (390px):** Home, Bills & Income, Transactions, Compare, Salary and the Add form don't scroll sideways. Only Home was checked by eye. The other screens weren't opened at that width.
- Rows marked _(tests)_ were checked by the logic tests only.

## Questions answered by the human (2026-12-23)
1. **US-3, over budget:** the spec says remaining "shows as a negative amount". The app shows "$12.99 over budget" in red, with no minus sign. **Answer: fine as it is.**
2. **CR-2, Month view:** you asked for "the current month only". The view opens on the current month, but its arrows go to other months. **Answer: fine as it is.**

## User stories

| Story | Criterion | Result |
|---|---|---|
| US-1 | A saved transaction appears in the list and totals | Pass. A mistyped year is a separate problem: BUG-4 |
| US-1 | Amount must be greater than 0, or an error shows | Pass (blank, 0, −5, abc, 5.005, 1e5 refused) |
| US-1 | Date defaults to today, category required, note optional | Pass |
| US-1 | Edit or delete, and totals update | Pass, including Undo |
| US-1 | Still there after reopening | Pass (page reloaded). A very long amount breaks this: BUG-5 |
| US-2 | Default categories | Pass (all 8) |
| US-2 | Add, rename, delete | Pass. Renaming Debt Payment has a side effect: BUG-10 |
| US-2 | A category in use asks where to move its transactions | Pass (21 moved) |
| US-3 | Set, change or clear a budget | Pass. Spending categories only |
| US-3 | Shows budget, spent, remaining | Pass |
| US-3 | Over budget is negative and flagged | Pass. Flagged as "over budget" instead of negative, accepted (question 1) |
| US-3 | No budget shows spending only | Pass |
| US-3 | Applies every month until changed | Pass |
| US-4 | Income, expenses and net for the month | Pass |
| US-4 | Switching months updates the totals | Pass |
| US-4 | Includes posted recurring items | Pass |
| US-5 | Chart of expenses per category | Pass |
| US-5 | Amount and share for each | Pass |
| US-5 | $0 categories hidden | Pass |
| US-5 | Empty month shows a message | Pass |
| US-6 | Both months side by side | Pass |
| US-6 | Each line shows amount and percent | **Fail**: BUG-11. Other lines are right |
| US-6 | Says so if last month has no data | Pass |
| US-7 | Create an item with all the fields | Pass |
| US-7 | Automatic posts on the due date, tagged | Pass |
| US-7 | Manual waits for Mark paid, amount can change | Pass |
| US-7 | Catch-up posts each date once | Pass (3 months away: 22 items, no duplicates, none added on reopening) |
| US-7 | Past-due manual items show as overdue | Pass |
| US-7 | Editing or stopping affects only the future | Pass. Updating a stopped paycheck is a separate problem: BUG-9 |
| US-7 | A deleted auto-added item doesn't come back | Pass |
| US-8 | Next payday from the schedule | Pass (all 4 frequencies) |
| US-8 | Lists bills due before payday, with total | Pass |
| US-8 | Left after bills | **Fail**: BUG-6. Right when bills are dated today or earlier |
| US-8 | Paid bills shown as paid, not counted twice | **Fail**: BUG-12. Never counted twice |
| US-9 | Yearly salary and frequency, bi-weekly by default | Pass |
| US-9 | One combined percentage | Pass. Left blank, Save does nothing: BUG-7 |
| US-9 | Itemized deductions | Pass |
| US-9 | 52, 26, 24 and 12 periods | Pass |
| US-9 | 0 to 100 each, total under 100 | Pass (100, 101, −1 and 50+30+20 refused) |
| US-9 | $52,000 example | Pass ($2,000.00, $1,600.00) |
| US-10 | Add, edit, delete cards | Pass |
| US-10 | Interest and payment applied each month | **Fail** when the payment day changes: BUG-8. Otherwise right |
| US-10 | Missed months each applied once | Pass _(tests)_ |
| US-10 | Balance, interest, payoff date, interest left | Pass |
| US-10 | Warns if it will never be paid off | Pass ($20.00 warns, $20.01 doesn't) |
| US-10 | Total debt | Pass |
| US-10 | $1,000 example | Pass ($20.00 interest, $920.00 balance) |

The answers to the spec's open questions (Q1–Q6) also hold, except Q2 (card payments use "Debt Payment"): **Fail** after that category is renamed or deleted, BUG-10.

## Change requests

| CR | What was asked | Result |
|---|---|---|
| CR-1 | Four weeks of bills and income on one page, by week | Pass |
| CR-1 | One row per date, statuses, week and period totals | Pass |
| CR-1 | Overdue group; Stopped section and explainer kept | Pass (Stopped section: code read only) |
| CR-2 | A toggle between 4 weeks and Month | Pass. Each view keeps its place |
| CR-2 | Month shows the current month only | Pass. Opens on the current month, and the arrows are accepted (question 2) |
| CR-2 | 4-week view and other screens unchanged | Pass |
| CR-3 | A third option, Pay period | Pass |
| CR-3 | One card per pay period, from payday to the day before the next | Pass |
| CR-3 | Other views unchanged | Pass |
| CR-4 | One-time income shows in all three views | **Fail** if you have no recurring items: BUG-13. Otherwise right |
| CR-4 | Settled rows open the transaction, unsettled rows open the bill | Pass in all three views |
| CR-4 | Mark paid, Overdue group and back limit unchanged | Pass |
| CR-5 | Cancelled | Skipped |
| CR-6 | Bars instead of the donut, same numbers | Pass |
| CR-7 | A past month's budget can be corrected | Pass |
| CR-7 | Only that month, or later ones too | Pass |
| CR-7 | Read-only until you choose to fix one | Pass |
| CR-8 | Card payments capped on Bills & Income and Home | Pass ($30.62 on both, same as Payday) |
| CR-8 | What gets recorded is unchanged | Pass |

"Unchanged" was judged from how the app behaves now. No older version was compared.

## Earlier bugs
| Bug | Result |
|---|---|
| BUG-1 | Still fixed. Checked with two real tabs, which hadn't been done before |
| BUG-2 | Still fixed ($30.62) |
| BUG-3 | Still fixed for the reported case. Two other kinds of damage get through: BUG-14 |

## Trying to break it
- **Empty or negative amounts:** refused with a clear message.
- **Huge amounts:** $9,999,999,999.99 works. Far longer numbers don't: BUG-5.
- **Month with no data:** all four month screens show a message.
- **Refresh while typing:** the typed text is lost, and saved data is untouched.
- **Export, then import:** the restored data is identical.
- **Bad backup files:** text, empty, newer version, negative amount and missing schedule are refused. See BUG-14 for the rest.

## Math checked by hand
- November spending: 1,100.00 + 396.02 + 172.99 + 148.75 + 98.70 + 40.00 + 27.48 = $1,983.94. Matches.
- Groceries: 396.02 − 663.26 = −$267.24, and 267.24 ÷ 663.26 = 40%. Matches.
- Store Card: $549.37 × 29.99% ÷ 12 = $13.73 interest, less $40.00 = $523.10. Matches.
- Final card payment: $30.00 + $0.62 interest = $30.62. Matches.

## Could confuse a first-time user
These aren't counted as bugs.
1. Adding an automatic bill due today shows "While you were away: 1 item was added automatically" on Home.
2. "See them" in that notice shows only the current month: 7 of 22 items after 3 months away.
3. After saving a transaction, the browser's Back button reopens an empty Add form.
4. Typing `12,50` is read as $1,250.00, because commas are ignored.
5. Mark paid suggests the full $100.00 for a card that owes $30.00. A note says only $30.00 will be recorded.
6. Home's comparison card shows "-$383.94" with a shorter minus sign than everywhere else.
