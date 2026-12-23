// Checks fixes to past months' budgets (decision M in stages/03-ui-design/output/screens/decisions.md).
// Run by run-tests.js.
'use strict';
const assert = require('assert');

const CAT = 'cat_groceries';
const MONTHS = ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];

module.exports = ({ sample }) => {
  // Groceries with only the given entries, e.g. { '2026-09': 45000 }.
  function withEntries(entries) {
    const { BT, data } = sample();
    data.budgets = Object.entries(entries).map(([month, amountCents], i) => (
      { id: 'bud_' + i, categoryId: CAT, amountCents, effectiveFrom: month + '-01' }));
    return {
      BT, data,
      fix: (month, cents, only) => BT.budgets.setBudget(data, CAT, month, cents, only),
      shown: () => MONTHS.map((m) => BT.ledger.budgetFor(data, CAT, m)),
      entries: () => Object.fromEntries(data.budgets.filter((b) => b.categoryId === CAT)
        .map((b) => [b.effectiveFrom.slice(0, 7), b.amountCents])),
    };
  }

  return {
    'CR-7: fixing only one month leaves every other month alone': () => {
      const t = withEntries({ '2026-09': 45000 });
      t.fix('2026-10', 40000, true);
      assert.deepStrictEqual(t.shown(), [null, 45000, 40000, 45000, 45000]);
      assert.deepStrictEqual(t.entries(), { '2026-09': 45000, '2026-10': 40000, '2026-11': 45000 });
    },
    'CR-7: fixing a month and later ones carries forward': () => {
      const t = withEntries({ '2026-09': 45000 });
      t.fix('2026-10', 40000, false);
      assert.deepStrictEqual(t.shown(), [null, 45000, 40000, 40000, 40000]);
      assert.deepStrictEqual(t.entries(), { '2026-09': 45000, '2026-10': 40000 });
    },
    'CR-7: fixing later months stops at the next entry': () => {
      const t = withEntries({ '2026-08': 45000, '2026-11': 50000 });
      t.fix('2026-09', 40000, false);
      assert.deepStrictEqual(t.shown(), [45000, 40000, 40000, 50000, 50000]);
    },
    'CR-7: the next month\'s own entry is never overwritten, even a removed budget': () => {
      const t = withEntries({ '2026-09': 45000, '2026-11': null });
      t.fix('2026-10', 40000, true);
      assert.deepStrictEqual(t.shown(), [null, 45000, 40000, null, null]);
    },
    'CR-7: a budget can be added to one past month that had none': () => {
      const t = withEntries({});
      t.fix('2026-10', 40000, true);
      assert.deepStrictEqual(t.shown(), [null, null, 40000, null, null]);
    },
    'CR-7: a budget can be removed from one past month': () => {
      const t = withEntries({ '2026-09': 45000 });
      t.fix('2026-09', null, true);
      assert.deepStrictEqual(t.shown(), [null, null, 45000, 45000, 45000]);
    },
    'CR-7: fixing the same month twice keeps one entry per month': () => {
      const t = withEntries({ '2026-09': 45000 });
      t.fix('2026-10', 40000, true);
      t.fix('2026-10', 45000, true);
      assert.deepStrictEqual(t.shown(), [null, 45000, 45000, 45000, 45000]);
      assert.strictEqual(t.data.budgets.length, 3);
    },
    'CR-7: a December fix protects January of the next year': () => {
      const t = withEntries({ '2026-09': 45000 });
      t.fix('2026-12', 40000, true);
      assert.strictEqual(t.BT.ledger.budgetFor(t.data, CAT, '2027-01'), 45000);
    },
    'CR-7: other categories are untouched, and the result restores as a backup': () => {
      const { BT, data } = sample();
      const others = () => JSON.stringify(data.budgets.filter((b) => b.categoryId !== CAT));
      const before = others();
      BT.budgets.setBudget(data, CAT, '2026-10', null, true);
      assert.strictEqual(others(), before);
      BT.store.load();
      assert.strictEqual(BT.store.importJSON(JSON.stringify(data)).ok, true);
    },
    'CR-7: the editor names the months a fix will change': () => {
      const t = withEntries({ '2026-08': 45000, '2026-11': 50000 });
      const label = (month) => t.BT.budgets.rangeLabel(month, t.BT.budgets.carriesThrough(t.data, CAT, month, '2026-12'));
      assert.strictEqual(label('2026-07'), 'July 2026');
      assert.strictEqual(label('2026-08'), 'August to October 2026');
      assert.strictEqual(label('2026-09'), 'September and October 2026');
      assert.strictEqual(label('2026-11'), 'November 2026 and every month after, including this month');
      assert.strictEqual(t.BT.budgets.rangeLabel('2025-11', '2026-01'), 'November 2025 to January 2026');
    },
  };
};
