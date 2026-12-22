<div align="center">
<h1 align="center">⚙️ @sgx4u/date-time-toolkit ⚙️</h1>

<h3 align="center">Dates, durations, intervals, time zones, business time, holidays, cron, recurrence rules and English date phrases, built on Date and Intl.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/date-time-toolkit` is 211 functions for dates, durations, intervals, time zones, business time, holidays, cron, recurrence rules and English date phrases, built on `Date` and `Intl`. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/date-time-toolkit       # pnpm
npm install @sgx4u/date-time-toolkit    # npm
yarn add @sgx4u/date-time-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    addBusinessDays,
    addDuration,
    formatIsoDate,
    getNextCronRuns,
    isWithinInterval,
    parseNaturalDate,
    toDate,
} from "@sgx4u/date-time-toolkit";

toDate({ date: "2026-11-26", timeZone: "Asia/Kolkata" })?.toISOString();
// "2026-11-25T18:30:00.000Z"

formatIsoDate({
    date: "2026-11-25T22:00:00Z",
    timeZone: "Asia/Kolkata",
});
// "2026-11-26"

addDuration({
    date: "2026-01-31T00:00:00Z",
    duration: { months: 1 },
    timeZone: "UTC",
})?.toISOString();
// "2026-02-28T00:00:00.000Z"

isWithinInterval({
    date: "2026-01-02T00:00:00Z",
    interval: {
        start: "2026-01-01T00:00:00Z",
        end: "2026-01-02T00:00:00Z",
    },
    timeZone: "UTC",
});
// false

addBusinessDays({
    date: "2026-11-27T15:00:00Z",
    amount: 1,
    timeZone: "UTC",
})?.toISOString();
// "2026-11-30T15:00:00.000Z"

parseNaturalDate({
    text: "tomorrow",
    now: "2026-11-26T12:00:00Z",
    timeZone: "UTC",
})?.toISOString();
// "2026-11-27T00:00:00.000Z"

getNextCronRuns({
    schedule: "0 9 * * *",
    now: "2026-11-26T08:00:00Z",
    timeZone: "UTC",
})?.[0]?.toISOString();
// "2026-11-26T09:00:00.000Z"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

How it behaves:

- **Nothing throws.** A value that cannot be used gives `undefined`. A predicate (`is…`, `does…`, `matches…`) gives `false`. `findDatesInText` gives an empty list.
- **The types are the contract.** A function does not check a typed argument's type at run time. The only places a function looks at the kind of a value are the bare form of a call, a parameter typed `unknown`, and reading a date input.
- **A date input** is a `Date`, a number of milliseconds, or a strict ISO string: `YYYY-MM-DD` (midnight in the call's time zone) or a date-time with an explicit offset.
- **Time zone.** An omitted `timeZone` is the system time zone, read on each call. A zone is an IANA name, `"UTC"` or a fixed offset such as `+05:30`. A zone the runtime cannot use gives `undefined`.
- **Options on each call.** Every option is passed on each call. Nothing is stored between calls, and there are no factories.
- **Argument shape.** A function with one required value takes it bare. With one required value and optional fields it takes the bare value or one flat object. With two or more required values it takes one flat object.
- **Nothing is mutated.** No function changes its input, and a result never shares a `Date` object with the input.
- **Calendar numbers.** Months are 1 to 12. Weekdays are ISO numbers, Monday 1 to Sunday 7. Intervals are half-open, `[start, end)`.
- **Long calls are bounded.** A call that could run very long gives `undefined` above its bound. `getNextCronRuns` and `getPreviousCronRuns` take `count` from 1 through 1000; their search covers 400 years and returns the runs found in it, which can be fewer than `count`. `listRecurrenceOccurrences` takes `limit` from 1 through 10,000,000 (default 1000); a `bySetPosition` rule that reads more than a million steps gives `undefined`. `getNextRecurrenceOccurrence` and `getPreviousRecurrenceOccurrence` search 400 years, times the interval for a daily or longer rule, and stop a `bySetPosition` rule after a million steps. `listDatesInInterval`, `listBusinessDaysInInterval`, `splitInterval`, `divideInterval`, `findAvailableSlots`, `findIntervalConflicts` and `bucketDatesByUnit` stop at 100,000 results (and 100,000 steps for slots). `addBusinessHours` and `differenceInBusinessHours` stop after 25,000 working days. `getTimeZoneTransitions` refuses an interval longer than 50 years. `getNextOpeningTime` and `getNextClosingTime` search 400 days. `findCommonWorkingHours` refuses a window longer than 366 days and stops at 100,000 stretches. `getNextTimeZoneTransition` and `getPreviousTimeZoneTransition` search two years.

```ts
toDate("2024-02-30");
// undefined

