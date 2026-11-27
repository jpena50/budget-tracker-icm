// S6 Bills & Income, Month view (Decision I): every bill and income due in one calendar month
// as one date-sorted list. Same rows, statuses, Mark paid rule and Overdue group as the 4-week
// view; its month is S6's own (not Home's), kept for the session.
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  // null means "the current month", so a session left open past midnight on the 1st follows along.
  function shownMonth(today) { return BT.app.state.billsMonth || U.monthOf(today); }

  function setMonth(month, today) {
    BT.app.state.billsMonth = month === U.monthOf(today) ? null : month;
    BT.app.render();
  }

  function monthNav(month, today, limit) {
    const s6 = BT.s6;
    const atLimit = month <= limit;
    return h('div', { class: 'month-switcher period-nav' },
      h('button', {
        class: 'icon-btn', 'aria-label': 'Previous month', disabled: atLimit || null,
        title: atLimit ? s6.BACK_LIMIT_TEXT : null, 'aria-description': atLimit ? s6.BACK_LIMIT_TEXT : null,
        onclick: () => setMonth(U.addMonths(month, -1), today),
      }, '‹'),
      h('span', { class: 'label', 'aria-live': 'polite' }, U.monthLabel(month)),
      h('button', { class: 'icon-btn', 'aria-label': 'Next month', onclick: () => setMonth(U.addMonths(month, 1), today) }, '›'),
      month === U.monthOf(today) ? null
        : h('button', { class: 'linkbtn', onclick: () => setMonth(U.monthOf(today), today) }, 'This month'));
  }

  // One row. CSS lays it out as 2–3 lines on mobile and as table columns at 700px and up.
  // The date cell is filled only on the first row of a day: on mobile it is the day header.
  function monthRow(data, row, firstOfDay) {
    const s6 = BT.s6;
    const item = row.item;
    return h('div', Object.assign(s6.rowProps(row, 'mrow'), { role: 'listitem' }),
      h('div', { class: 'm-date', 'aria-hidden': firstOfDay ? null : 'true' }, firstOfDay ? U.longDate(row.date) : ''),
      // The row itself is the button (opens S7); listitem keeps it inside the list for screen readers.
      h('strong', { class: 'm-name occ-name' }, item.name),
      h('div', { class: 'm-amount' }, ui.amount(row.cents, row.type)),
      h('div', { class: 'm-status small' }, s6.statusEl(row)),
      h('div', { class: 'm-action' }, s6.canMark(row) ? s6.markButton(item) : null),
      h('div', { class: 'm-note' }, s6.noteLines(data, item)));
  }

  function todayMarker(today) {
    return h('div', { class: 'today-marker', role: 'separator' },
      h('span', null, 'Today · ' + U.weekday(today) + ' ' + U.shortDate(today)));
  }

  function monthList(data, rows, month, today) {
    const items = [];
    // Within a day: income before bills, then name (occurrencesBetween already sorts this way).
    let lastDate = null;
    let markerPlaced = month !== U.monthOf(today); // the marker shows in the current month only
    for (const row of rows) {
      if (!markerPlaced && row.date >= today) { items.push(todayMarker(today)); markerPlaced = true; }
      items.push(monthRow(data, row, row.date !== lastDate));
      lastDate = row.date;
    }
    // Every row is before today: the marker closes the list, still "before the first date on or after today".
    if (!markerPlaced) items.push(todayMarker(today));
    return h('div', { class: 'card month-list' },
      h('div', { class: 'mrow mhead', 'aria-hidden': 'true' },
        h('div', { class: 'm-date' }, 'Date'), h('div', { class: 'm-name' }, 'Name'),
        h('div', { class: 'm-amount' }, 'Amount'), h('div', { class: 'm-status' }, 'Status')),
      h('div', { role: 'list', 'aria-label': 'Bills and income in ' + U.monthLabel(month) }, items));
  }

  function monthView(data, today) {
    const s6 = BT.s6;
    const limit = L.recurringBackLimitMonth(data, today);
    let month = shownMonth(today);
    if (month < limit) month = limit; // data changed under a stored month (e.g. restored backup)
    const [y, m] = month.split('-').map(Number);
    const from = month + '-01';
    const to = U.makeISO(y, m, U.daysInMonth(y, m));
    const rows = L.occurrencesBetween(data, from, to, today);
    const overdue = U.monthOf(today) === month ? s6.overdueGroup(data, today) : null;

    let list;
    if (!rows.length && !overdue) {
      list = h('div', { class: 'card' }, ui.empty('Nothing due in ' + U.monthName(month) + '.',
        month === U.monthOf(today) ? null
          : h('button', { class: 'btn secondary', onclick: () => setMonth(U.monthOf(today), today) }, 'Back to this month')));
    } else {
      list = rows.length ? monthList(data, rows, month, today) : null;
    }

    return h('div', { class: 'bills-layout' },
      h('div', { class: 'bills-toolbar' },
        h('div', { class: 'bills-nav' }, s6.viewToggle(), monthNav(month, today, limit)),
        s6.totalsLine(L.occurrenceTotals(rows))),
      overdue, list,
      h('div', { class: 'bills-footer' }, s6.explainer(), s6.stoppedBox(data)));
  }

  BT.s6.monthView = monthView;
})();
