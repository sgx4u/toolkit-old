<div align="center">
<h1 align="center">⚙️ @sgx4u/holiday-toolkit ⚙️</h1>

<h3 align="center">Public holidays of 22 countries by year, with the rules behind them.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/holiday-toolkit` is 44 functions for the public holidays of 22 countries: for each country, its holidays of one year, and the rules that give them. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends only on [`@sgx4u/date-time-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/date-time#readme), whose holiday engine works the rules out.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/holiday-toolkit       # pnpm
npm install @sgx4u/holiday-toolkit    # npm
yarn add @sgx4u/holiday-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    getIndiaHolidayRules,
    unitedStatesHolidays,
} from "@sgx4u/holiday-toolkit";
import { getHoliday } from "@sgx4u/date-time-toolkit";

unitedStatesHolidays(2026)?.at(0);
// { date: "2026-01-01", name: "New Year's Day" }

unitedStatesHolidays(2026)?.length;
// 11

getHoliday({ date: "2026-01-26", rules: getIndiaHolidayRules() });
// {
//     name: "Republic Day",
//     type: "public",
//     date: { year: 2026, month: 1, day: 26 },
//     observedDate: { year: 2026, month: 1, day: 26 },
// }
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input. A list function returns a new list on each call. A rule list is shared by every caller, so copy a rule before you change it.
- **Two functions per country.** `germanyHolidays(2026)` gives dates and names. `getGermanyHolidayRules()` gives the rules behind them, for any year.
- **Nationwide only.** A list has the holidays of the whole country. Add a state or a city holiday as a rule of your own.
- **The observed day.** Where a country moves a holiday off a weekend, `date` is the day people have off.
- **Tables end.** A holiday that follows the moon and has no fixed rule comes from a table of years. `indiaHolidays` gives `undefined` for a year its tables do not cover. Elsewhere the holiday is left out, and the JSDoc of the function says from when.
- **No answer is `undefined`.** A year that is not a whole number, or is outside the range of `Date`, gives `undefined` from a list function.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/FUNCTIONS.md) lists all 44 in one table; `pnpm functions` writes it and these lines.

<h3 id="australia">Australia</h3>

The nationwide holidays of Australia.

- [`australiaHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/australia-holidays/australia-holidays.ts) — Nationwide public holidays of Australia for one year, as `{ date, name }`.
- [`getAustraliaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-australia-holiday-rules/get-australia-holiday-rules.ts) — Returns the rules for the holidays that `australiaHolidays` lists.

<h3 id="austria">Austria</h3>

The nationwide holidays of Austria.

- [`austriaHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/austria-holidays/austria-holidays.ts) — Public holidays of Austria for one year, as `{ date, name }`.
- [`getAustriaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-austria-holiday-rules/get-austria-holiday-rules.ts) — Returns the rules for the holidays that `austriaHolidays` lists.

<h3 id="belgium">Belgium</h3>

The nationwide holidays of Belgium.

- [`belgiumHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/belgium-holidays/belgium-holidays.ts) — Public holidays of Belgium for one year, as `{ date, name }`.
- [`getBelgiumHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-belgium-holiday-rules/get-belgium-holiday-rules.ts) — Returns the rules for the holidays that `belgiumHolidays` lists.

<h3 id="brazil">Brazil</h3>

The nationwide holidays of Brazil.

- [`brazilHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/brazil-holidays/brazil-holidays.ts) — National holidays of Brazil for one year, as `{ date, name }`.
- [`getBrazilHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-brazil-holiday-rules/get-brazil-holiday-rules.ts) — Returns the rules for the holidays that `brazilHolidays` lists.

<h3 id="canada">Canada</h3>

The nationwide holidays of Canada.

- [`canadaHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/canada-holidays/canada-holidays.ts) — General holidays of Canada for one year, as `{ date, name }`.
- [`getCanadaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-canada-holiday-rules/get-canada-holiday-rules.ts) — Returns the rules for the holidays that `canadaHolidays` lists.

<h3 id="denmark">Denmark</h3>

The nationwide holidays of Denmark.

- [`denmarkHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/denmark-holidays/denmark-holidays.ts) — Public holidays of Denmark for one year, as `{ date, name }`.
- [`getDenmarkHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-denmark-holiday-rules/get-denmark-holiday-rules.ts) — Returns the rules for the holidays that `denmarkHolidays` lists.

<h3 id="france">France</h3>

The nationwide holidays of France.

- [`franceHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/france-holidays/france-holidays.ts) — National public holidays of France for one year, as `{ date, name }`.
- [`getFranceHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-france-holiday-rules/get-france-holiday-rules.ts) — Returns the rules for the holidays that `franceHolidays` lists.

<h3 id="germany">Germany</h3>

The nationwide holidays of Germany.

- [`germanyHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/germany-holidays/germany-holidays.ts) — Nationwide public holidays of Germany for one year, as `{ date, name }`.
- [`getGermanyHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-germany-holiday-rules/get-germany-holiday-rules.ts) — Returns the rules for the holidays that `germanyHolidays` lists.

<h3 id="india">India</h3>

The nationwide holidays of India.

- [`indiaHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/india-holidays/india-holidays.ts) — National holidays of India for one year, as `{ date, name }`.
- [`getIndiaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-india-holiday-rules/get-india-holiday-rules.ts) — Returns the rules for the national holidays of India that `indiaHolidays` lists.

