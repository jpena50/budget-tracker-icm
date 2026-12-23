// S6 Bills & Income: every bill and paycheck over a 4-week window, as 4 week cards
// side by side (US-7, Decisions F and H). Mobile: swipe carousel with a pager. Desktop: grid columns.
// A [ 4 weeks | Month | Pay period ] toggle switches to the Month view (ui-recurring-month.js,
// Decision I) or the Pay period view (ui-recurring-pay.js, Decision J).
(function () {
  const U = BT.util;
  const L = BT.ledger;
  const ui = BT.ui;
  const h = U.h;

  const WEEKS = 4;
  const BACK_LIMIT_TEXT = 'No earlier bills or income recorded.';
  let showStopped = null; // null = default (expanded only when every item is stopped)

  // Which week card the mobile carousel shows. The screen is rebuilt on every save, so the
  // position is kept here: a data change (e.g. Mark paid) must not throw you back to week 1.
  let cardIndex = 0;
  let freshOpen = true; // next render is "the screen opens": show the current week's card
  // Runs before app.js's own hashchange handler (this file loads first), so state.screen is
  // still the screen we are leaving.
  window.addEventListener('hashchange', () => { if (BT.app.state.screen !== 'recurring') freshOpen = true; });

  // The window start lives in app state for the session; null means "the current week".
  function windowStart(today) { return BT.app.state.billsStart || U.weekStart(today); }

  function setStart(date, today) {
    BT.app.state.billsStart = date === U.weekStart(today) ? null : date;
    cardIndex = 0; // a new window starts on its first card (Decision H)
    BT.app.render();
  }

  function rangeLabel(start) { return U.shortDate(start) + ' – ' + U.shortDate(U.addDays(start, WEEKS * 7 - 1)); }

  // ---------- Pieces ----------

  function markButton(item) {
    return h('button', {
      class: 'btn small secondary', onclick: (e) => { e.stopPropagation(); BT.dialogs.markPaid(item.id); },
    }, item.type === 'income' ? 'Mark received' : 'Mark paid');
  }

  function signedTotal(cents, cls) {
    return h('span', { class: 'amount ' + (cents < 0 ? 'expense' : cents > 0 ? cls || '' : '') }, U.formatSigned(cents));
  }

  function statusEl(row) {
    const income = row.type === 'income';
    if (row.status === 'onetime') return ui.tag('One-time', 'muted');
    if (row.status === 'paid') {
      const late = row.tx.date !== row.date;
      return [ui.tag(income ? 'Received' : 'Paid', 'paid'),
        late ? h('span', { class: 'muted' }, ' ' + (income ? 'Received ' : 'Paid ') + U.shortDate(row.tx.date)) : null];
    }
    if (row.status === 'auto') return ui.tag('Auto-added', 'muted');
    if (row.status === 'overdue') return ui.tag('Overdue', 'overdue');
    return h('span', { class: 'muted' }, (row.item.mode === 'auto' ? 'Automatic' : 'Manual') + ' · Upcoming');
  }

  // S8 always settles the earliest unsettled occurrence, so only that row gets the button.
  function canMark(row) {
    const item = row.item;
    return !row.tx && item.active && item.mode === 'manual' && row.date === item.nextDueDate;
  }

  // Muted extra line(s): "Payment for Main Card" / "From salary calculator".
  function noteLines(data, row) {
    const item = row.item;
    if (!item) return null; // one-time income row
    const card = item.cardId ? data.cards.find((c) => c.id === item.cardId) : null;
    const fromSalary = data.settings.salary && data.settings.salary.paycheckRecurringId === item.id;
    return [
      card ? h('div', { class: 'small muted occ-note' }, row.final ? 'Final payment for ' : 'Payment for ',
        h('a', { href: '#/cards', onclick: (e) => e.stopPropagation() }, card.name)) : null,
      fromSalary ? h('div', { class: 'small muted occ-note' }, 'From salary calculator') : null,
    ];
  }

  // Tapping a row (not its button): a settled row opens S2 for its transaction, an unsettled
  // one opens S7 for the item (Decision K). S2 links back to S7 for recurring transactions.
  function rowProps(row, cls) {
    const target = row.tx ? '#/tx/' + row.tx.id : '#/recurring/' + row.item.id;
    const open = () => { location.hash = target; };
    return {
      class: cls + (row.tx ? ' settled' : ''), tabindex: 0, role: 'button',
      'aria-label': (row.tx ? 'Edit transaction: ' : 'Edit ') + row.name, onclick: open,
      onkeydown: (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) open(); },
    };
  }

  function occurrenceRow(data, row) {
    const item = row.item;
    return h('div', rowProps(row, 'list-row tx-row occ-row'),
      h('div', { class: 'occ-date muted' }, U.weekday(row.date) + ' ' + U.shortDate(row.date)),
      h('div', { class: 'grow' },
        h('strong', { class: 'occ-name' }, row.name),
        h('div', { class: 'small' }, statusEl(row)),
        noteLines(data, row)),
      h('div', { class: 'actions occ-actions' }, ui.amount(row.cents, row.type), canMark(row) ? markButton(item) : null));
  }

  function navRow(start, today, limit) {
    const atLimit = start <= limit;
    const back = (weeks) => { const d = U.addDays(start, -7 * weeks); setStart(d < limit ? limit : d, today); };
    const fwd = (weeks) => setStart(U.addDays(start, 7 * weeks), today);
    const backBtn = (text, label, weeks) => h('button', {
      class: 'icon-btn', 'aria-label': label, disabled: atLimit || null,
      title: atLimit ? BACK_LIMIT_TEXT : null, 'aria-description': atLimit ? BACK_LIMIT_TEXT : null,
      onclick: () => back(weeks),
    }, text);
    return h('div', { class: 'month-switcher period-nav' },
      backBtn('«', 'Back 4 weeks', WEEKS), backBtn('‹', 'Back 1 week', 1),
      h('span', { class: 'label', 'aria-live': 'polite' }, rangeLabel(start)),
      h('button', { class: 'icon-btn', 'aria-label': 'Forward 1 week', onclick: () => fwd(1) }, '›'),
      h('button', { class: 'icon-btn', 'aria-label': 'Forward 4 weeks', onclick: () => fwd(WEEKS) }, '»'),
      start === U.weekStart(today) ? null
        : h('button', { class: 'linkbtn', onclick: () => setStart(U.weekStart(today), today) }, 'This period'));
  }

  // Mobile: under the nav row, Net on its own line. Desktop: right side of the toolbar.
  function totalsLine(t) {
    return h('div', { class: 'small period-line' },
      h('span', null, 'Income ', signedTotal(t.income, 'income'), ' · Bills ', signedTotal(-t.bills)),
      h('span', { class: 'period-net' }, h('span', { class: 'period-sep' }, ' · '), 'Net ', signedTotal(t.net, 'income')));
  }

  // Every overdue manual occurrence, including ones before the window, oldest first.
  function overdueGroup(data, today) {
    const list = L.overdueManual(data, today);
    if (!list.length) return null;
    const total = list.reduce((s, o) => s + (o.item.type === 'income' ? o.cents : -o.cents), 0);
    return h('div', { class: 'card' },
      h('div', { class: 'week-head' }, h('h2', null, 'Overdue'), signedTotal(total)),
      list.map(({ item, date, cents, final }) => occurrenceRow(data, {
        item, name: item.name, date, type: item.type, cents, final, tx: null, status: 'overdue',
      })));
  }

  // "Wed 25" inside its week card; the month is added when it differs from the card's
  // Sunday, so a week spanning two months stays unambiguous ("Tue Dec 1" in Week of Nov 29).
  // Without weekFrom (pay period cards, Decision J) the month is always shown.
  function cardDate(date, weekFrom) {
    return U.weekday(date) + ' ' + (weekFrom && date.slice(0, 7) === weekFrom.slice(0, 7) ? Number(date.slice(8)) : U.shortDate(date));
  }

  // Two-line row for a week card: date · name · amount, then status · button, then a note.
  function weekRow(data, row, weekFrom) {
    const item = row.item;
    return h('div', rowProps(row, 'tx-row week-row'),
      h('div', { class: 'wr-line' },
        h('span', { class: 'occ-date muted' }, cardDate(row.date, weekFrom)),
        h('strong', { class: 'occ-name' }, row.name),
        ui.amount(row.cents, row.type)),
      h('div', { class: 'wr-line wr-status small' },
        h('span', null, statusEl(row)), canMark(row) ? markButton(item) : null),
      noteLines(data, row));
  }

  function weekCard(data, weekFrom, rows, today) {
    const t = L.occurrenceTotals(rows);
    const thisWeek = weekFrom === U.weekStart(today);
    return h('li', { class: 'card week-card' + (thisWeek ? ' current' : ''), 'aria-label': 'Week of ' + U.shortDate(weekFrom) },
      h('h2', { class: 'week-title' }, 'Week of ' + U.shortDate(weekFrom)),
      thisWeek ? h('div', { class: 'this-week' }, 'This week') : null,
      h('div', { class: 'week-totals' },
        h('div', null, 'In ', signedTotal(t.income, 'income'), ' · Out ', signedTotal(-t.bills)),
        h('div', null, 'Net ', signedTotal(t.net, 'income'))),
      rows.length ? rows.map((r) => weekRow(data, r, weekFrom))
        : h('p', { class: 'muted small week-empty' }, 'Nothing due this week.'));
  }

  function reduceMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // Cards in a <ul>. Under 700px CSS makes it a scroll-snap carousel with a pager;
  // at 700px and up the same list is a grid and the pager is hidden.
  // opts: { region, hint, onIndex(i) } so the Pay period view (Decision J) can reuse it
  // with its own wording and its own remembered card.
  function weekCarousel(cards, dotLabels, startIndex, opts) {
    const o = Object.assign({
      region: 'Weeks in this period', hint: 'Swipe for more weeks', onIndex: (i) => { cardIndex = i; },
    }, opts);
    const track = h('ul', { class: 'week-track' }, cards);
    const dots = dotLabels.map((label, i) => h('button', {
      class: 'icon-btn pager-dot', 'aria-label': label,
      onclick: () => scrollToCard(i, true),
    }, h('span', { class: 'dot' })));
    let shown = startIndex;

    function scrollToCard(i, animate) {
      const card = cards[i];
      if (!card || track.scrollWidth <= track.clientWidth) return; // desktop grid: nothing to scroll
      track.scrollTo({ left: card.offsetLeft - cards[0].offsetLeft, behavior: animate && !reduceMotion() ? 'smooth' : 'auto' });
    }

    function markDot(i) {
      shown = i;
      o.onIndex(i);
      dots.forEach((d, j) => {
        d.classList.toggle('active', j === i);
        if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    }

    let ticking = false;
    track.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const step = cards[1].offsetLeft - cards[0].offsetLeft;
        markDot(Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / step))));
      });
    });
    // Keyboard focus moving into another card brings that card fully into view.
    track.addEventListener('focusin', (e) => {
      const i = cards.indexOf(e.target.closest('.week-card'));
      if (i >= 0 && i !== shown) scrollToCard(i, true);
    });

    markDot(startIndex);
    // The screen is attached to the page right after render() returns; position before paint.
    queueMicrotask(() => { if (track.isConnected) scrollToCard(startIndex, false); });

    return [
      h('div', { class: 'week-carousel', role: 'region', 'aria-label': o.region }, track),
      h('div', { class: 'pager' }, h('div', { class: 'pager-dots' }, dots),
        h('span', { class: 'muted small' }, o.hint)),
    ];
  }

  function explainer() {
    if (BT.app.state.hideRecurringHelp) return null;
    return h('div', { class: 'notice small' },
      h('span', null, h('strong', null, 'Automatic'), ' items are added on their due date. ',
        h('strong', null, 'Manual'), ' items wait for you to press Mark paid.'),
      h('button', {
        class: 'icon-btn', 'aria-label': 'Dismiss', style: { minHeight: '28px', fontSize: '16px' },
        onclick: () => { BT.app.state.hideRecurringHelp = true; BT.app.render(); },
      }, '✕'));
  }

  function stoppedRow(item) {
    return h('div', { class: 'list-row muted' },
      h('div', { class: 'grow' }, h('strong', null, item.name), h('div', { class: 'small' },
        U.formatMoney(item.amountCents) + ' · ' + BT.schedule.describe(item.schedule))),
      // A paid-off card's bill restarts from the card screen, not here.
      item.cardId ? null : h('button', {
        class: 'btn small secondary', onclick: () => { location.hash = '#/recurring/' + item.id; },
      }, 'Restart'));
  }

  function stoppedBox(data) {
    const stopped = data.recurring.filter((r) => !r.active);
    if (!stopped.length) return null;
    const open = showStopped == null ? !data.recurring.some((r) => r.active) : showStopped;
    return h('div', { class: 'card' },
      h('button', {
        class: 'linkbtn', 'aria-expanded': String(open),
        onclick: () => { showStopped = !open; BT.app.render(); },
      }, (open ? '▾ ' : '▸ ') + 'Stopped (' + stopped.length + ')'),
      open ? stopped.map(stoppedRow) : null);
  }

  // ---------- View toggle (Decisions I and J) ----------
  // Kept in app state for the session; a reload opens on 4 weeks. Each view keeps its own
  // window (billsStart / billsMonth / billsPay), so switching back returns to where you were.
  function currentView() {
    const v = BT.app.state.billsView;
    return v === 'month' || v === 'pay' ? v : 'weeks';
  }

  function viewToggle() {
    const view = currentView();
    const opt = (value, label) => h('button', {
      type: 'button', 'aria-pressed': String(view === value),
      onclick: () => { if (view !== value) { BT.app.state.billsView = value; BT.app.render(); } },
    }, label);
    return h('div', { class: 'segmented view-toggle', role: 'group', 'aria-label': 'View' },
      opt('weeks', '4 weeks'), opt('month', 'Month'), opt('pay', 'Pay period'));
  }

  // ---------- Screen ----------

  function render() {
    const data = BT.store.data;
    const today = U.todayISO();
    const head = ui.screenHead('Bills & Income', ui.navBtn('recurring/new', '+ Add recurring'));

    if (!data.recurring.length) {
      return h('div', null, head, h('div', { class: 'card' }, ui.empty(
        'Add rent, bills, and your paycheck once, and the app keeps track of them every month.',
        ui.navBtn('recurring/new', 'Add a bill'), ui.navBtn('salary', 'Set up my paycheck', true))));
    }

    if (currentView() === 'month') {
      // freshOpen and cardIndex are left alone: switching back returns to the same card.
      return h('div', { class: 'bills' }, head, BT.s6.monthView(data, today));
    }
    if (currentView() === 'pay') return h('div', { class: 'bills' }, head, BT.s6.payView(data, today));

    const limit = L.recurringBackLimit(data, today);
    let start = windowStart(today);
    if (start < limit) start = limit; // data changed under a stored window (e.g. restored backup)
    const end = U.addDays(start, WEEKS * 7 - 1);
    const rows = L.occurrencesBetween(data, start, end, today);
    const totals = L.occurrenceTotals(rows);
    const overdue = today >= start && today <= end ? overdueGroup(data, today) : null;

    let weeks;
    if (!rows.length && !overdue) {
      const isDefault = start === U.weekStart(today);
      weeks = h('div', { class: 'card' }, ui.empty('Nothing due ' + rangeLabel(start) + '.',
        isDefault ? null : h('button', { class: 'btn secondary', onclick: () => setStart(U.weekStart(today), today) }, 'Back to this period')));
    } else {
      const starts = Array.from({ length: WEEKS }, (_, i) => U.addDays(start, i * 7));
      const cards = starts.map((from) => {
        const to = U.addDays(from, 6);
        return weekCard(data, from, rows.filter((r) => r.date >= from && r.date <= to), today);
      });
      if (freshOpen) {
        const current = starts.indexOf(U.weekStart(today));
        cardIndex = current < 0 ? 0 : current;
      }
      weeks = weekCarousel(cards, starts.map((from) => 'Week of ' + U.shortDate(from)), cardIndex);
    }
    freshOpen = false;

    return h('div', { class: 'bills' }, head,
      h('div', { class: 'bills-layout' },
        h('div', { class: 'bills-toolbar' },
          h('div', { class: 'bills-nav' }, viewToggle(), navRow(start, today, limit)), totalsLine(totals)),
        overdue, weeks,
        h('div', { class: 'bills-footer' }, explainer(), stoppedBox(data))));
  }

  BT.screens.recurring = { title: 'Bills & Income', render };
  // Shared with the Month and Pay period views (ui-recurring-month.js, ui-recurring-pay.js),
  // which load after this file.
  BT.s6 = {
    BACK_LIMIT_TEXT, viewToggle, statusEl, markButton, canMark, noteLines, rowProps,
    signedTotal, totalsLine, overdueGroup, explainer, stoppedBox, weekRow, weekCarousel,
  };
})();
