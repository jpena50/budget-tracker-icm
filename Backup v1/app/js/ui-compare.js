// S5 Compare: this month vs last month (US-6).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  // "+$45.00 / +12%", or "/ new" when last month was $0 (Δ% only when last > 0).
  function changeText(now, last) {
    const ch = L.change(now, last);
    if (ch.diff === 0) return '$0.00';
    const pct = ch.percent == null ? 'new' : (ch.percent > 0 ? '+' : ch.percent < 0 ? '−' : '') + Math.abs(ch.percent) + '%';
    return U.formatSigned(ch.diff) + ' / ' + pct;
  }

  // Green when it's good news (income up, spending down), red when it's not.
  function changeClass(now, last, higherIsGood) {
    const diff = now - last;
    if (diff === 0) return 'muted';
    return (higherIsGood ? diff > 0 : diff < 0) ? 'income' : 'expense';
  }

  function render() {
    const data = BT.store.data;
    const month = BT.app.state.month;
    const c = L.compare(data, month);
    const nowName = U.monthName(month);
    const lastName = U.monthName(c.lastKey);
    const head = ui.screenHead('This month vs last', ui.monthSwitcher());

    if (!c.now.count && !c.lastHasData) {
      return h('div', null, head, h('div', { class: 'card' },
        ui.empty('No transactions in ' + nowName + ' or ' + lastName + ' yet.', ui.navBtn('tx/new', 'Add expense'))));
    }

    const rows = [
      { name: 'Income', now: c.now.income, last: c.last.income, good: true, bold: true },
      { name: 'Spent', now: c.now.expenses, last: c.last.expenses, good: false, bold: true },
      { name: 'Net', now: c.now.net, last: c.last.net, good: true, bold: true },
    ].concat(c.categories.map((r) => ({ name: r.name, now: r.now, last: r.last, good: false })));

    const showLast = c.lastHasData;
    const fmt = (cents) => (cents < 0 ? '−' + U.formatMoney(-cents) : U.formatMoney(cents));

    const table = h('table', { class: 'data only-desktop' },
      h('thead', null, h('tr', null, h('th', null, ''), h('th', { class: 'num' }, nowName),
        showLast ? h('th', { class: 'num' }, lastName) : null, showLast ? h('th', { class: 'num' }, 'Change') : null)),
      h('tbody', null, rows.map((r, i) => h('tr', { class: i === 3 ? 'divider' : null },
        h('td', null, r.bold ? h('strong', null, r.name) : r.name),
        h('td', { class: 'num' }, fmt(r.now)),
        showLast ? h('td', { class: 'num' }, fmt(r.last)) : null,
        showLast ? h('td', { class: 'num ' + changeClass(r.now, r.last, r.good) }, changeText(r.now, r.last)) : null))));

    const stacked = h('div', { class: 'only-mobile' }, rows.map((r) => h('div', { class: 'list-row', style: { display: 'block' } },
      h('div', null, r.bold ? h('strong', null, r.name) : r.name),
      h('div', { class: 'num small muted' }, nowName.slice(0, 3) + ' ' + fmt(r.now) + (showLast ? ' · ' + lastName.slice(0, 3) + ' ' + fmt(r.last) : '')),
      showLast ? h('div', { class: 'num small ' + changeClass(r.now, r.last, r.good) }, changeText(r.now, r.last)) : null)));

    const notes = [];
    if (!showLast) notes.push(h('p', { class: 'muted', style: { marginBottom: '12px' } }, 'No data for ' + lastName + ", so there's nothing to compare yet."));
    const after = month === U.currentMonth()
      ? h('p', { class: 'muted small', style: { marginTop: '12px' } }, nowName + " isn't over yet, so these numbers will change.") : null;

    return h('div', null, head, h('div', { class: 'card' }, notes, table, stacked, after));
  }

  BT.screens.compare = { title: 'Compare', render };
})();
