// S2 Add / Edit Transaction dialog: record money in or out in a few seconds.
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;
  const NEW_CAT = '__new__';

  // Shared with S13: returns an error message or null.
  function categoryNameError(data, name, exceptId) {
    const trimmed = name.trim();
    if (!trimmed) return 'Enter a name.';
    const clash = data.categories.find((c) => c.id !== exceptId && c.name.toLowerCase() === trimmed.toLowerCase());
    return clash ? 'You already have a category called ' + clash.name + '.' : null;
  }

  function addCategory(name, kind) {
    const id = U.makeId('cat_');
    const ok = BT.store.commit((d) => { d.categories.push({ id, name: name.trim(), kind }); });
    return ok ? id : null;
  }

  function open(param) {
    const data = BT.store.data;
    const isEdit = param !== 'new' && param !== 'new-income';
    const existing = isEdit ? data.transactions.find((t) => t.id === param) || null : null;

    if (isEdit && !existing) {
      return ui.modal({
        title: 'Transaction', onClose: BT.app.closeDialogRoute,
        build: (body, api) => body.append(h('p', null, "That transaction doesn't exist anymore."),
          h('div', { class: 'btn-row', style: { marginTop: '16px' } }, h('button', { class: 'btn', onclick: () => api.close() }, 'Close'))),
      });
    }

    let type = existing ? existing.type : param === 'new-income' ? 'income' : 'expense';
    const titleFor = () => (isEdit ? 'Edit ' : 'Add ') + type;

    return ui.modal({
      title: titleFor(), guardDirty: true, onClose: BT.app.closeDialogRoute,
      build: (body, api) => {
        const amount = ui.moneyField('Amount', existing ? existing.amountCents : null, { autofocus: true });
        const catWrap = h('div');
        let category = null;
        let lastCatByType = { expense: null, income: null };
        const date = ui.field('Date', h('input', { type: 'date', value: existing ? existing.date : U.todayISO(), required: true }));
        const noteInput = h('input', { type: 'text', maxlength: 120, value: existing ? existing.note : '', placeholder: 'e.g. Sold old bike' });
        const note = ui.field('Note (optional)', noteInput);
        const counter = h('div', { class: 'hint' });
        noteInput.addEventListener('input', () => {
          counter.textContent = noteInput.value.length >= 100 ? noteInput.value.length + '/120' : '';
        });
        note.el.insertBefore(counter, note.el.lastChild);

        function buildCategory(selectedId) {
          U.clear(catWrap);
          const cats = L.categoriesOfKind(BT.store.data, type);
          if (!cats.length) {
            category = null;
            catWrap.appendChild(h('div', { class: 'field' }, h('div', { class: 'label' }, 'Category'),
              h('p', { class: 'muted' }, 'No ' + type + ' categories yet.'), newCategoryInline()));
            return;
          }
          const options = [{ value: '', label: 'Pick a category' }]
            .concat(cats.map((c) => ({ value: c.id, label: c.name })), [{ value: NEW_CAT, label: '+ New category…' }]);
          const sel = ui.selectEl(options, selectedId || '');
          category = ui.field('Category', sel);
          sel.addEventListener('change', () => {
            if (sel.value === NEW_CAT) { sel.value = ''; catWrap.appendChild(newCategoryInline()); }
            else lastCatByType[type] = sel.value;
          });
          catWrap.appendChild(category.el);
        }

        function newCategoryInline() {
          const existingInline = catWrap.querySelector('.new-cat');
          if (existingInline) { existingInline.querySelector('input').focus(); return h('span'); }
          const nameField = ui.field('New category name', h('input', { type: 'text', maxlength: 40 }));
          const box = h('div', { class: 'new-cat' }, nameField.el,
            h('div', { class: 'btn-row', style: { marginTop: '-6px', marginBottom: '14px' } },
              h('button', {
                type: 'button', class: 'btn small secondary',
                onclick: () => {
                  const err = categoryNameError(BT.store.data, nameField.input.value);
                  if (err) { nameField.setError(err); nameField.input.focus(); return; }
                  const id = addCategory(nameField.input.value, type);
                  if (id) { lastCatByType[type] = id; buildCategory(id); }
                },
              }, 'Add')));
          setTimeout(() => nameField.input.focus(), 0);
          return box;
        }

        const typeToggle = ui.segmented([{ value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }], type, (v) => {
          if (v === type) return;
          type = v;
          api.setTitle(titleFor());
          saveBtn.textContent = 'Save ' + type;
          // Switching type clears a category of the wrong kind.
          buildCategory(lastCatByType[type]);
        });

        const link = existing && existing.recurringId ? linkInfo(data, existing) : null;

        const saveBtn = h('button', { type: 'submit', class: 'btn block' }, 'Save ' + type);
        const again = isEdit ? null : h('button', { type: 'button', class: 'linkbtn', onclick: () => save(true) }, 'Save and add another');
        const del = isEdit ? h('button', { type: 'button', class: 'linkbtn danger', onclick: () => remove() }, 'Delete') : null;

        const form = h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); save(false); } },
          h('div', { class: 'field' }, typeToggle), amount.el, catWrap, date.el, note.el, link,
          h('div', { class: 'btn-col', style: { marginTop: '8px' } }, saveBtn,
            h('div', { class: 'btn-row', style: { justifyContent: 'space-between' } }, again || h('span'), del)));
        body.appendChild(form);
        if (existing) lastCatByType[type] = existing.categoryId;
        buildCategory(existing ? existing.categoryId : null);

        function save(addAnother) {
          const cents = U.parseMoney(amount.input.value);
          const amountMsg = amount.input.value.trim() === '' ? 'Enter an amount.'
            : cents == null || cents <= 0 ? 'Enter an amount greater than $0.' : null;
          const checks = [[amount, amountMsg]];
          if (category) checks.push([category, category.input.value ? null : 'Pick a category.']);
          checks.push([date, U.isValidISO(date.input.value) ? null : 'Pick a date.']);
          if (!ui.validateAll(checks) || !category) return;

          const values = {
            type, amountCents: cents, categoryId: category.input.value, date: date.input.value, note: noteInput.value.trim(),
          };
          const ok = BT.store.commit((d) => {
            if (existing) {
              // Editing never changes the recurring link (schema).
              Object.assign(d.transactions.find((t) => t.id === existing.id), values);
            } else {
              d.transactions.push({ id: U.makeId('tx_'), ...values, source: 'manual', recurringId: null, occurrenceDate: null });
            }
          });
          if (!ok) return;
          const label = type === 'income' ? 'Income saved.' : 'Expense saved.';
          if (addAnother) {
            ui.toast(label);
            amount.input.value = '';
            noteInput.value = '';
            api.markClean();
            amount.input.focus();
          } else {
            api.close();
            ui.toast(label);
          }
        }

        async function remove() {
          const linked = existing.recurringId ? h('p', { style: { marginTop: '8px' } }, "This won't add it again automatically.") : null;
          const ok = await ui.confirm({
            title: 'Delete ' + type + '?',
            body: h('div', null, h('p', null, U.formatMoney(existing.amountCents) + ' · ' + L.categoryName(data, existing.categoryId) + ' · ' + U.shortDate(existing.date)), linked),
            confirmText: 'Delete', danger: true,
          });
          if (!ok) return;
          api.close(true);
          BT.app.closeDialogRoute();
          ui.deleteWithUndo('Transaction deleted.', (d) => { d.transactions = d.transactions.filter((t) => t.id !== existing.id); });
        }
      },
    });
  }

  function linkInfo(data, tx) {
    const item = data.recurring.find((r) => r.id === tx.recurringId);
    // The name links to S7 (Decision K), so a settled S6 row opened here can still reach its item.
    const name = item ? h('a', { href: '#/recurring/' + encodeURIComponent(item.id) }, h('strong', null, item.name + ' →'))
      : h('strong', null, 'a recurring item');
    const due = ' (due ' + U.shortDate(tx.occurrenceDate) + ').';
    return h('p', { class: 'muted small', style: { marginBottom: '14px' } },
      tx.source === 'auto' ? 'Auto-added from ' : 'Marked paid for ', name, due);
  }

  BT.dialogs = BT.dialogs || {};
  BT.dialogs.transaction = open;
  BT.categoryNameError = categoryNameError;
})();
