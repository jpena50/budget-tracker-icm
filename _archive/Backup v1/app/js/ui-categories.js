// S13 Categories: add, rename, and delete categories (US-2).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  let renamingId = null;
  let addOpen = false;
  let addKind = 'expense';

  function usageText(u) {
    const parts = [];
    if (u.transactions) parts.push(u.transactions + (u.transactions === 1 ? ' transaction' : ' transactions'));
    if (u.recurring) parts.push(u.recurring + (u.recurring === 1 ? ' bill' : ' bills'));
    if (u.budgets) parts.push(u.budgets === 1 ? 'a budget' : u.budgets + ' budgets');
    return parts.join(' and ').replace(/ and (?=.* and )/g, ', ');
  }

  function addForm() {
    const nameField = ui.field('Name', h('input', { type: 'text', maxlength: 40, autofocus: true }));
    const kind = ui.segmented([{ value: 'expense', label: 'Spending' }, { value: 'income', label: 'Income' }], addKind, (v) => { addKind = v; });
    const submit = (e) => {
      e.preventDefault();
      const err = BT.categoryNameError(BT.store.data, nameField.input.value);
      if (!ui.validateAll([[nameField, err]])) return;
      const name = nameField.input.value.trim();
      if (BT.store.commit((d) => { d.categories.push({ id: U.makeId('cat_'), name, kind: addKind }); })) {
        addOpen = false;
        ui.toast(name + ' added.');
      }
    };
    setTimeout(() => nameField.input.focus(), 0);
    return h('form', { class: 'card', novalidate: true, onsubmit: submit }, h('h2', null, 'Add category'), nameField.el,
      h('div', { class: 'field' }, h('div', { class: 'label' }, 'Type'), h('div', null, kind)),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn', type: 'submit' }, 'Add'),
        h('button', { class: 'btn secondary', type: 'button', onclick: () => { addOpen = false; BT.app.render(); } }, 'Cancel')));
  }

  function renameRow(c) {
    const f = ui.field('New name for ' + c.name, h('input', { type: 'text', maxlength: 40, value: c.name }));
    const submit = (e) => {
      e.preventDefault();
      if (!ui.validateAll([[f, BT.categoryNameError(BT.store.data, f.input.value, c.id)]])) return;
      const name = f.input.value.trim();
      if (BT.store.commit((d) => { d.categories.find((x) => x.id === c.id).name = name; })) { renamingId = null; ui.toast('Category renamed.'); }
    };
    setTimeout(() => { f.input.focus(); f.input.select(); }, 0);
    return h('form', { class: 'list-row', style: { display: 'block' }, novalidate: true, onsubmit: submit }, f.el,
      h('div', { class: 'btn-row' }, h('button', { class: 'btn small', type: 'submit' }, 'Save'),
        h('button', { class: 'btn small secondary', type: 'button', onclick: () => { renamingId = null; BT.app.render(); } }, 'Cancel')));
  }

  async function remove(c) {
    const data = BT.store.data;
    const u = L.categoryUsage(data, c.id);
    const used = u.transactions + u.recurring + u.budgets > 0;
    if (!used) {
      const ok = await ui.confirm({ title: 'Delete ' + c.name + '?', confirmText: 'Delete', danger: true });
      if (ok) ui.deleteWithUndo(c.name + ' deleted.', (d) => { d.categories = d.categories.filter((x) => x.id !== c.id); });
      return;
    }
    const targets = L.categoriesOfKind(data, c.kind).filter((x) => x.id !== c.id);
    if (!targets.length) {
      const ok = await ui.confirm({
        title: 'Delete ' + c.name + '?',
        body: c.name + ' is the only ' + (c.kind === 'income' ? 'income' : 'spending') + ' category. Add another one first so its transactions have somewhere to go.',
        confirmText: 'Add category',
      });
      if (ok) { addOpen = true; addKind = c.kind; BT.app.render(); }
      return;
    }
    const sel = ui.selectEl(targets.map((t) => ({ value: t.id, label: t.name })), targets[0].id);
    const ok = await ui.confirm({
      title: 'Delete ' + c.name + '?',
      body: h('div', null, h('p', { style: { marginBottom: '12px' } }, c.name + ' is used by ' + usageText(u) + '. Move them to another category first.'),
        ui.field('Move to', sel).el),
      confirmText: 'Move and delete', danger: true,
    });
    if (!ok) return;
    const target = sel.value;
    ui.deleteWithUndo(c.name + ' deleted.', (d) => {
      d.transactions.forEach((t) => { if (t.categoryId === c.id) t.categoryId = target; });
      d.recurring.forEach((r) => { if (r.categoryId === c.id) r.categoryId = target; });
      // A budget month the target already has keeps the target's own amount.
      const taken = new Set(d.budgets.filter((b) => b.categoryId === target).map((b) => b.effectiveFrom));
      d.budgets = d.budgets.filter((b) => b.categoryId !== c.id || !taken.has(b.effectiveFrom));
      d.budgets.forEach((b) => { if (b.categoryId === c.id) b.categoryId = target; });
      d.categories = d.categories.filter((x) => x.id !== c.id);
    });
  }

  function section(data, kind, title) {
    const cats = L.categoriesOfKind(data, kind);
    const rows = cats.map((c) => {
      if (renamingId === c.id) return renameRow(c);
      const n = L.categoryUsage(data, c.id).transactions;
      return h('div', { class: 'list-row' },
        h('div', { class: 'grow' }, h('strong', null, c.name), h('div', { class: 'muted small' }, n + (n === 1 ? ' transaction' : ' transactions'))),
        h('div', { class: 'actions' },
          h('button', { class: 'btn small secondary', 'aria-label': 'Rename ' + c.name, onclick: () => { renamingId = c.id; BT.app.render(); } }, 'Rename'),
          h('button', { class: 'linkbtn danger', 'aria-label': 'Delete ' + c.name, onclick: () => remove(c) }, 'Delete')));
    });
    return h('div', { class: 'card' }, h('h2', null, title),
      rows.length ? rows : ui.empty('No ' + (kind === 'income' ? 'income' : 'spending') + ' categories.',
        h('button', { class: 'btn secondary', onclick: () => { addOpen = true; addKind = kind; BT.app.render(); } }, 'Add one')));
  }

  function render() {
    const data = BT.store.data;
    const head = ui.screenHead('Categories', addOpen ? null
      : h('button', { class: 'btn', onclick: () => { addOpen = true; BT.app.render(); } }, '+ Add category'));
    return h('div', { class: 'stack' }, head, addOpen ? addForm() : null,
      h('div', { class: 'cols' }, section(data, 'expense', 'Spending'), section(data, 'income', 'Income')));
  }

  BT.screens.categories = { title: 'Categories', render };
})();
