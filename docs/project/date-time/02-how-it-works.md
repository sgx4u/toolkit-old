<div align="center">
<h1 align="center">⚙️ How @sgx4u/date-time-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with an example of each.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#immutable)
- [The types are the contract](#types)
- [A date input](#date-input)
- [Time zones](#time-zones)
- [How you pass arguments](#arguments)
- [Months, weekdays and intervals](#calendar)
- [Wall time and disambiguation](#wall-time)
- [Long calls are bounded](#bounds)
- [English phrases](#phrases)
- [Calendar events](#events)
- [What you can import](#import)

<br />

<h2 id="immutable">🧊 Your input is never changed, and nothing throws</h2>

No function changes a date, a list or an object you pass in. A result never shares a `Date` object with the input. No function throws either. When there is no answer, the function returns `undefined`. A predicate (`is…`, `does…`, `matches…`) returns `false`. `findDatesInText` returns an empty list.

```ts
import { findDatesInText, isValidDate, toDate } from "@sgx4u/date-time-toolkit";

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
```

<br />

<h2 id="types">📐 The types are the contract</h2>

A function takes what its types say and returns the plain result. TypeScript tells you about a wrong call; the function does not check a typed argument at run time. The only places a function looks at the kind of a value are the bare form of a call, a parameter typed `unknown` (such as `isValidDate`), and reading a date input.

If your data is not checked yet, such as parsed JSON, check it before the call. `isValidDate` is there for that.

<br />

<h2 id="date-input">📥 A date input</h2>

A date input is a `Date`, a number of milliseconds, or a strict ISO string. `YYYY-MM-DD` is midnight in the call's time zone. A date-time needs an explicit offset.

```ts
import { toDate } from "@sgx4u/date-time-toolkit";

toDate({ date: "2026-11-26", timeZone: "Asia/Kolkata" })?.toISOString();
// "2026-11-25T18:30:00.000Z"

toDate({ date: "2026-11-26", timeZone: "UTC" })?.toISOString();
// "2026-11-26T00:00:00.000Z"

toDate("2024-02-29T00:00:00+0530")?.toISOString();
// "2024-02-28T18:30:00.000Z"
```

<br />

<h2 id="time-zones">🌐 Time zones</h2>

An omitted `timeZone` is the system time zone, read on each call. A zone is an IANA name, `"UTC"` or a fixed offset such as `+05:30`. A zone the runtime cannot use gives `undefined`. A locale the engine rejects gives `undefined` too. `convertToTimeZone` reads a time as an instant, a date-only string or wall-clock fields and returns the wall-clock fields in the zone you name. `listTimeZones` lists the IANA zone names, `getTimeZonesOfCountry` lists the zones of one country, and `getCountryOfTimeZone` returns the country of a zone name.

```ts
import { formatDate, formatIsoDate, toDate } from "@sgx4u/date-time-toolkit";

formatIsoDate({
    date: "2026-11-25T22:00:00Z",
    timeZone: "Asia/Kolkata",
});
// "2026-11-26"

toDate({ date: "2026-11-26", timeZone: "Not/AZone" });
// undefined

formatDate({
    date: "2026-11-26T15:04:00Z",
    pattern: "yyyy-MM-dd HH:mm",
    timeZone: "UTC",
    locale: "en-US",
});
// "2026-11-26 15:04"

formatDate({
    date: "2026-11-26T15:04:00Z",
    pattern: "yyyy-MM-dd",
    timeZone: "UTC",
    locale: "not a locale",
});
// undefined
```

Every option is passed on each call. Nothing is stored between calls, and there are no factories.

<br />

<h2 id="arguments">🧾 How you pass arguments</h2>

- A function with one required value takes it bare: `getEasterSunday(2026)`.
- A function with one required value and optional fields takes the bare value or one flat object: `getQuarter("2026-11-26T00:00:00Z")` and `getQuarter({ date, timeZone })`.
- A function with two or more required values takes one flat object: `addDuration({ date, duration })`.

```ts
import { getQuarter } from "@sgx4u/date-time-toolkit";

getQuarter("2026-11-26T00:00:00Z");
// 4

getQuarter({ date: "2026-11-26T00:00:00Z", timeZone: "UTC" });
// 4
```

<br />

<h2 id="calendar">📆 Months, weekdays and intervals</h2>

Months are 1 to 12. Weekdays are ISO numbers, Monday 1 to Sunday 7. ISO weeks start on Monday; `getDateOfIsoWeek` returns the start of a day named by an ISO week-numbering year, week and weekday. An [interval](../../glossary.md#date-time-words) is half-open, `[start, end)`: the start is included and the end is not. `doesIntervalContain` reports whether one interval lies inside another.

```ts
import { isWithinInterval } from "@sgx4u/date-time-toolkit";

isWithinInterval({
    date: "2026-01-01T12:00:00Z",
    interval: {
        start: "2026-01-01T00:00:00Z",
        end: "2026-01-02T00:00:00Z",
    },
    timeZone: "UTC",
});
// true

isWithinInterval({
    date: "2026-01-02T00:00:00Z",
    interval: {
        start: "2026-01-01T00:00:00Z",
        end: "2026-01-02T00:00:00Z",
    },
    timeZone: "UTC",
});
// false
```

Adding a month clamps the day to the end of the target month. One calendar day and 24 hours differ across a clock change.

```ts
import { addDuration } from "@sgx4u/date-time-toolkit";

addDuration({
    date: "2026-01-31T00:00:00Z",
    duration: { months: 1 },
    timeZone: "UTC",
})?.toISOString();
// "2026-02-28T00:00:00.000Z"

addDuration({
    date: "2024-03-09T14:00:00Z",
    duration: { days: 1 },
    timeZone: "America/New_York",
})?.toISOString();
// "2024-03-10T13:00:00.000Z"

addDuration({
    date: "2024-03-09T14:00:00Z",
    duration: { hours: 24 },
    timeZone: "America/New_York",
})?.toISOString();
// "2024-03-10T14:00:00.000Z"
```

<br />

<h2 id="wall-time">🕰 Wall time and disambiguation</h2>

[Wall time](../../glossary.md#date-time-words) is the clock reading in a zone. A spring-forward gap skips a wall time. A fall-back overlap repeats one. [Disambiguation](../../glossary.md#date-time-words) says which instant to use. The default, `"compatible"`, moves a skipped time forward by the gap and keeps the earlier instant of a repeated time. `"reject"` gives `undefined` for a skipped or repeated time. `overflow: "reject"` gives `undefined` when a day does not exist.

```ts
import { createDate, getWallTimeStatus } from "@sgx4u/date-time-toolkit";

getWallTimeStatus({
    parts: { year: 2024, month: 3, day: 10, hour: 2, minute: 30 },
    timeZone: "America/New_York",
});
// "skipped"

getWallTimeStatus({
    parts: { year: 2024, month: 11, day: 3, hour: 1, minute: 30 },
    timeZone: "America/New_York",
});
// "repeated"

createDate({
    year: 2024,
    month: 3,
    day: 10,
    hour: 2,
    minute: 30,
    timeZone: "America/New_York",
})?.toISOString();
// "2024-03-10T07:30:00.000Z"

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

createDate({
    year: 2024,
    month: 11,
    day: 3,
    hour: 1,
    minute: 30,
    timeZone: "America/New_York",
    disambiguation: "reject",
});
// undefined
```

```ts
import { addDuration } from "@sgx4u/date-time-toolkit";

addDuration({
    date: "2026-01-31T00:00:00Z",
    duration: { months: 1 },
    timeZone: "UTC",
    overflow: "reject",
});
// undefined
```

<br />

<h2 id="bounds">🛑 Long calls are bounded</h2>

A call that could run very long gives `undefined` above its bound, so a mistake fails instead of hanging.

- `getNextCronRuns` and `getPreviousCronRuns` take `count` from 1 through 1000. They search 400 years and return the runs they find there, which can be fewer than `count`.
- `listRecurrenceOccurrences` takes `limit` from 1 through 10,000,000 (default 1000). A `bySetPosition` rule that reads more than a million steps gives `undefined`.
- `getNextRecurrenceOccurrence` and `getPreviousRecurrenceOccurrence` search 400 years, times the interval for a daily or longer rule.
- `listCalendarEventOccurrences` takes the same `limit`.
- `listDatesInInterval`, `listBusinessDaysInInterval`, `splitInterval`, `divideInterval`, `findAvailableSlots`, `findIntervalConflicts` and `bucketDatesByUnit` stop at 100,000 results. Slots also stop after 100,000 steps.
- `addBusinessHours` and `differenceInBusinessHours` stop after 25,000 working days.
- `getTimeZoneTransitions` refuses an interval longer than 50 years.
- `getNextOpeningTime` and `getNextClosingTime` search 400 days.
- `findCommonWorkingHours` refuses a window longer than 366 days and stops at 100,000 stretches.
- `getNextTimeZoneTransition` and `getPreviousTimeZoneTransition` search two years.

<br />

<h2 id="phrases">💬 English phrases</h2>

`parseNaturalDate` reads one moment and `parseNaturalDateRange` reads a half-open range. A week, month, quarter or year named with `this`, `next` or `last` is a calendar one. `last 7 days` and `next 2 weeks` include today. `parseNaturalRecurrence` reads how something repeats into a [recurrence rule](../../glossary.md#date-time-words). Text that is not understood gives `undefined`.

```ts
import {
    parseNaturalDateRange,
    parseNaturalRecurrence,
} from "@sgx4u/date-time-toolkit";

parseNaturalDateRange({
    text: "last 7 days",
    now: "2026-11-26T12:00:00Z",
    timeZone: "UTC",
})?.start.toISOString();
// "2026-11-20T00:00:00.000Z"

parseNaturalRecurrence({
    text: "every weekday at 9am",
    start: "2026-11-28T00:00:00Z",
    timeZone: "UTC",
})?.start.toISOString();
// "2026-11-30T09:00:00.000Z"
```

<br />

<h2 id="events">🗓️ Calendar events</h2>

`parseIcsCalendar` reads the events of a `.ics` file. `listCalendarEventOccurrences` turns them into what a calendar view shows between two moments: each repeat of a series, without the excluded dates, with moved occurrences in their new place. Pass both calls the same `timeZone`. A change to every later occurrence (`RANGE=THISANDFUTURE`) is not read.

```ts
import {
    listCalendarEventOccurrences,
    parseIcsCalendar,
} from "@sgx4u/date-time-toolkit";

const events = parseIcsCalendar({
    value: "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:a@example.com\r\nDTSTART:20261126T090000Z\r\nRRULE:FREQ=DAILY;COUNT=2\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n",
    timeZone: "UTC",
});

listCalendarEventOccurrences({
    events: events ?? [],
    start: "2026-11-01",
    end: "2026-12-01",
    timeZone: "UTC",
})?.map((occurrence) => occurrence.start.toISOString());
// ["2026-11-26T09:00:00.000Z", "2026-11-27T09:00:00.000Z"]
```

Outlook and Exchange name zones the Windows way. `getTimeZoneOfWindowsName("India Standard Time")` gives the IANA zone, and the calendar reader takes these names on its own.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/date-time-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Cron, recurrence and English phrases come from the same root. The package has no dependencies. Every function is listed in the [Functions section of the package README](../../../packages/date-time/README.md#functions); the JSDoc above each one documents it, and the arguments are described on the fields of its `.type.ts`.

```ts
import { addBusinessDays, parseNaturalDate } from "@sgx4u/date-time-toolkit";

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
```

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
