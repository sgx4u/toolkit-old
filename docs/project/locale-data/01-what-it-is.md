<div align="center">
<h1 align="center">🗺️ What @sgx4u/locale-data-toolkit Is 🗺️</h1>

<h3 align="center">Countries, currencies, calling codes, languages and subdivisions as typed data, with names in any locale.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/locale-data-toolkit` is typed reference data with 23 exports to read it: 250 countries, 178 currencies, 183 languages and the states and provinces of 200 countries. It has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Fill a country picker with names in the user's language, flags and calling codes
- Read "USA", "Turkey" or "Ivory Coast" from a spreadsheet as a country
- Turn an amount into minor units with the digits of ISO 4217
- Build a language menu with each language in its own words
- Turn "california" or "CA" into `US-CA` for a tax or shipping service
- Ask whether a country is in the European Union, the eurozone or SEPA
- Start a new account with miles or kilometres, Fahrenheit or Celsius, letter or A4

<br />

<h2 id="what-it-leaves-out">✂️ What it leaves out</h2>

- Addresses, cities, maps and stored translations.
- Checking postal codes and tax numbers, which [`@sgx4u/validate-toolkit`](../validate/README.md) does, and telephone numbers, which [`@sgx4u/phone-toolkit`](../phone/README.md) does.
- Time zones, which [`@sgx4u/date-time-toolkit`](../date-time/README.md) has, and holidays, which [`@sgx4u/holiday-toolkit`](../holiday/README.md) has.
- Currency symbols. `getCurrencySymbol` of [`@sgx4u/number-toolkit`](../number/README.md) asks `Intl` for the one a locale writes.
- One field of a record, such as the continent or the currencies of a country: `getCountry("IN")?.continent` reads it. So there is no converter between codes, no list of calling codes apart from the countries and no list of the countries with subdivisions.
- A check of a language code, which belongs with the other checks.
- Symbols that several currencies share, the locales of a country, the first day of the week, map coordinates and historic codes.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
