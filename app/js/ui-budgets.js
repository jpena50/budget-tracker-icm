// S4 Budgets: set optional monthly limits and see what's left in each category (US-3).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  let editingId = null;    // category whose inline editor is open
  let editingMonth = null; // the month that editor changes
  let fixingMonth = null;  // past month unlocked with "Fix a budget" (decision M)

  function closeEditor() { editingId = null; editingMonth = null; }

  // Leaving the screen locks past months again. The transaction form opens on top, so it doesn't count.
  window.addEventListener('hashchange', () => {
    if (!/^#\/(budgets|tx)\b/.test(location.hash)) { closeEditor(); fixingMonth = null; }
  });

  // Closed before saving, because a save redraws the screen straight away.
  function saveBudget(categoryId, month, amountCents, onlyThisMonth, message) {
    closeEditor();
    const saved = BT.store.commit((d) => BT.budgets.setBudget(d, categoryId, month, amountCents, onlyThisMonth));
    if (saved) ui.toast(message);
    else { editingId = categoryId; editingMonth = month; BT.app.render(); }
  }

  // "Change the budget for": only the month being fixed, or later ones too.
  function scopeChoice(month, through) {
    const only = h('input', { type: 'radio', name: 'bscope', checked: true });
    const later = h('input', { type: 'radio', name: 'bscope' });
    const el = h('fieldset', { class: 'field', style: { border: 0, padding: 0, margin: '0 0 8px' } },
      h('legend', { class: 'label', style: { fontWeight: 500, padding: 0 } }, 'Change the budget for'),
      h('label', { class: 'radio' }, only, 'Only ' + U.monthLabel(month)),
      h('label', { class: 'radio' }, later, BT.budgets.rangeLabel(month, through)));
    return { el, onlyThisMonth: () => only.checked };
  }

  function editor(r) {
    const month = editingMonth;
    const isFix = month < U.currentMonth();
    const through = isFix ? BT.budgets.carriesThrough(BT.store.data, r.categoryId, month, U.currentMonth()) : null;
    // If the next month has its own entry, both choices would do the same thing.
    const scope = isFix && through !== month ? scopeChoice(month, through) : null;
    const label = isFix ? r.name + ' budget for ' + U.monthLabel(month) : 'Monthly budget for ' + r.name;
    const hint = !isFix ? 'Applies from this month on, until you change it.'
      : scope ? null : 'Only ' + U.monthLabel(month) + ' will change.';
    const amount = ui.moneyField(label, r.budget, { autofocus: true, hint });
    const done = () => { closeEditor(); BT.app.render(); };
    const submit = (amountCents, verb) => {
      const only = !!scope && scope.onlyThisMonth();
      const months = isFix ? ' for ' + BT.budgets.rangeLabel(month, only ? month : through) : '';
      saveBudget(r.categoryId, month, amountCents, only, 'Budget ' + verb + months + '.');
    };
    const save = (e) => {
      e.preventDefault();
      const cents = U.parseMoney(amount.input.value);
      if (!ui.validateAll([[amount, cents == null || cents <= 0 ? 'Enter an amount greater than $0, or remove the budget.' : null]])) return;
      if (isFix && cents === r.budget) { done(); return; }
      submit(cents, 'saved');
    };
    const form = h('form', { class: 'list-row', style: { display: 'block' }, onsubmit: save, novalidate: true },
      amount.el,
      scope ? scope.el : null,
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn small', type: 'submit' }, 'Save'),
        h('button', { class: 'btn small secondary', type: 'button', onclick: done }, 'Cancel'),
        r.budget != null ? h('button', {
          class: 'linkbtn danger', type: 'button',
          onclick: () => submit(null, 'removed'),
        }, 'Remove budget') : null));
    setTimeout(() => amount.input.focus(), 0);
    return form;
  }

  function editButton(r, label, canEdit) {
    if (!canEdit) return null;
    return h('button', {
      class: 'btn small secondary', 'aria-label': label + ' for ' + r.name,
      onclick: () => { editingId = r.categoryId; editingMonth = BT.app.state.month; BT.app.render(); },
    }, label);
  }

  function budgetedRow(r, canEdit) {
    if (editingId === r.categoryId) return editor(r);
    const pctUsed = Math.min(100, Math.round((r.spent / r.budget) * 100));
    const over = r.remaining < 0;
    return h('div', { class: 'list-row', style: { display: 'block' } },
      h('div', { class: 'row' }, h('strong', null, r.name),
        h('span', { class: 'num small muted' }, U.formatMoney(r.spent) + ' of ' + U.formatMoney(r.budget))),
      h('div', { class: 'bar ' + (r.status === 'ok' ? '' : r.status), role: 'img', 'aria-label': pctUsed + '% of budget used' },
        h('span', { style: { width: pctUsed + '%' } })),
      h('div', { class: 'row' },
        h('span', null, r.status === 'over' ? ui.tag('Over budget', 'over') : r.status === 'near' ? ui.tag('Almost there', 'near') : null),
        h('span', { class: 'btn-row' },
          over ? h('strong', { class: 'expense num' }, U.formatMoney(-r.remaining) + ' over budget')
            : h('span', { class: 'num' }, 'Left: ', h('strong', null, U.formatMoney(r.remaining))),
          editButton(r, 'Edit', canEdit))));
  }

  function unbudgetedRow(r, canEdit) {
    if (editingId === r.categoryId) return editor(r);
    return h('div', { class: 'list-row' },
      h('div', { class: 'grow' }, h('strong', null, r.name), h('div', { class: 'muted small num' }, 'Spent ' + U.formatMoney(r.spent))),
      editButton(r, 'Set budget', canEdit));
  }

  // Past months are read-only until the user chooses to fix one.
  function pastMonthLine(month) {
    const fixing = fixingMonth === month;
    const toggle = () => { closeEditor(); fixingMonth = fixing ? null : month; BT.app.render(); };
    return h('div', { class: 'btn-row', style: { marginTop: '8px' } },
      h('span', { class: 'muted small' }, fixing ? 'Fixing budgets for ' + U.monthLabel(month) + '.'
        : 'Budgets for past months are kept as they were.'),
      fixing ? h('button', { class: 'btn small secondary', type: 'button', onclick: toggle }, 'Done')
        : h('button', { class: 'linkbtn', type: 'button', onclick: toggle }, 'Fix a budget for ' + U.monthLabel(month)));
  }

  function render() {
    const data = BT.store.data;
    const month = BT.app.state.month;
    if (editingMonth !== month) closeEditor();
    if (fixingMonth !== month) fixingMonth = null;
    const head = ui.screenHead('Budgets', ui.monthSwitcher());
    const rows = L.budgetRows(data, month);
    if (!rows.length) {
      return h('div', null, head, h('div', { class: 'card' },
        ui.empty("You don't have any expense categories yet.", ui.navBtn('categories', 'Add a category'))));
    }
    const isPast = month < U.currentMonth();
    const canEdit = month === U.currentMonth() || (isPast && fixingMonth === month);
    const pastLine = isPast ? pastMonthLine(month) : null;
    const budgeted = rows.filter((r) => r.budget != null);
    const unbudgeted = rows.filter((r) => r.budget == null);

    const total = budgeted.reduce((s, r) => s + r.budget, 0);
    const spent = budgeted.reduce((s, r) => s + r.spent, 0);
    const summary = budgeted.length
      ? h('div', { class: 'card span-2' }, h('p', { class: 'num' },
        'Budgeted ', h('strong', null, U.formatMoney(total)), ' · Spent ', h('strong', null, U.formatMoney(spent)),
        ' · ', total - spent >= 0 ? ['Left ', h('strong', null, U.formatMoney(total - spent))]
          : h('strong', { class: 'expense' }, U.formatMoney(spent - total) + ' over')), pastLine)
      : h('div', { class: 'card span-2' }, h('p', { class: 'muted' },
        'Budgets are optional. Set a monthly limit on any category to see how much you have left.'), pastLine);

    const futureNote = month <= U.currentMonth() ? null : h('p', { class: 'muted small', style: { marginTop: '8px' } },
      'You can set budgets for the current month. They carry forward to future months.');

    return h('div', null, head, h('div', { class: 'cols' }, summary,
      budgeted.length ? h('div', { class: 'card' }, h('h2', null, 'Budgeted categories'),
        budgeted.map((r) => budgetedRow(r, canEdit)), futureNote) : null,
      h('div', { class: 'card' }, h('h2', null, 'No budget'),
        unbudgeted.length ? unbudgeted.map((r) => unbudgetedRow(r, canEdit)) : h('p', { class: 'muted' }, 'Every category has a budget.'),
        budgeted.length ? null : futureNote),
      h('div', { class: 'span-2 right' }, ui.linkTo('categories', 'Manage categories →'))));
  }

  BT.screens.budgets = { title: 'Budgets', render };
})();
