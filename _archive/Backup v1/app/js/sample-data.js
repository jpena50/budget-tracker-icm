// Copy of stages/02-data-model/output/sample-data.json for the "Load sample data" button.
// Embedded as a script because browsers block fetch() of local files on file://.
BT.SAMPLE_DATA = {
  "schemaVersion": 1,
  "meta": {
    "createdOn": "2026-08-28",
    "lastCatchUpDate": "2026-11-22"
  },
  "settings": {
    "currency": "USD",
    "paySchedule": {
      "frequency": "biweekly",
      "anchorDate": "2026-09-04",
      "dayOfMonth": null,
      "semimonthlyDays": null
    },
    "salary": {
      "annualGrossCents": 5200000,
      "frequency": "biweekly",
      "deductionMode": "combined",
      "combinedPercentBp": 2000,
      "deductions": [
        {
          "id": "ded_0001",
          "name": "Federal",
          "percentBp": 1000
        },
        {
          "id": "ded_0002",
          "name": "State",
          "percentBp": 300
        },
        {
          "id": "ded_0003",
          "name": "FICA",
          "percentBp": 765
        }
      ],
      "paycheckRecurringId": "rec_paycheck"
    }
  },
  "categories": [
    {
      "id": "cat_groceries",
      "name": "Groceries",
      "kind": "expense"
    },
    {
      "id": "cat_rent",
      "name": "Rent/Housing",
      "kind": "expense"
    },
    {
      "id": "cat_gas",
      "name": "Gas",
      "kind": "expense"
    },
    {
      "id": "cat_eating_out",
      "name": "Eating Out",
      "kind": "expense"
    },
    {
      "id": "cat_utilities",
      "name": "Utilities",
      "kind": "expense"
    },
    {
      "id": "cat_subscriptions",
      "name": "Subscriptions",
      "kind": "expense"
    },
    {
      "id": "cat_debt",
      "name": "Debt Payment",
      "kind": "expense"
    },
    {
      "id": "cat_income",
      "name": "Income",
      "kind": "income"
    }
  ],
  "budgets": [
    {
      "id": "bud_0001",
      "categoryId": "cat_groceries",
      "amountCents": 45000,
      "effectiveFrom": "2026-09-01"
    },
    {
      "id": "bud_0002",
      "categoryId": "cat_gas",
      "amountCents": 16000,
      "effectiveFrom": "2026-09-01"
    },
    {
      "id": "bud_0003",
      "categoryId": "cat_eating_out",
      "amountCents": 20000,
      "effectiveFrom": "2026-09-01"
    },
    {
      "id": "bud_0004",
      "categoryId": "cat_subscriptions",
      "amountCents": 4000,
      "effectiveFrom": "2026-09-01"
    },
    {
      "id": "bud_0005",
      "categoryId": "cat_utilities",
      "amountCents": 25000,
      "effectiveFrom": "2026-09-01"
    },
    {
      "id": "bud_0006",
      "categoryId": "cat_eating_out",
      "amountCents": 15000,
      "effectiveFrom": "2026-11-01"
    }
  ],
  "transactions": [
    {
      "id": "tx_0001",
      "type": "expense",
      "amountCents": 110000,
      "categoryId": "cat_rent",
      "date": "2026-09-01",
      "note": "",
      "source": "auto",
      "recurringId": "rec_rent",
      "occurrenceDate": "2026-09-01"
    },
    {
      "id": "tx_0002",
      "type": "expense",
      "amountCents": 2063,
      "categoryId": "cat_groceries",
      "date": "2026-09-02",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0003",
      "type": "expense",
      "amountCents": 3785,
      "categoryId": "cat_gas",
      "date": "2026-09-03",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0004",
      "type": "income",
      "amountCents": 160000,
      "categoryId": "cat_income",
      "date": "2026-09-04",
      "note": "",
      "source": "auto",
      "recurringId": "rec_paycheck",
      "occurrenceDate": "2026-09-04"
    },
    {
      "id": "tx_0005",
      "type": "expense",
      "amountCents": 10733,
      "categoryId": "cat_groceries",
      "date": "2026-09-05",
      "note": "Weekly shop",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0006",
      "type": "expense",
      "amountCents": 1283,
      "categoryId": "cat_eating_out",
      "date": "2026-09-06",
      "note": "Pizza night",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0007",
      "type": "expense",
      "amountCents": 1199,
      "categoryId": "cat_subscriptions",
      "date": "2026-09-08",
      "note": "",
      "source": "auto",
      "recurringId": "rec_music",
      "occurrenceDate": "2026-09-08"
    },
    {
      "id": "tx_0008",
      "type": "expense",
      "amountCents": 2966,
      "categoryId": "cat_groceries",
      "date": "2026-09-09",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0009",
      "type": "expense",
      "amountCents": 4830,
      "categoryId": "cat_gas",
      "date": "2026-09-09",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0010",
      "type": "expense",
      "amountCents": 4000,
      "categoryId": "cat_debt",
      "date": "2026-09-10",
      "note": "",
      "source": "auto",
      "recurringId": "rec_card_store",
      "occurrenceDate": "2026-09-10"
    },
    {
      "id": "tx_0011",
      "type": "expense",
      "amountCents": 9412,
      "categoryId": "cat_utilities",
      "date": "2026-09-12",
      "note": "",
      "source": "marked-paid",
      "recurringId": "rec_electric",
      "occurrenceDate": "2026-09-12"
    },
    {
      "id": "tx_0012",
      "type": "expense",
      "amountCents": 9639,
      "categoryId": "cat_groceries",
      "date": "2026-09-12",
      "note": "Weekly shop",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0013",
      "type": "expense",
      "amountCents": 2631,
      "categoryId": "cat_eating_out",
      "date": "2026-09-13",
      "note": "Coffee",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0014",
      "type": "expense",
      "amountCents": 1549,
      "categoryId": "cat_subscriptions",
      "date": "2026-09-15",
      "note": "",
      "source": "auto",
      "recurringId": "rec_streaming",
      "occurrenceDate": "2026-09-15"
    },
    {
      "id": "tx_0015",
      "type": "expense",
      "amountCents": 3940,
      "categoryId": "cat_gas",
      "date": "2026-09-15",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0016",
      "type": "expense",
      "amountCents": 1689,
      "categoryId": "cat_groceries",
      "date": "2026-09-16",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0017",
      "type": "income",
      "amountCents": 160000,
      "categoryId": "cat_income",
      "date": "2026-09-18",
      "note": "",
      "source": "auto",
      "recurringId": "rec_paycheck",
      "occurrenceDate": "2026-09-18"
    },
    {
      "id": "tx_0018",
      "type": "expense",
      "amountCents": 3800,
      "categoryId": "cat_utilities",
      "date": "2026-09-18",
      "note": "",
      "source": "marked-paid",
      "recurringId": "rec_water",
      "occurrenceDate": "2026-09-18"
    },
    {
      "id": "tx_0019",
      "type": "expense",
      "amountCents": 9583,
      "categoryId": "cat_groceries",
      "date": "2026-09-19",
      "note": "Weekly shop",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0020",
      "type": "expense",
      "amountCents": 6000,
      "categoryId": "cat_utilities",
      "date": "2026-09-20",
      "note": "",
      "source": "auto",
      "recurringId": "rec_internet",
      "occurrenceDate": "2026-09-20"
    },
    {
      "id": "tx_0021",
      "type": "expense",
      "amountCents": 4275,
      "categoryId": "cat_gas",
      "date": "2026-09-21",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0022",
      "type": "expense",
      "amountCents": 2100,
      "categoryId": "cat_eating_out",
      "date": "2026-09-21",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0023",
      "type": "expense",
      "amountCents": 10000,
      "categoryId": "cat_debt",
      "date": "2026-09-25",
      "note": "",
      "source": "marked-paid",
      "recurringId": "rec_card_main",
      "occurrenceDate": "2026-09-25"
    },
    {
      "id": "tx_0024",
      "type": "expense",
      "amountCents": 1833,
      "categoryId": "cat_eating_out",
      "date": "2026-09-25",
      "note": "Coffee",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0025",
      "type": "expense",
      "amountCents": 8826,
      "categoryId": "cat_groceries",
      "date": "2026-09-26",
      "note": "Grocery run",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0026",
      "type": "expense",
      "amountCents": 4278,
      "categoryId": "cat_gas",
      "date": "2026-09-27",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0027",
      "type": "expense",
      "amountCents": 4599,
      "categoryId": "cat_rent",
      "date": "2026-09-27",
      "note": "Renter's insurance",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0028",
      "type": "expense",
      "amountCents": 1929,
      "categoryId": "cat_groceries",
      "date": "2026-09-30",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0029",
      "type": "expense",
      "amountCents": 110000,
      "categoryId": "cat_rent",
      "date": "2026-10-01",
      "note": "",
      "source": "auto",
      "recurringId": "rec_rent",
      "occurrenceDate": "2026-10-01"
    },
    {
      "id": "tx_0030",
      "type": "income",
      "amountCents": 160000,
      "categoryId": "cat_income",
      "date": "2026-10-02",
      "note": "",
      "source": "auto",
      "recurringId": "rec_paycheck",
      "occurrenceDate": "2026-10-02"
    },
    {
      "id": "tx_0031",
      "type": "expense",
      "amountCents": 10990,
      "categoryId": "cat_groceries",
      "date": "2026-10-03",
      "note": "Grocery run",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0032",
      "type": "expense",
      "amountCents": 4593,
      "categoryId": "cat_gas",
      "date": "2026-10-03",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0033",
      "type": "expense",
      "amountCents": 2454,
      "categoryId": "cat_eating_out",
      "date": "2026-10-04",
      "note": "Coffee",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0034",
      "type": "expense",
      "amountCents": 2902,
      "categoryId": "cat_groceries",
      "date": "2026-10-07",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0035",
      "type": "expense",
      "amountCents": 1199,
      "categoryId": "cat_subscriptions",
      "date": "2026-10-08",
      "note": "",
      "source": "auto",
      "recurringId": "rec_music",
      "occurrenceDate": "2026-10-08"
    },
    {
      "id": "tx_0036",
      "type": "expense",
      "amountCents": 3614,
      "categoryId": "cat_gas",
      "date": "2026-10-09",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0037",
      "type": "expense",
      "amountCents": 4000,
      "categoryId": "cat_debt",
      "date": "2026-10-10",
      "note": "",
      "source": "auto",
      "recurringId": "rec_card_store",
      "occurrenceDate": "2026-10-10"
    },
    {
      "id": "tx_0038",
      "type": "expense",
      "amountCents": 10788,
      "categoryId": "cat_groceries",
      "date": "2026-10-10",
      "note": "Farmers market",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0039",
      "type": "expense",
      "amountCents": 3223,
      "categoryId": "cat_eating_out",
      "date": "2026-10-11",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0040",
      "type": "income",
      "amountCents": 8000,
      "categoryId": "cat_income",
      "date": "2026-10-12",
      "note": "Sold old bike",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0041",
      "type": "expense",
      "amountCents": 10288,
      "categoryId": "cat_utilities",
      "date": "2026-10-14",
      "note": "",
      "source": "marked-paid",
      "recurringId": "rec_electric",
      "occurrenceDate": "2026-10-12"
    },
    {
      "id": "tx_0042",
      "type": "expense",
      "amountCents": 3372,
      "categoryId": "cat_groceries",
      "date": "2026-10-14",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0043",
      "type": "expense",
      "amountCents": 1549,
      "categoryId": "cat_subscriptions",
      "date": "2026-10-15",
      "note": "",
      "source": "auto",
      "recurringId": "rec_streaming",
      "occurrenceDate": "2026-10-15"
    },
    {
      "id": "tx_0044",
      "type": "expense",
      "amountCents": 3792,
      "categoryId": "cat_gas",
      "date": "2026-10-15",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0045",
      "type": "income",
      "amountCents": 160000,
      "categoryId": "cat_income",
      "date": "2026-10-16",
      "note": "",
      "source": "auto",
      "recurringId": "rec_paycheck",
      "occurrenceDate": "2026-10-16"
    },
    {
      "id": "tx_0046",
      "type": "expense",
      "amountCents": 13498,
      "categoryId": "cat_groceries",
      "date": "2026-10-17",
      "note": "Farmers market",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0047",
      "type": "expense",
      "amountCents": 4150,
      "categoryId": "cat_utilities",
      "date": "2026-10-19",
      "note": "",
      "source": "marked-paid",
      "recurringId": "rec_water",
      "occurrenceDate": "2026-10-18"
    },
    {
      "id": "tx_0048",
      "type": "expense",
      "amountCents": 6000,
      "categoryId": "cat_utilities",
      "date": "2026-10-20",
      "note": "",
      "source": "auto",
      "recurringId": "rec_internet",
      "occurrenceDate": "2026-10-20"
    },
    {
      "id": "tx_0049",
      "type": "expense",
      "amountCents": 3783,
      "categoryId": "cat_gas",
      "date": "2026-10-21",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0050",
      "type": "expense",
      "amountCents": 1092,
      "categoryId": "cat_eating_out",
      "date": "2026-10-22",
      "note": "Lunch",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0051",
      "type": "expense",
      "amountCents": 1555,
      "categoryId": "cat_eating_out",
      "date": "2026-10-23",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0052",
      "type": "expense",
      "amountCents": 12786,
      "categoryId": "cat_groceries",
      "date": "2026-10-24",
      "note": "Weekly shop",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0053",
      "type": "expense",
      "amountCents": 10000,
      "categoryId": "cat_debt",
      "date": "2026-10-26",
      "note": "",
      "source": "marked-paid",
      "recurringId": "rec_card_main",
      "occurrenceDate": "2026-10-25"
    },
    {
      "id": "tx_0054",
      "type": "expense",
      "amountCents": 4014,
      "categoryId": "cat_gas",
      "date": "2026-10-27",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0055",
      "type": "expense",
      "amountCents": 3852,
      "categoryId": "cat_eating_out",
      "date": "2026-10-28",
      "note": "Lunch",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0056",
      "type": "income",
      "amountCents": 160000,
      "categoryId": "cat_income",
      "date": "2026-10-30",
      "note": "",
      "source": "auto",
      "recurringId": "rec_paycheck",
      "occurrenceDate": "2026-10-30"
    },
    {
      "id": "tx_0057",
      "type": "expense",
      "amountCents": 11990,
      "categoryId": "cat_groceries",
      "date": "2026-10-31",
      "note": "Farmers market",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0058",
      "type": "expense",
      "amountCents": 2680,
      "categoryId": "cat_eating_out",
      "date": "2026-10-31",
      "note": "Pizza night",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0059",
      "type": "expense",
      "amountCents": 110000,
      "categoryId": "cat_rent",
      "date": "2026-11-01",
      "note": "",
      "source": "auto",
      "recurringId": "rec_rent",
      "occurrenceDate": "2026-11-01"
    },
    {
      "id": "tx_0060",
      "type": "expense",
      "amountCents": 4978,
      "categoryId": "cat_gas",
      "date": "2026-11-02",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0061",
      "type": "expense",
      "amountCents": 1865,
      "categoryId": "cat_groceries",
      "date": "2026-11-04",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0062",
      "type": "expense",
      "amountCents": 3461,
      "categoryId": "cat_eating_out",
      "date": "2026-11-05",
      "note": "Coffee",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0063",
      "type": "expense",
      "amountCents": 10579,
      "categoryId": "cat_groceries",
      "date": "2026-11-07",
      "note": "Grocery run",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0064",
      "type": "expense",
      "amountCents": 4023,
      "categoryId": "cat_eating_out",
      "date": "2026-11-07",
      "note": "Pizza night",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0065",
      "type": "expense",
      "amountCents": 1199,
      "categoryId": "cat_subscriptions",
      "date": "2026-11-08",
      "note": "",
      "source": "auto",
      "recurringId": "rec_music",
      "occurrenceDate": "2026-11-08"
    },
    {
      "id": "tx_0066",
      "type": "expense",
      "amountCents": 4604,
      "categoryId": "cat_gas",
      "date": "2026-11-08",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0067",
      "type": "expense",
      "amountCents": 4000,
      "categoryId": "cat_debt",
      "date": "2026-11-10",
      "note": "",
      "source": "auto",
      "recurringId": "rec_card_store",
      "occurrenceDate": "2026-11-10"
    },
    {
      "id": "tx_0068",
      "type": "expense",
      "amountCents": 2500,
      "categoryId": "cat_groceries",
      "date": "2026-11-11",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0069",
      "type": "expense",
      "amountCents": 2386,
      "categoryId": "cat_eating_out",
      "date": "2026-11-11",
      "note": "Coffee",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0070",
      "type": "income",
      "amountCents": 160000,
      "categoryId": "cat_income",
      "date": "2026-11-13",
      "note": "",
      "source": "auto",
      "recurringId": "rec_paycheck",
      "occurrenceDate": "2026-11-13"
    },
    {
      "id": "tx_0071",
      "type": "expense",
      "amountCents": 8875,
      "categoryId": "cat_utilities",
      "date": "2026-11-13",
      "note": "",
      "source": "marked-paid",
      "recurringId": "rec_electric",
      "occurrenceDate": "2026-11-12"
    },
    {
      "id": "tx_0072",
      "type": "expense",
      "amountCents": 10823,
      "categoryId": "cat_groceries",
      "date": "2026-11-14",
      "note": "Weekly shop",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0073",
      "type": "expense",
      "amountCents": 3675,
      "categoryId": "cat_gas",
      "date": "2026-11-14",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0074",
      "type": "expense",
      "amountCents": 1549,
      "categoryId": "cat_subscriptions",
      "date": "2026-11-15",
      "note": "",
      "source": "auto",
      "recurringId": "rec_streaming",
      "occurrenceDate": "2026-11-15"
    },
    {
      "id": "tx_0075",
      "type": "expense",
      "amountCents": 2851,
      "categoryId": "cat_groceries",
      "date": "2026-11-18",
      "note": "Top-up",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0076",
      "type": "expense",
      "amountCents": 6000,
      "categoryId": "cat_utilities",
      "date": "2026-11-20",
      "note": "",
      "source": "auto",
      "recurringId": "rec_internet",
      "occurrenceDate": "2026-11-20"
    },
    {
      "id": "tx_0077",
      "type": "expense",
      "amountCents": 4042,
      "categoryId": "cat_gas",
      "date": "2026-11-20",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    },
    {
      "id": "tx_0078",
      "type": "expense",
      "amountCents": 10984,
      "categoryId": "cat_groceries",
      "date": "2026-11-21",
      "note": "",
      "source": "manual",
      "recurringId": null,
      "occurrenceDate": null
    }
  ],
  "recurring": [
    {
      "id": "rec_paycheck",
      "type": "income",
      "name": "Paycheck",
      "amountCents": 160000,
      "categoryId": "cat_income",
      "schedule": {
        "frequency": "biweekly",
        "anchorDate": "2026-09-04",
        "dayOfMonth": null,
        "semimonthlyDays": null
      },
      "mode": "auto",
      "nextDueDate": "2026-11-27",
      "active": true,
      "cardId": null
    },
    {
      "id": "rec_rent",
      "type": "expense",
      "name": "Rent",
      "amountCents": 110000,
      "categoryId": "cat_rent",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-01",
        "dayOfMonth": 1,
        "semimonthlyDays": null
      },
      "mode": "auto",
      "nextDueDate": "2026-12-01",
      "active": true,
      "cardId": null
    },
    {
      "id": "rec_electric",
      "type": "expense",
      "name": "Electric",
      "amountCents": 9500,
      "categoryId": "cat_utilities",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-12",
        "dayOfMonth": 12,
        "semimonthlyDays": null
      },
      "mode": "manual",
      "nextDueDate": "2026-12-12",
      "active": true,
      "cardId": null
    },
    {
      "id": "rec_water",
      "type": "expense",
      "name": "Water",
      "amountCents": 3800,
      "categoryId": "cat_utilities",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-18",
        "dayOfMonth": 18,
        "semimonthlyDays": null
      },
      "mode": "manual",
      "nextDueDate": "2026-11-18",
      "active": true,
      "cardId": null
    },
    {
      "id": "rec_internet",
      "type": "expense",
      "name": "Internet",
      "amountCents": 6000,
      "categoryId": "cat_utilities",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-20",
        "dayOfMonth": 20,
        "semimonthlyDays": null
      },
      "mode": "auto",
      "nextDueDate": "2026-12-20",
      "active": true,
      "cardId": null
    },
    {
      "id": "rec_streaming",
      "type": "expense",
      "name": "Streaming service",
      "amountCents": 1549,
      "categoryId": "cat_subscriptions",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-15",
        "dayOfMonth": 15,
        "semimonthlyDays": null
      },
      "mode": "auto",
      "nextDueDate": "2026-12-15",
      "active": true,
      "cardId": null
    },
    {
      "id": "rec_music",
      "type": "expense",
      "name": "Music app",
      "amountCents": 1199,
      "categoryId": "cat_subscriptions",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-08",
        "dayOfMonth": 8,
        "semimonthlyDays": null
      },
      "mode": "auto",
      "nextDueDate": "2026-12-08",
      "active": true,
      "cardId": null
    },
    {
      "id": "rec_card_main",
      "type": "expense",
      "name": "Main Card payment",
      "amountCents": 10000,
      "categoryId": "cat_debt",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-25",
        "dayOfMonth": 25,
        "semimonthlyDays": null
      },
      "mode": "manual",
      "nextDueDate": "2026-11-25",
      "active": true,
      "cardId": "card_main"
    },
    {
      "id": "rec_card_store",
      "type": "expense",
      "name": "Store Card payment",
      "amountCents": 4000,
      "categoryId": "cat_debt",
      "schedule": {
        "frequency": "monthly",
        "anchorDate": "2026-09-10",
        "dayOfMonth": 10,
        "semimonthlyDays": null
      },
      "mode": "auto",
      "nextDueDate": "2026-12-10",
      "active": true,
      "cardId": "card_store"
    }
  ],
  "cards": [
    {
      "id": "card_main",
      "name": "Main Card",
      "balanceCents": 229892,
      "aprBp": 2499,
      "paymentRecurringId": "rec_card_main",
      "nextInterestDate": "2026-11-25"
    },
    {
      "id": "card_store",
      "name": "Store Card",
      "balanceCents": 52310,
      "aprBp": 2999,
      "paymentRecurringId": "rec_card_store",
      "nextInterestDate": "2026-12-10"
    }
  ],
  "cardEvents": [
    {
      "id": "cev_0001",
      "cardId": "card_store",
      "date": "2026-09-10",
      "kind": "interest",
      "amountCents": 1500,
      "balanceAfterCents": 61500,
      "transactionId": null
    },
    {
      "id": "cev_0002",
      "cardId": "card_store",
      "date": "2026-09-10",
      "kind": "payment",
      "amountCents": 4000,
      "balanceAfterCents": 57500,
      "transactionId": "tx_0010"
    },
    {
      "id": "cev_0003",
      "cardId": "card_main",
      "date": "2026-09-25",
      "kind": "interest",
      "amountCents": 4998,
      "balanceAfterCents": 244998,
      "transactionId": null
    },
    {
      "id": "cev_0004",
      "cardId": "card_main",
      "date": "2026-09-25",
      "kind": "payment",
      "amountCents": 10000,
      "balanceAfterCents": 234998,
      "transactionId": "tx_0023"
    },
    {
      "id": "cev_0005",
      "cardId": "card_store",
      "date": "2026-10-10",
      "kind": "interest",
      "amountCents": 1437,
      "balanceAfterCents": 58937,
      "transactionId": null
    },
    {
      "id": "cev_0006",
      "cardId": "card_store",
      "date": "2026-10-10",
      "kind": "payment",
      "amountCents": 4000,
      "balanceAfterCents": 54937,
      "transactionId": "tx_0037"
    },
    {
      "id": "cev_0007",
      "cardId": "card_main",
      "date": "2026-10-25",
      "kind": "interest",
      "amountCents": 4894,
      "balanceAfterCents": 239892,
      "transactionId": null
    },
    {
      "id": "cev_0008",
      "cardId": "card_main",
      "date": "2026-10-26",
      "kind": "payment",
      "amountCents": 10000,
      "balanceAfterCents": 229892,
      "transactionId": "tx_0053"
    },
    {
      "id": "cev_0009",
      "cardId": "card_store",
      "date": "2026-11-10",
      "kind": "interest",
      "amountCents": 1373,
      "balanceAfterCents": 56310,
      "transactionId": null
    },
    {
      "id": "cev_0010",
      "cardId": "card_store",
      "date": "2026-11-10",
      "kind": "payment",
      "amountCents": 4000,
      "balanceAfterCents": 52310,
      "transactionId": "tx_0067"
    }
  ]
};