isValidDate("2024-02-30");
// false

findDatesInText({
    text: "no dates here",
    now: "2026-11-26T12:00:00Z",
    timeZone: "UTC",
});
// []

getQuarter("2026-11-26T00:00:00Z");
// 4
getQuarter({ date: "2026-11-26T00:00:00Z", timeZone: "UTC" });
// 4

createDate({
    year: 2024,
    month: 3,
    day: 10,
    hour: 2,
    minute: 30,
    timeZone: "America/New_York",
    disambiguation: "reject",
});
// undefined
```

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/FUNCTIONS.md) lists all 211 functions and the holiday rule lists in one table; `pnpm functions` writes it and these lines.

<h3 id="dates-and-arithmetic">Dates and arithmetic</h3>

Build a date, move it, and measure the distance between two dates.

- [`addDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/add-duration/add-duration.ts) — Adds a duration to a date.
- [`subtractDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/subtract-duration/subtract-duration.ts) — Subtracts a duration from a date.
- [`createDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/create-date/create-date.ts) — Builds the instant for wall-clock fields in a time zone.
- [`toDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/to-date/to-date.ts) — Returns a new `Date` for `date`.
- [`setDateParts`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/set-date-parts/set-date-parts.ts) — Returns a date with some wall-clock fields replaced.
- [`startOfUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/start-of-unit/start-of-unit.ts) — Returns the first millisecond of the unit that contains a date.
- [`endOfUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/end-of-unit/end-of-unit.ts) — Returns the last millisecond of the unit that contains a date.
- [`roundToUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/round-to-unit/round-to-unit.ts) — Rounds a date to a unit increment.
- [`clampDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/clamp-date/clamp-date.ts) — Limits a date to an inclusive range.
- [`getDateParts`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-date-parts/get-date-parts.ts) — Returns the wall-clock fields of an instant in a time zone.
- [`differenceInUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/difference-in-unit/difference-in-unit.ts) — Counts whole units from `earlier` to `later`.
- [`differenceInCalendarUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/difference-in-calendar-unit/difference-in-calendar-unit.ts) — Counts calendar boundaries crossed between two dates.
- [`differenceAsDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/difference-as-duration/difference-as-duration.ts) — Breaks the distance from `earlier` to `later` into a duration.
- [`getAge`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-age/get-age.ts) — Returns the number of completed years since a birth date.
- [`getAgeAsDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-age-as-duration/get-age-as-duration.ts) — Returns an age as years, months, and days.
- [`getNextAnniversary`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-anniversary/get-next-anniversary.ts) — Returns the start of the next anniversary of a date.
- [`getNextWeekday`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-weekday/get-next-weekday.ts) — Returns the start of the next day that falls on `weekday`.
- [`getPreviousWeekday`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-previous-weekday/get-previous-weekday.ts) — Returns the start of the previous day that falls on `weekday`.
- [`getNthWeekdayOfMonth`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-nth-weekday-of-month/get-nth-weekday-of-month.ts) — Returns the start of the nth weekday in a month.
- [`getNthBusinessDayOfMonth`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-nth-business-day-of-month/get-nth-business-day-of-month.ts) — Returns the start of the nth business day of the month a date falls in.
- [`getMillisecondsUntilNextUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-milliseconds-until-next-unit/get-milliseconds-until-next-unit.ts) — Returns the delay until the next unit boundary.
- [`isValidDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-valid-date/is-valid-date.ts) — Reports whether `value` is a real date.
- [`fromExcelSerialDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/from-excel-serial-date/from-excel-serial-date.ts) — Returns the date named by a spreadsheet serial number.
- [`toExcelSerialDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/to-excel-serial-date/to-excel-serial-date.ts) — Returns the spreadsheet serial number of a date.
- [`fromJulianDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/from-julian-date/from-julian-date.ts) — Returns a date from an astronomical Julian Date.
- [`toJulianDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/to-julian-date/to-julian-date.ts) — Returns the astronomical Julian Date of an instant.

<h3 id="comparing-and-searching">Comparing and searching</h3>

Order dates, find the nearest one, ask whether a date falls in a window, count a streak of active days, group dates into calendar buckets, and name the group a list puts a date under.

- [`compareDates`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/compare-dates/compare-dates.ts) — Compares two instants.
- [`findClosestDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/find-closest-date/find-closest-date.ts) — Returns the candidate nearest to a target.
- [`findClosestDateIndex`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/find-closest-date-index/find-closest-date-index.ts) — Returns the index of the candidate nearest to a target.
- [`getEarliestDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-earliest-date/get-earliest-date.ts) — Returns the earliest date in a list.
- [`getDateStreak`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-date-streak/get-date-streak.ts) — Returns the current and longest streaks of a list of activity dates.
- [`getLatestDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-latest-date/get-latest-date.ts) — Returns the latest date in a list.
- [`sortDates`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/sort-dates/sort-dates.ts) — Returns a new array of dates in time order.
- [`bucketDatesByUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/bucket-dates-by-unit/bucket-dates-by-unit.ts) — Groups dates into consecutive calendar buckets of one unit.
- [`removeDuplicateDates`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/remove-duplicate-dates/remove-duplicate-dates.ts) — Returns the first date of each unit, in input order.
- [`isBetween`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-between/is-between.ts) — Reports whether `date` lies between `start` and `end`.
- [`isSameUnit`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-same-unit/is-same-unit.ts) — Reports whether two dates fall in the same unit in a time zone.
- [`isToday`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-today/is-today.ts) — Reports whether a date falls on today's calendar day in a time zone.
- [`isTomorrow`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-tomorrow/is-tomorrow.ts) — Reports whether a date falls on the calendar day after today.
- [`getRelativeDateGroup`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-relative-date-group/get-relative-date-group.ts) — Returns the group a list of chats or emails puts a date under.
- [`isYesterday`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-yesterday/is-yesterday.ts) — Reports whether a date falls on the calendar day before today.
- [`isWithinLast`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-within-last/is-within-last.ts) — Reports whether a date is between now minus a duration and now.
- [`isWithinNext`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-within-next/is-within-next.ts) — Reports whether a date is between now and now plus a duration.

<h3 id="durations">Durations</h3>

Add, compare, round and write a length of time, and estimate when a job finishes.

- [`addDurations`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/add-durations/add-durations.ts) — Adds two durations field by field.
- [`compareDurations`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/compare-durations/compare-durations.ts) — Compares two durations by their length.
- [`durationToMilliseconds`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/duration-to-milliseconds/duration-to-milliseconds.ts) — Returns the exact length of a duration in milliseconds.
- [`millisecondsToDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/milliseconds-to-duration/milliseconds-to-duration.ts) — Splits a millisecond length into duration fields.
- [`negateDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/negate-duration/negate-duration.ts) — Returns a duration with every field's sign flipped.
- [`normalizeDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/normalize-duration/normalize-duration.ts) — Balances a duration so smaller units do not overflow.
- [`roundDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/round-duration/round-duration.ts) — Rounds a duration to a unit.
- [`formatDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-duration/format-duration.ts) — Formats a duration as text such as `1 hour, 30 minutes`.
- [`formatDurationAsClock`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-duration-as-clock/format-duration-as-clock.ts) — Formats a duration as `H:mm:ss` for a timer.
- [`formatDurationCompact`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-duration-compact/format-duration-compact.ts) — Formats a duration with compact unit symbols such as `1h 30m`.
- [`formatIsoDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-iso-duration/format-iso-duration.ts) — Formats a duration as an ISO 8601 duration.
- [`parseDurationText`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-duration-text/parse-duration-text.ts) — Parses English duration text.
- [`parseIsoDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-iso-duration/parse-iso-duration.ts) — Parses an ISO 8601 duration such as `P1Y2M3DT4H5M6.5S`.
- [`isValidDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-valid-duration/is-valid-duration.ts) — Reports whether a value is a duration.
- [`getCountdownParts`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-countdown-parts/get-countdown-parts.ts) — Splits the time remaining until a target into countdown fields.
- [`getEstimatedCompletion`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-estimated-completion/get-estimated-completion.ts) — Estimates when a job finishes from its average rate since `startedAt`.
- [`getRelativeTimeParts`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-relative-time-parts/get-relative-time-parts.ts) — Returns the signed relative-time value and the unit that was chosen.

<h3 id="times-of-day">Times of day</h3>

Read, write and compare a clock time with no date.

- [`getTimeOfDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-time-of-day/get-time-of-day.ts) — Returns the wall-clock time of a date in a zone.
- [`parseTimeOfDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-time-of-day/parse-time-of-day.ts) — Parses a time of day.
- [`formatTimeOfDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-time-of-day/format-time-of-day.ts) — Formats a time of day in a locale.
- [`addToTimeOfDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/add-to-time-of-day/add-to-time-of-day.ts) — Adds a duration to a time of day, wrapping past midnight.
- [`compareTimesOfDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/compare-times-of-day/compare-times-of-day.ts) — Compares two times of day.
- [`isTimeOfDayInRange`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-time-of-day-in-range/is-time-of-day-in-range.ts) — Reports whether a time falls in a daily range.