<h3 id="ireland">Ireland</h3>

The nationwide holidays of Ireland.

- [`irelandHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/ireland-holidays/ireland-holidays.ts) — Public holidays of Ireland for one year, as `{ date, name }`.
- [`getIrelandHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-ireland-holiday-rules/get-ireland-holiday-rules.ts) — Returns the rules for the holidays that `irelandHolidays` lists.

<h3 id="italy">Italy</h3>

The nationwide holidays of Italy.

- [`italyHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/italy-holidays/italy-holidays.ts) — National public holidays of Italy for one year, as `{ date, name }`.
- [`getItalyHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-italy-holiday-rules/get-italy-holiday-rules.ts) — Returns the rules for the holidays that `italyHolidays` lists.

<h3 id="japan">Japan</h3>

The nationwide holidays of Japan.

- [`japanHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/japan-holidays/japan-holidays.ts) — National holidays of Japan for one year, as `{ date, name }`.
- [`getJapanHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-japan-holiday-rules/get-japan-holiday-rules.ts) — Returns the rules for the holidays that `japanHolidays` lists.

<h3 id="mexico">Mexico</h3>

The nationwide holidays of Mexico.

- [`mexicoHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/mexico-holidays/mexico-holidays.ts) — Mandatory rest days of Mexico for one year, as `{ date, name }`.
- [`getMexicoHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-mexico-holiday-rules/get-mexico-holiday-rules.ts) — Returns the rules for the holidays that `mexicoHolidays` lists.

<h3 id="netherlands">Netherlands</h3>

The nationwide holidays of the Netherlands.

- [`netherlandsHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/netherlands-holidays/netherlands-holidays.ts) — Official public holidays of the Netherlands for one year, as `{ date, name }`.
- [`getNetherlandsHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-netherlands-holiday-rules/get-netherlands-holiday-rules.ts) — Returns the rules for the holidays that `netherlandsHolidays` lists.

<h3 id="new-zealand">New Zealand</h3>

The nationwide holidays of New Zealand.

- [`newZealandHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/new-zealand-holidays/new-zealand-holidays.ts) — National public holidays of New Zealand for one year, as `{ date, name }`.
- [`getNewZealandHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-new-zealand-holiday-rules/get-new-zealand-holiday-rules.ts) — Returns the rules for the holidays that `newZealandHolidays` lists.

<h3 id="norway">Norway</h3>

The nationwide holidays of Norway.

- [`norwayHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/norway-holidays/norway-holidays.ts) — Public holidays of Norway for one year, as `{ date, name }`.
- [`getNorwayHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-norway-holiday-rules/get-norway-holiday-rules.ts) — Returns the rules for the holidays that `norwayHolidays` lists.

<h3 id="poland">Poland</h3>

The nationwide holidays of Poland.

- [`polandHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/poland-holidays/poland-holidays.ts) — Public holidays of Poland for one year, as `{ date, name }`.
- [`getPolandHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-poland-holiday-rules/get-poland-holiday-rules.ts) — Returns the rules for the holidays that `polandHolidays` lists.

<h3 id="portugal">Portugal</h3>

The nationwide holidays of Portugal.

- [`portugalHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/portugal-holidays/portugal-holidays.ts) — Mandatory public holidays of Portugal for one year, as `{ date, name }`.
- [`getPortugalHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-portugal-holiday-rules/get-portugal-holiday-rules.ts) — Returns the rules for the holidays that `portugalHolidays` lists.

<h3 id="south-africa">South Africa</h3>

The nationwide holidays of South Africa.

- [`southAfricaHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/south-africa-holidays/south-africa-holidays.ts) — Public holidays of South Africa for one year, as `{ date, name }`.
- [`getSouthAfricaHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-south-africa-holiday-rules/get-south-africa-holiday-rules.ts) — Returns the rules for the holidays that `southAfricaHolidays` lists.

<h3 id="spain">Spain</h3>

The nationwide holidays of Spain.

- [`spainHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/spain-holidays/spain-holidays.ts) — National public holidays of Spain for one year, as `{ date, name }`.
- [`getSpainHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-spain-holiday-rules/get-spain-holiday-rules.ts) — Returns the rules for the holidays that `spainHolidays` lists.

<h3 id="united-kingdom">United Kingdom</h3>

The bank holidays of England and Wales. Scotland and Northern Ireland have lists of their own, which are not here.

- [`unitedKingdomHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/united-kingdom-holidays/united-kingdom-holidays.ts) — England and Wales bank holidays for one year, as `{ date, name }`.
- [`getUnitedKingdomHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-united-kingdom-holiday-rules/get-united-kingdom-holiday-rules.ts) — Returns the rules for the England and Wales bank holidays that `unitedKingdomHolidays` lists.

<h3 id="united-states">United States</h3>

The nationwide holidays of the United States.

- [`unitedStatesHolidays`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/united-states-holidays/united-states-holidays.ts) — United States federal holidays for one year, as `{ date, name }`.
- [`getUnitedStatesHolidayRules`](https://github.com/sgx4u/toolkit/blob/release/holiday-toolkit/v1/packages/holiday/src/get-united-states-holiday-rules/get-united-states-holiday-rules.ts) — Returns the rules for the United States federal holidays that `unitedStatesHolidays` lists.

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
