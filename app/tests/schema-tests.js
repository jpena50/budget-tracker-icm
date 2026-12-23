// Checks the app's math against the rules and worked numbers in stages/02-data-model/output/schema.md.
// Run by run-tests.js. "Today" is 2026-11-22, the date the sample data was made for.
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const TODAY = '2026-11-22';
const SAMPLE_JSON = path.join(__dirname, '..', '..', 'stages', '02-data-model', 'output', 'sample-data.json');

// Values made inside the app's sandbox have different prototypes, so compare plain copies.
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected, message) => assert.deepStrictEqual(plain(actual), expected, message);

module.exports = ({ openTab, memoryStorage, sample }) => {
  const bill = (data, id) => data.recurring.find((r) => r.id === id);
  const postedDates = (data, id) => data.transactions
    .filter((t) => t.recurringId === id && t.date > TODAY).map((t) => t.occurrenceDate);

  // The spec's example card: $1,000 at 24%, paying $100 a month. All other bills are removed.
  function exampleCard({ balanceCents = 100000, paymentCents = 10000 } = {}) {
    const { BT, data } = sample();
    const card = data.cards.find((c) => c.id === 'card_store');
    const payment = bill(data, 'rec_card_store');
    Object.assign(card, { balanceCents, aprBp: 2400 });
    payment.amountCents = paymentCents;
    data.cards = [card];
    data.recurring = [payment];
    data.cardEvents = [];
    return { BT, data, card, payment };
  }

  return {
    // ---------- Sample data and first run ----------
    'sample-data.js matches sample-data.json': () => {
      same(sample().data, JSON.parse(fs.readFileSync(SAMPLE_JSON, 'utf8')));
    },
    'each sample card balance equals its last event': () => {
      const { data } = sample();
      for (const card of data.cards) {
        const events = data.cardEvents.filter((e) => e.cardId === card.id);
        assert.strictEqual(events[events.length - 1].balanceAfterCents, card.balanceCents, card.name);
      }
    },
    'US-2: first run starts with the 8 default categories': () => {
      const BT = openTab(memoryStorage());
      BT.store.load();
      same(BT.store.data.categories.map((c) => c.name), ['Groceries', 'Rent/Housing', 'Gas', 'Eating Out',
        'Utilities', 'Subscriptions', 'Debt Payment', 'Income']);
      assert.strictEqual(BT.store.data.transactions.length, 0);
    },

    // ---------- US-3 Budgets ----------
    'US-3: Groceries has $53.98 left in November and is $213.26 over in October': () => {
      const { BT, data } = sample();
      const groceries = (month) => BT.ledger.budgetRows(data, month).find((r) => r.categoryId === 'cat_groceries');
      const nov = groceries('2026-11');
      const oct = groceries('2026-10');
      assert.deepStrictEqual([nov.budget, nov.spent, nov.remaining, nov.status], [45000, 39602, 5398, 'ok']);
      assert.deepStrictEqual([oct.remaining, oct.status], [-21326, 'over']);
    },
    'US-3: a budget change leaves earlier months alone and carries forward': () => {
      const { BT, data } = sample();
      const eatingOut = (month) => BT.ledger.budgetFor(data, 'cat_eating_out', month);
      same(['2026-08', '2026-09', '2026-10', '2026-11', '2027-03'].map(eatingOut), [null, 20000, 20000, 15000, 15000]);
    },
    'US-3: a cleared budget means no budget from that month on': () => {
      const { BT, data } = sample();
      data.budgets.push({ id: 'bud_x', categoryId: 'cat_gas', amountCents: null, effectiveFrom: '2026-11-01' });
      same(['2026-10', '2026-11', '2026-12'].map((m) => BT.ledger.budgetFor(data, 'cat_gas', m)), [16000, null, null]);
    },

    // ---------- US-4 to US-6 Monthly numbers ----------
    'US-4: October income, expenses and net': () => {
      const { BT, data } = sample();
      const t = BT.ledger.monthTotals(data, '2026-10');
      assert.deepStrictEqual([t.income, t.expenses, t.net], [488000, 248164, 239836]);
    },
    'US-5: the November chart has 7 categories, largest first, adding up to the total': () => {
      const { BT, data } = sample();
      const rows = plain(BT.ledger.spendingByCategory(data, '2026-11'));
      const cents = rows.map((r) => r.cents);
      assert.strictEqual(rows.length, 7);
      assert.strictEqual(rows[0].name, 'Rent/Housing');
      assert.deepStrictEqual(cents, [...cents].sort((a, b) => b - a));
      assert.strictEqual(cents.reduce((a, b) => a + b, 0), BT.ledger.monthTotals(data, '2026-11').expenses);
      assert.ok(Math.abs(rows.reduce((s, r) => s + r.share, 0) - 1) < 1e-9);
    },
    'US-6: Groceries is down $267.24 (40%) from October': () => {
      const { BT, data } = sample();
      const row = BT.ledger.compare(data, '2026-11').categories.find((c) => c.categoryId === 'cat_groceries');
      same(BT.ledger.change(row.now, row.last), { diff: -26724, percent: -40 });
    },
    'US-6: no percent and no comparison when last month is empty': () => {
      const { BT, data } = sample();
      assert.strictEqual(BT.ledger.compare(data, '2026-09').lastHasData, false);
      assert.strictEqual(BT.ledger.compare(data, '2026-10').lastHasData, true);
      // Compared directly: a plain copy would turn Infinity into null and hide the mistake.
      assert.strictEqual(BT.ledger.change(500, 0).percent, null);
    },

    // ---------- US-7 Recurring items ----------
    'US-7: Water is the only overdue bill': () => {
      const { BT, data } = sample();
      same(BT.ledger.overdueManual(data, TODAY).map((o) => [o.item.name, o.date]), [['Water', '2026-11-18']]);
    },
    'US-7: Mark paid settles the earliest due date with the edited amount': () => {
      const { BT, data } = sample();
      const tx = BT.recurring.markPaid(data, 'rec_water', { amountCents: 4210, date: TODAY, note: '' });
      assert.deepStrictEqual([tx.amountCents, tx.date, tx.occurrenceDate, tx.source],
        [4210, TODAY, '2026-11-18', 'marked-paid']);
      assert.strictEqual(bill(data, 'rec_water').nextDueDate, '2026-12-18');
      assert.strictEqual(bill(data, 'rec_water').amountCents, 3800); // the usual amount doesn't change
      assert.strictEqual(BT.ledger.overdueManual(data, TODAY).length, 0);
    },
    'US-7: catch-up on the sample date changes nothing': () => {
      const { BT, data } = sample();
      const before = plain(data);
      same(BT.recurring.catchUp(data, TODAY), { posted: 0, interestCards: 0 });
      same(data, before);
    },
    'US-7: catch-up after 3 months posts every missed date, but not manual bills': () => {
      const { BT, data } = sample();
      BT.recurring.catchUp(data, '2027-02-22');
      same(postedDates(data, 'rec_rent'), ['2026-12-01', '2027-01-01', '2027-02-01']);
      same(postedDates(data, 'rec_paycheck'), ['2026-11-27', '2026-12-11', '2026-12-25',
        '2027-01-08', '2027-01-22', '2027-02-05', '2027-02-19']);
      same(postedDates(data, 'rec_electric'), []);
      assert.strictEqual(bill(data, 'rec_rent').nextDueDate, '2027-03-01');
    },
    'US-7: a deleted auto-added transaction never posts again': () => {
      const { BT, data } = sample();
      data.transactions = data.transactions.filter((t) => t.id !== 'tx_0076'); // Internet, Nov 20
      BT.recurring.catchUp(data, TODAY);
      assert.ok(!data.transactions.some((t) => t.recurringId === 'rec_internet' && t.occurrenceDate === '2026-11-20'));
    },
    'US-7: a stopped item does not post': () => {
      const { BT, data } = sample();
      bill(data, 'rec_rent').active = false;
      BT.recurring.catchUp(data, '2027-02-22');
      same(postedDates(data, 'rec_rent'), []);
    },

    // ---------- Schedules (Q6) ----------
    'Q6: a bill on the 31st falls on Feb 28 and returns to Mar 31': () => {
      const { schedule } = sample().BT;
      const day31 = schedule.make('monthly', '2027-01-31', 31, null);
      same(schedule.nextN(day31, '2027-01-31', 3), ['2027-02-28', '2027-03-31', '2027-04-30']);
      assert.strictEqual(schedule.after(day31, '2028-01-31'), '2028-02-29'); // leap year
    },
    'every pay frequency lands on the right dates': () => {
      const { schedule } = sample().BT;
      const next = (frequency, days) => schedule.nextN(schedule.make(frequency, '2026-12-18', 18, days), '2026-12-18', 3);
      same(next('weekly', null), ['2026-12-25', '2027-01-01', '2027-01-08']);
      same(next('biweekly', null), ['2027-01-01', '2027-01-15', '2027-01-29']);
      same(next('semimonthly', [1, 15]), ['2027-01-01', '2027-01-15', '2027-02-01']);
      same(next('monthly', null), ['2027-01-18', '2027-02-18', '2027-03-18']);
    },

    // ---------- US-8 Payday ----------
    'US-8: the payday window and its paid and unpaid bills': () => {
      const { BT, data } = sample();
      const p = BT.ledger.payday(data, TODAY);
      assert.deepStrictEqual([p.lastPayday, p.nextPayday, p.daysUntil], ['2026-11-13', '2026-11-27', 5]);
      same(p.bills.map((b) => [b.item.name, b.date, b.cents, b.paid, b.overdue]), [
        ['Streaming service', '2026-11-15', 1549, true, false],
        ['Water', '2026-11-18', 3800, false, true],
        ['Internet', '2026-11-20', 6000, true, false],
        ['Main Card payment', '2026-11-25', 10000, false, false],
      ]);
    },
    'US-8: paying a bill does not count it twice': () => {
      const { BT, data } = sample();
      BT.recurring.markPaid(data, 'rec_water', { amountCents: 3800, date: TODAY, note: '' });
      const p = BT.ledger.payday(data, TODAY);
      assert.deepStrictEqual([p.available, p.stillDue, p.leftAfter], [107401, 10000, 97401]);
    },

    // ---------- US-9 Salary ----------
    'US-9: $52,000 every 2 weeks is $2,000.00, or $1,600.00 after 20%': () => {
      const { BT, data } = sample();
      const r = BT.recurring.salaryResult(data.settings.salary);
      assert.deepStrictEqual([r.gross, r.net], [200000, 160000]);
      assert.strictEqual(r.net, bill(data, 'rec_paycheck').amountCents);
    },
    'US-9: detailed deductions are taken one by one': () => {
      const { BT, data } = sample();
      const r = BT.recurring.salaryResult({ ...data.settings.salary, deductionMode: 'detailed' });
      same(r.lines.map((l) => l.cents), [20000, 6000, 15300]); // 10%, 3%, 7.65%
      assert.deepStrictEqual([r.totalBp, r.net], [2065, 158700]);
    },

    // ---------- US-10 Cards ----------
    'US-10: total debt and October interest': () => {
      const { BT, data } = sample();
      assert.strictEqual(data.cards.reduce((s, c) => s + c.balanceCents, 0), 282202);
      assert.strictEqual(BT.recurring.interestInMonth(data, null, '2026-10'), 4894 + 1437);
    },
    'US-10: interest comes before the payment ($1,000 becomes $920)': () => {
      const { BT, data, card } = exampleCard();
      BT.recurring.catchUp(data, '2026-12-10');
      assert.strictEqual(card.balanceCents, 92000);
      same(data.cardEvents.map((e) => [e.kind, e.amountCents, e.balanceAfterCents]),
        [['interest', 2000, 102000], ['payment', 10000, 92000]]);
    },
    'US-10: the last payment is only what is owed, then the bill stops': () => {
      const { BT, data, card, payment } = exampleCard({ balanceCents: 5000 });
      BT.recurring.catchUp(data, '2027-02-22');
      const paid = data.transactions.filter((t) => t.recurringId === payment.id && t.date > TODAY);
      same(paid.map((t) => t.amountCents), [5100]); // $50 + $1 interest
      assert.deepStrictEqual([card.balanceCents, payment.active], [0, false]);
    },
    'US-10: an unpaid manual card payment still gets interest': () => {
      const { BT, data } = sample();
      BT.recurring.catchUp(data, '2026-11-25');
      const card = data.cards.find((c) => c.id === 'card_main');
      assert.strictEqual(card.balanceCents, 229892 + 4788);
      assert.strictEqual(card.nextInterestDate, '2026-12-25');
      assert.strictEqual(bill(data, 'rec_card_main').nextDueDate, '2026-11-25'); // still waiting to be paid
    },
    'US-10: payoff date and interest remaining': () => {
      const { BT, data, card } = exampleCard();
      const r = BT.recurring.simulateCard(data, card);
      // Worked out by hand, month by month: 12 payments, the last one on Nov 10.
      assert.deepStrictEqual([r.months, r.payoffDate, r.totalInterest], [12, '2027-11-10', 12704]);
      assert.strictEqual(card.balanceCents, 100000); // a simulation, so nothing is saved
    },
    'US-10: a payment no bigger than the interest never pays off the card': () => {
      const atLimit = exampleCard({ paymentCents: 2000 });
      assert.strictEqual(atLimit.BT.recurring.simulateCard(atLimit.data, atLimit.card).never, true);
      const above = exampleCard({ paymentCents: 2100 });
      assert.ok(above.BT.recurring.simulateCard(above.data, above.card).payoffDate);
    },
  };
};
