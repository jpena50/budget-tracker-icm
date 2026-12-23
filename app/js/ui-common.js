// Shared UI pieces from screens.md §0: month switcher, toast, dialogs, confirm, form fields, tags.
(function () {
  const U = BT.util;
  const h = U.h;

  // ---------- Month switcher (shared selected month across Home, Transactions, Budgets, Compare) ----------
  function monthSwitcher() {
    const st = BT.app.state;
    const isCurrent = st.month === U.currentMonth();
    const go = (n) => { st.month = U.addMonths(st.month, n); BT.app.render(); };
    return h('div', { class: 'month-switcher' },
      h('button', { class: 'icon-btn', 'aria-label': 'Previous month', onclick: () => go(-1) }, '‹'),
      h('span', { class: 'label', 'aria-live': 'polite' }, U.monthLabel(st.month)),
      h('button', { class: 'icon-btn', 'aria-label': 'Next month', onclick: () => go(1) }, '›'),
      isCurrent ? null : h('button', {
        class: 'linkbtn', onclick: () => { st.month = U.currentMonth(); BT.app.render(); },
      }, 'This month'));
  }

  function screenHead(title, ...right) {
    return h('div', { class: 'screen-head' }, h('h1', null, title), ...right);
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function toast(message, undo) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    clearTimeout(toastTimer);
    const el = h('div', { class: 'toast', role: 'status' }, h('span', null, message),
      undo ? h('button', { onclick: () => { el.remove(); undo(); } }, 'Undo') : null);
    document.body.appendChild(el);
    toastTimer = setTimeout(() => el.remove(), 4000);
  }

  // Delete with a 4-second Undo (decision E). Undo restores the snapshot taken before the delete.
  function deleteWithUndo(message, mutator) {
    BT.store.refresh(); // so the snapshot includes anything another tab saved
    const before = U.clone(BT.store.data);
    if (!BT.store.commit(mutator)) return false;
    const version = BT.store.savedVersion();
    toast(message, () => {
      BT.store.refresh();
      // The snapshot is the whole document, so restoring it would also erase anything saved since.
      if (BT.store.savedVersion() !== version) { toast("Couldn't undo. Something else was saved since."); return; }
      BT.store.commit((d) => { Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, U.clone(before)); });
    });
    return true;
  }

  // ---------- Dialogs ----------
  // Full-screen sheet on mobile, centered 480px modal on desktop (CSS).
  function modal({ title, build, onClose, guardDirty }) {
    const prevFocus = document.activeElement;
    let dirty = false;
    const body = h('div');
    const closeBtn = h('button', { class: 'icon-btn', 'aria-label': 'Close', onclick: () => requestClose() }, '✕');
    const titleEl = h('h2', { id: U.makeId('dlg_') }, title);
    const dialog = h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleEl.id },
      h('div', { class: 'dialog-head' }, titleEl, closeBtn), body);
    const overlay = h('div', { class: 'overlay' }, dialog);

    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) requestClose(); });
    overlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); requestClose(); }
      if (e.key === 'Tab') trapFocus(e, dialog);
    });
    body.addEventListener('input', () => { dirty = true; });

    const api = {
      el: dialog, body, overlay,
      setTitle: (t) => { titleEl.textContent = t; },
      markClean: () => { dirty = false; },
      close: (silent) => {
        overlay.remove();
        if (prevFocus && prevFocus.focus && document.contains(prevFocus)) prevFocus.focus();
        if (!silent && onClose) onClose();
      },
    };

    async function requestClose() {
      if (guardDirty && dirty) {
        const ok = await confirm({ title: 'Discard changes?', body: "What you typed won't be saved.", confirmText: 'Discard', danger: true });
        if (!ok) return;
      }
      api.close();
    }
    api.requestClose = requestClose;

    build(body, api);
    document.body.appendChild(overlay);
    const first = dialog.querySelector('[autofocus]') || dialog.querySelector('input, select, button:not(.icon-btn)');
    if (first) first.focus();
    return api;
  }

  function trapFocus(e, root) {
    const items = [...root.querySelectorAll('button, input, select, a[href], [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // Resolves true/false. Used before every delete.
  function confirm({ title, body, confirmText, danger, cancelText }) {
    return new Promise((resolve) => {
      let answered = false;
      const m = modal({
        title,
        onClose: () => { if (!answered) resolve(false); },
        build: (el, api) => {
          if (body) el.appendChild(typeof body === 'string' ? h('p', null, body) : body);
          el.appendChild(h('div', { class: 'btn-row', style: { marginTop: '20px', justifyContent: 'flex-end' } },
            h('button', { class: 'btn secondary', onclick: () => api.close() }, cancelText || 'Cancel'),
            confirmText ? h('button', {
              class: 'btn' + (danger ? ' danger' : ''), autofocus: true,
              onclick: () => { answered = true; api.close(true); resolve(true); },
            }, confirmText) : null));
        },
      });
      m.overlay.style.zIndex = 55;
    });
  }

  // ---------- Form fields ----------
  // Returns { el, input, setError, clearError }. Errors go under the field and turn the border red.
  function field(label, input, opts = {}) {
    const id = input.id || U.makeId('f_');
    input.id = id;
    const err = h('div', { class: 'error', id: id + '_err', 'aria-live': 'polite' });
    input.setAttribute('aria-describedby', id + '_err');
    const control = opts.prefix || opts.suffix
      ? h('div', { class: 'affix' },
        opts.prefix ? h('span', { class: 'pre' }, opts.prefix) : null, input,
        opts.suffix ? h('span', { class: 'post' }, opts.suffix) : null)
      : input;
    if (opts.prefix) input.classList.add('has-pre');
    if (opts.suffix) input.classList.add('has-post');
    const hint = opts.hint ? h('div', { class: 'hint' }, opts.hint) : null;
    const el = h('div', { class: 'field' }, h('label', { for: id }, label), control, hint, err);
    return {
      el, input, hintEl: hint,
      setError(msg) { err.textContent = msg; input.classList.add('invalid'); input.setAttribute('aria-invalid', 'true'); },
      clearError() { err.textContent = ''; input.classList.remove('invalid'); input.removeAttribute('aria-invalid'); },
    };
  }

  function moneyField(label, cents, opts = {}) {
    const input = h('input', {
      type: 'text', inputmode: 'decimal', class: 'money', autocomplete: 'off',
      value: U.centsToInput(cents), placeholder: '0.00', autofocus: opts.autofocus || null,
    });
    return field(label, input, { prefix: '$', hint: opts.hint });
  }

  function selectEl(options, value) {
    const sel = h('select');
    for (const opt of options) {
      sel.appendChild(h('option', { value: opt.value, selected: String(opt.value) === String(value) || null }, opt.label));
    }
    if (value != null) sel.value = String(value);
    return sel;
  }

  function dayOptions() {
    return Array.from({ length: 31 }, (_, i) => ({ value: i + 1, label: U.ordinal(i + 1) }));
  }

  // Runs the checks; shows each error; focuses the first one. Returns true when all pass.
  function validateAll(checks) {
    let firstBad = null;
    for (const [fld, msg] of checks) {
      if (msg) { fld.setError(msg); if (!firstBad) firstBad = fld; } else fld.clearError();
    }
    if (firstBad) firstBad.input.focus();
    return !firstBad;
  }

  function segmented(options, value, onChange, disabled) {
    const wrap = h('div', { class: 'segmented', role: 'group' });
    const set = (v) => {
      [...wrap.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
    };
    for (const opt of options) {
      wrap.appendChild(h('button', {
        type: 'button', 'data-value': opt.value, 'aria-pressed': String(opt.value === value),
        disabled: disabled || null,
        onclick: () => { set(opt.value); onChange(opt.value); },
      }, opt.label));
    }
    return wrap;
  }

  // ---------- Small pieces ----------
  function tag(text, kind) { return h('span', { class: 'tag ' + (kind || 'muted') }, text); }

  function amount(cents, type) {
    const signed = type === 'expense' ? -cents : cents;
    return h('span', { class: 'amount ' + (type === 'expense' ? 'expense' : 'income') }, U.formatSigned(signed));
  }

  function empty(lines, ...buttons) {
    return h('div', { class: 'empty' },
      [].concat(lines).map((l) => h('p', null, l)),
      buttons.length ? h('div', { class: 'btn-row' }, ...buttons) : null);
  }

  function linkTo(route, text) { return h('a', { href: '#/' + route }, text); }
  function cardFoot(route, text) { return h('div', { class: 'card-foot' }, linkTo(route, text + ' →')); }
  function navBtn(route, text, secondary) {
    return h('a', { class: 'btn' + (secondary ? ' secondary' : ''), href: '#/' + route }, text);
  }
  function kv(label, value, cls) {
    return h('div', { class: 'kv' }, h('span', { class: 'muted' }, label), h('span', { class: 'v ' + (cls || '') }, value));
  }

  BT.ui = {
    monthSwitcher, screenHead, toast, deleteWithUndo, modal, confirm, field, moneyField, selectEl,
    dayOptions, validateAll, segmented, tag, amount, empty, linkTo, cardFoot, navBtn, kv,
  };
})();
