// Posting recurring items and card updates (schema "Core rules": catch-up, manual items, cards).
// Every function here mutates a draft document passed in by BT.store.commit().
(function () {
  const U = BT.util;
  const S = BT.schedule;

  function cardForItem(data, item) {
    return item.cardId ? data.cards.find((c) => c.id === item.cardId) || null : null;
  }

  function logCardEvent(data, card, date, kind, amountCents, transactionId) {
    data.cardEvents.push({
      id: U.makeId('cev_'), cardId: card.id, date, kind, amountCents,
      balanceAfterCents: card.balanceCents, transactionId,
    });
  }

  // When a card reaches $0 its payment bill stops (schema decision 3).
  function stopBillIfPaidOff(data, card) {
    if (card.balanceCents > 0) return;
    const bill = data.recurring.find((r) => r.id === card.paymentRecurringId);
    if (bill) bill.active = false;
  }

  // Creates the transaction that settles `occurrenceDate` of `item`, then advances the pointer.
  // Returns the transaction, or null if nothing was posted.
  function settle(data, item, occurrenceDate, opts) {
    // The (recurringId, occurrenceDate) pair is unique: this is what stops double-posting.
    const exists = data.transactions.some((t) => t.recurringId === item.id && t.occurrenceDate === occurrenceDate);
    const card = cardForItem(data, item);
    let amount = opts.amountCents;
    if (card) amount = Math.min(amount, card.balanceCents); // payment never takes a card below $0

    let tx = null;
    if (!exists && amount > 0) {
      tx = {
        id: U.makeId('tx_'), type: item.type, amountCents: amount, categoryId: item.categoryId,
        date: opts.date, note: opts.note || '', source: opts.source,
        recurringId: item.id, occurrenceDate,
      };
      data.transactions.push(tx);
      if (card) {
        card.balanceCents -= amount;
        logCardEvent(data, card, opts.date, 'payment', amount, tx.id);
        stopBillIfPaidOff(data, card);
      }
    }
    if (item.nextDueDate === occurrenceDate) item.nextDueDate = S.after(item.schedule, occurrenceDate);
    return tx;
  }

  function applyInterest(data, card) {
    const date = card.nextInterestDate;
    const interest = Math.round((card.balanceCents * card.aprBp) / 120000);
    if (interest > 0) {
      card.balanceCents += interest;
      logCardEvent(data, card, date, 'interest', interest, null);
    }
    const bill = data.recurring.find((r) => r.id === card.paymentRecurringId);
    card.nextInterestDate = bill ? S.after(bill.schedule, date) : U.addDays(date, 30);
  }

  // Runs on load and at midnight. Processes everything due up to today in date order,
  // card interest before a payment on the same day (spec: balance + interest − payment).
  // Returns counts for the "While you were away" notice.
  function catchUp(data, today) {
    let posted = 0;
    const interestCards = new Set();
    for (let guard = 0; guard < 20000; guard++) {
      let next = null;
      for (const card of data.cards) {
        if (card.nextInterestDate <= today && (!next || card.nextInterestDate < next.date)) {
          next = { kind: 'interest', date: card.nextInterestDate, card };
        }
      }
      for (const item of data.recurring) {
        if (!item.active || item.mode !== 'auto' || item.nextDueDate > today) continue;
        if (!next || item.nextDueDate < next.date) next = { kind: 'post', date: item.nextDueDate, item };
      }
      if (!next) break;
      if (next.kind === 'interest') {
        applyInterest(data, next.card);
        interestCards.add(next.card.id);
      } else {
        const tx = settle(data, next.item, next.date, {
          amountCents: next.item.amountCents, date: next.date, source: 'auto', note: '',
        });
        if (tx) posted++;
        // A paid-off card's bill can't post; make sure the loop moves past it.
        if (next.item.nextDueDate === next.date) next.item.nextDueDate = S.after(next.item.schedule, next.date);
      }
    }
    data.meta.lastCatchUpDate = today;
    return { posted, interestCards: interestCards.size };
  }

  // "Mark paid" / "Mark received": always the earliest unsettled occurrence (= nextDueDate).
  function markPaid(data, itemId, form) {
    const item = data.recurring.find((r) => r.id === itemId);
    if (!item || !item.active) return null;
    return settle(data, item, item.nextDueDate, {
      amountCents: form.amountCents, date: form.date, note: form.note, source: 'marked-paid',
    });
  }

  // ---------- Card simulation (US-10, display only, never stored) ----------
  // Steps month by month from the next interest date until paid off.
  function simulateCard(data, card) {
    const bill = data.recurring.find((r) => r.id === card.paymentRecurringId);
    const payment = bill ? bill.amountCents : 0;
    const firstInterest = Math.round((card.balanceCents * card.aprBp) / 120000);
    if (card.balanceCents <= 0) return { paidOff: true, payment, firstInterest: 0 };
    if (payment <= firstInterest) return { never: true, payment, firstInterest };

    let balance = card.balanceCents;
    let totalInterest = 0;
    let date = card.nextInterestDate;
    const sched = bill ? bill.schedule : null;
    for (let month = 0; month < 1200; month++) {
      const interest = Math.round((balance * card.aprBp) / 120000);
      totalInterest += interest;
      balance = balance + interest - payment;
      if (balance <= 0) return { payoffDate: date, totalInterest, payment, firstInterest, months: month + 1 };
      date = sched ? S.after(sched, date) : U.addDays(date, 30);
    }
    return { never: true, payment, firstInterest };
  }

  // Interest added to a card in a given month (from the event log).
  function interestInMonth(data, cardId, monthKey) {
    return data.cardEvents
      .filter((e) => e.kind === 'interest' && (cardId == null || e.cardId === cardId) && e.date.slice(0, 7) === monthKey)
      .reduce((s, e) => s + e.amountCents, 0);
  }

  // ---------- Salary (US-9) ----------
  function salaryResult(salary) {
    const periods = S.periodsPerYear(salary.frequency);
    const gross = Math.round(salary.annualGrossCents / periods);
    const lines = salary.deductionMode === 'combined'
      ? [{ name: 'Deductions', percentBp: salary.combinedPercentBp }]
      : salary.deductions;
    const detailed = lines.map((d) => ({ ...d, cents: Math.round((gross * d.percentBp) / 10000) }));
    const totalBp = lines.reduce((s, d) => s + d.percentBp, 0);
    const net = gross - detailed.reduce((s, d) => s + d.cents, 0);
    return { periods, gross, lines: detailed, totalBp, net, monthly: Math.round((net * periods) / 12) };
  }

  BT.recurring = { catchUp, markPaid, settle, simulateCard, interestInMonth, salaryResult, logCardEvent };
})();
