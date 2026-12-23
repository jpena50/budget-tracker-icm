// S3 Transactions: see, find, edit, and delete every transaction for a month.
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  const filters = { type: 'all', category: 'all', autoOnly: false };

  function sourceTags(t) {
    if (t.source === 'auto') return ui.tag('Auto-added', 'auto');
    if (t.source === 'marked-paid') return ui.tag(t.type === 'income' ? 'Marked received' : 'Marked paid', 'paid');
    return null;
  }

  function editTx(id) { location.hash = '#/tx/' + id; }

  function filtersRow(data) {
    const typeSel = ui.selectEl([
      { value: 'all', label: 'All' }, { value: 'expense', label: 'Expenses' }, { value: 'income', label: 'Income' },
    ], filters.type);
    typeSel.setAttribute('aria-label', 'Type');
    typeSel.addEventListener('change', () => { filters.type = typeSel.value; BT.app.render(); });

    const cats = [...data.categories].sort((a, b) => a.name.localeCompare(b.name));
    const catSel = ui.selectEl([{ value: 'all', label: 'All categories' }]
      .concat(cats.map((c) => ({ value: c.id, label: c.name }))), filters.category);
    catSel.setAttribute('aria-label', 'Category');
    catSel.addEventListener('change', () => { filters.category = catSel.value; BT.app.render(); });

    const auto = h('input', { type: 'checkbox', checked: filters.autoOnly });
    auto.addEventListener('change', () => { filters.autoOnly = auto.checked; BT.app.render(); });

    const active = filters.type !== 'all' || filters.category !== 'all' || filters.autoOnly;
    return h('div', { class: 'filters' }, typeSel, catSel,
      h('label', { class: 'check' }, auto, 'Only auto-added'),
      active ? h('button', { class: 'linkbtn', onclick: clearFilters }, 'Clear filters') : null);
  }

  function clearFilters() {
    filters.type = 'all'; filters.category = 'all'; filters.autoOnly = false;
    BT.app.render();
  }

  function applyFilters(list) {
    return list.filter((t) => (filters.type === 'all' || t.type === filters.type) &&
      (filters.category === 'all' || t.categoryId === filters.category) &&
      (!filters.autoOnly || t.source === 'auto'));
  }

  function mobileList(data, list) {
    const out = h('div', { class: 'only-mobile' });
    let lastDate = null;
    for (const t of list) {
      if (t.date !== lastDate) { out.appendChild(h('div', { class: 'date-head' }, U.longDate(t.date))); lastDate = t.date; }
      out.appendChild(h('div', {
        class: 'list-row tx-row', tabindex: 0, role: 'button',
        onclick: () => editTx(t.id), onkeydown: (e) => { if (e.key === 'Enter') editTx(t.id); },
      },
      h('div', { class: 'grow' },
        h('div', { class: 'ellipsis' }, h('strong', null, L.categoryName(data, t.categoryId)), ' ', sourceTags(t)),
        t.note ? h('div', { class: 'muted small ellipsis' }, t.note) : null),
      ui.amount(t.amountCents, t.type)));
    }
    return out;
  }

  function desktopTable(data, list) {
    const rows = list.map((t) => h('tr', { class: 'clickable', onclick: () => editTx(t.id) },
      h('td', { style: { whiteSpace: 'nowrap' } }, U.longDate(t.date)),
      h('td', null, L.categoryName(data, t.categoryId)),
      h('td', { class: 'muted' }, t.note),
      h('td', null, sourceTags(t)),
      h('td', { class: 'num' }, ui.amount(t.amountCents, t.type)),
      h('td', { class: 'num' }, h('a', { href: '#/tx/' + t.id, onclick: (e) => e.stopPropagation() }, 'Edit'))));
    return h('div', { class: 'only-desktop' }, h('table', { class: 'data' },
      h('thead', null, h('tr', null, h('th', null, 'Date'), h('th', null, 'Category'), h('th', null, 'Note'),
        h('th', null, 'Tags'), h('th', { class: 'num' }, 'Amount'), h('th', null, ''))),
      h('tbody', null, rows)));
  }

  function render(param) {
    // Arriving from the "While you were away" notice shows only auto-added items.
    if (param === 'auto') { filters.autoOnly = true; BT.app.state.param = null; }
    const data = BT.store.data;
    const month = BT.app.state.month;
    const head = ui.screenHead('Transactions', ui.monthSwitcher());
    const inMonth = L.txInMonth(data, month);
    const t = L.monthTotals(data, month);

    const summary = h('p', { class: 'num', style: { marginBottom: '12px' } },
      h('span', { style: { whiteSpace: 'nowrap' }, class: 'income' }, 'Income ' + U.formatSigned(t.income)), ' · ',
      h('span', { style: { whiteSpace: 'nowrap' }, class: 'expense' }, 'Spent ' + U.formatSigned(-t.expenses)), ' · ',
      h('span', { style: { whiteSpace: 'nowrap' }, class: t.net >= 0 ? 'income' : 'expense' }, 'Net ' + U.formatSigned(t.net)));

    let body;
    if (!data.transactions.length) {
      body = ui.empty('No transactions yet. Add your first one — it takes a few seconds.', ui.navBtn('tx/new', 'Add expense'));
    } else if (!inMonth.length) {
      body = ui.empty('Nothing recorded for ' + U.monthName(month) + '.', ui.navBtn('tx/new', 'Add expense'));
    } else {
      const list = applyFilters(inMonth).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      body = list.length
        ? h('div', null, mobileList(data, list), desktopTable(data, list))
        : ui.empty('No transactions match these filters.', h('button', { class: 'btn secondary', onclick: clearFilters }, 'Clear filters'));
    }
    return h('div', null, head, summary, data.transactions.length ? filtersRow(data) : null, h('div', { class: 'card' }, body));
  }

  BT.screens.transactions = { title: 'Transactions', render };
})();
