// S4 Budgets: set optional monthly limits and see what's left in each category (US-3).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  let editingId = null; // category whose inline editor is open

  // Budgets are written into the current month's record, so "applies until I change it" is automatic.
  function setBudget(categoryId, amountCents) {
    const from = U.currentMonth() + '-01';
    return BT.store.commit((d) => {
      const rec = d.budgets.find((b) => b.categoryId === categoryId && b.effectiveFrom === from);
      if (rec) rec.amountCents = amountCents;
      else d.budgets.push({ id: U.makeId('bud_'), categoryId, amountCents, effectiveFrom: from });
    });
  }

  function editor(r) {
    const amount = ui.moneyField('Monthly budget for ' + r.name, r.budget, {
      autofocus: true, hint: 'Applies from this month on, until you change it.',
    });
    const done = () => { editingId = null; BT.app.render(); };
    const save = (e) => {
      e.preventDefault();
      const cents = U.parseMoney(amount.input.value);
      if (!ui.validateAll([[amount, cents == null || cents <= 0 ? 'Enter an amount greater than $0, or remove the budget.' : null]])) return;
      if (setBudget(r.categoryId, cents)) { editingId = null; ui.toast('Budget saved.'); }
    };
    const form = h('form', { class: 'list-row', style: { display: 'block' }, onsubmit: save, novalidate: true },
      amount.el,
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn small', type: 'submit' }, 'Save'),
        h('button', { class: 'btn small secondary', type: 'button', onclick: done }, 'Cancel'),
        r.budget != null ? h('button', {
          class: 'linkbtn danger', type: 'button',
          onclick: () => { if (setBudget(r.categoryId, null)) { editingId = null; ui.toast('Budget removed.'); } },
        }, 'Remove budget') : null));
    setTimeout(() => amount.input.focus(), 0);
    return form;
  }

  function editButton(r, label, canEdit) {
    if (!canEdit) return null;
    return h('button', {
      class: 'btn small secondary', 'aria-label': label + ' for ' + r.name,
      onclick: () => { editingId = r.categoryId; BT.app.render(); },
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

  function render() {
    const data = BT.store.data;
    const month = BT.app.state.month;
    const head = ui.screenHead('Budgets', ui.monthSwitcher());
    const rows = L.budgetRows(data, month);
    if (!rows.length) {
      return h('div', null, head, h('div', { class: 'card' },
        ui.empty("You don't have any expense categories yet.", ui.navBtn('categories', 'Add a category'))));
    }
    const canEdit = month === U.currentMonth();
    const budgeted = rows.filter((r) => r.budget != null);
    const unbudgeted = rows.filter((r) => r.budget == null);

    const total = budgeted.reduce((s, r) => s + r.budget, 0);
    const spent = budgeted.reduce((s, r) => s + r.spent, 0);
    const summary = budgeted.length
      ? h('div', { class: 'card span-2' }, h('p', { class: 'num' },
        'Budgeted ', h('strong', null, U.formatMoney(total)), ' · Spent ', h('strong', null, U.formatMoney(spent)),
        ' · ', total - spent >= 0 ? ['Left ', h('strong', null, U.formatMoney(total - spent))]
          : h('strong', { class: 'expense' }, U.formatMoney(spent - total) + ' over')))
      : h('div', { class: 'card span-2' }, h('p', { class: 'muted' },
        'Budgets are optional. Set a monthly limit on any category to see how much you have left.'));

    const pastNote = canEdit ? null : h('p', { class: 'muted small', style: { marginTop: '8px' } },
      month < U.currentMonth() ? 'Budgets for past months are kept as they were.' : 'You can set budgets for the current month. They carry forward to future months.');

    return h('div', null, head, h('div', { class: 'cols' }, summary,
      budgeted.length ? h('div', { class: 'card' }, h('h2', null, 'Budgeted categories'),
        budgeted.map((r) => budgetedRow(r, canEdit)), pastNote) : null,
      h('div', { class: 'card' }, h('h2', null, 'No budget'),
        unbudgeted.length ? unbudgeted.map((r) => unbudgetedRow(r, canEdit)) : h('p', { class: 'muted' }, 'Every category has a budget.'),
        budgeted.length ? null : pastNote),
      h('div', { class: 'span-2 right' }, ui.linkTo('categories', 'Manage categories →'))));
  }

  BT.screens.budgets = { title: 'Budgets', render };
})();
