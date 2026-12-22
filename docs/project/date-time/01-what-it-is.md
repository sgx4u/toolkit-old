<div align="center">
<h1 align="center">📅 What @sgx4u/date-time-toolkit Is 📅</h1>

<h3 align="center">Dates, durations, intervals, time zones, business time, holidays, cron, recurrence rules and English date phrases, built on Date and Intl.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/date-time-toolkit` is a set of 180 functions for the date work that `Date` and `Intl` leave you to write yourself: move a date by a month without landing on 31 February, ask whether two [half-open intervals](../../glossary.md#date-time-words) overlap, count [business days](../../glossary.md#date-time-words), work out holiday rules, find the next cron run, expand a [recurrence rule](../../glossary.md#date-time-words), write or read an [iCalendar](../../glossary.md#date-time-words) file, open an add-to-calendar link, or read `tomorrow` from English text. It never changes the date you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Build a date, move it, and measure the distance between two dates
- Compare dates, search a list, count a streak of active days, group dates into calendar buckets, and name the group a list puts a date under
- Add, round and write durations, and estimate when a job finishes
- Read and write a time of day
- Build, split and merge intervals, ask whether one contains another, list overlapping pairs, place events on calendar lanes, find a billing period, measure how much of it has passed, and find who is on duty in a rotation
- Format a date for a locale, ISO, HTTP or email, write opening hours, write an iCalendar file, and make an add-to-calendar link
- Parse ISO text, a pattern, a locale date, a header or an iCalendar file, and detect the pattern of a column of dates
- List the occurrences of calendar events, with repeats expanded
- Turn a Windows time zone name into an IANA zone
- Read offsets, clock changes and [wall time](../../glossary.md#date-time-words), and show a time in another zone
- Ask about weeks, ISO weeks, quarters, fiscal years and calendar grids
- Count business time, ask when a weekly schedule is open, and find hours when every participant is at work
- Work out holiday rules and find the [observed date](../../glossary.md#date-time-words)
- Parse cron and list the next or previous runs
- Expand a recurrence rule
- Read English dates, date ranges and repeat phrases such as `every weekday at 9am`

Each area has its own list in the [Functions section of the package README](../../../packages/date-time/README.md#functions). The public holidays of 16 countries are in [`@sgx4u/holiday-toolkit`](../holiday/README.md), and the sun and the moon in [`@sgx4u/astronomy-toolkit`](../astronomy/README.md).

<br />

<h2 id="design">🚧 What it is built on</h2>

- It uses `Date` for an [instant](../../glossary.md#date-time-words) and `Intl` for zones, offsets and locale names.
- It trusts your types. A function takes what its types say, and TypeScript reports a wrong call. See [How it works](./02-how-it-works.md#types).
- A date can be a `Date`, a number of milliseconds, or a strict ISO string. See [How it works](./02-how-it-works.md#date-input).
- Every option goes on the call. If you want the same `timeZone` everywhere, write a small wrapper function.
- Nothing throws. A value that cannot be used gives `undefined`, a predicate gives `false`, and `findDatesInText` gives an empty list.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

It is on npm as [`@sgx4u/date-time-toolkit`](https://www.npmjs.com/package/@sgx4u/date-time-toolkit). What each version changed is in the package's [changelog](../../../packages/date-time/CHANGELOG.md).

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
