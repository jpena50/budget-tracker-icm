// Logic tests for the app's data code. No dependencies and no browser needed.
// Run from the project folder: node app/tests/run-tests.js
// Uses the sample data and an in-memory localStorage, so it never touches real data.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const JS = path.join(__dirname, '..', 'js');
const FILES = ['util.js', 'schedule.js', 'storage.js', 'ledger.js', 'budgets.js', 'recurring.js', 'sample-data.js'];
const KEY = 'budget-tracker';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

// One app "tab". Tabs given the same storage behave like two tabs of one browser.
function openTab(localStorage) {
  const window = { localStorage };
  const context = vm.createContext({ window, console: { error() {} } });
  for (const file of FILES) {
    vm.runInContext(fs.readFileSync(path.join(JS, file), 'utf8'), context, { filename: file });
    context.BT = window.BT; // in a browser, window.BT is also the global BT
  }
  return window.BT;
}

function sample() {
  const BT = openTab(memoryStorage());
  return { BT, data: BT.util.clone(BT.SAMPLE_DATA) };
}

function twoTabs() {
  const storage = memoryStorage();
  storage.setItem(KEY, JSON.stringify(openTab(storage).SAMPLE_DATA));
  const a = openTab(storage);
  const b = openTab(storage);
  a.store.load();
  b.store.load();
  return { a, b, saved: () => JSON.parse(storage.getItem(KEY)), storage };
}

const expense = (id) => ({
  id, type: 'expense', amountCents: 500, categoryId: 'cat_gas', date: '2026-11-20', note: '',
  source: 'manual', recurringId: null, occurrenceDate: null,
});
const add = (tab, id) => tab.store.commit((d) => { d.transactions.push(expense(id)); });

// The card's payment bill is due 2026-11-25, inside the pay period that holds 2026-11-22.
function cardOwing(cents) {
  const { BT, data } = sample();
  const card = data.cards.find((c) => c.id === 'card_main');
  card.balanceCents = cents;
  const bill = data.recurring.find((r) => r.id === card.paymentRecurringId);
  return { BT, data, card, bill };
}

