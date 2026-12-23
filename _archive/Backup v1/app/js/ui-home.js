// S1 Home (Dashboard): one glance at where I stand this month and before payday.
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  function isFirstRun(data) {
    return !data.transactions.length && !data.recurring.length && !data.cards.length;
  }

  function welcome() {
    return h('div', { class: 'card welcome' },
      h('h2', null, "Welcome! Let's get your money in one place."),
      h('div', { class: 'btn-col' },
        ui.navBtn('tx/new', 'Add your first expense'),
        ui.navBtn('salary', 'Set up your paycheck', true),
        ui.navBtn('recurring/new', 'Add a bill', true)),
      h('p', { class: 'muted small' }, 'Everything stays on this device. Nothing is sent anywhere.'));
  }

  function catchUpNotice() {
    const n = BT.app.state.notice;
    if (!n) return null;
    const parts = [];
    if (n.posted) parts.push(n.posted + (n.posted === 1 ? ' item was' : ' items were') + ' added automatically');
    if (n.interestCards) parts.push('interest was applied to ' + n.interestCards + (n.interestCards === 1 ? ' card' : ' cards'));
    const close = () => { BT.app.state.notice = null; BT.app.render(); };
    return h('div', { class: 'notice', role: 'status' },
      h('span', null, 'While you were away: ' + parts.join(' and ') + '. ',
        n.posted ? h('a', { href: '#/transactions/auto', onclick: () => { BT.app.state.notice = null; } }, 'See them') : null),
      h('button', { class: 'icon-btn', 'aria-label': 'Dismiss', onclick: close, style: { minHeight: '28px', fontSize: '16px' } }, '✕'));
  }

  function totalsCard(data, month) {
    const t = L.monthTotals(data, month);
    const cell = (label, value, cls) => h('div', null, h('div', { class: 'label' }, label), h('div', { class: 'value ' + cls }, value));
    return h('div', { class: 'card span-2' },
      h('div', { class: 'totals' },
        cell('Income', U.formatSigned(t.income), 'income'),
        cell('Spent', U.formatSigned(-t.expenses), 'expense'),
        cell('Net', U.formatSigned(t.net), t.net >= 0 ? 'income' : 'expense')),
      t.count ? null : h('p', { class: 'muted small', style: { textAlign: 'center', marginTop: '8px' } },
        'Nothing recorded for ' + U.monthName(month) + ' yet.'));
  }

  function paydayCard(data, today) {
    const p = L.payday(data, today);
    if (!p) {
      return h('div', { class: 'card' }, h('h2', null, 'Payday'),
        ui.empty("Set your pay schedule to see what's due before payday.", ui.navBtn('settings', 'Set up pay schedule')));
    }
    const short = p.leftAfter < 0;
    return h('div', { class: 'card' },
      h('p', null, 'Next payday: ', h('strong', null, U.longDate(p.nextPayday)),
        h('span', { class: 'muted' }, ' (in ' + p.daysUntil + (p.daysUntil === 1 ? ' day)' : ' days)'))),
      h('div', { style: { marginTop: '8px' } },
        ui.kv('Available now', U.formatMoney(p.available)),
        p.bills.length
          ? ui.kv('Bills before payday', U.formatMoney(p.stillDue) + ' (' + p.unpaidCount + ' unpaid)')
          : h('p', { class: 'muted small' }, 'No bills due before your next payday.')),
      h('div', { class: 'hero-line' }, h('span', null, 'Left after bills'),
        h('span', { class: 'big ' + (short ? 'expense' : '') }, U.formatMoney(p.leftAfter))),
      short ? h('p', { class: 'expense small right' }, 'Short by ' + U.formatMoney(-p.leftAfter)) : null,
      ui.cardFoot('payday', 'See bills'));
  }

  function spendingCard(data, month) {
    const rows = L.spendingByCategory(data, month);
    const body = rows.length
      ? BT.charts.spendingDonut(data, rows)
      : h('div', { class: 'empty' }, BT.charts.emptyRing(),
        h('p', null, 'No spending recorded for ' + U.monthName(month) + '.'),
        h('div', { class: 'btn-row' }, ui.navBtn('tx/new', 'Add expense')));
    return h('div', { class: 'card' }, h('h2', null, 'Where money went'), body,
      rows.length ? ui.cardFoot('transactions', 'See transactions') : null);
  }

  function budgetLine(r) {
    const pctUsed = Math.min(100, Math.round((r.spent / r.budget) * 100));
    const right = r.remaining < 0
      ? h('span', { class: 'expense' }, U.formatMoney(-r.remaining) + ' over budget')
      : h('span', null, U.formatMoney(r.remaining) + ' left of ' + U.formatMoney(r.budget));
    return h('div', { style: { marginBottom: '10px' } },
      h('div', { class: 'row small' }, h('strong', null, r.name), right),
      h('div', { class: 'bar ' + (r.status === 'ok' ? '' : r.status), role: 'img', 'aria-label': pctUsed + '% used' },
        h('span', { style: { width: pctUsed + '%' } })));
  }

  function budgetsCard(data, month) {
    const rows = L.budgetRows(data, month).filter((r) => r.budget != null)
      .sort((a, b) => b.spent - a.spent).slice(0, 5);
    return h('div', { class: 'card' }, h('h2', null, 'Budgets'),
      rows.length ? rows.map(budgetLine)
        : ui.empty("Set a monthly limit on any category to see what's left.", ui.navBtn('budgets', 'Set a budget')),
      rows.length ? ui.cardFoot('budgets', 'All budgets') : null);
  }

  function compareCard(data, month) {
    const c = L.compare(data, month);
    const title = h('h2', null, 'This month vs last');
    if (!c.lastHasData) {
      return h('div', { class: 'card' }, title,
        h('p', { class: 'muted' }, 'No data for ' + U.monthName(c.lastKey) + ", so there's nothing to compare yet."));
    }
    const line = (label, now, last, higherIsGood) => {
      const ch = L.change(now, last);
      const good = higherIsGood ? ch.diff >= 0 : ch.diff <= 0;
      return h('div', { class: 'row small', style: { flexWrap: 'wrap' } },
        h('strong', { style: { minWidth: '56px' } }, label),
        h('span', { class: 'num' }, U.formatMoney(now) + ' vs ' + U.formatMoney(last)),
        h('span', { class: 'num ' + (ch.diff === 0 ? 'muted' : good ? 'income' : 'expense') },
          U.formatSigned(ch.diff) + (ch.percent != null ? ' / ' + (ch.percent > 0 ? '+' : ch.percent < 0 ? '−' : '') + Math.abs(ch.percent) + '%' : '')));
    };
    return h('div', { class: 'card' }, title,
      line('Income', c.now.income, c.last.income, true),
      line('Spent', c.now.expenses, c.last.expenses, false),
      line('Net', c.now.net, c.last.net, true),
      ui.cardFoot('compare', 'Full comparison'));
  }

  function dueSoonCard(data, today) {
    const rows = L.dueSoon(data, today, 5);
    const body = rows.length
      ? rows.map(({ item, date, overdue }) => h('div', { class: 'list-row' },
        h('div', { class: 'grow' }, h('div', { class: 'ellipsis' }, h('strong', null, item.name)),
          h('div', { class: 'small' }, ui.amount(item.amountCents, item.type), ' ',
            overdue ? ui.tag('Overdue', 'overdue') : ui.tag('Due ' + U.shortDate(date)))),
        item.mode === 'manual'
          ? h('div', { class: 'actions' }, h('button', {
            class: 'btn small secondary', onclick: () => BT.dialogs.markPaid(item.id),
          }, item.type === 'income' ? 'Mark received' : 'Mark paid'))
          : h('span', { class: 'tag muted' }, 'Automatic')))
      : ui.empty('Add rent, bills, or your paycheck so they show up here.', ui.navBtn('recurring/new', 'Add a bill'));
    return h('div', { class: 'card' }, h('h2', null, 'Due soon'), body,
      rows.length ? ui.cardFoot('recurring', 'All bills & income') : null);
  }

  function debtCard(data, today) {
    if (!data.cards.length) return null;
    const total = data.cards.reduce((s, c) => s + c.balanceCents, 0);
    const interest = BT.recurring.interestInMonth(data, null, U.monthOf(today));
    return h('div', { class: 'card' },
      h('div', { class: 'row' }, h('span', null, 'Total card debt'), h('span', { class: 'big' }, U.formatMoney(total))),
      h('p', { class: 'muted small' }, 'Interest this month: ' + U.formatMoney(interest)),
      ui.cardFoot('cards', 'Cards'));
  }

  function render() {
    const data = BT.store.data;
    const month = BT.app.state.month;
    const today = U.todayISO();
    const head = ui.screenHead('Home', ui.monthSwitcher());
    if (isFirstRun(data)) return h('div', null, head, welcome());
    return h('div', { class: 'stack' }, head, catchUpNotice(),
      h('div', { class: 'cols' },
        totalsCard(data, month),
        h('div', { class: 'col' }, paydayCard(data, today), dueSoonCard(data, today), debtCard(data, today)),
        h('div', { class: 'col' }, spendingCard(data, month), budgetsCard(data, month), compareCard(data, month))));
  }

  BT.screens = BT.screens || {};
  BT.screens.home = { title: 'Home', render };
})();
