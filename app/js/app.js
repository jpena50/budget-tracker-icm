// Wires it together: load data, catch up, route between screens, show app-wide banners.
(function () {
  const U = BT.util;
  const h = U.h;

  const state = {
    month: U.currentMonth(),
    screen: 'home',
    param: null,
    notice: null,        // "While you were away" counts after catch-up
    dialog: null,        // open route dialog, if any
  };

  // Routes that open a dialog on top of the last screen (screens.md navigation map).
  const DIALOG_ROUTES = {
    tx: { fallback: 'transactions', open: (p) => BT.dialogs.transaction(p) },
    recurring: { fallback: 'recurring', open: (p) => BT.dialogs.recurring(p) },
    cards: { fallback: 'cards', open: (p) => BT.dialogs.card(p) },
  };

  function parseHash() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: parts[0] || 'home', param: parts[1] ? decodeURIComponent(parts[1]) : null };
  }

  function route() {
    const { name, param } = parseHash();
    const dialogRoute = DIALOG_ROUTES[name];
    if (dialogRoute && (param || name === 'tx')) {
      if (state.dialog) state.dialog.close(true);
      // Opened straight from a link or refresh: show the natural screen underneath.
      if (!state.rendered) { state.screen = dialogRoute.fallback; state.param = null; render(); }
      state.dialog = dialogRoute.open(param || 'new');
      return;
    }
    if (state.dialog) { state.dialog.close(true); state.dialog = null; }
    state.screen = BT.screens[name] ? name : 'home';
    state.param = param;
    render();
    window.scrollTo(0, 0);
  }

  // Called by a route dialog when it closes: go back to the screen underneath.
  function closeDialogRoute() {
    state.dialog = null;
    location.hash = '#/' + state.screen + (state.param ? '/' + state.param : '');
  }

  function renderBanners() {
    const box = document.getElementById('banners');
    U.clear(box);
    const s = BT.store;
    if (s.status === 'unavailable') {
      box.appendChild(h('div', { class: 'banner', role: 'alert' },
        "Your browser isn't letting this app save data, so changes will be lost when you close it. Try a normal (not private) window."));
    }
    if (s.status === 'readonly') {
      box.appendChild(h('div', { class: 'banner', role: 'alert' },
        'This data was saved by a newer version of Budget Tracker. You can look, but changes are turned off so nothing gets damaged.'));
    }
    if (s.saveError) box.appendChild(h('div', { class: 'banner error', role: 'alert' }, s.saveError));
  }

  function renderNav() {
    document.querySelectorAll('[data-route]').forEach((a) => {
      if (a.dataset.route === state.screen) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    // Read-only mode: hide the add buttons so nothing tries to write.
    const ro = BT.store.status === 'readonly';
    document.querySelectorAll('.fab, .add-btn').forEach((el) => { el.style.display = ro ? 'none' : ''; });
  }

  function render() {
    const root = document.getElementById('screen');
    if (BT.store.status === 'corrupt') { renderCorrupt(root); return; }
    renderBanners();
    renderNav();
    U.clear(root);
    const screen = BT.screens[state.screen];
    root.appendChild(screen.render(state.param));
    if (BT.store.status === 'readonly') {
      root.querySelectorAll('button:not(.icon-btn), input, select').forEach((el) => {
        if (!el.closest('.month-switcher') && !el.closest('.filters')) el.disabled = true;
      });
    }
    document.title = (screen.title ? screen.title + ' · ' : '') + 'Budget Tracker';
    state.rendered = true;
  }

  // Stored data can't be read: offer to start fresh or download what's there (screens.md §0).
  function renderCorrupt(root) {
    U.clear(root);
    document.querySelectorAll('.sidebar, .tabbar, .fab').forEach((el) => { el.style.display = 'none'; });
    root.appendChild(h('div', { class: 'card fullscreen-msg' },
      h('h1', null, "We couldn't read your saved data."),
      h('p', { class: 'muted', style: { margin: '12px 0 20px' } },
        'Download the raw data first so nothing is lost, then start fresh or restore a backup from Settings.'),
      h('div', { class: 'btn-row', style: { justifyContent: 'center' } },
        h('button', {
          class: 'btn secondary',
          onclick: () => BT.files.download('budget-tracker-raw-' + U.todayISO() + '.txt', BT.store.raw, 'text/plain'),
        }, 'Download the raw data'),
        h('button', {
          class: 'btn danger',
          onclick: async () => {
            const ok = await BT.ui.confirm({
              title: 'Start fresh?', body: 'This replaces the unreadable data with an empty budget.',
              confirmText: 'Start fresh', danger: true,
            });
            if (ok && BT.store.startFresh()) location.reload();
          },
        }, 'Start fresh'))));
  }

  // Posts anything that came due while the app was closed (US-7, US-10).
  function runCatchUp() {
    if (BT.store.status !== 'ok' && BT.store.status !== 'unavailable') return;
    let counts = null;
    BT.store.commit((d) => {
      counts = BT.recurring.catchUp(d, U.todayISO());
      // Avoid a pointless write when nothing changed except the date stamp.
      return counts.posted || counts.interestCards || d.meta.lastCatchUpDate !== BT.store.data.meta.lastCatchUpDate
        ? undefined : false;
    });
    if (counts && (counts.posted || counts.interestCards)) {
      state.notice = counts;
    }
  }

  // Catch up again when the date changes while the app stays open ("at midnight").
  let lastDay = U.todayISO();
  function watchMidnight() {
    setInterval(() => {
      const today = U.todayISO();
      if (today === lastDay) return;
      lastDay = today;
      state.month = U.currentMonth();
      runCatchUp();
      render();
    }, 60 * 1000);
  }

  // "More" (mobile): links to the screens that don't fit in the tab bar.
  const moreScreen = {
    title: 'More',
    render() {
      const links = [['payday', 'Payday'], ['compare', 'Compare'], ['cards', 'Credit Cards'],
        ['salary', 'Salary'], ['categories', 'Categories'], ['settings', 'Settings & Backup']];
      return h('div', null, BT.ui.screenHead('More'),
        h('div', { class: 'card more-list' }, links.map(([r, t]) => h('a', { href: '#/' + r }, t + ' →'))));
    },
  };

  function start() {
    BT.screens.more = moreScreen;
    BT.store.load();
    runCatchUp();
    BT.store.onChange(() => { if (state.rendered) render(); });
    window.addEventListener('hashchange', route);
    // Show changes made in another tab. 'storage' may not fire on file://, so also check on return.
    window.addEventListener('storage', BT.store.refresh);
    window.addEventListener('focus', BT.store.refresh);
    route();
    watchMidnight();
  }

  BT.app = { state, render, start, closeDialogRoute, runCatchUp };
  document.addEventListener('DOMContentLoaded', start);
})();
