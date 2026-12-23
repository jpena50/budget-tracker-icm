// S12 Salary Calculator: gross salary -> take-home pay per paycheck (US-9, Q3).
(function () {
  const U = BT.util;
  const S = BT.schedule;
  const R = BT.recurring;
  const ui = BT.ui;
  const h = U.h;

  // Working copy of the form so typing isn't lost when the screen re-renders.
  let draft = null;

  function freshDraft(data) {
    const s = data.settings.salary;
    if (s) {
      return {
        annual: U.centsToInput(s.annualGrossCents), frequency: s.frequency, mode: s.deductionMode,
        combined: (s.combinedPercentBp / 100).toString(),
        deductions: s.deductions.map((d) => ({ id: d.id, name: d.name, pct: (d.percentBp / 100).toString() })),
        semi: data.settings.paySchedule && data.settings.paySchedule.semimonthlyDays ? data.settings.paySchedule.semimonthlyDays.slice() : [1, 15],
      };
    }
    return {
      annual: '', frequency: 'biweekly', mode: 'combined', combined: '',
      deductions: ['Federal', 'State', 'FICA'].map((name) => ({ id: U.makeId('ded_'), name, pct: '' })), semi: [1, 15],
    };
  }

  // Returns { salary, errors } where salary is ready to store, or null if something is invalid.
  function readDraft() {
    const errors = {};
    const annual = U.parseMoney(draft.annual);
    if (annual == null || annual <= 0) errors.annual = 'Enter your yearly salary, like 52,000.';
    const combinedBp = U.parsePercent(draft.combined);
    const deductions = draft.deductions.map((d) => ({ id: d.id, name: d.name.trim() || 'Deduction', percentBp: U.parsePercent(d.pct) }));
    if (draft.mode === 'combined') {
      if (combinedBp == null || combinedBp > 10000) errors.combined = 'Enter a percent between 0 and 100.';
      else if (combinedBp >= 10000) errors.combined = "Deductions add up to 100% or more, so there'd be nothing left. Check the numbers.";
    } else {
      draft.deductions.forEach((d, i) => {
        if (deductions[i].percentBp == null || deductions[i].percentBp > 10000) errors['ded' + i] = 'Enter a percent between 0 and 100.';
      });
      if (!deductions.length) errors.itemized = 'Add at least one deduction, or switch to One total %.';
      else if (!Object.keys(errors).some((k) => k.startsWith('ded')) && deductions.reduce((s, d) => s + d.percentBp, 0) >= 10000) {
        errors.itemized = "Deductions add up to 100% or more, so there'd be nothing left. Check the numbers.";
      }
    }
    if (draft.frequency === 'semimonthly' && draft.semi[0] === draft.semi[1]) errors.semi = 'Pick two different days.';
    if (Object.keys(errors).length) return { salary: null, errors };
    const prev = BT.store.data.settings.salary;
    return {
      errors,
      salary: {
        annualGrossCents: annual, frequency: draft.frequency, deductionMode: draft.mode,
        combinedPercentBp: combinedBp == null ? 0 : combinedBp,
        // Both modes are stored so switching modes doesn't lose what was typed (schema).
        deductions: deductions.map((d) => ({ ...d, percentBp: d.percentBp == null ? 0 : d.percentBp })),
        paycheckRecurringId: prev ? prev.paycheckRecurringId : null,
      },
    };
  }

  function resultCard() {
    const box = h('div', { class: 'card', 'aria-live': 'polite' });
    const { salary, errors } = readDraft();
    if (errors.annual && draft.annual.trim() === '') {
      box.appendChild(h('p', { class: 'muted' }, 'Enter your yearly salary to see your take-home pay.'));
      return box;
    }
    if (!salary) {
      box.append(ui.kv('Take-home per paycheck', '—'));
      return box;
    }
    const r = R.salaryResult(salary);
    box.append(ui.kv('Gross per paycheck', U.formatMoney(r.gross)));
    if (salary.deductionMode === 'detailed') {
      r.lines.forEach((l) => box.append(ui.kv(l.name + ' (' + U.formatPercent(l.percentBp) + ')', U.formatSigned(-l.cents))));
    }
    box.append(h('div', { class: 'hero-line' }, h('span', null, 'Take-home per paycheck'), h('span', { class: 'big income' }, U.formatMoney(r.net))),
      h('p', { class: 'muted small right' }, "That's about " + U.formatMoney(r.monthly) + ' a month.'));
    return box;
  }

  function saveSalary(showToast) {
    const { salary } = readDraft();
    if (!salary) { BT.app.render(); return null; }
    const ok = BT.store.commit((d) => { d.settings.salary = salary; });
    if (ok && showToast) ui.toast('Salary saved.');
    return ok ? salary : null;
  }

  // "Set as my paycheck": creates or updates the recurring income (Q3).
  function setAsPaycheck() {
    const salary = saveSalary(false);
    if (!salary) return;
    const data = BT.store.data;
    const result = R.salaryResult(salary);
    const existing = salary.paycheckRecurringId ? data.recurring.find((r) => r.id === salary.paycheckRecurringId) : null;
    const today = U.todayISO();
    const ps = data.settings.paySchedule;
    let defaultDate = today;
    if (ps && ps.frequency === salary.frequency) defaultDate = S.onOrAfter(ps, today);
    else if (salary.frequency === 'semimonthly') defaultDate = S.onOrAfter(S.make('semimonthly', today, null, draft.semi), today);
    else if (salary.frequency === 'monthly') defaultDate = existing && existing.schedule.frequency === 'monthly' ? existing.nextDueDate : today;

    ui.modal({
      title: existing ? 'Update paycheck' : 'Add paycheck',
      build: (body, api) => {
        const date = ui.field('Next payday', h('input', { type: 'date', value: existing && existing.schedule.frequency === salary.frequency ? existing.nextDueDate : defaultDate }));
        const auto = h('input', { type: 'checkbox', checked: existing ? existing.mode === 'auto' : true });
        const usePs = h('input', { type: 'checkbox', checked: !ps });
        body.appendChild(h('form', {
          novalidate: true,
          onsubmit: (e) => {
            e.preventDefault();
            const next = date.input.value;
            let msg = U.isValidISO(next) ? null : 'Pick a date.';
            const sched = S.make(salary.frequency, next, salary.frequency === 'monthly' && next ? Number(next.slice(8, 10)) : null,
              salary.frequency === 'semimonthly' ? draft.semi.slice().sort((a, b) => a - b) : null);
            if (!msg && !S.isOn(sched, next)) msg = "This date isn't on the " + U.ordinal(draft.semi[0]) + ' or ' + U.ordinal(draft.semi[1]) + '.';
            if (!ui.validateAll([[date, msg]])) return;
            const ok = BT.store.commit((d) => {
              const incomeCat = d.categories.find((c) => c.kind === 'income' && c.name === 'Income') || d.categories.find((c) => c.kind === 'income');
              if (!incomeCat) return false;
              const values = { amountCents: result.net, schedule: sched, nextDueDate: next, mode: auto.checked ? 'auto' : 'manual', active: true };
              const rec = existing && d.recurring.find((r) => r.id === existing.id);
              if (rec) Object.assign(rec, values);
              else {
                const id = U.makeId('rec_');
                d.recurring.push({ id, type: 'income', name: 'Paycheck', categoryId: incomeCat.id, cardId: null, ...values });
                d.settings.salary.paycheckRecurringId = id;
              }
              if (usePs.checked) d.settings.paySchedule = sched;
            });
            if (!ok) { date.setError('You need an income category first. Add one in Categories.'); return; }
            BT.app.runCatchUp();
            api.close();
            ui.toast(existing ? 'Paycheck updated.' : 'Paycheck added.');
          },
        },
        h('p', { style: { marginBottom: '14px' } }, (existing ? 'Update your ' : 'Add a ') + 'Paycheck of ', h('strong', null, U.formatMoney(result.net)),
          ' ' + S.FREQUENCY_LABELS[salary.frequency].toLowerCase() + ' to your income?'),
        date.el,
        h('label', { class: 'check' }, auto, 'Add it automatically'),
        h('label', { class: 'check' }, usePs, 'Use this as my pay schedule for Payday'),
        h('div', { class: 'btn-row', style: { marginTop: '16px', justifyContent: 'flex-end' } },
          h('button', { type: 'button', class: 'btn secondary', onclick: () => api.close() }, 'Cancel'),
          h('button', { type: 'submit', class: 'btn' }, existing ? 'Update paycheck' : 'Add paycheck'))));
      },
    });
  }

  function render() {
    const data = BT.store.data;
    if (!draft) draft = freshDraft(data);
    const { errors } = readDraft();
    const touched = draft.annual.trim() !== '';
    const rerender = () => {
      // Re-render only the result so focus stays in the field being typed in.
      const old = document.getElementById('salary-result');
      if (old) old.replaceWith(h('div', { id: 'salary-result' }, resultCard()));
      const empty = draft.annual.trim() === '';
      document.querySelectorAll('.salary-btn').forEach((b) => { b.disabled = empty; });
    };

    const annual = ui.moneyField('Yearly salary (before taxes)', null);
    annual.input.value = draft.annual;
    annual.input.addEventListener('input', () => { draft.annual = annual.input.value; rerender(); });
    if (touched && errors.annual) annual.setError(errors.annual);

    const freq = ui.selectEl(Object.entries(S.FREQUENCY_LABELS).map(([value, label]) => ({ value, label })), draft.frequency);
    freq.addEventListener('change', () => { draft.frequency = freq.value; BT.app.render(); });
    const freqField = ui.field("How often you're paid", freq);

    let semiBox = null;
    if (draft.frequency === 'semimonthly') {
      const a = ui.selectEl(ui.dayOptions(), draft.semi[0]);
      const b = ui.selectEl(ui.dayOptions(), draft.semi[1]);
      const fb = ui.field('Second payday', b);
      const onChange = () => { draft.semi = [Number(a.value), Number(b.value)]; BT.app.render(); };
      a.addEventListener('change', onChange);
      b.addEventListener('change', onChange);
      if (errors.semi) fb.setError(errors.semi);
      semiBox = h('div', { class: 'inline-fields' }, ui.field('First payday', a).el, fb.el);
    }

    const modeToggle = ui.segmented([{ value: 'combined', label: 'One total %' }, { value: 'detailed', label: 'Itemized' }], draft.mode,
      (v) => { draft.mode = v; BT.app.render(); });

    let deductionsBox;
    if (draft.mode === 'combined') {
      const pct = ui.field('Total taken out (taxes, benefits, etc.)', h('input', { type: 'text', inputmode: 'decimal', value: draft.combined, placeholder: '20' }),
        { suffix: '%', hint: 'Not sure? 20–25% is common.' });
      pct.input.addEventListener('input', () => { draft.combined = pct.input.value; rerender(); });
      if (draft.combined.trim() !== '' && errors.combined) pct.setError(errors.combined);
      deductionsBox = pct.el;
    } else {
      const totalBp = draft.deductions.reduce((s, d) => s + (U.parsePercent(d.pct) || 0), 0);
      deductionsBox = h('div', null,
        draft.deductions.map((d, i) => {
          const nameIn = h('input', { type: 'text', value: d.name, maxlength: 40, 'aria-label': 'Deduction name' });
          const pctIn = h('input', { type: 'text', inputmode: 'decimal', value: d.pct, 'aria-label': d.name + ' percent', placeholder: '%' });
          nameIn.addEventListener('input', () => { d.name = nameIn.value; rerender(); });
          pctIn.addEventListener('input', () => { d.pct = pctIn.value; rerender(); });
          const row = h('div', { class: 'ded-row' }, nameIn, h('div', { class: 'affix' }, pctIn, h('span', { class: 'post' }, '%')),
            h('button', { class: 'icon-btn', 'aria-label': 'Remove ' + d.name, onclick: () => { draft.deductions.splice(i, 1); BT.app.render(); } }, '✕'));
          pctIn.classList.add('has-post');
          const err = d.pct.trim() !== '' && errors['ded' + i];
          if (err) pctIn.classList.add('invalid');
          return h('div', null, row, err ? h('div', { class: 'error small expense', style: { marginTop: '-6px', marginBottom: '8px' } }, err) : null);
        }),
        h('div', { class: 'row' },
          h('button', { class: 'linkbtn', onclick: () => { draft.deductions.push({ id: U.makeId('ded_'), name: '', pct: '' }); BT.app.render(); } }, '+ Add deduction'),
          h('span', { class: 'muted num' }, 'Total: ' + U.formatPercent(totalBp))),
        errors.itemized ? h('p', { class: 'expense small' }, errors.itemized) : null);
    }

    const salary = data.settings.salary;
    const linked = salary && salary.paycheckRecurringId && data.recurring.some((r) => r.id === salary.paycheckRecurringId);
    const canSave = touched;

    const inputs = h('div', { class: 'card' }, annual.el, freqField.el, semiBox,
      h('div', { class: 'field' }, h('div', { class: 'label' }, 'Deductions'), h('div', null, modeToggle)), deductionsBox);

    const buttons = h('div', { class: 'span-2' },
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn secondary salary-btn', disabled: !canSave, onclick: () => saveSalary(true) }, 'Save'),
        h('button', { class: 'btn salary-btn', disabled: !canSave, onclick: setAsPaycheck }, linked ? 'Update my paycheck' : 'Set as my paycheck')),
      linked ? h('p', { class: 'muted small', style: { marginTop: '8px' } }, 'Linked to your ', ui.linkTo('recurring', 'Paycheck'), ' in Bills & Income.') : null);

    return h('div', null, ui.screenHead('Salary Calculator'),
      h('div', { class: 'cols' }, inputs, h('div', { id: 'salary-result' }, resultCard()), buttons));
  }

  // Reload the form from saved data whenever the user comes back to the screen.
  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/salary')) draft = null; });

  BT.screens.salary = { title: 'Salary', render };
})();