const tests = {
  'sample data gives the payday numbers in schema.md': () => {
    const { BT, data } = sample();
    const p = BT.ledger.payday(data, '2026-11-22');
    assert.deepStrictEqual([p.available, p.stillDue, p.leftAfter], [111201, 13800, 97401]);
  },
  'catch-up after 3 months away posts each date once': () => {
    const { BT, data } = sample();
    BT.recurring.catchUp(data, '2027-02-22');
    const count = data.transactions.length;
    BT.recurring.catchUp(data, '2027-02-22');
    assert.strictEqual(data.transactions.length, count);
    const keys = data.transactions.filter((t) => t.recurringId).map((t) => t.recurringId + t.occurrenceDate);
    assert.strictEqual(new Set(keys).size, keys.length);
  },

  'BUG-1: saving in one tab keeps what another tab added': () => {
    const { a, b, saved } = twoTabs();
    assert.ok(add(b, 'tx_b'));
    assert.ok(add(a, 'tx_a'));
    const ids = saved().transactions.map((t) => t.id);
    assert.ok(ids.includes('tx_b'), "tab B's transaction was erased");
    assert.ok(ids.includes('tx_a'));
  },
  'BUG-1: refresh shows another tab\'s change and tells the screen once': () => {
    const { a, b } = twoTabs();
    let redraws = 0;
    a.store.onChange(() => { redraws++; });
    add(b, 'tx_b');
    a.store.refresh();
    a.store.refresh();
    assert.ok(a.store.data.transactions.some((t) => t.id === 'tx_b'));
    assert.strictEqual(redraws, 1);
  },
  'BUG-1: editing something another tab deleted fails safely': () => {
    const { a, b, saved } = twoTabs();
    const id = a.store.data.transactions[0].id;
    b.store.commit((d) => { d.transactions = d.transactions.filter((t) => t.id !== id); });
    const ok = a.store.commit((d) => { d.transactions.find((t) => t.id === id).note = 'x'; });
    assert.strictEqual(ok, false);
    assert.ok(a.store.saveError);
    assert.ok(!saved().transactions.some((t) => t.id === id));
  },
  'BUG-1: data saved by a newer version is not overwritten': () => {
    const { a, storage } = twoTabs();
    const newer = JSON.stringify({ ...JSON.parse(storage.getItem(KEY)), schemaVersion: 99 });
    storage.setItem(KEY, newer);
    assert.strictEqual(add(a, 'tx_a'), false);
    assert.strictEqual(storage.getItem(KEY), newer);
    assert.strictEqual(a.store.status, 'readonly');
  },
  'BUG-1: cleared browser storage does not wipe the open tab': () => {
    const { a, saved, storage } = twoTabs();
    const before = a.store.data.transactions.length;
    storage.removeItem(KEY);
    assert.ok(add(a, 'tx_a'));
    assert.strictEqual(saved().transactions.length, before + 1);
  },

  'BUG-2: payday counts only what the card still owes, and it matches what posts': () => {
    const { BT, data, card, bill } = cardOwing(3000);
    const before = BT.ledger.payday(data, '2026-11-22');
    const due = before.bills.find((b) => b.item.id === bill.id);
    assert.strictEqual(due.cents, 3062);
    assert.strictEqual(before.stillDue, 3800 + 3062); // Water + card
    bill.mode = 'auto';
    BT.recurring.catchUp(data, '2026-11-25');
    const posted = data.transactions.find((t) => t.recurringId === bill.id && t.occurrenceDate === '2026-11-25');
    assert.strictEqual(posted.amountCents, due.cents);
    assert.strictEqual(card.balanceCents, 0);
  },
  'BUG-2: a missed payment is not counted twice against a small balance': () => {
    const { BT, data, card, bill } = cardOwing(3000);
    // October's payment was never marked paid, so two payments are waiting. Only one is owed.
    data.transactions = data.transactions.filter((t) => !(t.recurringId === bill.id && t.occurrenceDate === '2026-10-25'));
    bill.nextDueDate = '2026-10-25';
    assert.strictEqual(card.nextInterestDate, '2026-11-25');
    const bills = BT.ledger.payday(data, '2026-11-22').bills.filter((b) => b.item.id === bill.id);
    assert.deepStrictEqual(Array.from(bills, (b) => b.cents), [3000]);
  },

  'BUG-3: a good backup restores': () => {
    const { BT, data } = sample();
    BT.store.load();
    assert.strictEqual(BT.store.importJSON(JSON.stringify(data)).ok, true);
    assert.strictEqual(BT.store.data.transactions.length, 78);
  },
  'BUG-3: a new, empty budget restores': () => {
    const { BT } = sample();
    BT.store.load();
    assert.strictEqual(BT.store.importJSON(JSON.stringify(BT.store.defaults())).ok, true);
  },
  'BUG-3: damaged backups are refused and nothing changes': () => {
    const damage = {
      'bill without a schedule': (d) => { delete d.recurring[0].schedule; },
      'bill with a bad frequency': (d) => { d.recurring[0].schedule.frequency = 'yearly'; },
      'bill without a due date': (d) => { d.recurring[0].nextDueDate = null; },
      'monthly bill without a day': (d) => { d.recurring.find((r) => r.schedule.frequency === 'monthly').schedule.dayOfMonth = null; },
      'bill with a text amount': (d) => { d.recurring[0].amountCents = '100'; },
      'card without a balance': (d) => { delete d.cards[0].balanceCents; },
      'card without an interest date': (d) => { delete d.cards[0].nextInterestDate; },
      'card event without a date': (d) => { delete d.cardEvents[0].date; },
      'budget without a month': (d) => { delete d.budgets[0].effectiveFrom; },
      'bad pay schedule': (d) => { d.settings.paySchedule = {}; },
      'salary without deductions': (d) => { delete d.settings.salary.deductions; },
      'empty entry in the bills': (d) => { d.recurring.push(null); },
    };
    for (const [name, breakIt] of Object.entries(damage)) {
      const { BT, data } = sample();
      BT.store.load();
      const before = JSON.stringify(BT.store.data);
      breakIt(data);
      const res = BT.store.importJSON(JSON.stringify(data));
      assert.strictEqual(res.ok, false, name + ' was accepted');
      assert.ok(res.message, name);
      assert.strictEqual(JSON.stringify(BT.store.data), before, name);
    }
  },
};

Object.assign(tests, require('./schema-tests.js')({ openTab, memoryStorage, sample }));
Object.assign(tests, require('./budget-tests.js')({ sample }));
Object.assign(tests, require('./card-payment-tests.js')({ cardOwing }));

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log('pass  ' + name); }
  catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + e.message.split('\n')[0]); }
}
console.log('\n' + (Object.keys(tests).length - failed) + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
