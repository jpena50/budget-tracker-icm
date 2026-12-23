Fourteen bugs so far. **BUG-1 to BUG-3 are fixed** and approved 2026-12-23 (see the stage 04 build log). They came from a code review with targeted tests. **BUG-4 to BUG-14 are open**: 6 medium, 5 low.

## BUG-1: Two open tabs overwrite each other's changes
- **Severity:** high (data loss)
- **Steps:** open the app in tabs A and B. Add a transaction in B. Without refreshing A, add a different one in A.
- **Expected:** both transactions are kept.
- **Actual:** B's transaction is erased. Each tab saves its own full copy of the data.

## BUG-2: Payday counts a full card payment when less is owed
- **Severity:** medium
- **Steps:** have a card that owes $30.00 (24.99% APR) with a $100.00 monthly payment due before the next payday. Open Payday.
- **Expected:** $30.62 still due, the balance plus this month's interest. That's what gets posted.
- **Actual:** $100.00 still due, so "Left after bills" is too low.

## BUG-3: A damaged backup can be restored
- **Severity:** medium
- **Steps:** in Settings, restore a backup in which a recurring bill has no schedule.
- **Expected:** the app says the file is damaged and changes nothing.
- **Actual:** it replaces the current data, then crashes.

---

_BUG-4 to BUG-14 were found in the full stage 05 run on 2026-12-23. Each was reproduced in the browser._

## BUG-4: A two-digit year is saved as the year 26
- **Severity:** medium
- **Steps:** add an expense and type the date as 11/22/26.
- **Expected:** an error, or the year 2026.
- **Actual:** it says "Expense saved." but the date is 0026-11-22, so the expense isn't in this month's list or totals. In Settings, a payday typed this way gives wrong paydays (Sat, Nov 28 instead of Fri, Nov 27). The other date fields have the same check.

## BUG-5: An extremely long amount makes all data unreadable
- **Severity:** medium (very unlikely, but it locks you out of everything)
- **Steps:** add an expense, paste a number of about 310 digits or more as the amount, save, and refresh.
- **Expected:** the amount is refused.
- **Actual:** it saves. After the refresh: "We couldn't read your saved data." The only choices are to download the raw data or start fresh. Shorter numbers over about 14 digits save, but lose accuracy.

## BUG-6: A bill marked paid with a later date isn't subtracted from "Left after bills"
- **Severity:** medium
- **Steps:** on Nov 22, with $1,000.00 available and a $40.00 bill due, press Mark paid and set the date to Nov 25. Open Payday.
- **Expected:** $960.00 left after bills.
- **Actual:** $1,000.00 until Nov 25. The bill counts as paid, but the money doesn't count as spent yet.

## BUG-7: Salary's buttons do nothing when the percentage is blank
- **Severity:** medium
- **Steps:** on Salary, enter 52000, leave the percentage blank, and press Save or "Set as my paycheck".
- **Expected:** a message asking for the percentage.
- **Actual:** nothing happens and nothing is saved. The grey "20" in the box looks like it's already filled in. Itemized has the same problem with blank lines.

## BUG-8: Changing a card's payment day charges a month twice or skips it
- **Severity:** medium
- **Steps:** (a) A card is due on the 20th and has already been paid on Nov 20. Change the day to the 28th. (b) A card is due on the 25th. On Nov 22, change the day to the 20th.
- **Expected:** one interest charge and one payment for November.
- **Actual:** (a) interest and a payment on both Nov 20 and Nov 28. (b) None in November: the next ones are on Dec 20.

## BUG-9: Updating a stopped paycheck adds old paychecks without warning
- **Severity:** medium
- **Steps:** have a stopped, automatic Paycheck whose next date was Sep 18. On Nov 22, open Salary, press "Update my paycheck", and confirm.
- **Expected:** you pick a new date, as when restarting a bill, or at least see a warning.
- **Actual:** the old date is filled in, and 5 past paychecks (Sep 18 to Nov 13) are added as income.

## BUG-10: Card payments go to Groceries if "Debt Payment" was renamed or deleted
- **Severity:** low
- **Steps:** rename Debt Payment to Debt, then add a card.
- **Expected:** the payment uses the renamed category, or the app asks which one to use.
- **Actual:** the payment is put in Groceries, or whichever spending category is first. With no spending categories at all, the card can't be saved, and the message wrongly blames another tab.

## BUG-11: Compare says "new" for Net when last month was negative
- **Severity:** low
- **Steps:** have a net of −$500.00 last month and +$195.00 this month. Open Compare.
- **Expected:** +$695.00, with no misleading label.
- **Actual:** "+$695.00 / new", as if last month had nothing.

## BUG-12: A bill paid this pay period disappears from Payday once it stops
- **Severity:** low (the totals stay right)
- **Steps:** mark a card's final payment as paid, or pay a bill and then stop it. Open Payday.
- **Expected:** it's still listed as Paid.
- **Actual:** it's gone from the list. If it was the only one, the screen says "No bills due before your next payday."

## BUG-13: One-time income is hidden in Bills & Income when there are no recurring items
- **Severity:** low
- **Steps:** with no bills or recurring income, add a one-time income of $80.00. Open Bills & Income.
- **Expected:** the income is listed.
- **Actual:** only the "Add rent, bills, and your paycheck once" message shows.

## BUG-14: Two kinds of damaged backup aren't handled
- **Severity:** low (only a hand-edited or damaged file)
- **Steps:** restore a backup with (a) `schemaVersion` set to 0, or (b) a category with no `kind`.
- **Expected:** "This backup is damaged and can't be restored. Nothing was changed."
- **Actual:** (a) nothing changes, but no message appears. (b) It replaces your data, and that category is missing from the Categories screen.
