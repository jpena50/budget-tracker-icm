// Hand-drawn SVG charts (no chart libraries in v1).
// Spending by category: donut + legend list with amount and share (screens.md S1, decision C).
(function () {
  const U = BT.util;
  const h = U.h;
  const SLOTS = 8;

  // Color follows the category, not its rank, so a category keeps its color month to month.
  // Expense categories beyond the 8 palette slots fold into "Other" rather than inventing hues.
  function colorSlot(data, categoryId) {
    const idx = data.categories.filter((c) => c.kind === 'expense').findIndex((c) => c.id === categoryId);
    return idx >= 0 && idx < SLOTS ? idx + 1 : null;
  }

  function foldRows(data, rows) {
    const out = [];
    let other = null;
    for (const r of rows) {
      const slot = colorSlot(data, r.categoryId);
      if (slot) out.push({ ...r, color: 'var(--series-' + slot + ')' });
      else {
        other = other || { categoryId: '_other', name: 'Other', cents: 0, share: 0, color: 'var(--series-other)' };
        other.cents += r.cents;
        other.share += r.share;
      }
    }
    if (other) out.push(other);
    return out;
  }

  function polar(cx, cy, r, angle) {
    return [cx + r * Math.sin(angle), cy - r * Math.cos(angle)];
  }

  // One ring segment from angle a0 to a1 (radians, clockwise from 12 o'clock).
  function arcPath(cx, cy, rOuter, rInner, a0, a1) {
    if (a1 - a0 >= Math.PI * 2 - 1e-6) a1 = a0 + Math.PI * 2 - 1e-4; // a full ring needs a tiny gap
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const [x0, y0] = polar(cx, cy, rOuter, a0);
    const [x1, y1] = polar(cx, cy, rOuter, a1);
    const [x2, y2] = polar(cx, cy, rInner, a1);
    const [x3, y3] = polar(cx, cy, rInner, a0);
    return ['M', x0, y0, 'A', rOuter, rOuter, 0, large, 1, x1, y1,
      'L', x2, y2, 'A', rInner, rInner, 0, large, 0, x3, y3, 'Z'].join(' ');
  }

  let tip = null;
  function showTip(e, text) {
    if (!tip) { tip = h('div', { class: 'chart-tip', role: 'presentation' }); document.body.appendChild(tip); }
    tip.textContent = text;
    tip.style.display = 'block';
    const x = Math.min(e.clientX + 12, window.innerWidth - tip.offsetWidth - 8);
    tip.style.left = x + 'px';
    tip.style.top = (e.clientY + 12) + 'px';
  }
  function hideTip() { if (tip) tip.style.display = 'none'; }

  function pct(share) { return Math.round(share * 100) + '%'; }

  function spendingDonut(data, rows) {
    const folded = foldRows(data, rows);
    const total = folded.reduce((s, r) => s + r.cents, 0);
    const size = 200;
    const c = size / 2;
    const svg = h('svg', {
      viewBox: '0 0 ' + size + ' ' + size, role: 'img',
      'aria-label': 'Spending by category: ' + folded.map((r) => r.name + ' ' + U.formatMoney(r.cents)).join(', '),
    });
    const legend = h('ul', { class: 'legend' });
    const segments = [];

    const highlight = (id) => segments.forEach((s) => s.classList.toggle('dim', id != null && s.dataset.id !== id));

    let angle = 0;
    for (const r of folded) {
      const sweep = (r.cents / total) * Math.PI * 2;
      const label = r.name + ': ' + U.formatMoney(r.cents) + ' (' + pct(r.share) + ')';
      const seg = h('path', {
        d: arcPath(c, c, 92, 60, angle, angle + sweep),
        fill: r.color, stroke: '#FFFFFF', 'stroke-width': 2, 'stroke-linejoin': 'round', 'data-id': r.categoryId,
      });
      seg.addEventListener('mousemove', (e) => { showTip(e, label); highlight(r.categoryId); });
      seg.addEventListener('mouseleave', () => { hideTip(); highlight(null); });
      svg.appendChild(seg);
      segments.push(seg);
      angle += sweep;

      const li = h('li', null,
        h('span', { class: 'swatch', style: { background: r.color }, 'aria-hidden': 'true' }),
        h('span', { class: 'ellipsis' }, r.name),
        h('span', null, U.formatMoney(r.cents)),
        h('span', { class: 'share' }, pct(r.share)));
      li.addEventListener('mouseenter', () => highlight(r.categoryId));
      li.addEventListener('mouseleave', () => highlight(null));
      legend.appendChild(li);
    }
    // Total in the hole: the headline number for the chart.
    svg.appendChild(h('text', { x: c, y: c - 4, 'text-anchor': 'middle', 'font-size': 13, fill: '#6B7280' }, 'Spent'));
    svg.appendChild(h('text', {
      x: c, y: c + 16, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600, fill: '#1F2328',
      style: 'font-variant-numeric: tabular-nums',
    }, U.formatMoney(total)));

    return h('div', { class: 'chart-wrap' }, svg, legend);
  }

  // Empty state: a grey ring, never a blank chart (US-5).
  function emptyRing() {
    const svg = h('svg', { viewBox: '0 0 200 200', 'aria-hidden': 'true', style: { width: '120px', height: '120px' } },
      h('circle', { cx: 100, cy: 100, r: 76, fill: 'none', stroke: '#EEEEEA', 'stroke-width': 32 }));
    return svg;
  }

  BT.charts = { spendingDonut, emptyRing, hideTip };
})();
