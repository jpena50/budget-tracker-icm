# Budget Tracker — v1 Data Model

_Stage 02 output · 2026-11-22 · Status: **approved by human 2026-11-22** (decisions 1–5 accepted as written)_

The app stores one JSON document (`schemaVersion: 1`) under a single localStorage key. It holds 7 collections: categories, budgets, transactions, recurring items, cards, card events, and settings. All money is integer cents, all percentages are integer basis points (1 bp = 0.01%), and all dates are `YYYY-MM-DD`.

## Conventions used in every entity

| Rule | Detail |
|------|--------|
| Money | Integer cents. `amountCents: 1250` = $12.50. Field names end in `Cents`. |
| Percent | Integer basis points. `2499` = 24.99%. Field names end in `Bp`. Avoids floats, the same reason we use cents. |
| Dates | `YYYY-MM-DD` strings, in the user's local time zone. No times are stored. |
| IDs | Strings with a prefix (`cat_`, `bud_`, `tx_`, `rec_`, `card_`, `cev_`, `ded_`). The app makes them as prefix + `Date.now().toString(36)` + 4 random chars. Code treats them as opaque. `crypto.randomUUID()` is not used because it may not work on `file://`. |
| Optional | Optional fields are always present and set to `null`. They are never left out, so `sample-data.json` has a fixed shape. |
| Rounding | Interest and deductions round half-up to the nearest cent: `Math.round`. |

## Entities

### Category (US-2)
| Field | Type | Req | Example | Story |
|-------|------|-----|---------|-------|
| id | string | ✓ | `"cat_groceries"` | US-2 |
| name | string, 1–40 chars, unique (case-insensitive) | ✓ | `"Groceries"` | US-2 |
| kind | `"expense"` \| `"income"` | ✓ | `"expense"` | US-1, US-5 |

Default set on first run: Groceries, Rent/Housing, Gas, Eating Out, Utilities, Subscriptions, Debt Payment (expense), and Income (income). A transaction's category must have the same `kind` as the transaction's `type`. The category picker filters by type.

### Budget (US-3)
This is a history of budget amounts, so past months keep the budget they had at the time.
| Field | Type | Req | Example | Story |
|-------|------|-----|---------|-------|
| id | string | ✓ | `"bud_0006"` | US-3 |
| categoryId | → Category.id (expense only) | ✓ | `"cat_eating_out"` | US-3 |
| amountCents | int > 0, or `null` = budget cleared | ✓ | `15000` | US-3 |
| effectiveFrom | `YYYY-MM-01` | ✓ | `"2026-11-01"` | US-3 |

**Budget for category C in month M:** the record for C with the latest `effectiveFrom` ≤ M. If there is no record, or its amount is `null`, C has no budget that month. When the user sets, changes, or clears a budget, the app writes or overwrites the record for the *current* month. So "applies to every month until I change it" happens automatically. The user can also fix a *past* month M (stage 03, Decision M), which writes or overwrites the record for M. The fix carries forward to C's next record, unless the user chose "only M": then, if month M+1 has no record, the app first adds one holding the budget M+1 already has (`null` if none).

### Transaction (US-1, US-7)
| Field | Type | Req | Example | Story |
|-------|------|-----|---------|-------|
| id | string | ✓ | `"tx_0070"` | US-1 |
| type | `"income"` \| `"expense"` | ✓ | `"income"` | US-1 |
| amountCents | int > 0 | ✓ | `160000` | US-1 |
| categoryId | → Category.id | ✓ | `"cat_income"` | US-1, US-2 |
| date | date | ✓ | `"2026-11-13"` (defaults to today) | US-1, US-4 |
| note | string ≤ 120 chars, `""` if none | ✓ | `"Sold old bike"` | US-1 |
| source | `"manual"` \| `"auto"` \| `"marked-paid"` | ✓ | `"auto"` | US-7 ("auto-added" tag) |
| recurringId | → RecurringItem.id \| null | ✓ | `"rec_paycheck"` | US-7, US-8 |
| occurrenceDate | date \| null: the due date this transaction settles | ✓ | `"2026-11-13"` | US-7, US-8 |

`source = "manual"` means both `recurringId` and `occurrenceDate` are `null`. Otherwise both are set. `date` may differ from `occurrenceDate`. For example, a bill due 10-25 that was marked paid on 10-26 has `occurrenceDate 2026-10-25` and `date 2026-10-26`. Editing a transaction never changes its link.

