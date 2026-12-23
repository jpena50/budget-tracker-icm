// All data lives in one JSON document under one localStorage key (schema "localStorage layout").
// Every localStorage write in the app goes through writeKey() below.
(function () {
  const U = BT.util;
  const KEY = 'budget-tracker';
  const BACKUP_KEY = 'budget-tracker-last-backup';
  const SCHEMA_VERSION = 1;

  // Migrations from version N to N+1, run in order on load. Empty until the shape changes.
  const MIGRATIONS = {};

  const store = {
    data: null,
    // 'ok' | 'unavailable' (no localStorage) | 'readonly' (newer schema) | 'corrupt'
    status: 'ok',
    raw: null,           // the unreadable string, kept so the user can download it
    saveError: null,     // last failed save message, shown as a banner
    listeners: [],
  };

  // The text this tab last read or wrote. If the stored text differs, another tab saved since.
  let lastRaw = null;

  function defaultCategories() {
    const expense = [
      ['cat_groceries', 'Groceries'], ['cat_rent', 'Rent/Housing'], ['cat_gas', 'Gas'],
      ['cat_eating_out', 'Eating Out'], ['cat_utilities', 'Utilities'],
      ['cat_subscriptions', 'Subscriptions'], ['cat_debt', 'Debt Payment'],
    ];
    return expense.map(([id, name]) => ({ id, name, kind: 'expense' }))
      .concat([{ id: 'cat_income', name: 'Income', kind: 'income' }]);
  }

  function defaults() {
    const today = U.todayISO();
    return {
      schemaVersion: SCHEMA_VERSION,
      meta: { createdOn: today, lastCatchUpDate: today },
      settings: { currency: 'USD', paySchedule: null, salary: null },
      categories: defaultCategories(),
      budgets: [], transactions: [], recurring: [], cards: [], cardEvents: [],
    };
  }

  function storageAvailable() {
    try {
      const probe = '__bt_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  }

  // The single write path. Returns null on success or a user-facing error message.
  function writeKey(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return null;
    } catch (e) {
      if (e && (e.name === 'QuotaExceededError' || e.code === 22)) {
        return "Couldn't save — your browser's storage is full. Your last change wasn't saved.";
      }
      return "Couldn't save your last change. Your browser blocked it.";
    }
  }

  // Light shape check used on load and on restore. Returns an error string or null.
  function validate(doc) {
    if (!doc || typeof doc !== 'object') return 'not an object';
    if (typeof doc.schemaVersion !== 'number') return 'missing schemaVersion';
    if (doc.schemaVersion > SCHEMA_VERSION) return 'newer';
    for (const key of ['categories', 'budgets', 'transactions', 'recurring', 'cards', 'cardEvents']) {
      if (!Array.isArray(doc[key])) return 'missing ' + key;
    }
    if (!doc.settings || typeof doc.settings !== 'object') return 'missing settings';
    if (!doc.meta || typeof doc.meta !== 'object') return 'missing meta';
    for (const t of doc.transactions) {
      if (!t || typeof t.id !== 'string' || !Number.isInteger(t.amountCents) || t.amountCents <= 0 ||
        !U.isValidISO(t.date) || (t.type !== 'income' && t.type !== 'expense')) {
        return 'bad transaction';
      }
    }
    for (const c of doc.categories) {
      if (!c || typeof c.id !== 'string' || typeof c.name !== 'string') return 'bad category';
    }
    return null;
  }

  function isCents(n, min) { return Number.isInteger(n) && n >= min; }

  function validSchedule(s) {
    if (!s || !U.isValidISO(s.anchorDate)) return false;
    const isDay = (n) => Number.isInteger(n) && n >= 1 && n <= 31;
    if (s.frequency === 'weekly' || s.frequency === 'biweekly') return true;
    if (s.frequency === 'monthly') return isDay(s.dayOfMonth);
    return s.frequency === 'semimonthly' && Array.isArray(s.semimonthlyDays) &&
      s.semimonthlyDays.length === 2 && s.semimonthlyDays.every(isDay);
  }

  // Checks everything the app needs to run on a restored file. Used on restore only: on load, a
  // stricter check could lock someone out of data that mostly works. Returns an error or null.
  function validateDetails(doc) {
    const s = doc.settings;
    const bad = (list, isGood) => list.some((x) => !x || !isGood(x));
    if (s.paySchedule != null && !validSchedule(s.paySchedule)) return 'bad pay schedule';
    if (s.salary != null && !(isCents(s.salary.annualGrossCents, 0) && Number.isInteger(s.salary.combinedPercentBp) &&
      ['weekly', 'biweekly', 'semimonthly', 'monthly'].includes(s.salary.frequency) && Array.isArray(s.salary.deductions) &&
      !bad(s.salary.deductions, (d) => typeof d.name === 'string' && Number.isInteger(d.percentBp)))) return 'bad salary';
    if (bad(doc.budgets, (b) => typeof b.categoryId === 'string' && U.isValidISO(b.effectiveFrom) &&
      (b.amountCents === null || isCents(b.amountCents, 1)))) return 'bad budget';
    if (bad(doc.recurring, (r) => typeof r.id === 'string' && typeof r.name === 'string' &&
      (r.type === 'income' || r.type === 'expense') && isCents(r.amountCents, 1) &&
      validSchedule(r.schedule) && U.isValidISO(r.nextDueDate))) return 'bad recurring item';
    if (bad(doc.cards, (c) => typeof c.id === 'string' && typeof c.name === 'string' && isCents(c.balanceCents, 0) &&
      isCents(c.aprBp, 0) && U.isValidISO(c.nextInterestDate))) return 'bad card';
    if (bad(doc.cardEvents, (e) => U.isValidISO(e.date) && Number.isInteger(e.amountCents) &&
      isCents(e.balanceAfterCents, 0))) return 'bad card event';
    return null;
  }

  function migrate(doc) {
    let current = doc;
    while (current.schemaVersion < SCHEMA_VERSION) {
      const step = MIGRATIONS[current.schemaVersion];
      if (!step) throw new Error('No migration from version ' + current.schemaVersion);
      current = step(current);
    }
    return current;
  }

  function load() {
    if (!storageAvailable()) {
      store.status = 'unavailable';
      store.data = defaults();
      return;
    }
    const raw = window.localStorage.getItem(KEY);
    lastRaw = raw;
    if (raw == null) {
      store.data = defaults();
      persist(store.data);
      return;
    }
    let doc;
    try {
      doc = JSON.parse(raw);
    } catch (e) {
      store.status = 'corrupt';
      store.raw = raw;
      return;
    }
    const problem = validate(doc);
    if (problem === 'newer') {
      store.status = 'readonly';
      store.data = doc;
      return;
    }
    if (problem) {
      store.status = 'corrupt';
      store.raw = raw;
      return;
    }
    const needsMigration = doc.schemaVersion < SCHEMA_VERSION;
    store.data = migrate(doc);
    if (needsMigration) persist(store.data);
  }

  function persist(doc) {
    if (store.status === 'unavailable') return null; // in-memory only; banner explains why
    if (store.status === 'readonly') return 'Changes are turned off for data from a newer version.';
    const text = JSON.stringify(doc);
    const err = writeKey(KEY, text);
    if (!err) lastRaw = text;
    return err;
  }

  // Picks up changes saved by another tab. Each save writes the whole document, so without this
  // an older tab would erase whatever the other one added. Returns true if anything changed.
  function sync() {
    if (store.status !== 'ok') return false;
    let raw;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { return false; }
    // Nothing stored means browser data was cleared: keep this tab's copy, the only one left.
    if (raw == null || raw === lastRaw) return false;
    lastRaw = raw;
    let doc = null;
    try { doc = JSON.parse(raw); } catch (e) { /* handled as corrupt below */ }
    const problem = validate(doc);
    if (problem === 'newer') {
      store.status = 'readonly';
      store.data = doc;
    } else if (problem) {
      store.status = 'corrupt';
      store.raw = raw;
    } else {
      store.data = migrate(doc);
    }
    return true;
  }

  function refresh() { if (sync()) notify(); }

  // Identifies the saved version, so Undo can tell whether anything was saved after the delete.
  function savedVersion() { return lastRaw; }

  // Apply a change atomically: mutate a copy, save it, and only then make it current.
  // If saving fails nothing changes on screen, matching the "rolled back" error state.
  // Always starts from what's stored now, which another tab may have changed.
  function commit(mutator) {
    const changedElsewhere = sync();
    if (store.status === 'readonly' || store.status === 'corrupt') {
      if (changedElsewhere) notify();
      return false;
    }
    const draft = U.clone(store.data);
    let result;
    try {
      result = mutator(draft);
    } catch (e) {
      // Usually the item being edited was deleted in another tab. Nothing has been saved.
      console.error(e);
      store.saveError = "Your last change wasn't saved. The item may have been changed or deleted in another tab.";
      notify();
      return false;
    }
    if (result === false) { // mutator decided there was nothing to do
      if (changedElsewhere) notify();
      return false;
    }
    const err = persist(draft);
    if (err) {
      store.saveError = err;
      notify();
      return false;
    }
    store.saveError = null;
    store.data = draft;
    notify();
    return true;
  }

  // Replace everything (restore, sample data, start fresh).
  function replaceAll(doc) {
    const err = persist(doc);
    if (err) {
      store.saveError = err;
      notify();
      return false;
    }
    store.status = store.status === 'unavailable' ? 'unavailable' : 'ok';
    store.raw = null;
    store.saveError = null;
    store.data = doc;
    notify();
    return true;
  }

  function startFresh() {
    store.status = storageAvailable() ? 'ok' : 'unavailable';
    return replaceAll(defaults());
  }

  function exportJSON() { return JSON.stringify(store.data, null, 2); }

  // Returns { ok: true } or { ok: false, message } using the copy from screens.md S14.
  function importJSON(text) {
    let doc;
    try {
      doc = JSON.parse(text);
    } catch (e) {
      return { ok: false, message: "That file isn't a Budget Tracker backup. Nothing was changed." };
    }
    const problem = validate(doc);
    if (problem === 'newer') {
      return {
        ok: false,
        message: "This backup is from a newer version of Budget Tracker and can't be opened here. Nothing was changed.",
      };
    }
    if (problem) {
      return { ok: false, message: "That file isn't a Budget Tracker backup. Nothing was changed." };
    }
    const migrated = migrate(doc);
    if (validateDetails(migrated)) {
      return { ok: false, message: "This backup is damaged and can't be restored. Nothing was changed." };
    }
    return replaceAll(migrated) ? { ok: true } : { ok: false, message: store.saveError };
  }

  function peekBackup(text) {
    try {
      const doc = JSON.parse(text);
      return doc && doc.meta ? doc.meta : null;
    } catch (e) { return null; }
  }

  function getLastBackup() {
    try { return window.localStorage.getItem(BACKUP_KEY); } catch (e) { return null; }
  }
  function setLastBackup(date) { writeKey(BACKUP_KEY, date); }

  function onChange(fn) { store.listeners.push(fn); }
  function notify() { store.listeners.forEach((fn) => fn()); }

  Object.assign(store, {
    SCHEMA_VERSION, load, refresh, savedVersion, commit, replaceAll, startFresh, exportJSON, importJSON, peekBackup,
    getLastBackup, setLastBackup, onChange, defaults, validate,
  });
  BT.store = store;
})();
