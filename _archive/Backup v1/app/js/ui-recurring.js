// S6 Bills & Income: see and manage everything that repeats, and settle manual items (US-7).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const S = BT.schedule;
  const ui = BT.ui;
  const h = U.h;

  let tab = 'expense';
  let showStopped = false;

  function markButton(item) {
    return h('button', {
      class: 'btn small secondary', onclick: (e) => { e.stopPropagation(); BT.dialogs.markPaid(item.id); },
    }, item.type === 'income' ? 'Mark received' : 'Mark paid');
  }

  function itemRow(data, item, today) {
    const card = item.cardId ? data.cards.find((c) => c.id === item.cardId) : null;
    const fromSalary = data.settings.salary && data.settings.salary.paycheckRecurringId === item.id;
    const occ = item.mode === 'manual' ? L.unsettled(item, today)[0] : null;
    const status = item.mode === 'manual'
      ? (occ.overdue ? ui.tag('Overdue', 'overdue') : ui.tag('Due ' + U.shortDate(occ.date)))
      : h('span', { class: 'muted' }, 'Next: ' + U.shortDate(item.nextDueDate));
    const open = () => { location.hash = '#/recurring/' + item.id; };
    return h('div', {
      class: 'list-row tx-row', tabindex: 0, role: 'button', 'aria-label': 'Edit ' + item.name,
      onclick: open, onkeydown: (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) open(); },
    },
    h('div', { class: 'grow' },
      h('div', { class: 'row', style: { justifyContent: 'flex-start', flexWrap: 'wrap' } },
        h('strong', null, item.name), ui.amount(item.amountCents, item.type),
        ui.tag(item.mode === 'auto' ? 'Automatic' : 'Manual', item.mode === 'auto' ? 'auto' : 'muted')),
      h('div', { class: 'small' }, h('span', { class: 'muted' }, S.describe(item.schedule) + ' · '), status),
      card ? h('div', { class: 'small muted' }, 'Payment for ',
        h('a', { href: '#/cards', onclick: (e) => e.stopPropagation() }, card.name)) : null,
      fromSalary ? h('div', { class: 'small muted' }, 'From salary calculator') : null),
    item.mode === 'manual' ? h('div', { class: 'actions' }, markButton(item)) : null);
  }

  function stoppedRow(item) {
    return h('div', { class: 'list-row muted' },
      h('div', { class: 'grow' }, h('strong', null, item.name), h('div', { class: 'small' },
        U.formatMoney(item.amountCents) + ' · ' + S.describe(item.schedule))),
      // A paid-off card's bill restarts from the card screen, not here.
      item.cardId ? null : h('button', {
        class: 'btn small secondary', onclick: () => { location.hash = '#/recurring/' + item.id; },
      }, 'Restart'));
  }

  function needsAttention(data, today) {
    const rows = L.overdueManual(data, today);
    if (!rows.length) return null;
    // One button per item: Mark paid always settles the earliest occurrence.
    const firstPerItem = new Set();
    return h('div', { class: 'card' }, h('h2', null, 'Needs attention'),
      rows.map(({ item, date }) => {
        const first = !firstPerItem.has(item.id);
        firstPerItem.add(item.id);
        return h('div', { class: 'list-row' },
          h('div', { class: 'grow' }, h('strong', null, item.name),
            h('div', { class: 'small' }, h('span', { class: 'muted' }, 'Due ' + U.shortDate(date) + ' · '),
              ui.amount(item.amountCents, item.type), ' ', ui.tag('Overdue', 'overdue'))),
          first ? h('div', { class: 'actions' }, markButton(item)) : null);
      }));
  }

  function explainer() {
    if (BT.app.state.hideRecurringHelp) return null;
    return h('div', { class: 'notice small' },
      h('span', null, h('strong', null, 'Automatic'), ' items are added on their due date. ',
        h('strong', null, 'Manual'), ' items wait for you to press Mark paid.'),
      h('button', {
        class: 'icon-btn', 'aria-label': 'Dismiss', style: { minHeight: '28px', fontSize: '16px' },
        onclick: () => { BT.app.state.hideRecurringHelp = true; BT.app.render(); },
      }, '✕'));
  }

  function render() {
    const data = BT.store.data;
    const today = U.todayISO();
    const head = ui.screenHead('Bills & Income', ui.navBtn('recurring/new' + (tab === 'income' ? '-income' : ''), '+ Add recurring'));

    if (!data.recurring.length) {
      return h('div', null, head, h('div', { class: 'card' }, ui.empty(
        'Add rent, bills, and your paycheck once, and the app keeps track of them every month.',
        ui.navBtn('recurring/new', 'Add a bill'), ui.navBtn('salary', 'Set up my paycheck', true))));
    }

    const active = data.recurring.filter((r) => r.active && r.type === tab)
      .sort((a, b) => (a.nextDueDate < b.nextDueDate ? -1 : 1));
    const stopped = data.recurring.filter((r) => !r.active);

    const listBody = active.length ? active.map((item) => itemRow(data, item, today))
      : tab === 'expense'
        ? ui.empty('No bills yet.', ui.navBtn('recurring/new', 'Add a bill'))
        : ui.empty('No regular income yet.', ui.navBtn('recurring/new-income', 'Add income'), ui.navBtn('salary', 'Use salary calculator', true));

    const tabs = ui.segmented([{ value: 'expense', label: 'Bills' }, { value: 'income', label: 'Income' }], tab,
      (v) => { tab = v; BT.app.render(); });

    const stoppedBox = stopped.length ? h('div', { class: 'card' },
      h('button', {
        class: 'linkbtn', 'aria-expanded': String(showStopped),
        onclick: () => { showStopped = !showStopped; BT.app.render(); },
      }, (showStopped ? '▾ ' : '▸ ') + 'Stopped (' + stopped.length + ')'),
      showStopped ? stopped.map(stoppedRow) : null) : null;

    return h('div', { class: 'stack' }, head, needsAttention(data, today), h('div', null, tabs), explainer(),
      h('div', { class: 'card' }, listBody), stoppedBox);
  }

  BT.screens.recurring = { title: 'Bills & Income', render };
})();
