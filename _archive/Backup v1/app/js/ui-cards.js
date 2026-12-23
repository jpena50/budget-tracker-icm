// S10 Credit Cards and S11 Add / Edit Card dialog (US-10, Q2).
(function () {
  const U = BT.util;
  const S = BT.schedule;
  const R = BT.recurring;
  const ui = BT.ui;
  const h = U.h;

  function billOf(data, card) { return data.recurring.find((r) => r.id === card.paymentRecurringId) || null; }

  function neverWarning(payment, interest) {
    return h('div', { class: 'warn-box', role: 'note' }, h('span', { 'aria-hidden': 'true' }, '⚠'),
      h('span', null, 'At ' + U.formatMoney(payment) + " a month this card won't get paid off — interest is " +
        U.formatMoney(interest) + ' a month. Paying more than ' + U.formatMoney(interest) + ' a month will start bringing it down.'));
  }

  function eventText(e) {
    if (e.kind === 'interest') return 'Interest +' + U.formatMoney(e.amountCents);
    if (e.kind === 'payment') return 'Payment −' + U.formatMoney(e.amountCents);
    return 'Balance changed to ' + U.formatMoney(e.balanceAfterCents);
  }

  function cardBlock(data, card, month) {
    const bill = billOf(data, card);
    const sim = R.simulateCard(data, card);
    const interest = R.interestInMonth(data, card.id, month);
    const events = data.cardEvents.filter((e) => e.cardId === card.id).sort((a, b) => (a.date < b.date ? 1 : -1));
    const payLine = bill
      ? 'APR ' + U.formatPercent(card.aprBp) + ' · Payment ' + U.formatMoney(bill.amountCents) + '/month (' +
        (bill.mode === 'auto' ? 'Automatic' : 'Manual') + ', due the ' + U.ordinal(bill.schedule.dayOfMonth) + ')'
      : 'APR ' + U.formatPercent(card.aprBp);

    let outlook;
    if (sim.paidOff) {
      outlook = h('p', { class: 'income', style: { marginTop: '8px' } }, '✓ Paid off');
    } else if (sim.never) {
      outlook = [ui.kv('Paid off by', '—'), ui.kv('Interest still to pay', '—'), neverWarning(sim.payment, sim.firstInterest)];
    } else {
      outlook = [ui.kv('Paid off by', 'about ' + U.monthYearShort(sim.payoffDate)),
        ui.kv('Interest still to pay', 'about ' + U.formatMoney(sim.totalInterest))];
    }

    const history = h('details', null, h('summary', null, 'History'),
      events.length
        ? events.map((e) => h('div', { class: 'kv small' }, h('span', null, U.shortDate(e.date) + ' · ' + eventText(e)),
          h('span', { class: 'v muted' }, U.formatMoney(e.balanceAfterCents))))
        : h('p', { class: 'muted small' }, 'No interest or payments yet. The first update is on ' + U.shortDate(card.nextInterestDate) + '.'));

    return h('div', { class: 'card' },
      h('div', { class: 'row' }, h('h2', null, card.name), ui.linkTo('cards/' + card.id, 'Edit')),
      h('div', { class: 'kv', style: { marginTop: '8px' } }, h('span', null, 'Balance'), h('span', { class: 'big' }, U.formatMoney(card.balanceCents))),
      h('p', { class: 'muted small' }, payLine),
      ui.kv('Interest added this month', U.formatMoney(interest)),
      outlook, history);
  }

  function render() {
    const data = BT.store.data;
    const month = U.currentMonth();
    const head = ui.screenHead('Credit Cards', ui.navBtn('cards/new', '+ Add card'));
    if (!data.cards.length) {
      return h('div', null, head, h('div', { class: 'card' },
        ui.empty('Track your credit cards here and watch the balance go down each month.', ui.navBtn('cards/new', 'Add a card'))));
    }
    const total = data.cards.reduce((s, c) => s + c.balanceCents, 0);
    const totalCard = h('div', { class: 'card span-2' }, h('p', { class: 'muted' }, 'Total card debt'),
      h('p', null, h('span', { class: 'big' }, U.formatMoney(total)),
        h('span', { class: 'muted' }, '  across ' + data.cards.length + (data.cards.length === 1 ? ' card' : ' cards'))),
      h('p', { class: 'muted small' }, 'Interest this month: ' + U.formatMoney(R.interestInMonth(data, null, month))));
    return h('div', null, head, h('div', { class: 'cols' }, totalCard, data.cards.map((c) => cardBlock(data, c, month))));
  }

  // ---------- S11 ----------
  function cardForm(param) {
    const data = BT.store.data;
    const isNew = param === 'new';
    const card = isNew ? null : data.cards.find((c) => c.id === param);
    if (!isNew && !card) {
      return ui.modal({
        title: 'Card', onClose: BT.app.closeDialogRoute,
        build: (body, api) => body.append(h('p', null, "That card doesn't exist anymore."),
          h('div', { class: 'btn-row', style: { marginTop: '16px' } }, h('button', { class: 'btn', onclick: () => api.close() }, 'Close'))),
      });
    }
    const bill = card ? billOf(data, card) : null;

    return ui.modal({
      title: isNew ? 'Add card' : 'Edit card', guardDirty: true, onClose: BT.app.closeDialogRoute,
      build: (body, api) => {
        const name = ui.field('Card name', h('input', { type: 'text', maxlength: 40, value: card ? card.name : '', placeholder: 'e.g. Main Card', autofocus: true }));
        const balance = ui.moneyField('Amount owed now', card ? card.balanceCents : null,
          { hint: card ? 'Changing this records a balance adjustment.' : null });
        const apr = ui.field('APR (interest rate)', h('input', {
          type: 'text', inputmode: 'decimal', value: card ? (card.aprBp / 100).toFixed(2) : '', placeholder: '24.99',
        }), { suffix: '%' });
        const payment = ui.moneyField('Monthly payment', bill ? bill.amountCents : null);
        const daySel = ui.selectEl(ui.dayOptions(), bill ? bill.schedule.dayOfMonth : Number(U.todayISO().slice(8, 10)));
        const day = ui.field('Payment due on day', daySel, { hint: 'Interest is applied on this day too. In shorter months it falls on the last day.' });
        const modeAuto = h('input', { type: 'radio', name: 'cmode', checked: !bill || bill.mode === 'auto' });
        const modeManual = h('input', { type: 'radio', name: 'cmode', checked: !!bill && bill.mode === 'manual' });
        const preview = h('div', { class: 'muted small', 'aria-live': 'polite', style: { margin: '4px 0 14px' } });

        function readValues() {
          return {
            balance: U.parseMoney(balance.input.value), aprBp: U.parsePercent(apr.input.value),
            payment: U.parseMoney(payment.input.value), day: Number(daySel.value),
          };
        }

        function updatePreview() {
          U.clear(preview);
          const v = readValues();
          if (v.balance == null || v.aprBp == null || v.aprBp > 10000 || !v.payment) return;
          const nextDate = S.after(S.make('monthly', U.todayISO(), v.day, null), U.todayISO());
          const fake = {
            cards: [], recurring: [{ id: 'r', amountCents: v.payment, schedule: S.make('monthly', nextDate, v.day, null) }],
          };
          const sim = R.simulateCard(fake, { balanceCents: v.balance, aprBp: v.aprBp, paymentRecurringId: 'r', nextInterestDate: nextDate });
          if (sim.paidOff) preview.appendChild(h('span', null, 'Nothing owed.'));
          else if (sim.never) preview.appendChild(neverWarning(v.payment, sim.firstInterest));
          else preview.appendChild(h('span', null, 'Interest next month: about ' + U.formatMoney(sim.firstInterest) +
            ' · Paid off by about ' + U.monthYearShort(sim.payoffDate)));
        }
        body.addEventListener('input', updatePreview);
        body.addEventListener('change', updatePreview);

        const del = card ? h('button', { type: 'button', class: 'linkbtn danger', onclick: () => remove() }, 'Delete card') : null;
        body.appendChild(h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); save(); } },
          name.el, balance.el, apr.el, payment.el, day.el,
          h('fieldset', { class: 'field', style: { border: 0, padding: 0, margin: '0 0 8px' } },
            h('legend', { class: 'label', style: { fontWeight: 500, padding: 0 } }, 'Payment'),
            h('label', { class: 'radio' }, modeAuto, 'Autopay — subtract it automatically'),
            h('label', { class: 'radio' }, modeManual, "I'll mark it paid each month")),
          isNew ? h('p', { class: 'muted small', style: { marginBottom: '8px' } },
            "We'll add a payment to your bills so it shows up before payday.") : null,
          preview,
          h('div', { class: 'btn-col' }, h('button', { type: 'submit', class: 'btn block' }, 'Save card'),
            del ? h('div', { class: 'right' }, del) : null)));
        updatePreview();

        function save() {
          const v = readValues();
          if (!ui.validateAll([
            [name, name.input.value.trim() ? null : 'Give the card a name.'],
            [balance, v.balance == null ? 'Enter $0 or more.' : null],
            [apr, v.aprBp == null || v.aprBp > 10000 ? 'Enter a rate between 0% and 100%.' : null],
            [payment, v.payment ? null : 'Enter a payment greater than $0.'],
          ])) return;
          const cardName = name.input.value.trim();
          const today = U.todayISO();
          const nextDate = S.onOrAfter(S.make('monthly', today, v.day, null), U.addDays(today, 1));
          const schedule = S.make('monthly', nextDate, v.day, null);
          const mode = modeAuto.checked ? 'auto' : 'manual';
          const ok = BT.store.commit((d) => {
            if (isNew) {
              const cardId = U.makeId('card_');
              const recId = U.makeId('rec_');
              const debtCat = d.categories.find((c) => c.name === 'Debt Payment' && c.kind === 'expense') ||
                d.categories.find((c) => c.kind === 'expense');
              d.recurring.push({
                id: recId, type: 'expense', name: cardName + ' payment', amountCents: v.payment, categoryId: debtCat.id,
                schedule, mode, nextDueDate: nextDate, active: v.balance > 0, cardId,
              });
              d.cards.push({ id: cardId, name: cardName, balanceCents: v.balance, aprBp: v.aprBp, paymentRecurringId: recId, nextInterestDate: nextDate });
              return;
            }
            const c = d.cards.find((x) => x.id === card.id);
            const r = d.recurring.find((x) => x.id === c.paymentRecurringId);
            c.name = cardName;
            c.aprBp = v.aprBp;
            if (v.balance !== c.balanceCents) {
              const diff = v.balance - c.balanceCents;
              c.balanceCents = v.balance;
              R.logCardEvent(d, c, today, 'adjustment', diff, null);
            }
            if (r) {
              const dayChanged = r.schedule.dayOfMonth !== v.day;
              r.name = cardName + ' payment';
              r.amountCents = v.payment;
              r.mode = mode;
              // A paid-off card can take new charges by editing the balance; its bill restarts then.
              if (c.balanceCents > 0 && !r.active) { r.active = true; r.schedule = schedule; r.nextDueDate = nextDate; c.nextInterestDate = nextDate; }
              if (dayChanged) { r.schedule = schedule; r.nextDueDate = nextDate; c.nextInterestDate = nextDate; }
              if (c.balanceCents === 0) r.active = false;
            }
          });
          if (!ok) return;
          BT.app.runCatchUp();
          api.close();
          ui.toast('Card saved.');
        }

        async function remove() {
          const ok = await ui.confirm({
            title: 'Delete ' + card.name + '?',
            body: 'Its monthly payment bill will be stopped. Past payment transactions stay in your history.',
            confirmText: 'Delete', danger: true,
          });
          if (!ok) return;
          api.close(true);
          BT.app.closeDialogRoute();
          ui.deleteWithUndo(card.name + ' deleted.', (d) => {
            const r = d.recurring.find((x) => x.id === card.paymentRecurringId);
            if (r) { r.active = false; r.cardId = null; }
            d.cards = d.cards.filter((c) => c.id !== card.id);
            d.cardEvents = d.cardEvents.filter((e) => e.cardId !== card.id);
          });
        }
      },
    });
  }

  BT.screens.cards = { title: 'Credit Cards', render };
  BT.dialogs.card = cardForm;
})();
