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
      for (const occ of unsettled(item, today)) {
        if (!occ.overdue) continue;
        const { cents, final } = expectedPayment(data, item, occ.date);
        if (cents > 0) out.push({ item, date: occ.date, cents, final }); // $0 = card already paid off
      }
    }
    return out.sort((a, b) => (a.date < b.date ? -1 : 1));
  }

  // S1 "Due soon": next unsettled occurrence of each active item, overdue first.
  function dueSoon(data, today, limit) {
    const rows = data.recurring.filter((r) => r.active).map((item) => {
      const occ = item.mode === 'manual' ? unsettled(item, today)[0] : { date: item.nextDueDate, overdue: false };
      return { item, date: occ.date, overdue: occ.overdue, cents: expectedPayment(data, item, occ.date).cents };
    }).filter((r) => r.cents > 0);
    rows.sort((a, b) => (a.overdue !== b.overdue ? (a.overdue ? -1 : 1) : a.date < b.date ? -1 : 1));
    return rows.slice(0, limit);
  }

  // ---------- S6 Bills & Income: occurrences in a date window ----------
  // One row per occurrence with from <= due date <= to (Decision F):
  // settled = linked transactions (stopped items too, so the past stays accurate);
  // unsettled = schedule dates of active items from nextDueDate on. Dates before the pointer
  // with no transaction (e.g. a deleted auto-added one) are left out, as in payday().
  // Plus one-time income transactions by their date (Decision K). row.item is null for those,
  // so views use row.name.
  function occurrencesBetween(data, from, to, today) {
    const items = new Map(data.recurring.map((r) => [r.id, r]));
    const rows = [];
    for (const t of data.transactions) {
      // One-time income (Decision K): always settled, placed on its own date.
      // One-time expenses stay out of S6; they belong in S3.
      if (!t.recurringId) {
        if (t.type === 'income' && t.date >= from && t.date <= to) {
          rows.push({
            item: null, name: t.note || categoryName(data, t.categoryId), date: t.date,
            type: t.type, cents: t.amountCents, tx: t, status: 'onetime',
          });
        }
        continue;
      }
      if (!t.occurrenceDate || t.occurrenceDate < from || t.occurrenceDate > to) continue;
      const item = items.get(t.recurringId);
      if (!item) continue;
      rows.push({
        item, name: item.name, date: t.occurrenceDate, type: t.type, cents: t.amountCents, tx: t,
        status: t.source === 'auto' ? 'auto' : 'paid',
      });
    }
    for (const item of data.recurring) {
      if (!item.active) continue;
      let d = item.nextDueDate;
      let guard = 0;
      while (d && d < from && guard++ < 2000) d = S.after(item.schedule, d);
      while (d && d <= to && guard++ < 2000) {
        const { cents, final } = expectedPayment(data, item, d);
        if (cents > 0 && !settledTx(data, item.id, d)) { // $0 = the card is paid off by then (Decision N)
          rows.push({
            item, name: item.name, date: d, type: item.type, cents, final, tx: null,
            status: item.mode === 'manual' && d < today ? 'overdue' : 'upcoming',
          });
        }
        d = S.after(item.schedule, d);
      }
    }
    // Date, then income before bills, then name.
    return rows.sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1)
      : a.type !== b.type ? (a.type === 'income' ? -1 : 1)
        : a.name.localeCompare(b.name)));
  }

  // Income, bills, and net of a set of rows (settled rows use actual amounts, unsettled expected).
  function occurrenceTotals(rows) {
    let income = 0;
    let bills = 0;
    for (const r of rows) { if (r.type === 'income') income += r.cents; else bills += r.cents; }
    return { income, bills, net: income - bills };
  }

  // Due date of the earliest transaction linked to a recurring item, or null.
  function earliestLinkedOccurrence(data) {
    let earliest = null;
    for (const t of data.transactions) {
      if (t.recurringId && t.occurrenceDate && (!earliest || t.occurrenceDate < earliest)) earliest = t.occurrenceDate;
    }
    return earliest;
  }

  // Earliest Sunday the S6 window may start on: the week of the earliest linked transaction's
  // due date (rows are grouped by due date), never later than the current week.
  function recurringBackLimit(data, today) {
    const current = U.weekStart(today);
    const earliest = earliestLinkedOccurrence(data);
    if (!earliest) return current;
    const limit = U.weekStart(earliest);
    return limit < current ? limit : current;
  }

  // Same rule by month for S6's Month view (Decision I): the month of that due date, never
  // later than the current month. Not derived from the week limit, whose Sunday can fall
  // in the month before.
  function recurringBackLimitMonth(data, today) {
    const current = U.monthOf(today);
    const earliest = earliestLinkedOccurrence(data);
    if (!earliest) return current;
    const limit = U.monthOf(earliest);
    return limit < current ? limit : current;
  }

  // ---------- S6 Pay period view (Decision J) ----------
  // A pay period runs from one payday through the day before the next: S9's window
  // [lastPayday, nextPayday), so a bill due on a payday belongs to the period it starts.
  function payPeriodStart(sched, date) { return S.onOrBefore(sched, date); }

  // n consecutive pay periods starting on the payday `start`: [{ from, to }].
  function payPeriods(sched, start, n) {
    const out = [];
    let from = start;
    for (let i = 0; i < n && from; i++) {
      const next = S.after(sched, from);
      out.push({ from, to: U.addDays(next, -1) });
      from = next;
    }
    return out;
  }

  // Earliest payday the window may start on: the pay period holding the earliest linked
  // transaction's due date, never later than the current pay period (same rule as the weeks).
  function recurringBackLimitPay(data, today) {
    const sched = data.settings.paySchedule;
    const current = payPeriodStart(sched, today);
    const earliest = earliestLinkedOccurrence(data);
    if (!earliest) return current;
    const limit = payPeriodStart(sched, earliest);
    return limit && limit < current ? limit : current;
  }

  // What an unsettled occurrence will really cost. A card payment is capped at what the card owes
  // by then: balance plus interest, minus any earlier unpaid payments (same rules as recurring.js).
  // `final` marks the payment that brings the card to $0.
  function expectedPayment(data, item, date) {
    const card = item.cardId ? data.cards.find((c) => c.id === item.cardId) : null;
    if (!card) return { cents: item.amountCents, final: false };
    let balance = card.balanceCents;
    let interestDate = card.nextInterestDate;
    let d = item.nextDueDate;
    for (let guard = 0; d && guard < 1200; guard++) {
      while (interestDate && interestDate <= d) {
        balance += Math.round((balance * card.aprBp) / 120000);
        interestDate = S.after(item.schedule, interestDate);
      }
      const payment = Math.min(item.amountCents, balance);
      balance -= payment;
      if (d >= date) return { cents: payment, final: payment > 0 && balance <= 0 };
      d = S.after(item.schedule, d);
    }
    return { cents: item.amountCents, final: false };
  }

  // ---------- US-8 Payday ----------
  function payday(data, today) {
    const sched = data.settings.paySchedule;
    if (!sched) return null;
    const lastPayday = S.onOrBefore(sched, today);
    const nextPayday = S.after(sched, today);
    const windowEnd = U.addDays(nextPayday, -1);

    const bills = [];
    const addUnpaid = (item, date, overdue) => {
      const { cents } = expectedPayment(data, item, date);
      if (cents > 0) bills.push({ item, date, paid: false, overdue, tx: null, cents }); // $0 = card already paid off
    };
    for (const item of data.recurring) {
      if (item.type !== 'expense' || !item.active) continue;
      // Earlier manual occurrences still unsettled count as overdue bills.
      let d = item.nextDueDate;
      let guard = 0;
      while (d && d < lastPayday && item.mode === 'manual' && guard++ < 500) {
        addUnpaid(item, d, true);
        d = S.after(item.schedule, d);
      }
      for (const occ of S.between(item.schedule, lastPayday, windowEnd)) {
        const tx = settledTx(data, item.id, occ);
        if (tx) bills.push({ item, date: occ, paid: true, overdue: false, tx, cents: tx.amountCents });
        // Before the pointer without a transaction = settled some other way (e.g. a deleted
        // auto-added transaction). It isn't owed, so leave it out.
        else if (occ >= item.nextDueDate) addUnpaid(item, occ, occ < today);
      }
    }
    bills.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

    // Q1: money in minus money out since the last payday.
    const recent = txBetween(data, lastPayday, today);
    const available = sumBy(recent, 'income') - sumBy(recent, 'expense');
    const stillDue = bills.filter((b) => !b.paid).reduce((s, b) => s + b.cents, 0);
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
    occurrencesBetween, occurrenceTotals, recurringBackLimit, recurringBackLimitMonth,
    payPeriodStart, payPeriods, recurringBackLimitPay, payday, categoryUsage,
  };
})();
