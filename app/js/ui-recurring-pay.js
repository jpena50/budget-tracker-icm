// S6 Bills & Income, Pay period view (Decision J): 4 cards, one per pay period, built like the
// week cards (Decision H). Paydays come from settings.paySchedule (the S9 Payday schedule);
// rows, statuses, the Mark paid rule and the Overdue group are the same as the other views.
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const S = BT.schedule;
  const ui = BT.ui;
  const h = U.h;

  const PERIODS = 4;

  // Carousel position for this view only, so the 4-week view's card isn't disturbed.
  let cardIndex = 0;
  let freshOpen = true; // next render is "the screen opens": show the current pay period's card
  // Loads before app.js, so state.screen is still the screen being left (as in ui-recurring.js).
  window.addEventListener('hashchange', () => { if (BT.app.state.screen !== 'recurring') freshOpen = true; });

  // The window start (a payday) lives in app state for the session, together with the schedule
  // it was picked under. null means "the current pay period". If the schedule changes in S14,
  // the stored start no longer applies and the view returns to the current pay period.
  function windowStart(sched, today) {
    const st = BT.app.state;
    if (st.billsPay && st.billsPay.sched !== JSON.stringify(sched)) st.billsPay = null;
    return st.billsPay ? st.billsPay.start : L.payPeriodStart(sched, today);
  }

  function setStart(sched, start, today) {
    BT.app.state.billsPay = start === L.payPeriodStart(sched, today) ? null
      : { start, sched: JSON.stringify(sched) };
    cardIndex = 0; // a new window starts on its first card, as in the week view
    BT.app.render();
  }

  function rangeLabel(from, to) { return U.shortDate(from) + ' – ' + U.shortDate(to); }

  function stepBack(sched, start, n, limit) {
    let d = start;
    for (let i = 0; i < n && d > limit; i++) d = S.before(sched, d);
    return d < limit ? limit : d;
  }

  function stepForward(sched, start, n) {
    let d = start;
    for (let i = 0; i < n; i++) d = S.after(sched, d);
    return d;
  }

  function navRow(sched, periods, today, limit) {
    const s6 = BT.s6;
    const start = periods[0].from;
    const atLimit = start <= limit;
    const backBtn = (text, label, n) => h('button', {
      class: 'icon-btn', 'aria-label': label, disabled: atLimit || null,
      title: atLimit ? s6.BACK_LIMIT_TEXT : null, 'aria-description': atLimit ? s6.BACK_LIMIT_TEXT : null,
      onclick: () => setStart(sched, stepBack(sched, start, n, limit), today),
    }, text);
    const fwdBtn = (text, label, n) => h('button', {
      class: 'icon-btn', 'aria-label': label, onclick: () => setStart(sched, stepForward(sched, start, n), today),
    }, text);
    const current = L.payPeriodStart(sched, today);
    return h('div', { class: 'month-switcher period-nav' },
      backBtn('«', 'Back 4 pay periods', PERIODS), backBtn('‹', 'Back 1 pay period', 1),
      h('span', { class: 'label', 'aria-live': 'polite' }, rangeLabel(start, periods[periods.length - 1].to)),
      fwdBtn('›', 'Forward 1 pay period', 1), fwdBtn('»', 'Forward 4 pay periods', PERIODS),
      start === current ? null
        : h('button', { class: 'linkbtn', onclick: () => setStart(sched, current, today) }, 'This period'));
  }

  function payCard(data, period, rows, today) {
    const s6 = BT.s6;
    const t = L.occurrenceTotals(rows);
    const isCurrent = today >= period.from && today <= period.to;
    const range = rangeLabel(period.from, period.to);
    return h('li', { class: 'card week-card pay-card' + (isCurrent ? ' current' : ''), 'aria-label': 'Pay period ' + range },
      h('h2', { class: 'week-title' }, 'Paid ' + U.weekday(period.from) + ' ' + U.shortDate(period.from)),
      h('div', { class: 'pay-range muted small' }, range,
        isCurrent ? h('span', { class: 'this-period' }, ' · This period') : null),
      h('div', { class: 'week-totals' },
        h('div', null, 'In ', s6.signedTotal(t.income, 'income'), ' · Out ', s6.signedTotal(-t.bills)),
        h('div', null, 'Left after bills ', s6.signedTotal(t.net, 'income'))),
      // S9 also subtracts everyday spending, so its "Left after bills" differs; say why.
      isCurrent ? h('p', { class: 'pay-note muted small' }, 'Paycheck minus bills, before everyday spending. ',
        ui.linkTo('payday', 'See Payday')) : null,
      rows.length ? rows.map((r) => s6.weekRow(data, r, null))
        : h('p', { class: 'muted small week-empty' }, 'Nothing due this pay period.'));
  }

  function noSchedule(data) {
    const s6 = BT.s6;
    return h('div', { class: 'bills-layout' },
      h('div', { class: 'bills-toolbar' }, h('div', { class: 'bills-nav' }, s6.viewToggle())),
      h('div', { class: 'card' }, h('div', { class: 'empty' },
        h('p', null, 'Tell us when you get paid to see your bills by paycheck.'),
        h('div', { class: 'btn-row' }, ui.navBtn('settings', 'Set up pay schedule')),
        h('p', { style: { marginTop: '12px' } }, ui.linkTo('salary', 'Or use the salary calculator')))),
      h('div', { class: 'bills-footer' }, s6.explainer(), s6.stoppedBox(data)));
  }

  function payView(data, today) {
    const s6 = BT.s6;
    const sched = data.settings.paySchedule;
    if (!sched) { freshOpen = false; return noSchedule(data); }

    const limit = L.recurringBackLimitPay(data, today);
    let start = windowStart(sched, today);
    if (start < limit) start = limit; // data changed under a stored window (e.g. restored backup)
    const periods = L.payPeriods(sched, start, PERIODS);
    const from = periods[0].from;
    const to = periods[periods.length - 1].to;
    const rows = L.occurrencesBetween(data, from, to, today);
    const overdue = today >= from && today <= to ? s6.overdueGroup(data, today) : null;
    const current = L.payPeriodStart(sched, today);

    let cardsEl;
    if (!rows.length && !overdue) {
      cardsEl = h('div', { class: 'card' }, ui.empty('Nothing due ' + rangeLabel(from, to) + '.',
        start === current ? null
          : h('button', { class: 'btn secondary', onclick: () => setStart(sched, current, today) }, 'Back to this period')));
    } else {
      const cards = periods.map((p) => payCard(data, p, rows.filter((r) => r.date >= p.from && r.date <= p.to), today));
      if (freshOpen) {
        const i = periods.findIndex((p) => p.from === current);
        cardIndex = i < 0 ? 0 : i;
      }
      cardsEl = s6.weekCarousel(cards, periods.map((p) => 'Pay period ' + rangeLabel(p.from, p.to)), cardIndex, {
        region: 'Pay periods', hint: 'Swipe for more pay periods', onIndex: (i) => { cardIndex = i; },
      });
    }
    freshOpen = false;

    return h('div', { class: 'bills-layout' },
      h('div', { class: 'bills-toolbar' },
        h('div', { class: 'bills-nav' }, s6.viewToggle(), navRow(sched, periods, today, limit)),
        s6.totalsLine(L.occurrenceTotals(rows))),
      overdue, cardsEl,
      h('div', { class: 'bills-footer' }, s6.explainer(), s6.stoppedBox(data)));
  }

  BT.s6.payView = payView;
})();