### RecurringItem (US-7)
| Field | Type | Req | Example | Story |
|-------|------|-----|---------|-------|
| id | string | ✓ | `"rec_rent"` | US-7 |
| type | `"income"` \| `"expense"` | ✓ | `"expense"` | US-7 |
| name | string 1–40 | ✓ | `"Rent"` | US-7, US-8 |
| amountCents | int > 0: default amount for each occurrence | ✓ | `110000` | US-7 |
| categoryId | → Category.id (same kind) | ✓ | `"cat_rent"` | US-7 |
| schedule | Schedule (below) | ✓ | monthly, day 1 | US-7 |
| mode | `"auto"` \| `"manual"` | ✓ | `"auto"` | US-7 |
| nextDueDate | date: earliest occurrence **not yet settled** | ✓ | `"2026-12-01"` | US-7, US-8 |
| active | bool. `false` = stopped, kept for history | ✓ | `true` | US-7 |
| cardId | → Card.id \| null: set when this item is a card payment | ✓ | `null` | US-10 (Q2) |

Allowed frequencies: expense items are `monthly` only (spec). Income items can be `weekly`, `biweekly`, `semimonthly`, or `monthly`. Semi-monthly is allowed for income so the salary calculator can create a semi-monthly paycheck (Q3).

### Schedule (value object, used by RecurringItem and paySchedule)
| Field | Type | Used when | Example |
|-------|------|-----------|---------|
| frequency | `"weekly"`\|`"biweekly"`\|`"semimonthly"`\|`"monthly"` | always | `"biweekly"` |
| anchorDate | date: one known occurrence | always | `"2026-09-04"` |
| dayOfMonth | int 1–31, else `null` | monthly | `25` |
| semimonthlyDays | `[int, int]` ascending, else `null` | semimonthly | `[1, 15]` (Q4 default) |

**Occurrence rules.** Weekly and bi-weekly occurrences are `anchorDate ± n×7` or `± n×14` days. Monthly occurrences fall on `dayOfMonth` each month. Semi-monthly occurrences fall on both of the listed days. If a day is past the end of a month, the occurrence falls on that month's last day. For example, a bill on the 31st falls on Feb 28 (Q6). `dayOfMonth` is stored separately from `anchorDate` so a 31st bill comes back to the 31st in March.

### Card (US-10)
| Field | Type | Req | Example | Story |
|-------|------|-----|---------|-------|
| id | string | ✓ | `"card_main"` | US-10 |
| name | string 1–40 | ✓ | `"Main Card"` | US-10 |
| balanceCents | int ≥ 0: current amount owed | ✓ | `229892` | US-10 |
| aprBp | int 0–10000 | ✓ | `2499` (24.99%) | US-10 |
| paymentRecurringId | → RecurringItem.id (its `amountCents` **is** the monthly payment) | ✓ | `"rec_card_main"` | US-10, Q2 |
| nextInterestDate | date: next date interest is applied | ✓ | `"2026-11-25"` | US-10 |

The monthly payment is stored **only** on the linked recurring item, so the two values can't disagree. Adding a card creates its payment bill (category Debt Payment, monthly). The card form edits both records. Deleting a card stops its bill (`active: false`).

### CardEvent (US-10): a log of every balance change
| Field | Type | Req | Example | Story |
|-------|------|-----|---------|-------|
| id | string | ✓ | `"cev_0007"` | US-10 |
| cardId | → Card.id | ✓ | `"card_main"` | US-10 |
| date | date | ✓ | `"2026-10-25"` | US-10 |
| kind | `"interest"` \| `"payment"` \| `"adjustment"` | ✓ | `"interest"` | US-10 |
| amountCents | int > 0 for interest/payment. Signed for adjustment (user edited the balance) | ✓ | `4894` | US-10 |
| balanceAfterCents | int ≥ 0 | ✓ | `239892` | US-10 |
| transactionId | → Transaction.id \| null (payments only) | ✓ | `"tx_0053"` | US-10 |