<h3 id="intervals">Intervals</h3>

Build, split, merge and search half-open ranges of instants, place them on calendar lanes, find a billing period, measure how much of it has passed, and find who is on duty in a rotation.

- [`createInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/create-interval/create-interval.ts) — Builds a half-open interval from two dates.
- [`isValidInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-valid-interval/is-valid-interval.ts) — Reports whether a value is a half-open interval.
- [`isWithinInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-within-interval/is-within-interval.ts) — Reports whether a date is inside a half-open interval.
- [`doIntervalsOverlap`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/do-intervals-overlap/do-intervals-overlap.ts) — Reports whether two half-open intervals share an instant.
- [`doesIntervalContain`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/does-interval-contain/does-interval-contain.ts) — Reports whether one half-open interval contains another.
- [`getIntervalDuration`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-interval-duration/get-interval-duration.ts) — Returns the length of an interval as a duration.
- [`getIntervalIntersection`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-interval-intersection/get-interval-intersection.ts) — Returns the shared part of two half-open intervals.
- [`getIntervalGaps`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-interval-gaps/get-interval-gaps.ts) — Returns the uncovered time between intervals.
- [`mergeIntervals`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/merge-intervals/merge-intervals.ts) — Returns the sorted union of intervals, with overlaps joined.
- [`subtractIntervals`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/subtract-intervals/subtract-intervals.ts) — Returns the parts of the source interval that `removed` does not cover.
- [`splitInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/split-interval/split-interval.ts) — Splits an interval into consecutive pieces of `step`.
- [`divideInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/divide-interval/divide-interval.ts) — Splits an interval into equal parts of elapsed milliseconds.
- [`listDatesInInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/list-dates-in-interval/list-dates-in-interval.ts) — Lists the dates inside an interval.
- [`findIntervalConflicts`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/find-interval-conflicts/find-interval-conflicts.ts) — Lists every pair of overlapping half-open intervals.
- [`assignIntervalLanes`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/assign-interval-lanes/assign-interval-lanes.ts) — Places overlapping intervals on lanes for a calendar day view.
- [`getPeakOverlap`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-peak-overlap/get-peak-overlap.ts) — Returns the most intervals active at one instant, and every stretch at that count.
- [`getBillingPeriod`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-billing-period/get-billing-period.ts) — Returns the half-open billing period that contains `date`.
- [`getProrationFactor`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-proration-factor/get-proration-factor.ts) — Returns how much of a billing period has passed at `date`, from 0 to 1.
- [`getRotationMember`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-rotation-member/get-rotation-member.ts) — Returns who is on duty at `date` in a rotation.

