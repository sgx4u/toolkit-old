<div align="center">
<h1 align="center">⚙️ How @sgx4u/holiday-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Dates or rules](#dates-or-rules)
- [Business days](#business-days)
- [Holidays that follow the moon](#moving)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="dates-or-rules">📅 Dates or rules</h2>

Use the dates to show a list. Use the rules to ask about any day, or to add days of your own. The JSDoc of a list function says from which year its list is right. Where the law leaves the replacement of a weekend holiday to the employer, as in Canada and Belgium, the holiday stays on its date: add your day as a rule.

```ts
import { getHoliday } from "@sgx4u/date-time-toolkit";
import { franceHolidays, getFranceHolidayRules } from "@sgx4u/holiday-toolkit";

franceHolidays(2026)?.at(-1);
// { date: "2026-12-25", name: "Christmas Day" }

getHoliday({ date: "2026-07-14", rules: getFranceHolidayRules() })?.name;
// "Bastille Day"
```

<br />

<h2 id="business-days">💼 Business days</h2>

Pass the list as `holidays` to a function that counts business days. Christmas is a Friday in 2026 and Boxing Day a Saturday, so Monday is off too.

```ts
import { addBusinessDays } from "@sgx4u/date-time-toolkit";
import { unitedKingdomHolidays } from "@sgx4u/holiday-toolkit";

addBusinessDays({
    date: "2026-12-24T12:00:00Z",
    amount: 1,
    timeZone: "UTC",
    holidays: unitedKingdomHolidays(2026),
})?.toISOString();
// "2026-12-29T12:00:00.000Z"
```

<br />

<h2 id="moving">🌙 Holidays that follow the moon</h2>

Diwali and similar days have no simple formula, so they come from a table of years. India's tables cover 2025 to 2030, and `indiaHolidays` gives `undefined` for any other year, because a list without the festivals would look complete. `getIndiaHolidayRules` still gives the other holidays of such a year. In other countries a day past its table is left out and the rest are listed.

```ts
import { indiaHolidays } from "@sgx4u/holiday-toolkit";

indiaHolidays(2031);
// undefined
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/holiday-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/date-time-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
