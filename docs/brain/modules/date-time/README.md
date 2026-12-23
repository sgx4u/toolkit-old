---
id: date-time
type: module
code: [packages/date-time/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Date-time ⚙️</h1>

<h3 align="center">Dates, durations, intervals, time zones, business time, holidays, cron, recurrence rules and English date phrases, built on Date and Intl.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **180 functions.** The package is published on npm. The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/date-time`](../../../project/date-time/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers read, move, compare, format and parse dates in a time zone, work with durations, half-open intervals, business calendars, holidays, cron schedules, recurrence rules, iCalendar files, add-to-calendar links and English dates, date ranges and repeat phrases, and get `undefined` or `false` when a value cannot be used.

1. A date input is a `Date`, a number of milliseconds, or a strict ISO string: `YYYY-MM-DD` at midnight in the call's time zone, or a date-time with an explicit offset ([D-003](#d-003)). A `YYYY-MM-DD` string for a day its zone skipped whole is not a date ([D-005](#d-005)).
2. An omitted `timeZone` is the system time zone, read on each call. A zone is an IANA name, `"UTC"` or a fixed offset such as `+05:30`. A zone the runtime cannot use gives `undefined` ([D-004](#d-004)). `convertToTimeZone` gives the wall-clock fields of a time in a target zone.
3. No function throws. A value that cannot be used gives `undefined`; a predicate (`is…`, `does…`, `matches…`) gives `false`; `findDatesInText` gives an empty list.
4. Months are 1 to 12 and weekdays are ISO numbers, Monday 1 to Sunday 7. ISO weeks start on Monday; `getIsoWeek`, `getIsoWeekYear` and `getIsoWeeksInYear` read them, and `getDateOfIsoWeek` returns the start of a named ISO week day. Intervals are half-open, `[start, end)`; `doesIntervalContain` reports whether one interval lies inside another.
5. Nothing mutates its input, and a result never shares a `Date` object with the input.
6. Calls that could run very long are bounded and give `undefined` above the bound: cron `count` 1 through 1000 (the cron search covers 400 years and returns the runs found in it, which can be fewer than `count`); recurrence and calendar occurrence `limit` 1 through 10,000,000 and a million `bySetPosition` steps; interval, slot, conflict and bucket lists of 100,000; 25,000 working days for business hours; 50 years of zone transitions; 400 days of opening hours; 366 days and 100,000 stretches of common working hours; two years of next or previous zone transitions.
7. One entry point, `@sgx4u/date-time-toolkit`, with tree-shakeable named exports that take their options on each call ([D-002](#d-002)), and no dependencies. Cron, recurrence and English phrases are imported from the package root.

**Out of scope:** the holidays of a country, which are the [`holiday`](../holiday/README.md) package's; the sun and the moon, which are the [`astronomy`](../astronomy/README.md) package's; copies of a built-in, and factories that bind defaults ([D-001](#d-001), [D-002](#d-002)).
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/date-time/package.json      name @sgx4u/date-time-toolkit, one export ".", scripts
packages/date-time/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/date-time/src/              dates and arithmetic, comparing and searching, durations, times of day, intervals, formatting, parsing, time zones, calendar facts, business time, holidays, cron, recurrence, iCalendar, English phrases
packages/date-time/src/utils/        helpers two or more functions share: arguments, date input, time zones, wall time, durations, intervals, business calendars, holidays, cron, recurrence, iCalendar, patterns, locale
packages/date-time/src/types/        shared types: date input, duration, interval, time zone, options, holiday, cron, recurrence, schedule, iCalendar
packages/date-time/src/constants/    time units and milliseconds per clock unit
packages/date-time/src/data/         the IANA time zones of each country, and the CLDR mapping of Windows time zone names
packages/date-time/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/date-time/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/date-time/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- A change a caller can notice carries a changeset ([`.changeset/README.md`](../../../../.changeset/README.md)). Do not bump the version, publish, tag or edit `release.yml`.
- No function throws. A value that cannot be used gives `undefined`; a predicate (`is…`, `does…`, `matches…`) gives `false`; `findDatesInText` gives an empty list. The one error that reaches a caller is one their own code throws: `isValidDuration` and `isValidInterval` take an `unknown` value and read its fields, so a getter on that object that throws is not caught.
- Types are the contract: no run-time check of a typed argument's type. The only places a function looks at the kind of a value are the bare form of a call, a parameter typed `unknown`, and reading a date input.
- A date input is a `Date`, a number of milliseconds, or a strict ISO string: `YYYY-MM-DD` (midnight in the call's time zone) or a date-time with an explicit offset.
- An omitted `timeZone` is the system time zone, read on each call; a zone is an IANA name, `"UTC"` or a fixed offset such as `+05:30`.
- Every option is passed on each call; nothing is stored between calls and there are no factories.
- A function with one required value takes it bare; with one required value and optional fields it takes the bare value or one flat object; with two or more required values it takes one flat object.
- Nothing mutates its input, and a result never shares a `Date` object with the input.
- Months are 1 to 12 and weekdays are ISO numbers, Monday 1 to Sunday 7. Intervals are half-open, `[start, end)`.
- Calls that could run very long are bounded and give `undefined` above the bound. `getNextCronRuns` and `getPreviousCronRuns`: `count` from 1 through 1000. Their search covers 400 years and ends there without an `undefined`: the runs found are returned, which can be fewer than `count`. Recurrence: `listRecurrenceOccurrences` and `listCalendarEventOccurrences` `limit` from 1 through 10,000,000 (default 1000); a `bySetPosition` rule that reads more than a million steps; next and previous occurrence search 400 years times the interval. Intervals: `listDatesInInterval`, `splitInterval`, `divideInterval`, `findAvailableSlots`, `findIntervalConflicts` and `bucketDatesByUnit` at 100,000 results (slots also 100,000 steps). Business: `listBusinessDaysInInterval` at 100,000 days; `addBusinessHours` and `differenceInBusinessHours` at 25,000 working days; opening and closing search 400 days; `findCommonWorkingHours` a window of 366 days and 100,000 stretches. Time zones: `getTimeZoneTransitions` at 50 years; next and previous transition search two years.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ date-time/D-001 · Scope of the first release</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Everything other than the copy of build in functions."

**Source.** The Owner chose "Everything other than the copy of build in functions."

**Context.** A first release needs a bound: which helpers belong, and which only wrap `Date` or `Intl`.

**Decision.** The first release holds every function of the package except copies of a built-in and factories.

**Options.**

- **Every function except copies of a built-in and factories** — chosen.
- **A smaller subset** — rejected by the Owner.

**Consequences.**

- A function that only wraps one built-in is not part of the package.

<h3 id="d-002">⚖️ date-time/D-002 · One entry point</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "One entry point".

**Source.** The Owner chose "One entry point".

**Context.** Cron, recurrence, English phrases, astronomy and the country holiday lists could live on subpaths or behind factories.

**Decision.** One entry point. Cron, recurrence and English phrases are imported from the package root. Every option is passed on each call.

**Options.**

- **One entry point** — chosen.
- **Subpaths or factories** — rejected by the Owner.

**Consequences.**

- The package has one export, `"."`.

<h3 id="d-003">⚖️ date-time/D-003 · A date input is a Date, a number or a strict ISO string</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Date, number or ISO string".

**Source.** The Owner chose "Date, number or ISO string".

**Context.** Callers hold dates as objects, timestamps and text. A loose parser would accept strings that are not dates.

**Decision.** A date input is a `Date`, a number of milliseconds, or a strict ISO string: `YYYY-MM-DD` or a date-time with an explicit offset. A value that is not a real date gives `undefined`.

**Options.**

- **Date, number or ISO string** — chosen.
- **`Date` only** — rejected: callers would convert every timestamp and ISO string first.

**Consequences.**

- A date-time without an offset is not a date input.

<h3 id="d-004">⚖️ date-time/D-004 · An omitted time zone is the system zone</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "System zone, undefined when bad".

**Source.** The Owner chose "System zone, undefined when bad".

**Context.** Many calls need a zone to read a calendar day. Throwing on a bad zone would break the rule that nothing throws.

**Decision.** An omitted `timeZone` is the system zone, and a zone the runtime cannot use gives `undefined`. Nothing throws.

**Options.**

- **System zone, `undefined` when bad** — chosen.
- **Require a zone on every call** — rejected: ordinary callers work in the system zone.
- **Throw on a bad zone** — rejected: nothing throws.

**Consequences.**

- Tests pin `timeZone` when the result depends on the zone.

<br />

<h3 id="d-005">⚖️ date-time/D-005 · A date-only string for a day the zone skipped is not a date</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "undefined".

**Source.** The Owner chose "undefined" for a date-only string that names a day the zone never had.

**Context.** A few zones skipped a whole calendar day when they moved across the date line: `Pacific/Apia` had no 2011-12-30. Midnight of such a day does not exist, and the first instant after the gap belongs to the following day, so a calendar question about the string would answer for the wrong day.

**Decision.** A `YYYY-MM-DD` string for a day its time zone skipped whole gives `undefined`, and `false` from a predicate, the same as `"2024-02-30"`. The same holds for a date read from text by a parser that places it in a zone: `parseIsoDate`, `parseIsoDateTime` without an offset, `parseDateWithPattern`, `parseLocaleDate`, and a date written out in a phrase for `parseNaturalDate`, `parseNaturalDateRange` and `findDatesInText`. `createDate`, which takes the day as fields, follows its `disambiguation` option as it does for a skipped hour.

**Options.**

- **`undefined`** — chosen: one rule, and no answer about the wrong day.
- **Move forward to the next day** — rejected: `formatIsoDate` would return a different date than the one passed.
- **Keep the named day for calendar questions** — rejected: the day has no instant to return, and every function would need a second path.

**Consequences.**

- `readDateInput`, `dateFromWrittenWallTime` (`utils/iso.util.ts`) and the phrase parser read the day back in the zone and return `undefined` when it differs.
- A day given as a number is not text: `createDate` and `fromExcelSerialDate` follow compatible disambiguation and land on the day after.
- A holiday list entry for a skipped day matches no instant.
- `createMonthCalendarGrid` keeps a cell for the skipped day; it starts with the day after it.
- A function that names one day by numbers and returns its start gives `undefined` for a skipped day: `getNthWeekdayOfMonth` and `getDateOfIsoWeek`. A function that searches for a day goes past it: `getNextWeekday` and `getPreviousWeekday` take the same weekday a week further, and `getNextAnniversary` takes the anniversary a year later.

<h3 id="d-006">⚖️ date-time/D-006 · Country data is nationwide, dated and part of the package</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-21, accepted by the Owner: "Please update the functions as you listed." · the holiday lists are the [`holiday`](../holiday/README.md) package under [D-003 of the toolkit](../../product.md#d-003), and this decision holds there

**Source.** The Owner approved a list of additions that named the holidays of thirteen more countries and the time zones of each country.

**Context.** Holiday law and the time zone table change, and many countries add holidays by state or region.

**Decision.** Each country list holds the holidays the whole country has, and its JSDoc says for which years it is right. A day declared for one year is listed when it was nationwide. The zones of a country are those `zone.tab` of the IANA Time Zone Database lists for it.

**Options.**

- **`zone.tab`** — chosen: every zone in it belongs to one country.
- **`zone1970.tab`** — rejected: it merges zones across borders, so the Netherlands would get `Europe/Brussels`.
- **`Intl.supportedValuesOf("timeZone")`** — rejected: it names no country, and the list differs between runtimes.
- **State and regional holidays** — left out: a caller adds them as rules of their own.

**Consequences.**

- A new law, a declared day or a new database release needs a release of the package.
- Each list is its own data file, so an import pays only for the countries it uses.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — What should a locale the engine rejects give?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: `undefined`, the same as a time zone the runtime cannot use.
- ✅ **Q-002 — What should `disambiguation: "reject"` and `overflow: "reject"` return?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: `undefined` where a wall time is skipped or repeated, or a day does not exist.
- ✅ **Q-003 — How should a function with one required value and only optional fields be called?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: with the bare value or with one flat object, as the `array`, `boolean` and `chunk` packages do.
- ✅ **Q-004 — Should the India holiday list carry festival dates for 2028 to 2030?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: the list carries them as expected dates, not published ones. Recorded as a `@decision` line on `indiaHolidays`.
- ✅ **Q-005 — Should tests use property testing or Temporal?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: tests use fixed cases only; no property-testing or Temporal dependency is installed.
- ✅ **Q-006 — Which functions are left out?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: the factories (`createDateTime`, `createCron`, `createRecurrence`, `createNaturalLanguage`, `createAstronomy`, `createHolidayPredicate`) and the copies of a built-in (`isDate`, `getLocalTimeZone`, `toTemporalInstant`, `fromTemporal`, `formatDateWithStyle`, `formatDateRange`, `getLocaleHourCycle`, `getLocaleWeekInfo`, `toUnixSeconds`, `fromUnixSeconds`, `getDaysInYear`, `isAfter`, `isBefore`, `isSameInstant`, `isFuture`, `isPast`), under [D-001](#d-001).
- ✅ **Q-007 — How are the holiday rule lists exported?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: as one function per country, such as `getIndiaHolidayRules`, so every export of the package is a function.
- ✅ **Q-008 — What should the cron functions return when the search ends before `count` runs are found?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: the runs found inside the 400-year search, which can be fewer than `count`. Recorded as a `@decision` line on `getNextCronRuns` and `getPreviousCronRuns`.
- ✅ **Q-009 — What should a call that could run very long do?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: it gives `undefined` above its bound; the bounds are listed in the Rules.
- ✅ **Q-010 — What should a day given as numbers do when the zone skipped it whole?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Keep all the defaults you applied". Applied: `createDate` and `fromExcelSerialDate` move forward to the day after, as they do for a skipped hour; only a written date gives `undefined` ([D-005](#d-005)). Recorded as a `@decision` line on both functions.
- ✅ **Q-011 — What should a function that returns the start of a day do when the zone skipped that day whole?** Raised 2026-12-20. Answered by the Owner on 2026-12-20: "Agreed". Applied: a function that names one day gives `undefined` (`getNthWeekdayOfMonth`, `getDateOfIsoWeek`), and a function that searches goes past the missing day (`getNextWeekday`, `getPreviousWeekday`, `getNextAnniversary`), as [D-005](#d-005) lists.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/date-time`](../../../project/date-time/README.md) that describe this module
