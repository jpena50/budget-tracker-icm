// Small shared helpers: money, dates, ids, and a safe DOM builder.
// Loaded first. Everything hangs off one global so plain <script> tags work on file://
// (ES modules are blocked by browsers when a page is opened from disk).
window.BT = window.BT || {};

(function () {
  const BT = window.BT;

  // ---------- Money (integer cents) ----------
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function formatMoney(cents) {
    return usd.format((cents || 0) / 100);
  }

  // "+$12.50" / "−$12.50" — the sign carries meaning, so color is never the only signal.
  function formatSigned(cents) {
    if (cents > 0) return '+' + formatMoney(cents);
    if (cents < 0) return '−' + formatMoney(-cents);
    return formatMoney(0);
  }

  // Accepts "12", "12.5", "12.50", "1,200.00", "$5". Returns cents or null if invalid.
  function parseMoney(text) {
    const cleaned = String(text == null ? '' : text).trim().replace(/[$,\s]/g, '');
    if (!/^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(cleaned)) return null;
    const [whole, frac = ''] = cleaned.split('.');
    return Number(whole || '0') * 100 + Number((frac + '00').slice(0, 2));
  }

  function centsToInput(cents) {
    return cents == null ? '' : (cents / 100).toFixed(2);
  }

  // Percent text "24.99" -> 2499 basis points, or null.
  function parsePercent(text) {
    const cleaned = String(text == null ? '' : text).trim().replace(/[%\s]/g, '');
    if (!/^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(cleaned)) return null;
    const [whole, frac = ''] = cleaned.split('.');
    return Number(whole || '0') * 100 + Number((frac + '00').slice(0, 2));
  }

  function formatPercent(bp) {
    const s = (bp / 100).toFixed(2).replace(/\.?0+$/, '');
    return s + '%';
  }

  // ---------- Dates (YYYY-MM-DD, local time) ----------
  // Day math is done on UTC day numbers so daylight-saving shifts can't skew it.
  function pad(n) { return String(n).padStart(2, '0'); }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseISO(s) {
    const [y, m, d] = s.split('-').map(Number);
    return { y, m, d };
  }

  function makeISO(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }

  function isValidISO(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const { y, m, d } = parseISO(s);
    return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
  }

  function toDayNum(s) {
    const { y, m, d } = parseISO(s);
    return Math.round(Date.UTC(y, m - 1, d) / 86400000);
  }

  function fromDayNum(n) {
    const dt = new Date(n * 86400000);
    return makeISO(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  function addDays(s, n) { return fromDayNum(toDayNum(s) + n); }
  function daysBetween(a, b) { return toDayNum(b) - toDayNum(a); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  // A day past the end of a month falls on its last day (spec Q6).
  function clampDay(y, m, day) { return makeISO(y, m, Math.min(day, daysInMonth(y, m))); }

  // ---------- Months ("YYYY-MM") ----------
  function monthOf(s) { return s.slice(0, 7); }
  function currentMonth() { return monthOf(todayISO()); }

  function addMonths(monthKey, n) {
    const [y, m] = monthKey.split('-').map(Number);
    const idx = y * 12 + (m - 1) + n;
    return Math.floor(idx / 12) + '-' + pad((idx % 12) + 1);
  }

  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function monthLabel(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return MONTH_NAMES[m - 1] + ' ' + y;
  }
  function monthName(monthKey) { return MONTH_NAMES[Number(monthKey.slice(5, 7)) - 1]; }

  function weekday(s) { return DAY_NAMES[new Date(toDayNum(s) * 86400000).getUTCDay()]; }
  // Sunday of the week holding `s` (weeks run Sunday–Saturday, screens.md S6).
  function weekStart(s) { return addDays(s, -new Date(toDayNum(s) * 86400000).getUTCDay()); }

  // "Nov 27"
  function shortDate(s) {
    const { m, d } = parseISO(s);
    return MONTH_NAMES[m - 1].slice(0, 3) + ' ' + d;
  }
  // "Fri, Nov 27"
  function longDate(s) { return weekday(s) + ', ' + shortDate(s); }
  // "Sep 2029"
  function monthYearShort(s) {
    const { y, m } = parseISO(s);
    return MONTH_NAMES[m - 1].slice(0, 3) + ' ' + y;
  }

  function ordinal(n) {
    const v = n % 100;
    if (v >= 11 && v <= 13) return n + 'th';
    return n + (['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  }

  // ---------- IDs ----------
  // crypto.randomUUID() may be missing on file://, so ids are time + random (schema).
  function makeId(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  // ---------- DOM builder ----------
  const SVG_TAGS = new Set(['svg', 'circle', 'path', 'g', 'text', 'rect', 'line', 'title']);

  // Builds elements with textContent only, so user-typed names can never inject HTML.
  function h(tag, attrs, ...children) {
    const el = SVG_TAGS.has(tag)
      ? document.createElementNS('http://www.w3.org/2000/svg', tag)
      : document.createElement(tag);
    if (attrs) {
      for (const [key, val] of Object.entries(attrs)) {
        if (val == null || val === false) continue;
        if (key.startsWith('on') && typeof val === 'function') {
          el.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (key === 'class') {
          el.setAttribute('class', val);
        } else if (key === 'style' && typeof val === 'object') {
          Object.assign(el.style, val);
        } else if (key in el && !(el instanceof SVGElement) && typeof val !== 'string') {
          el[key] = val;
        } else if (key === 'value' && !(el instanceof SVGElement)) {
          el.value = val;
        } else {
          el.setAttribute(key, val === true ? '' : val);
        }
      }
    }
    appendChildren(el, children);
    return el;
  }

  function appendChildren(el, children) {
    for (const child of children) {
      if (child == null || child === false) continue;
      if (Array.isArray(child)) appendChildren(el, child);
      else if (child instanceof Node) el.appendChild(child);
      else el.appendChild(document.createTextNode(String(child)));
    }
  }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  BT.util = {
    formatMoney, formatSigned, parseMoney, centsToInput, parsePercent, formatPercent,
    todayISO, parseISO, makeISO, isValidISO, toDayNum, fromDayNum, addDays, daysBetween,
    daysInMonth, clampDay, monthOf, currentMonth, addMonths, monthLabel, monthName,
    weekday, weekStart, shortDate, longDate, monthYearShort, ordinal, makeId, clone, h, clear,
  };
})();
