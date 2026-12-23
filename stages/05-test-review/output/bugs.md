Three bugs found on 2026-12-23 in a code review with targeted tests, not a full stage 05 run. BUG-1 can lose data. **Status: all three fixed and approved 2026-12-23** (see the stage 04 build log). Nothing here is left to fix.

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