<h3 id="formatting">Formatting</h3>

Write a date, a duration, a zone name, a locale's names, a weekly schedule, an iCalendar file or an add-to-calendar link.

- [`formatDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-date/format-date.ts) — Formats a date with Unicode CLDR field tokens.
- [`formatIsoDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-iso-date/format-iso-date.ts) — Formats the calendar date in a time zone as `YYYY-MM-DD`.
- [`formatIsoDateTime`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-iso-date-time/format-iso-date-time.ts) — Formats an instant as an ISO date-time with a numeric offset.
- [`formatHttpDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-http-date/format-http-date.ts) — Formats a date as an HTTP IMF-fixdate in GMT.
- [`formatRfc2822Date`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-rfc2822-date/format-rfc2822-date.ts) — Formats a date as an RFC 2822 date with a numeric offset.
- [`formatRelativeTime`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-relative-time/format-relative-time.ts) — Formats a date as relative time, such as `3 days ago` or `in 2 hours`.
- [`formatRelativeCalendarDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-relative-calendar-day/format-relative-calendar-day.ts) — Formats a date as a nearby day plus a time, then as a full date.
- [`formatTimeZoneName`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-time-zone-name/format-time-zone-name.ts) — Returns the localized name of a time zone at an instant.
- [`formatUtcOffset`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-utc-offset/format-utc-offset.ts) — Formats a UTC offset in minutes.
- [`getLocaleDatePattern`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-locale-date-pattern/get-locale-date-pattern.ts) — Returns the locale's numeric date pattern, such as `dd/MM/yyyy`.
- [`getMonthNames`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-month-names/get-month-names.ts) — Returns the 12 month names, January first.
- [`getWeekdayNames`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-weekday-names/get-weekday-names.ts) — Returns the 7 weekday names, starting on `weekStartsOn`.
- [`formatOpeningHours`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-opening-hours/format-opening-hours.ts) — Writes a weekly schedule as text such as `Mon–Fri 09:00–17:00, Sat closed`.
- [`formatIcsCalendar`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-ics-calendar/format-ics-calendar.ts) — Writes events as RFC 5545 iCalendar text.
- [`createCalendarLink`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/create-calendar-link/create-calendar-link.ts) — Returns an "add to calendar" URL for one event.

