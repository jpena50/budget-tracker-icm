// Occurrence math for Schedule objects (schema "Occurrence rules").
// Used by recurring items, the pay schedule, and card interest dates.
(function () {
  const U = BT.util;

  // The day(s) of the month a monthly / semi-monthly schedule lands on.
  function monthDays(schedule) {
    return schedule.frequency === 'monthly' ? [schedule.dayOfMonth] : schedule.semimonthlyDays;
  }

  // All occurrences of a monthly/semi-monthly schedule inside one month, sorted, de-duplicated
  // (e.g. days [30, 31] both land on Feb 28).
  function occurrencesInMonth(schedule, monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    const dates = monthDays(schedule).map((d) => U.clampDay(y, m, d));
    return [...new Set(dates)].sort();
  }

  function stepDays(schedule) { return schedule.frequency === 'weekly' ? 7 : 14; }
  function isDayStep(schedule) {
    return schedule.frequency === 'weekly' || schedule.frequency === 'biweekly';
  }

  // First occurrence on or after `date`.
  function onOrAfter(schedule, date) {
    if (isDayStep(schedule)) {
      const step = stepDays(schedule);
      const diff = U.daysBetween(schedule.anchorDate, date);
      const k = Math.ceil(diff / step);
      return U.addDays(schedule.anchorDate, k * step);
    }
    let month = U.monthOf(date);
    for (let i = 0; i < 3; i++) {
      const hit = occurrencesInMonth(schedule, month).find((d) => d >= date);
      if (hit) return hit;
      month = U.addMonths(month, 1);
    }
    return null;
  }

  // Last occurrence on or before `date`.
  function onOrBefore(schedule, date) {
    if (isDayStep(schedule)) {
      const step = stepDays(schedule);
      const diff = U.daysBetween(schedule.anchorDate, date);
      const k = Math.floor(diff / step);
      return U.addDays(schedule.anchorDate, k * step);
    }
    let month = U.monthOf(date);
    for (let i = 0; i < 3; i++) {
      const hits = occurrencesInMonth(schedule, month).filter((d) => d <= date);
      if (hits.length) return hits[hits.length - 1];
      month = U.addMonths(month, -1);
    }
    return null;
  }

  function after(schedule, date) { return onOrAfter(schedule, U.addDays(date, 1)); }
  function before(schedule, date) { return onOrBefore(schedule, U.addDays(date, -1)); }

  // Occurrences with from <= d <= to.
  function between(schedule, from, to) {
    const out = [];
    let d = onOrAfter(schedule, from);
    while (d && d <= to && out.length < 1000) {
      out.push(d);
      d = after(schedule, d);
    }
    return out;
  }

  // Next n occurrences after `date`.
  function nextN(schedule, date, n) {
    const out = [];
    let d = date;
    for (let i = 0; i < n; i++) { d = after(schedule, d); out.push(d); }
    return out;
  }

  function isOn(schedule, date) { return onOrAfter(schedule, date) === date; }

  function periodsPerYear(frequency) {
    return { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 }[frequency];
  }

  // Plain-English description: "Monthly on the 1st", "Every 2 weeks (Fridays)".
  function describe(schedule) {
    switch (schedule.frequency) {
      case 'weekly': return 'Every week (' + U.weekday(schedule.anchorDate) + 's)';
      case 'biweekly': return 'Every 2 weeks (' + U.weekday(schedule.anchorDate) + 's)';
      case 'semimonthly':
        return U.ordinal(schedule.semimonthlyDays[0]) + ' and ' + U.ordinal(schedule.semimonthlyDays[1]);
      default: return 'Monthly on the ' + U.ordinal(schedule.dayOfMonth);
    }
  }

  const FREQUENCY_LABELS = {
    weekly: 'Weekly', biweekly: 'Every 2 weeks', semimonthly: 'Twice a month', monthly: 'Monthly',
  };

  // Builds a Schedule from simple form values. `date` is one known occurrence.
  function make(frequency, date, dayOfMonth, semimonthlyDays) {
    return {
      frequency,
      anchorDate: date,
      dayOfMonth: frequency === 'monthly' ? dayOfMonth : null,
      semimonthlyDays: frequency === 'semimonthly' ? semimonthlyDays : null,
    };
  }

  BT.schedule = {
    onOrAfter, onOrBefore, after, before, between, nextN, isOn, periodsPerYear, describe,
    make, FREQUENCY_LABELS,
  };
})();
