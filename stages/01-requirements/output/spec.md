# Budget Tracker — v1 Feature Spec

_Stage 01 output · 2026-11-22 · Status: **approved by human 2026-11-22** (open-question defaults accepted)_

## Summary

A personal, single-user budget tracker that runs entirely in the browser (plain HTML/CSS/JS, data in localStorage, opened by double-clicking `app/index.html`). It never connects to a bank. The user records income and expenses by category, optionally sets monthly budgets per category, and sees totals, a spending-by-category chart, and a this-month-vs-last-month comparison. Because it is aimed at people living paycheck to paycheck, it also tracks recurring bills and income, each set to post automatically or to be marked paid by hand, and shows what is still due before the next payday. It includes a gross-to-net pay calculator and a credit card debt tracker that applies monthly APR interest and payments so balances go down over time.

## Feature lists

### Must have (v1)
1. Quick entry of income and expenses (add, edit, delete)
2. Categories for every transaction
3. Optional monthly budget per category, with amount remaining this month
4. Monthly totals: income, expenses, net
5. Chart of spending by category
6. This month vs last month comparison
7. Recurring bills and recurring income, each set to post **automatically** or be **marked paid manually**
8. Payday tracking: bills due before the next payday, and money left after them
9. Salary calculator: gross salary → net pay per paycheck
10. Credit card debt tracking with monthly interest and payments

> **Scope note:** That is 10 Must-haves, more than the ~8 guideline. The human chose to keep all of them in v1 (2026-11-22).

### Nice to have (later)
- Import a CSV file exported from a bank
- Export and import a backup file (localStorage can be wiped if browser data is cleared)
- Debt payoff strategies (snowball / avalanche comparison)
- More charts (trends over 6–12 months)

### Out of scope
- Linking a bank account or any automatic bank sync
- Multiple users, logins, or cloud sync between devices
- Reminders or notifications while the app is closed (it only runs when open)
- Frameworks, build tools, or chart libraries (per the v1 tech stack)

## User stories

### US-1 — Add income and expenses quickly
As a user, I can add a transaction in a few seconds so that recording money in and out is not a chore.
- Given I enter type (income or expense), amount, category, and date → it appears in the transaction list and in all totals.
- Amount must be a number greater than 0; otherwise it is not saved and I see an error.
- Date defaults to today; category is required; a short note is optional.
- I can edit or delete any transaction, and all totals update right away.
- After I close and reopen the browser, my transactions are still there.

### US-2 — Categories
As a user, I can put each transaction in a category so that I can see where money goes.
- The app starts with default categories (e.g. Groceries, Rent/Housing, Gas, Eating Out, Utilities, Subscriptions, Debt Payment, Income).
- I can add, rename, and delete categories.
- A category that has transactions cannot be deleted until its transactions are moved to another category (the app asks which one).

### US-3 — Optional monthly budget per category
As a user, I can set a monthly limit on any category I choose so that I can see how much I have left.
- I can set, change, or clear a budget amount for any category; budgets are optional.
- For each budgeted category the app shows: budget, spent this month, remaining (budget − spent).
- If spending is over budget, remaining shows as a negative amount and is visibly flagged.
- Categories without a budget show spending only (no "remaining").
- A budget applies to every month until I change it.

### US-4 — Monthly totals
As a user, I can see total income, total expenses, and net for a month so that I know where I stand.
- For the selected month (default: current month) the app shows total income, total expenses, and net (income − expenses).
- I can switch to other months and the totals update.
- Totals include auto-posted recurring items once they are posted (US-7).

### US-5 — Spending by category chart
As a user, I can see a chart of spending by category so that I can see where money went at a glance.
- For the selected month, a chart (hand-drawn SVG or canvas) shows expense total per category.
- Each category shows its amount and share of total spending.
- Categories with $0 spending are not shown.
- A month with no expenses shows an empty-state message instead of a blank chart.

### US-6 — This month vs last month
As a user, I can compare this month to last month so that I can tell whether I'm doing better or worse.
- The app shows, side by side, this month's and last month's total income, total expenses, and spending per category.
- Each line shows the difference in amount and in percent (e.g. "Groceries +$45 / +12%").
- If last month has no data, the app says so instead of showing misleading percentages.

