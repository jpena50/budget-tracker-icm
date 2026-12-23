// S9 Payday: what's due before the next paycheck and what will be left (US-8).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const S = BT.schedule;
  const ui = BT.ui;
  const h = U.h;

  function billRow(bill, today) {
    const { item, date, paid, overdue, tx } = bill;
    let status;
    if (paid) status = [ui.tag('Paid', 'paid'), h('span', { class: 'muted small' }, ' Paid ' + U.shortDate(tx.date))];
    else if (overdue) status = ui.tag('Overdue', 'overdue');
    else if (item.mode === 'auto') status = ui.tag('Automatic · ' + U.shortDate(date));
    else status = ui.tag('Due ' + U.shortDate(date));
    const canMark = !paid && item.mode === 'manual' && date === item.nextDueDate;
    return h('div', { class: 'list-row' + (paid ? ' muted' : '') },
      h('div', { class: 'grow' },
        h('div', { class: 'row', style: { justifyContent: 'flex-start', flexWrap: 'wrap' } }, h('strong', null, item.name), status),
        h('div', { class: 'small muted' }, U.longDate(date))),
      h('div', { class: 'actions' },
        h('span', { class: 'num' }, U.formatMoney(paid ? tx.amountCents : item.amountCents)),
        canMark ? h('button', { class: 'btn small secondary', onclick: () => BT.dialogs.markPaid(item.id) }, 'Mark paid') : null));
  }

  function render() {
    const data = BT.store.data;
    const today = U.todayISO();
    const head = ui.screenHead('Payday');
    const p = L.payday(data, today);
    if (!p) {
      return h('div', null, head, h('div', { class: 'card' }, h('div', { class: 'empty' },
        h('p', null, "Tell us when you get paid and we'll show what's due before then."),
        h('div', { class: 'btn-row' }, ui.navBtn('settings', 'Set up pay schedule')),
        h('p', { style: { marginTop: '12px' } }, ui.linkTo('salary', 'Or use the salary calculator')))));
    }

    const short = p.leftAfter < 0;
    const summary = h('div', { class: 'card' },
      h('p', null, 'Last payday ', h('strong', null, U.longDate(p.lastPayday)), ' · Next payday ',
        h('strong', null, U.longDate(p.nextPayday)), h('span', { class: 'muted' }, ' (in ' + p.daysUntil + (p.daysUntil === 1 ? ' day)' : ' days)'))),
      h('div', { style: { marginTop: '12px' } },
        ui.kv('Available now', U.formatMoney(p.available)),
        h('p', { class: 'hint muted small' }, p.recentCount
          ? 'Money in minus money out since your last payday.'
          : 'Nothing recorded since your last payday.'),
        ui.kv('Bills still due', U.formatSigned(-p.stillDue))),
      h('div', { class: 'hero-line' }, h('span', null, 'Left after bills'),
        h('span', { class: 'big ' + (short ? 'expense' : '') }, U.formatMoney(p.leftAfter))),
      short ? h('p', { class: 'expense', style: { marginTop: '6px' } }, "You're short by " + U.formatMoney(-p.leftAfter) + ' before payday.') : null);

    const bills = h('div', { class: 'card' }, h('h2', null, 'Bills before payday'),
      p.bills.length
        ? [p.bills.map((b) => billRow(b, today)),
          h('div', { class: 'hero-line' }, h('strong', null, 'Total still due'), h('strong', { class: 'num' }, U.formatMoney(p.stillDue)))]
        : h('p', { class: 'income' }, 'No bills due before your next payday.'));

    const foot = h('p', { class: 'muted span-2' }, 'Pay schedule: ' + S.describe(data.settings.paySchedule) + '. ',
      ui.linkTo('settings', 'Change'));

    return h('div', null, head, h('div', { class: 'cols' }, summary, bills, foot));
  }

  BT.screens.payday = { title: 'Payday', render };
})();