### Settings (single object)
| Field | Type | Example | Story |
|-------|------|---------|-------|
| currency | `"USD"` (fixed in v1, Q5) | `"USD"` | — |
| paySchedule | Schedule \| null (null = not set up yet) | biweekly from `2026-09-04` | US-8 |
| salary.annualGrossCents | int ≥ 0 | `5200000` | US-9 |
| salary.frequency | weekly\|biweekly\|semimonthly\|monthly | `"biweekly"` (default) | US-9 |
| salary.deductionMode | `"combined"` \| `"detailed"` | `"combined"` (default) | US-9 |
| salary.combinedPercentBp | int 0–9999 | `2000` | US-9 |
| salary.deductions | `[{id, name, percentBp}]`, total < 10000 | Federal 1000, State 300, FICA 765 | US-9 |
| salary.paycheckRecurringId | → RecurringItem.id \| null | `"rec_paycheck"` | Q3 |

`salary` is `null` until the user first saves the calculator. Both deduction modes are stored so switching modes doesn't lose what the user typed. Only `deductionMode` decides which one is used.

## Relationships

```
Category 1 ──< Budget            (Budget.categoryId)
Category 1 ──< Transaction       (Transaction.categoryId)
Category 1 ──< RecurringItem     (RecurringItem.categoryId)
RecurringItem 1 ──< Transaction  (Transaction.recurringId + occurrenceDate, unique pair)
Card 1 ── 1 RecurringItem        (Card.paymentRecurringId ⇄ RecurringItem.cardId)
Card 1 ──< CardEvent             (CardEvent.cardId)
CardEvent 0..1 ── 1 Transaction  (CardEvent.transactionId, payments only)
Settings.salary ── 0..1 RecurringItem (paycheckRecurringId)
```
Integrity rules: (1) `(recurringId, occurrenceDate)` is unique across transactions. This is what stops double-posting. (2) A category is deleted only after its transactions, recurring items, and budgets are moved to another category (US-2). (3) A card's balance always equals its last event's `balanceAfterCents`.

## localStorage layout

| Key | Value |
|-----|-------|
| `budget-tracker` | The entire JSON document below. Read once on load and written whole by `storage.js → save()`. |

```json
{
  "schemaVersion": 1,
  "meta":        { "createdOn": "2026-08-28", "lastCatchUpDate": "2026-11-22" },
  "settings":    { "currency": "USD", "paySchedule": {…}, "salary": {…} },
  "categories":  [ … ],  "budgets":   [ … ],  "transactions": [ … ],
  "recurring":   [ … ],  "cards":     [ … ],  "cardEvents":   [ … ]
}
```
- **One key = atomic saves.** Catch-up writes transactions, pointers, and card events in one `save()`, so a crash can't leave half of an update.
- **Size.** The sample (78 transactions) is about 22 KB. A transaction is about 220 bytes, so 5 MB holds about 20,000 transactions, which is decades of personal use. If `setItem` throws `QuotaExceededError`, the save fails loudly and nothing is written.
- **Versioning.** On load: if there is no key, create defaults. If `schemaVersion` < current, run the migrations in order and then save. If it is greater (data from a newer app), refuse to write and show a message.
- **Backup.** The export file is this exact document, and import validates it with the same rules (per `_shared/conventions.md`).

## Core rules the model relies on

**Catch-up (US-7, US-10).** This runs on every app load and at midnight while the app is open. With `today`, in date order:
1. For each **active auto** item: while `nextDueDate ≤ today`, create a transaction (`source "auto"`, `occurrenceDate = nextDueDate`) and advance `nextDueDate` to the next occurrence.
2. For each **card**: while `nextInterestDate ≤ today`, add interest `round(balance × aprBp ÷ 120000)`, log an `interest` event, and advance by one month on the payment bill's `dayOfMonth`. Interest is applied before a payment on the same day, which matches the spec's `balance + interest − payment`.
3. Card payment transactions (auto, or marked paid) also log a `payment` event. The payment is capped at the balance so it never goes below $0. The transaction records the capped amount.
4. Set `meta.lastCatchUpDate = today` and call `save()` once.

Because only the pointer decides what posts, **deleting an auto-added transaction never makes it post again**. Editing a recurring item changes only future occurrences, because past transactions have their own copied amounts.

**Manual items.** Unsettled occurrences are the schedule dates from `nextDueDate` up to today (overdue) plus the next one (upcoming). "Mark paid" creates a transaction (`source "marked-paid"`) for the **earliest** unsettled occurrence, with an editable amount, and then advances `nextDueDate` by one.

## Story-coverage check (all 10 Must-haves)

Worked numbers use `sample-data.json` with today = 2026-11-22.

