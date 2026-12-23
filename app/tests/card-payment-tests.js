// Checks that card payments are capped at what the card owes on every screen
// (decision N in stages/03-ui-design/output/screens/decisions.md). Run by run-tests.js.
'use strict';
const assert = require('assert');

const TODAY = '2026-11-22';

// Arrays made inside the app's sandbox have a different prototype, so compare plain copies.
const plain = (value) => JSON.parse(JSON.stringify(value));

// cardOwing: the sample data with Main Card's balance changed. 24.99% APR, $100 due on the 25th.
module.exports = ({ cardOwing }) => {
  const rowsFor = ({ BT, data, bill }, from, to, today = TODAY) => plain(BT.ledger.occurrencesBetween(data, from, to, today)
    .filter((r) => r.item && r.item.id === bill.id).map((r) => [r.date, r.cents, !!r.final]));
  const dueSoon = ({ BT, data, bill }) => BT.ledger.dueSoon(data, TODAY, 50).find((r) => r.item.id === bill.id);

  return {
    'CR-8: the last payment is what the card owes, with nothing after it': () => {
      assert.deepStrictEqual(rowsFor(cardOwing(3000), TODAY, '2027-03-31'), [['2026-11-25', 3062, true]]);
    },
    'CR-8: only the payment that reaches $0 is smaller and marked final': () => {
      // 150.00 + 3.12 interest - 100.00 = 53.12, then + 1.11 interest
      assert.deepStrictEqual(rowsFor(cardOwing(15000), TODAY, '2027-03-31'),
        [['2026-11-25', 10000, false], ['2026-12-25', 5423, true]]);
    },
    'CR-8: a window that starts after the card is paid off has no payment': () => {
      assert.deepStrictEqual(rowsFor(cardOwing(15000), '2027-01-01', '2027-01-31'), []);
    },
    'CR-8: a card with plenty owed keeps its regular payment': () => {
      const card = cardOwing(229892);
      assert.deepStrictEqual(rowsFor(card, TODAY, '2026-12-31'),
        [['2026-11-25', 10000, false], ['2026-12-25', 10000, false]]);
      assert.strictEqual(dueSoon(card).cents, 10000);
    },
    'CR-8: Due soon, Bills & Income and Payday agree': () => {
      const card = cardOwing(3000);
      const payday = card.BT.ledger.payday(card.data, TODAY).bills.find((b) => b.item.id === card.bill.id && !b.paid);
      assert.deepStrictEqual([dueSoon(card).cents, rowsFor(card, TODAY, '2026-11-30')[0][1], payday.cents], [3062, 3062, 3062]);
    },
    'CR-8: totals use the capped amount': () => {
      const card = cardOwing(3000);
      const rows = card.BT.ledger.occurrencesBetween(card.data, '2026-11-25', '2026-11-25', TODAY);
      assert.strictEqual(card.BT.ledger.occurrenceTotals(rows).bills, 3062);
    },
    'CR-8: the amount shown is the amount posted': () => {
      const card = cardOwing(15000);
      card.bill.mode = 'auto';
      const shown = rowsFor(card, TODAY, '2027-03-31').map(([date, cents]) => [date, cents]);
      card.BT.recurring.catchUp(card.data, '2027-03-31');
      const posted = card.data.transactions.filter((t) => t.recurringId === card.bill.id && t.date > TODAY)
        .map((t) => [t.date, t.amountCents]);
      assert.strictEqual(JSON.stringify(posted), JSON.stringify(shown));
    },
    'CR-8: overdue payments share what is owed': () => {
      // Two payments missed: the interest is already in the balance, so only $120.00 is left to split.
      const card = cardOwing(12000);
      card.card.nextInterestDate = '2027-01-25';
      const overdue = card.BT.ledger.overdueManual(card.data, '2027-01-20').filter((r) => r.item.id === card.bill.id);
      assert.strictEqual(JSON.stringify(overdue.map((r) => [r.date, r.cents, r.final])),
        JSON.stringify([['2026-11-25', 10000, false], ['2026-12-25', 2000, true]]));
    },
    'CR-8: a card that owes nothing is left out of Due soon': () => {
      assert.strictEqual(dueSoon(cardOwing(0)), undefined);
    },
  };
};
