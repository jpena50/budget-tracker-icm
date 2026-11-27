// Read-only questions about the data: totals, budgets, comparisons, payday window.
// Totals are always computed from transactions and never stored (schema US-1), so they can't go stale.
(function () {
  const U = BT.util;
  const S = BT.schedule;

  function category(data, id) { return data.categories.find((c) => c.id === id) || null; }
  function categoryName(data, id) {
    const c = category(data, id);
    return c ? c.name : 'Unknown';
  }
  function categoriesOfKind(data, kind) {
    return data.categories.filter((c) => c.kind === kind)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function txInMonth(data, monthKey) {
    return data.transactions.filter((t) => t.date.slice(0, 7) === monthKey);
  }
  function txBetween(data, from, to) {
    return data.transactions.filter((t) => t.date >= from && t.date <= to);
  }

  function sumBy(list, type) {
    return list.reduce((s, t) => s + (t.type === type ? t.amountCents : 0), 0);
  }

  // US-4: income, expenses, net for a month.
  function monthTotals(data, monthKey) {
    const list = txInMonth(data, monthKey);
    const income = sumBy(list, 'income');
    const expenses = sumBy(list, 'expense');
    return { income, expenses, net: income - expenses, count: list.length };
  }

  // US-5: expense totals per category, $0 dropped, largest first.
  function spendingByCategory(data, monthKey) {
    const totals = new Map();
    for (const t of txInMonth(data, monthKey)) {
      if (t.type !== 'expense') continue;
      totals.set(t.categoryId, (totals.get(t.categoryId) || 0) + t.amountCents);
    }
    const all = [...totals.values()].reduce((a, b) => a + b, 0);
    return [...totals.entries()]
      .filter(([, cents]) => cents > 0)
      .map(([categoryId, cents]) => ({
        categoryId, name: categoryName(data, categoryId), cents, share: all ? cents / all : 0,
      }))
      .sort((a, b) => b.cents - a.cents);
  }

  // US-3: the budget record with the latest effectiveFrom <= month.
  function budgetFor(data, categoryId, monthKey) {
    const first = monthKey + '-01';
    let best = null;
    for (const b of data.budgets) {
      if (b.categoryId !== categoryId || b.effectiveFrom > first) continue;
      if (!best || b.effectiveFrom > best.effectiveFrom) best = b;
    }
    return best && best.amountCents != null ? best.amountCents : null;
  }

  // "Almost there" at 90% (decision B in screens.md).
  const NEAR_BUDGET = 0.9;

  function budgetRows(data, monthKey) {
    const spent = new Map(spendingByCategory(data, monthKey).map((r) => [r.categoryId, r.cents]));
    const txCount = new Map();
    for (const t of data.transactions) txCount.set(t.categoryId, (txCount.get(t.categoryId) || 0) + 1);
    return categoriesOfKind(data, 'expense').map((c) => {
      const budget = budgetFor(data, c.id, monthKey);
      const s = spent.get(c.id) || 0;
      let status = null;
      if (budget != null) {
        if (s > budget) status = 'over';
        else if (s >= budget * NEAR_BUDGET) status = 'near';
        else status = 'ok';
      }
      return {
        categoryId: c.id, name: c.name, budget, spent: s,
        remaining: budget == null ? null : budget - s, status, uses: txCount.get(c.id) || 0,
      };
    });
  }

  // US-6: this month vs last month.
  function compare(data, monthKey) {
    const lastKey = U.addMonths(monthKey, -1);
    const thisT = monthTotals(data, monthKey);
    const lastT = monthTotals(data, lastKey);
    const thisCats = new Map(spendingByCategory(data, monthKey).map((r) => [r.categoryId, r.cents]));
    const lastCats = new Map(spendingByCategory(data, lastKey).map((r) => [r.categoryId, r.cents]));
    const ids = new Set([...thisCats.keys(), ...lastCats.keys()]);
    const categories = [...ids].map((id) => ({
      categoryId: id, name: categoryName(data, id),
      now: thisCats.get(id) || 0, last: lastCats.get(id) || 0,
    })).sort((a, b) => b.now - a.now || b.last - a.last);
    return { monthKey, lastKey, now: thisT, last: lastT, categories, lastHasData: lastT.count > 0 };
  }

  // Δ% only when last > 0 (schema US-6).
  function change(now, last) {
    const diff = now - last;
    return { diff, percent: last > 0 ? Math.round((diff / last) * 100) : null };
  }

  // ---------- Recurring occurrences ----------

  function settledTx(data, recurringId, occurrenceDate) {
    return data.transactions.find((t) => t.recurringId === recurringId && t.occurrenceDate === occurrenceDate) || null;
  }

  // Unsettled occurrences for an active item: overdue ones up to today, plus the next upcoming one.
  function unsettled(item, today) {
    if (!item.active) return [];
    const list = [];
    let d = item.nextDueDate;
    while (d && d < today && list.length < 120) {
      list.push({ date: d, overdue: true });
      d = S.after(item.schedule, d);
    }
    if (d) list.push({ date: d, overdue: false });
    return list;
  }

  // Overdue manual items across everything, oldest first (S6 "Needs attention").
  function overdueManual(data, today) {
    const out = [];
    for (const item of data.recurring) {
      if (item.mode !== 'manual' || !item.active) continue;
      for (const occ of unsettled(item, today)) if (occ.overdue) out.push({ item, date: occ.date });
    }
    return out.sort((a, b) => (a.date < b.date ? -1 : 1));
  }

  // S1 "Due soon": next unsettled occurrence of each active item, overdue first.
  function dueSoon(data, today, limit) {
    const rows = data.recurring.filter((r) => r.active).map((item) => {
      const occ = item.mode === 'manual' ? unsettled(item, today)[0] : { date: item.nextDueDate, overdue: false };
      return { item, date: occ.date, overdue: occ.overdue };
    });
    rows.sort((a, b) => (a.overdue !== b.overdue ? (a.overdue ? -1 : 1) : a.date < b.date ? -1 : 1));
    return rows.slice(0, limit);
  }

  // ---------- US-8 Payday ----------
  function payday(data, today) {
    const sched = data.settings.paySchedule;
    if (!sched) return null;
    const lastPayday = S.onOrBefore(sched, today);
    const nextPayday = S.after(sched, today);
    const windowEnd = U.addDays(nextPayday, -1);

    const bills = [];
    for (const item of data.recurring) {
      if (item.type !== 'expense' || !item.active) continue;
      // Earlier manual occurrences still unsettled count as overdue bills.
      let d = item.nextDueDate;
      while (d && d < lastPayday && item.mode === 'manual' && bills.length < 500) {
        bills.push({ item, date: d, paid: false, overdue: true, tx: null });
        d = S.after(item.schedule, d);
      }
      for (const occ of S.between(item.schedule, lastPayday, windowEnd)) {
        const tx = settledTx(data, item.id, occ);
        if (tx) bills.push({ item, date: occ, paid: true, overdue: false, tx });
        // Before the pointer without a transaction = settled some other way (e.g. a deleted
        // auto-added transaction). It isn't owed, so leave it out.
        else if (occ >= item.nextDueDate) {
          bills.push({ item, date: occ, paid: false, overdue: occ < today, tx: null });
        }
      }
    }
    bills.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

    // Q1: money in minus money out since the last payday.
    const recent = txBetween(data, lastPayday, today);
    const available = sumBy(recent, 'income') - sumBy(recent, 'expense');
    const stillDue = bills.filter((b) => !b.paid).reduce((s, b) => s + b.item.amountCents, 0);
    return {
      lastPayday, nextPayday, daysUntil: U.daysBetween(today, nextPayday),
      bills, available, stillDue, unpaidCount: bills.filter((b) => !b.paid).length,
      leftAfter: available - stillDue, recentCount: recent.length,
    };
  }

  // Which transactions, recurring items, and budgets point at a category (US-2 delete rule).
  function categoryUsage(data, categoryId) {
    return {
      transactions: data.transactions.filter((t) => t.categoryId === categoryId).length,
      recurring: data.recurring.filter((r) => r.categoryId === categoryId).length,
      budgets: data.budgets.filter((b) => b.categoryId === categoryId).length,
    };
  }

  BT.ledger = {
    category, categoryName, categoriesOfKind, txInMonth, monthTotals, spendingByCategory,
    budgetFor, budgetRows, compare, change, settledTx, unsettled, overdueManual, dueSoon,
    payday, categoryUsage,
  };
})();
