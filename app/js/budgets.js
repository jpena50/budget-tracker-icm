// Changes to the budget history (US-3), including fixes to past months (decision M).
// A budget entry applies from its month until the category's next entry.
(function () {
  const U = BT.util;

  function entryFor(data, categoryId, month) {
    return data.budgets.find((b) => b.categoryId === categoryId && b.effectiveFrom === month + '-01');
  }

  function writeEntry(data, categoryId, month, amountCents) {
    const entry = entryFor(data, categoryId, month);
    if (entry) entry.amountCents = amountCents;
    else data.budgets.push({ id: U.makeId('bud_'), categoryId, amountCents, effectiveFrom: month + '-01' });
  }

  // amountCents null = no budget. With onlyThisMonth, later months keep the budget they have now.
  function setBudget(data, categoryId, month, amountCents, onlyThisMonth) {
    const next = U.addMonths(month, 1);
    if (onlyThisMonth && !entryFor(data, categoryId, next)) {
      // Read before writing: the next month may be inheriting the amount that's about to change.
      writeEntry(data, categoryId, next, BT.ledger.budgetFor(data, categoryId, next));
    }
    writeEntry(data, categoryId, month, amountCents);
  }

  // The last month a change made in `month` carries into, or null if it reaches the current month.
  function carriesThrough(data, categoryId, month, currentMonth) {
    const later = data.budgets
      .filter((b) => b.categoryId === categoryId && b.effectiveFrom > month + '-01')
      .map((b) => U.monthOf(b.effectiveFrom)).sort();
    return later.length && later[0] <= currentMonth ? U.addMonths(later[0], -1) : null;
  }

  // "October 2026", "October and November 2026", "November 2025 to January 2026"
  function rangeLabel(from, through) {
    if (through === null) return U.monthLabel(from) + ' and every month after, including this month';
    if (from === through) return U.monthLabel(from);
    const start = from.slice(0, 4) === through.slice(0, 4) ? U.monthName(from) : U.monthLabel(from);
    return start + (U.addMonths(from, 1) === through ? ' and ' : ' to ') + U.monthLabel(through);
  }

  BT.budgets = { setBudget, carriesThrough, rangeLabel };
})();
