// Hand-drawn SVG charts (no chart libraries in v1).
// Spending by category: one labeled horizontal bar per category (S1, Decision L).
(function () {
  const U = BT.util;
  const h = U.h;

  function pct(share) { return Math.round(share * 100) + '%'; }

  // Hidden from screen readers: the text beside each bar already says the same thing.
  function barSvg(width, cls) {
    return h('svg', { class: 'spend-bar ' + (cls || ''), 'aria-hidden': 'true' },
      h('rect', { height: '100%', rx: 4, style: { width } }));
  }

  // rows: ledger.spendingByCategory, largest first. The largest fills the width, so
  // bars compare categories with each other; the % is the share of all spending.
  function spendingBars(rows) {
    const largest = rows[0].cents;
    return h('ul', { class: 'spend-bars' }, rows.map((r) => h('li', null,
      h('div', { class: 'spend-label' },
        h('span', { class: 'ellipsis' }, r.name),
        h('span', null, U.formatMoney(r.cents)),
        h('span', { class: 'share' }, pct(r.share))),
      // At least 2px, so a tiny amount next to a large one is still visible.
      barSvg('max(2px, ' + (r.cents / largest) * 100 + '%)'))));
  }

  // Empty state: grey bars, never a blank chart (US-5).
  function emptyBars() {
    return h('div', { class: 'spend-empty', 'aria-hidden': 'true' },
      ['100%', '65%', '35%'].map((w) => barSvg(w, 'empty-bar')));
  }

  BT.charts = { spendingBars, emptyBars };
})();
