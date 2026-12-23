// S7 Add / Edit Recurring Item dialog and S8 Mark Paid / Mark Received dialog (US-7).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const S = BT.schedule;
  const ui = BT.ui;
  const h = U.h;

  function cardOf(data, item) { return item && item.cardId ? data.cards.find((c) => c.id === item.cardId) : null; }

  // ---------- S7 ----------
  function recurringForm(param) {
    const data = BT.store.data;
    const isNew = param === 'new' || param === 'new-income';
    const item = isNew ? null : data.recurring.find((r) => r.id === param);
    if (!isNew && !item) {
      return ui.modal({
        title: 'Recurring item', onClose: BT.app.closeDialogRoute,
        build: (body, api) => body.append(h('p', null, "That item doesn't exist anymore."),
          h('div', { class: 'btn-row', style: { marginTop: '16px' } }, h('button', { class: 'btn', onclick: () => api.close() }, 'Close'))),
      });
    }
    const card = cardOf(data, item);
    const restarting = item && !item.active;
    let type = item ? item.type : param === 'new-income' ? 'income' : 'expense';
    const noun = () => (type === 'income' ? 'income' : 'bill');
    const title = () => (restarting ? 'Restart ' + item.name : (isNew ? 'Add ' : 'Edit ') + noun());

    return ui.modal({
      title: title(), guardDirty: true, onClose: BT.app.closeDialogRoute,
      build: (body, api) => {
        const today = U.todayISO();
        const sched = item ? item.schedule : null;
        const name = ui.field('Name', h('input', { type: 'text', maxlength: 40, value: item ? item.name : '', placeholder: 'e.g. Rent', autofocus: true }));
        const amount = ui.moneyField('Amount', item ? item.amountCents : null);
        const catBox = h('div');
        let category;
        const freqBox = h('div');
        const dayBox = h('div');
        const dateBox = h('div');
        let freq = sched ? sched.frequency : 'monthly';
        let day = sched && sched.dayOfMonth ? sched.dayOfMonth : Number(today.slice(8, 10));
        let semi = sched && sched.semimonthlyDays ? sched.semimonthlyDays.slice() : [1, 15];
        let dayField = null;
        let semiFields = null;
        const nextInput = h('input', { type: 'date' });
        const nextDate = ui.field(type === 'income' ? 'Next payday' : 'Next due date', nextInput);
        const pastWarn = h('div', { class: 'hint warning-text' });
        nextDate.el.insertBefore(pastWarn, nextDate.el.lastChild);
        let dateTouched = !!item && !restarting;

        function buildCategory() {
          U.clear(catBox);
          const cats = L.categoriesOfKind(BT.store.data, type);
          const fallback = type === 'income' ? (cats.find((c) => c.name === 'Income') || cats[0]) : null;
          const sel = ui.selectEl([{ value: '', label: 'Pick a category' }].concat(cats.map((c) => ({ value: c.id, label: c.name }))),
            item && item.type === type ? item.categoryId : fallback ? fallback.id : '');
          if (card) sel.disabled = true;
          category = ui.field('Category', sel);
          catBox.appendChild(category.el);
        }

        function defaultNext() {
          if (freq === 'monthly') return S.onOrAfter(S.make('monthly', today, day, null), today);
          if (freq === 'semimonthly') return S.onOrAfter(S.make('semimonthly', today, null, semi), today);
          return today;
        }

        function buildSchedule() {
          U.clear(freqBox); U.clear(dayBox);
          dayField = null; semiFields = null;
          if (type === 'expense') {
            freq = 'monthly'; // bills are monthly only (schema)
            freqBox.appendChild(h('div', { class: 'field' }, h('div', { class: 'label' }, 'How often'), h('div', null, 'Monthly')));
          } else {
            const sel = ui.selectEl(Object.entries(S.FREQUENCY_LABELS).map(([value, label]) => ({ value, label })), freq);
            sel.addEventListener('change', () => { freq = sel.value; buildSchedule(); });
            freqBox.appendChild(ui.field('How often', sel).el);
          }
          if (freq === 'monthly') {
            const sel = ui.selectEl(ui.dayOptions(), day);
            if (card) sel.disabled = true;
            dayField = ui.field('Day of the month', sel, { hint: 'In shorter months this falls on the last day.' });
            const showHint = () => { dayField.hintEl.style.display = Number(sel.value) >= 29 ? '' : 'none'; };
            sel.addEventListener('change', () => { day = Number(sel.value); showHint(); syncDate(); });
            showHint();
            dayBox.appendChild(dayField.el);
          } else if (freq === 'semimonthly') {
            const a = ui.field('First day', ui.selectEl(ui.dayOptions(), semi[0]));
            const b = ui.field('Second day', ui.selectEl(ui.dayOptions(), semi[1]));
            const onChange = () => { semi = [Number(a.input.value), Number(b.input.value)]; syncDate(); };
            a.input.addEventListener('change', onChange);
            b.input.addEventListener('change', onChange);
            semiFields = [a, b];
            dayBox.appendChild(h('div', { class: 'inline-fields' }, a.el, b.el));
          }
          nextDate.el.querySelector('label').textContent = type === 'income' ? 'Next payday' : 'Next due date';
          syncDate();
        }

        // Keep the date on the chosen day until the user picks a date themselves.
        function syncDate() {
          if (!dateTouched) nextInput.value = defaultNext();
          checkPast();
        }
        function checkPast() {
          pastWarn.textContent = modeAuto.checked && nextInput.value && nextInput.value < today
            ? 'This is in the past. When you save, the missed payments will be added automatically.' : '';
        }
        nextInput.addEventListener('change', () => { dateTouched = true; checkPast(); });

        const modeAuto = h('input', { type: 'radio', name: 'mode', value: 'auto', checked: !item || item.mode === 'auto' });
        const modeManual = h('input', { type: 'radio', name: 'mode', value: 'manual', checked: !!item && item.mode === 'manual' });
        modeAuto.addEventListener('change', checkPast);
        modeManual.addEventListener('change', checkPast);
        const manualLabel = h('strong');
        const modeBox = h('fieldset', { class: 'field', style: { border: 0, padding: 0, margin: '0 0 14px' } },
          h('legend', { class: 'label', style: { fontWeight: 500, padding: 0 } }, "When it's due:"),
          h('label', { class: 'radio' }, modeAuto, h('span', null, h('strong', null, 'Add it automatically'),
            h('div', { class: 'hint' }, 'Good for autopay and direct deposit.'))),
          h('label', { class: 'radio' }, modeManual, h('span', null, manualLabel,
            h('div', { class: 'hint' }, 'Good for bills you pay by hand.'))));

        const typeToggle = ui.segmented([{ value: 'expense', label: 'Bill' }, { value: 'income', label: 'Income' }], type, (v) => {
          type = v;
          api.setTitle(title());
          saveBtn.textContent = restarting ? 'Restart' : 'Save ' + noun();
          manualLabel.textContent = type === 'income' ? "I'll mark it received" : "I'll mark it paid";
          if (type === 'expense') freq = 'monthly';
          buildCategory();
          buildSchedule();
        }, !isNew);
        manualLabel.textContent = type === 'income' ? "I'll mark it received" : "I'll mark it paid";

        if (card) amount.input.disabled = true;
        const notes = [];
        if (card) {
          notes.push(h('p', { class: 'muted small', style: { marginBottom: '12px' } }, 'This is the payment for ',
            h('strong', null, card.name), '. Change the amount or day in ',
            h('a', { href: '#/cards/' + card.id }, 'Credit Cards'), '.'));
        }
        if (item && !restarting) {
          notes.push(h('p', { class: 'muted small', style: { marginBottom: '12px' } },
            'Changes apply to future payments only. Past transactions stay as they are.'));
        }

        const saveBtn = h('button', { type: 'submit', class: 'btn block' }, restarting ? 'Restart' : 'Save ' + noun());
        const stopBtn = item && item.active && !card
          ? h('button', { type: 'button', class: 'linkbtn danger', onclick: () => stop() }, type === 'income' ? 'Stop this income' : 'Stop this bill')
          : null;

        body.appendChild(h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); save(); } },
          h('div', { class: 'field' }, typeToggle), name.el, amount.el, catBox, freqBox, dayBox, nextDate.el, modeBox, notes,
          h('div', { class: 'btn-col' }, saveBtn, stopBtn ? h('div', { class: 'right' }, stopBtn) : null)));

        if (item) nextInput.value = restarting ? '' : item.nextDueDate;
        buildCategory();
        buildSchedule();

        function save() {
          const cents = card ? item.amountCents : U.parseMoney(amount.input.value);
          const next = nextInput.value;
          let schedule = null;
          let dateMsg = U.isValidISO(next) ? null : 'Pick a date.';
          let semiMsg = null;
          if (freq === 'semimonthly' && semi[0] === semi[1]) semiMsg = 'Pick two different days.';
          if (!dateMsg && !semiMsg) {
            schedule = S.make(freq, next, freq === 'monthly' ? day : null, freq === 'semimonthly' ? semi.slice().sort((a, b) => a - b) : null);
            if (!S.isOn(schedule, next)) {
              dateMsg = freq === 'monthly'
                ? "This date isn't on the " + U.ordinal(day) + '. Pick a date that matches, or change the day.'
                : "This date isn't on the " + U.ordinal(semi[0]) + ' or ' + U.ordinal(semi[1]) + '. Pick a date that matches, or change the days.';
            }
          }
          const checks = [
            [name, name.input.value.trim() ? null : 'Give it a name.'],
            [amount, card || (cents != null && cents > 0) ? null : 'Enter an amount greater than $0.'],
            [category, category.input.value ? null : 'Pick a category.'],
          ];
          if (semiFields) checks.push([semiFields[1], semiMsg]);
          checks.push([nextDate, dateMsg]);
          if (!ui.validateAll(checks)) return;

          const values = {
            type, name: name.input.value.trim(), amountCents: cents, categoryId: category.input.value,
            schedule, mode: modeAuto.checked ? 'auto' : 'manual', nextDueDate: next,
          };
          const ok = BT.store.commit((d) => {
            if (item) Object.assign(d.recurring.find((r) => r.id === item.id), values, { active: true });
            else d.recurring.push({ id: U.makeId('rec_'), ...values, active: true, cardId: null });
          });
          if (!ok) return;
          BT.app.runCatchUp(); // posts any automatic payments that are already due
          api.close();
          ui.toast((type === 'income' ? 'Income' : 'Bill') + (restarting ? ' restarted.' : ' saved.'));
        }

        async function stop() {
          const ok = await ui.confirm({
            title: 'Stop ' + item.name + '?', body: "It won't be added anymore. Past transactions are kept.",
            confirmText: 'Stop', danger: true,
          });
          if (!ok) return;
          if (BT.store.commit((d) => { d.recurring.find((r) => r.id === item.id).active = false; })) {
            api.close();
            ui.toast(item.name + ' stopped.');
          }
        }
      },
    });
  }

  // ---------- S8 ----------
  function markPaid(itemId) {
    const data = BT.store.data;
    const item = data.recurring.find((r) => r.id === itemId);
    const income = item && item.type === 'income';
    const verb = income ? 'received' : 'paid';
    return ui.modal({
      title: item ? 'Mark ' + item.name + ' ' + verb : 'Mark paid', guardDirty: true,
      build: (body, api) => {
        if (!item || !item.active) {
          body.append(h('p', null, 'This is already paid. Nothing to do.'),
            h('div', { class: 'btn-row', style: { marginTop: '16px' } }, h('button', { class: 'btn', onclick: () => api.close() }, 'Close')));
          return;
        }
        const card = cardOf(data, item);
        const due = item.nextDueDate;
        const amount = ui.moneyField(income ? 'Amount received' : 'Amount paid', item.amountCents, { autofocus: true });
        const date = ui.field(income ? 'Date received' : 'Date paid', h('input', { type: 'date', value: U.todayISO() }));
        const note = ui.field('Note (optional)', h('input', { type: 'text', maxlength: 120 }));
        const cardHint = h('p', { class: 'muted small', style: { marginBottom: '12px' } });
        const updateHint = () => {
          if (!card) return;
          const cents = U.parseMoney(amount.input.value);
          cardHint.textContent = cents != null && cents > card.balanceCents
            ? card.name + ' only owes ' + U.formatMoney(card.balanceCents) + ", so we'll record " + U.formatMoney(card.balanceCents) + '.'
            : "This also lowers " + card.name + "'s balance.";
        };
        amount.input.addEventListener('input', updateHint);
        updateHint();

        const save = (e) => {
          e.preventDefault();
          const cents = U.parseMoney(amount.input.value);
          if (!ui.validateAll([
            [amount, cents != null && cents > 0 ? null : 'Enter an amount greater than $0.'],
            [date, U.isValidISO(date.input.value) ? null : 'Pick a date.'],
          ])) return;
          let tx = null;
          const ok = BT.store.commit((d) => {
            const current = d.recurring.find((r) => r.id === item.id);
            if (!current || current.nextDueDate !== due) return false; // settled elsewhere meanwhile
            tx = BT.recurring.markPaid(d, item.id, { amountCents: cents, date: date.input.value, note: note.input.value.trim() });
          });
          api.close();
          if (ok) ui.toast(item.name + ' marked ' + verb + '.');
          else if (!tx && !BT.store.saveError) ui.toast('This is already ' + verb + '. Nothing to do.');
        };

        body.appendChild(h('form', { novalidate: true, onsubmit: save },
          h('p', { class: 'muted', style: { marginBottom: '14px' } }, 'For the one due ', h('strong', null, U.longDate(due)), '.'),
          amount.el, date.el, note.el, card ? cardHint : null,
          h('div', { class: 'btn-col' }, h('button', { type: 'submit', class: 'btn block' }, income ? 'Mark received' : 'Mark paid'),
            h('button', { type: 'button', class: 'linkbtn', onclick: () => api.close() }, 'Cancel'))));
      },
    });
  }

  BT.dialogs.recurring = recurringForm;
  BT.dialogs.markPaid = markPaid;
})();