| Story | How the model answers it | Sample check |
|-------|--------------------------|--------------|
| US-1 Quick entry | Add, edit, or delete a `Transaction`, then `save()`. Totals are always computed from transactions and never stored, so they can't go stale. `amountCents > 0` is required. | 78 transactions persist under `budget-tracker`. |
| US-2 Categories | `Category` CRUD. Delete is blocked while any Transaction, RecurringItem, or Budget refers to the category. The app asks for a target category and re-points them. | 8 defaults incl. Income. |
| US-3 Budget per category | budget(C, M) from the history rule. spent = Σ expense tx in C with `date` in M. remaining = budget − spent, and a negative result is flagged. | Groceries Nov: $450.00 − $396.02 = **$53.98**. Oct: **−$213.26** (over). Eating Out Nov uses the $150 budget, Sep–Oct used $200. |
| US-4 Monthly totals | For month M: Σ income tx, Σ expense tx, net = income − expenses. Auto-posted items are ordinary transactions, so they're included. | Oct: income $4,880.00 (3 paychecks + $80), expenses $2,481.64, net $2,398.36. |
| US-5 Spending chart | Group expense tx in M by `categoryId`, drop $0, share = cat ÷ total. If there are no expenses, show the empty state. | Nov: 7 non-zero categories. |
| US-6 This vs last month | Run US-4 and US-5 for M and M−1. Δ$ = this − last. Δ% = Δ ÷ last, shown only when last > 0. If M−1 has no transactions, show "no data". | Nov vs Oct Groceries −$267.24. |
| US-7 Recurring auto/manual | `RecurringItem.mode` + `nextDueDate` pointer + unique `(recurringId, occurrenceDate)`. Catch-up rule above. `source` gives the "auto-added" tag. `active:false` stops an item. | Water (manual) Nov 18 unpaid → **overdue**. Electric Oct 12 marked paid on Oct 14 at $102.88 (edited amount). |
| US-8 Payday window | lastPayday and nextPayday come from `settings.paySchedule`. Window = [lastPayday, nextPayday). Bills = every expense-item occurrence in the window, plus any earlier unsettled manual ones. An occurrence is **paid** if a transaction has its `(recurringId, occurrenceDate)`. **Available (Q1)** = income − expenses with `date` in [lastPayday, today]. **Left after bills** = available − Σ unpaid bills. Paid bills are already in "available", so they aren't counted twice. | lastPayday 11-13, next **11-27**. Paid: Streaming $15.49, Internet $60.00. Unpaid: Water $38.00 (overdue), Main Card $100.00 (11-25). Available $1,600.00 − $487.99 = **$1,112.01**. Left after bills **$974.01**. |
| US-9 Salary calc | `settings.salary`. per-check gross = `round(annualGrossCents ÷ periods)`. net = gross − Σ round(gross × bp ÷ 10000). Validation: each bp 0–10000, total < 10000. The "Set as my paycheck" button writes the `paycheckRecurringId` item (Q3). | $52,000 / 26 = **$2,000.00**, 20% → **$1,600.00** = `rec_paycheck.amountCents`. |
| US-10 Card debt | `Card` + `CardEvent` log + linked payment bill (Q2). Interest this month = that month's `interest` event. Payoff date and total interest remaining are **simulated** from balance, APR, and payment at display time and not stored. If payment ≤ next month's interest, show the "never paid off" warning. Total debt = Σ balanceCents. | Spec example: $1,000, 2400 bp, $100 → interest **$20.00**, balance **$920.00** ✓. Main Card: $2,400 → $2,298.92 after 2 cycles. Total debt $2,822.02. |

## Decisions for you to confirm

These follow from the accepted defaults, but the spec doesn't spell them out:

1. **Manual card payment not marked paid.** Interest is still applied on the due date, and the payment is subtracted only when you press "Mark paid". So an unpaid month shows interest only. In the sample, Main Card's payment due 11-25 is a manual bill.
2. **Deleting or editing a card-payment transaction** does *not* change the card balance automatically. You fix the balance by editing the card, which logs an `adjustment` event. Automatic reversal is possible but more complex.
3. **Card paid off.** A payment is capped at the balance. When the balance reaches $0, the payment bill is set `active:false`, and new charges are added by editing the balance. Card purchases are not tracked as transactions in v1.
4. **Budgets live on expense categories only.** Income categories can't have a budget.
5. **Export/import.** `_shared/conventions.md` requires it, but the spec lists it as "Nice to have". The model supports it either way. Stage 03/04 should decide whether it's in v1.
