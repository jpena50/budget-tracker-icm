// S14 Settings & Backup: pay schedule (US-8), backup (decision A), and "Load sample data" for testing.
(function () {
  const U = BT.util;
  const S = BT.schedule;
  const ui = BT.ui;
  const h = U.h;

  // Saves a file via a temporary link; works on file:// without a server.
  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  BT.files = { download };

  let form = null; // pay schedule being edited

  function paySchedule(data) {
    const ps = data.settings.paySchedule;
    if (!form) {
      form = ps
        ? { frequency: ps.frequency, date: ps.anchorDate, day: ps.dayOfMonth || 1, semi: ps.semimonthlyDays ? ps.semimonthlyDays.slice() : [1, 15] }
        : { frequency: '', date: '', day: 1, semi: [1, 15] };
      if (ps && ps.frequency !== 'weekly' && ps.frequency !== 'biweekly') form.date = '';
    }
    const today = U.todayISO();
    const freq = ui.selectEl([{ value: '', label: 'Choose…' }].concat(
      Object.entries(S.FREQUENCY_LABELS).map(([value, label]) => ({ value, label }))), form.frequency);
    freq.addEventListener('change', () => { form.frequency = freq.value; BT.app.render(); });
    const fields = [ui.field("How often you're paid", freq).el];

    let dateField = null;
    let semiField = null;
    if (form.frequency === 'weekly' || form.frequency === 'biweekly') {
      dateField = ui.field('One payday you know', h('input', { type: 'date', value: form.date }));
      dateField.input.addEventListener('change', () => { form.date = dateField.input.value; BT.app.render(); });
      fields.push(dateField.el);
    } else if (form.frequency === 'semimonthly') {
      const a = ui.selectEl(ui.dayOptions(), form.semi[0]);
      const b = ui.selectEl(ui.dayOptions(), form.semi[1]);
      semiField = ui.field('Second payday', b);
      const onChange = () => { form.semi = [Number(a.value), Number(b.value)]; BT.app.render(); };
      a.addEventListener('change', onChange);
      b.addEventListener('change', onChange);
      fields.push(h('div', { class: 'inline-fields' }, ui.field('First payday', a).el, semiField.el));
    } else if (form.frequency === 'monthly') {
      const sel = ui.selectEl(ui.dayOptions(), form.day);
      sel.addEventListener('change', () => { form.day = Number(sel.value); BT.app.render(); });
      fields.push(ui.field('Payday', sel, { hint: form.day >= 29 ? 'In shorter months this falls on the last day.' : null }).el);
    }

    const sched = buildSchedule(today);
    const preview = sched
      ? (() => { const [a, b, c] = [S.onOrAfter(sched, today)].concat(S.nextN(sched, S.onOrAfter(sched, today), 2));
        return h('p', { class: 'muted', style: { marginBottom: '14px' } }, 'Next payday: ', h('strong', null, U.longDate(a)), ', then ' + U.shortDate(b) + ', ' + U.shortDate(c) + '.'); })()
      : h('p', { class: 'muted', style: { marginBottom: '14px' } }, "Pick how often you're paid to see your next paydays.");

    const save = () => {
      const checks = [];
      if (dateField) checks.push([dateField, U.isValidISO(form.date) ? null : 'Pick a payday you know, like your last one.']);
      if (semiField) checks.push([semiField, form.semi[0] === form.semi[1] ? 'Pick two different days.' : null]);
      if (!form.frequency || !ui.validateAll(checks) || !sched) return;
      if (BT.store.commit((d) => { d.settings.paySchedule = sched; })) { form = null; ui.toast('Pay schedule saved.'); }
    };

    const salary = data.settings.salary;
    const paycheck = salary && salary.paycheckRecurringId ? data.recurring.find((r) => r.id === salary.paycheckRecurringId && r.active) : null;
    const mismatch = paycheck && ps && (paycheck.schedule.frequency !== ps.frequency ||
      !S.isOn(ps, paycheck.nextDueDate));

    return h('div', { class: 'card' }, h('h2', null, 'Pay schedule'), fields, preview,
      h('button', { class: 'btn', disabled: !sched, onclick: save }, 'Save pay schedule'),
      mismatch ? h('p', { class: 'muted small', style: { marginTop: '12px' } },
        'Your Paycheck in Bills & Income uses a different schedule. ', ui.linkTo('recurring/' + paycheck.id, 'Edit paycheck'), '.') : null);
  }

  function buildSchedule(today) {
    if (!form || !form.frequency) return null;
    if (form.frequency === 'weekly' || form.frequency === 'biweekly') {
      return U.isValidISO(form.date) ? S.make(form.frequency, form.date, null, null) : null;
    }
    if (form.frequency === 'semimonthly') {
      if (form.semi[0] === form.semi[1]) return null;
      const days = form.semi.slice().sort((a, b) => a - b);
      return S.make('semimonthly', S.onOrAfter(S.make('semimonthly', today, null, days), today), null, days);
    }
    return S.make('monthly', S.onOrAfter(S.make('monthly', today, form.day, null), today), form.day, null);
  }

  function backup() {
    const last = BT.store.getLastBackup();
    const fileInput = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      const text = await file.text();
      const meta = BT.store.peekBackup(text);
      if (!meta) { ui.toast("That file isn't a Budget Tracker backup. Nothing was changed."); return; }
      const from = meta.lastCatchUpDate && U.isValidISO(meta.lastCatchUpDate) ? ' from ' + U.shortDate(meta.lastCatchUpDate) + ', ' + meta.lastCatchUpDate.slice(0, 4) : '';
      const ok = await ui.confirm({
        title: 'Replace everything with the backup' + from + '?', body: 'Your current data will be replaced.',
        confirmText: 'Replace my data', danger: true,
      });
      if (!ok) return;
      const res = BT.store.importJSON(text);
      if (!res.ok) { ui.toast(res.message); return; }
      BT.app.runCatchUp();
      ui.toast('Backup restored.');
    });
    const doDownload = () => {
      try {
        const today = U.todayISO();
        download('budget-tracker-backup-' + today + '.json', BT.store.exportJSON());
        BT.store.setLastBackup(today);
        BT.app.render();
      } catch (e) {
        ui.toast("Couldn't create the backup file. Try again.");
      }
    };
    return h('div', { class: 'card' }, h('h2', null, 'Backup'),
      h('p', { style: { marginBottom: '12px' } }, 'Your data lives only in this browser. Clearing browser data erases it. Download a backup now and then.'),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', onclick: doDownload }, 'Download backup'),
        h('button', { class: 'btn secondary', onclick: () => fileInput.click() }, 'Restore from backup'), fileInput),
      h('p', { class: 'muted small', style: { marginTop: '8px' } }, 'Last backup: ' + (last ? U.shortDate(last) : 'never')));
  }

  function testing() {
    const load = async () => {
      const ok = await ui.confirm({
        title: 'Load sample data?', body: 'This replaces everything with about three months of made-up data, for trying the app out. Download a backup first if you want to keep your data.',
        confirmText: 'Load sample data', danger: true,
      });
      if (!ok) return;
      if (BT.store.replaceAll(U.clone(BT.SAMPLE_DATA))) {
        form = null;
        BT.app.runCatchUp();
        BT.app.state.month = U.currentMonth();
        location.hash = '#/home';
        ui.toast('Sample data loaded.');
      }
    };
    const fresh = async () => {
      const ok = await ui.confirm({
        title: 'Erase everything?', body: 'This deletes all your transactions, bills, cards, and settings in this browser.',
        confirmText: 'Erase everything', danger: true,
      });
      if (ok && BT.store.startFresh()) { form = null; location.hash = '#/home'; ui.toast('Everything erased.'); }
    };
    return h('div', { class: 'card' }, h('h2', null, 'Testing'),
      h('p', { class: 'muted small', style: { marginBottom: '12px' } }, 'Try the app with made-up data. The sample is dated Sep–Nov 2026.'),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn secondary', onclick: load }, 'Load sample data'),
        h('button', { class: 'linkbtn danger', onclick: fresh }, 'Erase everything')));
  }

  function render() {
    const data = BT.store.data;
    return h('div', null, ui.screenHead('Settings'), h('div', { class: 'cols' },
      h('div', { class: 'col' }, paySchedule(data),
        h('div', { class: 'card' }, ui.linkTo('categories', 'Manage categories →'))),
      h('div', { class: 'col' }, backup(), testing(),
        h('p', { class: 'muted small' }, 'Budget Tracker v1 · Everything stays on this device.'))));
  }

  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/settings')) form = null; });
  BT.screens.settings = { title: 'Settings', render };
})();