### US-7 — Recurring bills and income (automatic or manual)
As a user, I can set up repeating bills and income so that I don't retype them and the app knows what's coming.
- I can create a recurring item with: type (expense or income), name, amount, category, frequency (monthly; also weekly/bi-weekly for income), and next due date.
- Each recurring item has a setting: **Automatic** or **Manual**.
  - **Automatic:** on its due date the app creates the matching transaction and tags it "auto-added".
  - **Manual:** the item appears as upcoming/due, and no transaction is created until I press "Mark paid" (or "Mark received" for income). Pressing it creates the transaction with the amount pre-filled, and I can change the amount first.
- **Catch-up:** when I open the app after being away, every Automatic item that came due in the meantime is posted once per due date. None are skipped and none are posted twice.
- Manual items that are past due and not yet marked show as overdue.
- Editing or stopping a recurring item affects only future occurrences, not transactions already created.
- Auto-added transactions can be edited or deleted like any other (US-1). Deleting one does not make it post again.

### US-8 — Payday and bills before next payday
As a user living paycheck to paycheck, I can see what I still owe before my next payday so that I don't run short.
- I set my pay schedule: frequency (weekly, bi-weekly, semi-monthly, or monthly) and one known payday date. The app works out the next payday from these.
- The app shows the next payday date and lists every recurring expense (Automatic and Manual) due between today and that payday, with name, amount, and due date, plus the total.
- The app shows "left after bills" = current available money − bills due before payday. _(How "available money" is defined is open question Q1.)_
- Bills already paid or posted in this window are shown as paid and are not counted twice.

### US-9 — Salary calculator (gross → net per paycheck)
As a user, I can enter my gross salary and deductions so that the app calculates my take-home pay.
- I enter annual gross salary and pay frequency (weekly, bi-weekly, semi-monthly, monthly). **Default frequency: bi-weekly.**
- **Default deduction mode: one combined percentage** (e.g. 22%). Net per paycheck = (gross ÷ pay periods per year) × (1 − %).
- **Optional detailed mode:** I can instead enter separate deduction lines (e.g. Federal, State, FICA, 401k), each a % of gross. The app shows each line's dollar amount and the resulting net.
- Pay periods per year: weekly 52, bi-weekly 26, semi-monthly 24, monthly 12.
- Percentages must be between 0 and 100, and the total of all deductions cannot be 100% or more.
- Example to test: $52,000, bi-weekly, 20% → gross per check $2,000.00, net $1,600.00.

### US-10 — Credit card debt tracking
As a user, I can track my credit cards so that I can watch the debt go down and know when it will be paid off.
- I can add a card with: name, current amount owed, APR (%), and monthly payment; I can edit or delete cards.
- **Each month** the app updates each card: new balance = balance + interest (balance × APR ÷ 12) − payment. Balance never goes below $0.
- Monthly updates catch up the same way as US-7: missed months are each applied once when I reopen the app.
- For each card the app shows: current balance, interest added this month, estimated payoff date, and estimated total interest remaining.
- If the monthly payment is less than or equal to the monthly interest, the app warns that the card will never be paid off at this payment.
- I can see total debt across all cards.
- Example to test: $1,000 owed, 24% APR, $100/month → after one month: interest $20.00, new balance $920.00.

## Open questions

Each question has a proposed default. If you don't change it, the spec goes ahead with that default.

- **Q1 — "Available money" for US-8.** Proposed: income − expenses recorded since the most recent payday. Alternative: you enter your current bank balance by hand.
- **Q2 — Card payments vs expenses.** Proposed: each card's monthly payment is also a recurring bill (US-7, category "Debt Payment"), so it shows up before payday and in spending. The card update (US-10) happens on that bill's due date. Alternative: keep cards separate from bills and spending.
- **Q3 — Salary calculator → recurring income.** Proposed: a button that creates or updates the recurring paycheck (US-7) using the calculated net amount and pay frequency. Alternative: the calculator is display-only.
- **Q4 — Semi-monthly paydays.** Proposed: the 1st and 15th of each month (editable). Confirm, or name your days.
- **Q5 — Currency.** Proposed: US dollars ($), two decimal places, one currency only.
- **Q6 — Bills due on the 29th–31st.** Proposed: in shorter months they fall on the last day of the month.