<h3 id="parsing">Parsing</h3>

Read a date from ISO text, HTTP and email headers, a pattern, a locale or an iCalendar file.

- [`parseIsoDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-iso-date/parse-iso-date.ts) — Parses `YYYY-MM-DD` as midnight in a time zone.
- [`parseIsoDateTime`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-iso-date-time/parse-iso-date-time.ts) — Parses an ISO 8601, RFC 3339, or RFC 9557 date-time.
- [`parseHttpDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-http-date/parse-http-date.ts) — Parses an HTTP date in IMF-fixdate, RFC 850, or asctime form.
- [`parseRfc2822Date`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-rfc2822-date/parse-rfc2822-date.ts) — Parses an email date header.
- [`parseDateWithPattern`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-date-with-pattern/parse-date-with-pattern.ts) — Parses text written with the same tokens as `formatDate`.
- [`parseLocaleDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-locale-date/parse-locale-date.ts) — Parses a numeric date written the way the locale writes it.
- [`matchesDatePattern`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/matches-date-pattern/matches-date-pattern.ts) — Reports whether text fits a date pattern and is a real date.
- [`detectDatePattern`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/detect-date-pattern/detect-date-pattern.ts) — Finds the date patterns that read every non-blank text.
- [`parseIcsCalendar`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-ics-calendar/parse-ics-calendar.ts) — Reads the events of RFC 5545 iCalendar text.
- [`parseUtcOffset`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-utc-offset/parse-utc-offset.ts) — Parses a UTC offset into minutes.
- [`reviveIsoDateTimes`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/revive-iso-date-times/revive-iso-date-times.ts) — A `JSON.parse` reviver that turns strict ISO date-times into dates.

<h3 id="time-zones">Time zones</h3>

Read offsets, clock changes and whether a wall time exists.

- [`isValidTimeZone`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-valid-time-zone/is-valid-time-zone.ts) — Reports whether `timeZone` is a zone this runtime can use.
- [`listTimeZones`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/list-time-zones/list-time-zones.ts) — Lists every zone name of the IANA country table, sorted.
- [`getTimeZonesOfCountry`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-time-zones-of-country/get-time-zones-of-country.ts) — Lists the IANA time zones of a country.
- [`getCountryOfTimeZone`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-country-of-time-zone/get-country-of-time-zone.ts) — Returns the ISO 3166-1 alpha-2 code of the country an IANA zone belongs to.
- [`getUtcOffset`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-utc-offset/get-utc-offset.ts) — Returns the offset from UTC, in minutes, for an instant in a zone.
- [`getTimeZoneDifference`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-time-zone-difference/get-time-zone-difference.ts) — Returns how many minutes the first zone is ahead of the second.
- [`getTimeZoneTransitions`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-time-zone-transitions/get-time-zone-transitions.ts) — Returns every offset change inside an interval.
- [`getNextTimeZoneTransition`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-time-zone-transition/get-next-time-zone-transition.ts) — Returns the next offset change, searching up to two years ahead.
- [`getPreviousTimeZoneTransition`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-previous-time-zone-transition/get-previous-time-zone-transition.ts) — Returns the previous offset change, searching up to two years back.
- [`getWallTimeStatus`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-wall-time-status/get-wall-time-status.ts) — Reports whether a wall time exists once, never, or twice.
- [`isDaylightSavingTime`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-daylight-saving-time/is-daylight-saving-time.ts) — Reports whether an instant is in daylight saving time.
- [`changeTimeZoneKeepingWallTime`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/change-time-zone-keeping-wall-time/change-time-zone-keeping-wall-time.ts) — Keeps the clock reading and moves it into another time zone.
- [`convertToTimeZone`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/convert-to-time-zone/convert-to-time-zone.ts) — Returns the wall-clock fields of a time as they read in a target zone.

<h3 id="calendar-facts-weeks-and-fiscal-years">Calendar facts, weeks and fiscal years</h3>

Ask about a year, a week, a quarter, a fiscal year or a calendar grid.

- [`getDayOfYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-day-of-year/get-day-of-year.ts) — Returns the day of the year, from 1 through 366.
- [`getDaysInMonth`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-days-in-month/get-days-in-month.ts) — Returns the number of days in a Gregorian month.
- [`isLeapYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-leap-year/is-leap-year.ts) — Reports whether a year has a February 29.
- [`getQuarter`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-quarter/get-quarter.ts) — Returns the calendar quarter, from 1 through 4.
- [`getIsoWeek`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-iso-week/get-iso-week.ts) — Returns the ISO 8601 week number, from 1 through 53.
- [`getIsoWeekYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-iso-week-year/get-iso-week-year.ts) — Returns the year the ISO week belongs to.
- [`getIsoWeeksInYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-iso-weeks-in-year/get-iso-weeks-in-year.ts) — Returns the number of ISO weeks in a year.
- [`getDateOfIsoWeek`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-date-of-iso-week/get-date-of-iso-week.ts) — Returns the start of a day named by an ISO week-numbering year, week and weekday.
- [`getWeekOfMonth`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-week-of-month/get-week-of-month.ts) — Returns the week of the month, from 1 through 6.
- [`getWeekOfYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-week-of-year/get-week-of-year.ts) — Returns a locale-style week number.
- [`getWeekYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-week-year/get-week-year.ts) — Returns the year the locale-style week of `date` belongs to.
- [`getFiscalYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-fiscal-year/get-fiscal-year.ts) — Returns the fiscal year label for a date.
- [`getFiscalQuarter`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-fiscal-quarter/get-fiscal-quarter.ts) — Returns the quarter inside the fiscal year, from 1 through 4.
- [`getFiscalYearInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-fiscal-year-interval/get-fiscal-year-interval.ts) — Returns the half-open interval of a fiscal year.
- [`getSeason`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-season/get-season.ts) — Returns the season for a date.
- [`getEasterSunday`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-easter-sunday/get-easter-sunday.ts) — Returns Easter Sunday as a Gregorian calendar date.
- [`createMonthCalendarGrid`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/create-month-calendar-grid/create-month-calendar-grid.ts) — Builds the weeks that cover one month, for a calendar UI.

<h3 id="business-time-and-opening-hours">Business time and opening hours</h3>

Count working days and hours, ask when a weekly schedule is open, and find hours when every participant is at work.

- [`addBusinessDays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/add-business-days/add-business-days.ts) — Moves a date by a number of business days, keeping the time of day.
- [`addBusinessHours`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/add-business-hours/add-business-hours.ts) — Adds working time, skipping nights, weekends, and holidays.
- [`differenceInBusinessDays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/difference-in-business-days/difference-in-business-days.ts) — Counts business days in `[earlier, later)` by calendar day.
- [`differenceInBusinessHours`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/difference-in-business-hours/difference-in-business-hours.ts) — Returns the working hours between two dates.
- [`isBusinessDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-business-day/is-business-day.ts) — Reports whether a date falls on a business day.
- [`isWeekend`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-weekend/is-weekend.ts) — Reports whether a date falls on a weekend day.
- [`isWithinBusinessHours`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-within-business-hours/is-within-business-hours.ts) — Reports whether a date is inside working hours on a business day.
- [`getNextBusinessDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-business-day/get-next-business-day.ts) — Returns the start of the next business day.
- [`getPreviousBusinessDay`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-previous-business-day/get-previous-business-day.ts) — Returns the start of the previous business day.
- [`getNextBusinessHoursStart`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-business-hours-start/get-next-business-hours-start.ts) — Returns the date itself when it is inside working hours, otherwise the next opening.
- [`listBusinessDaysInInterval`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/list-business-days-in-interval/list-business-days-in-interval.ts) — Lists the start of each business day that overlaps an interval.
- [`isOpenAt`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-open-at/is-open-at.ts) — Reports whether a weekly schedule is open at a date.
- [`getNextOpeningTime`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-opening-time/get-next-opening-time.ts) — Returns the next time a weekly schedule opens.
- [`getNextClosingTime`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-closing-time/get-next-closing-time.ts) — Returns the next time a weekly schedule closes.
- [`findAvailableSlots`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/find-available-slots/find-available-slots.ts) — Finds free slots of a fixed length inside a window.
- [`findCommonWorkingHours`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/find-common-working-hours/find-common-working-hours.ts) — Returns the intervals inside `within` when every participant is at work.

<h3 id="holidays">Holidays</h3>

List holidays, test a date, and move a weekend holiday to its observed day.

- [`getHoliday`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-holiday/get-holiday.ts) — Returns the holiday that falls on a date, if any.
- [`getHolidaysInYear`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-holidays-in-year/get-holidays-in-year.ts) — Expands holiday rules for one Gregorian year.
- [`isHoliday`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-holiday/is-holiday.ts) — Reports whether a date is one of the given holidays.
- [`getObservedDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-observed-date/get-observed-date.ts) — Returns the substitute day when a holiday falls on a weekend.
- [`indiaHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/india-holidays/india-holidays.ts) — National holidays of India for one year, as `{ date, name }`.
- [`unitedKingdomHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/united-kingdom-holidays/united-kingdom-holidays.ts) — England and Wales bank holidays for one year, as `{ date, name }`.
- [`unitedStatesHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/united-states-holidays/united-states-holidays.ts) — United States federal holidays for one year, as `{ date, name }`.
- [`canadaHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/canada-holidays/canada-holidays.ts) — General holidays of Canada for one year, as `{ date, name }`.
- [`australiaHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/australia-holidays/australia-holidays.ts) — Nationwide public holidays of Australia for one year, as `{ date, name }`.
- [`newZealandHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/new-zealand-holidays/new-zealand-holidays.ts) — National public holidays of New Zealand for one year, as `{ date, name }`.
- [`irelandHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/ireland-holidays/ireland-holidays.ts) — Public holidays of Ireland for one year, as `{ date, name }`.
- [`germanyHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/germany-holidays/germany-holidays.ts) — Nationwide public holidays of Germany for one year, as `{ date, name }`.
- [`franceHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/france-holidays/france-holidays.ts) — National public holidays of France for one year, as `{ date, name }`.
- [`italyHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/italy-holidays/italy-holidays.ts) — National public holidays of Italy for one year, as `{ date, name }`.
- [`spainHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/spain-holidays/spain-holidays.ts) — National public holidays of Spain for one year, as `{ date, name }`.
- [`netherlandsHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/netherlands-holidays/netherlands-holidays.ts) — Official public holidays of the Netherlands for one year, as `{ date, name }`.
- [`japanHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/japan-holidays/japan-holidays.ts) — National holidays of Japan for one year, as `{ date, name }`.
- [`brazilHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/brazil-holidays/brazil-holidays.ts) — National holidays of Brazil for one year, as `{ date, name }`.
- [`mexicoHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/mexico-holidays/mexico-holidays.ts) — Mandatory rest days of Mexico for one year, as `{ date, name }`.
- [`southAfricaHolidays`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/south-africa-holidays/south-africa-holidays.ts) — Public holidays of South Africa for one year, as `{ date, name }`.
- [`getIndiaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-india-holiday-rules/get-india-holiday-rules.ts) — Returns the rules for the national holidays of India that `indiaHolidays` lists.
- [`getUnitedKingdomHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-united-kingdom-holiday-rules/get-united-kingdom-holiday-rules.ts) — Returns the rules for the England and Wales bank holidays that `unitedKingdomHolidays` lists.
- [`getUnitedStatesHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-united-states-holiday-rules/get-united-states-holiday-rules.ts) — Returns the rules for the United States federal holidays that `unitedStatesHolidays` lists.
- [`getCanadaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-canada-holiday-rules/get-canada-holiday-rules.ts) — Returns the rules for the holidays that `canadaHolidays` lists.
- [`getAustraliaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-australia-holiday-rules/get-australia-holiday-rules.ts) — Returns the rules for the holidays that `australiaHolidays` lists.
- [`getNewZealandHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-new-zealand-holiday-rules/get-new-zealand-holiday-rules.ts) — Returns the rules for the holidays that `newZealandHolidays` lists.
- [`getIrelandHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-ireland-holiday-rules/get-ireland-holiday-rules.ts) — Returns the rules for the holidays that `irelandHolidays` lists.
- [`getGermanyHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-germany-holiday-rules/get-germany-holiday-rules.ts) — Returns the rules for the holidays that `germanyHolidays` lists.
- [`getFranceHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-france-holiday-rules/get-france-holiday-rules.ts) — Returns the rules for the holidays that `franceHolidays` lists.
- [`getItalyHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-italy-holiday-rules/get-italy-holiday-rules.ts) — Returns the rules for the holidays that `italyHolidays` lists.
- [`getSpainHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-spain-holiday-rules/get-spain-holiday-rules.ts) — Returns the rules for the holidays that `spainHolidays` lists.
- [`getNetherlandsHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-netherlands-holiday-rules/get-netherlands-holiday-rules.ts) — Returns the rules for the holidays that `netherlandsHolidays` lists.
- [`getJapanHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-japan-holiday-rules/get-japan-holiday-rules.ts) — Returns the rules for the holidays that `japanHolidays` lists.
- [`getBrazilHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-brazil-holiday-rules/get-brazil-holiday-rules.ts) — Returns the rules for the holidays that `brazilHolidays` lists.
- [`getMexicoHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-mexico-holiday-rules/get-mexico-holiday-rules.ts) — Returns the rules for the holidays that `mexicoHolidays` lists.
- [`getSouthAfricaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-south-africa-holiday-rules/get-south-africa-holiday-rules.ts) — Returns the rules for the holidays that `southAfricaHolidays` lists.

<h3 id="cron">Cron</h3>

Parse a cron expression, test a date, and list the next or previous runs.

- [`parseCronExpression`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-cron-expression/parse-cron-expression.ts) — Parses a cron expression into a schedule.
- [`isValidCronExpression`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-valid-cron-expression/is-valid-cron-expression.ts) — Reports whether text is a cron expression.
- [`doesCronMatch`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/does-cron-match/does-cron-match.ts) — Reports whether a schedule fires at a date.
- [`describeCronExpression`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/describe-cron-expression/describe-cron-expression.ts) — Describes a cron expression in English.
- [`getNextCronRuns`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-cron-runs/get-next-cron-runs.ts) — Returns the next times a cron schedule fires.
- [`getPreviousCronRuns`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-previous-cron-runs/get-previous-cron-runs.ts) — Returns earlier times a cron schedule fired, newest first.

<h3 id="recurrence-rules">Recurrence rules</h3>

Parse, write and expand an RFC 5545 recurrence rule.

- [`parseRecurrenceRule`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-recurrence-rule/parse-recurrence-rule.ts) — Parses an RFC 5545 recurrence.
- [`isValidRecurrenceRule`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/is-valid-recurrence-rule/is-valid-recurrence-rule.ts) — Reports whether text is a supported recurrence rule.
- [`formatRecurrenceRule`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/format-recurrence-rule/format-recurrence-rule.ts) — Writes a recurrence rule as RFC 5545 text.
- [`describeRecurrenceRule`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/describe-recurrence-rule/describe-recurrence-rule.ts) — Describes a recurrence rule in English.
- [`listRecurrenceOccurrences`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/list-recurrence-occurrences/list-recurrence-occurrences.ts) — Lists occurrences inside an interval.
- [`getNextRecurrenceOccurrence`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-next-recurrence-occurrence/get-next-recurrence-occurrence.ts) — Returns the next occurrence of a rule.
- [`getPreviousRecurrenceOccurrence`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-previous-recurrence-occurrence/get-previous-recurrence-occurrence.ts) — Returns the previous occurrence of a rule.

<h3 id="english-date-phrases">English date phrases</h3>

Read `tomorrow`, `next Friday` or `this weekend` from English text.

- [`parseNaturalDate`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-natural-date/parse-natural-date.ts) — Parses an English date phrase.
- [`parseNaturalDateRange`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/parse-natural-date-range/parse-natural-date-range.ts) — Parses an English date range.
- [`findDatesInText`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/find-dates-in-text/find-dates-in-text.ts) — Finds English date phrases in a longer text.

<h3 id="sun-and-moon">Sun and moon</h3>

Ask for sunrise, sunset and the moon phase.

- [`getSunTimes`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-sun-times/get-sun-times.ts) — Returns sunrise, sunset, solar noon, and civil twilight for one day.
- [`getMoonPhase`](https://github.com/sgx4u/toolkit/blob/release/date-time-toolkit/v1/packages/date-time/src/get-moon-phase/get-moon-phase.ts) — Returns the moon phase at an instant.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
