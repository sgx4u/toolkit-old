---
id: locale-data
type: module
code: [packages/locale-data/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🗺️ Locale Data 🗺️</h1>

<h3 align="center">Countries, currencies, calling codes, languages and subdivisions as typed data.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **23 exports, version 1.0.0, not published.** The package's own README lists every export, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/locale-data`](../../../project/locale-data/README.md).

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

Callers fill a country picker, a currency list or a phone prefix field from typed data, look a record up by any of its codes, and get display names in the user's language.

1. Each data set is its own file, so a bundler keeps only the sets an app uses.
2. `getCountry` finds a country by alpha-2, alpha-3 or numeric code, in any letter case, and returns `undefined` for an unknown code.
3. Every record's codes are literal types, so `CountryCodeType` and `CurrencyCodeType` are unions a caller can use.
4. `getCountryName`, `getCurrencyName` and `getLanguageName` return the name in a locale through `Intl.DisplayNames`, and fall back to the English name in the data.
5. `getCountryFlag` returns the flag emoji computed from the alpha-2 code, with no table.
6. Every list function returns a new array sorted by English name, or by a locale's order when a locale is given.
7. `getSubdivisions`, `getSubdivision` and `findSubdivisionByName` read the states and provinces of a country.
8. `findCountryByName` knows everyday names, `getCountriesByCallingCode` reads a telephone country code, and `getCurrencyCountries` says who uses a currency.
9. `isCountryInGroup` and `getCountryGroups` answer for groups such as the European Union and SEPA, and `getMeasurementSystem` gives the units and paper size of a country.
10. Currency minor digits are those of ISO 4217, and Kosovo is listed under the user-assigned code `XK`.

**Out of scope:** checking a country or currency code, postal codes and tax numbers, which are the [`validate`](../validate/README.md) package's; the time zones of a country, which are the [`date-time`](../date-time/README.md) package's; holidays, which are the [`holiday`](../holiday/README.md) package's; currency symbols, which are the [`number`](../number/README.md) package's; a converter between codes, a getter for one field of a record, a separate list of calling codes and a list of the countries with subdivisions, since a record or a list here already gives them; a check of a language code, which belongs beside the other checks in `validate`; symbols shared by currencies, the locales of a country, the first day of the week, map coordinates and historic codes; PIN regions, which are the [`india`](../india/README.md) package's; the writing direction of a text, which is the [`string`](../string/README.md) package's; addresses, cities and stored translations.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/locale-data/package.json      name @sgx4u/locale-data-toolkit, one export ".", scripts
packages/locale-data/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/locale-data/src/data/         the tables, written by the script, and the code types
packages/locale-data/src/constants/    the continents
packages/locale-data/src/utils/        helpers two or more functions share: names, sorting, locales and letter case
packages/locale-data/src/agreement.test.ts       the codes agree with validate and phone
packages/locale-data/src/data-files.test.ts      the data files are the ones the script wrote
packages/locale-data/src/jsdoc-examples.test.ts  every example gives the value it shows
packages/locale-data/scripts/          write-data.mjs, its hand-written input sources.json and the hashes it records
```

One entry point, `@sgx4u/locale-data-toolkit`, with tree-shakeable named exports that take their options on each call. A table is a file of its own in `src/data/`, imported only by the functions that need it. The phone and validate packages are dev dependencies.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- A script writes the data files from pinned sources, with the source, its version and its license at the top. Never edit a data file by hand; a test fails when a file differs from what the script writes.
- A disputed territory or name follows the pinned source as it is; the package takes no position.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ locale-data/D-001 · The package holds generated data, and names come from `Intl`</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Reference data is large and changes a few times a year. Translated names for every locale would multiply its size, and every supported runtime has `Intl.DisplayNames`.

**Decision.** The package stores codes, English names and relations only, generated by a script from pinned public sources. Each data set is a separate file. Localized names come from `Intl.DisplayNames` at run time.

**Options.**

- **Generated data, `Intl` for names** — chosen: small imports, names in every language at no size cost, and an update is one script run.
- **Stored translations** — rejected: they multiply the size and go stale.
- **An npm data package as a dependency** — rejected: such packages rarely let a bundler drop what is not used.

**Consequences.**

- A source update is a task of its own: change the pinned version, run the script, review the diff.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Which source and license do the data files come from?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: Unicode CLDR 49, pinned, under the Unicode License v3; for what CLDR lacks, GeoNames (CC BY 4.0), the ISO 639-2 list of the Library of Congress, Wikidata (CC0, also for corrected subdivision names and capitals), Wikipedia's lists and articles on official languages, for the languages added to or removed from those of CLDR, the phone package for calling codes, the European Payments Council list for SEPA, and ISO 4217 list one of SIX for currencies, which states no open licence and from which only codes, names and minor digits are taken.
- ✅ **Q-002 — Does the subdivision data cover every country at first?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: yes, one table for every country that CLDR covers, loaded only by the subdivision functions.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on        | Status  |
| ------------------------------------------------------------------------------------------------- | ----------------- | ------- |
| [locale-data/T-001](./T-001-create-the-package.md): Create the locale-data package with countries | —                 | ✅ done |
| [locale-data/T-002](./T-002-currencies-and-calling-codes.md): Add currencies and calling codes    | locale-data/T-001 | ✅ done |
| [locale-data/T-003](./T-003-languages.md): Add languages                                          | locale-data/T-001 | ✅ done |
| [locale-data/T-004](./T-004-subdivisions.md): Add states and provinces                            | locale-data/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/locale-data`](../../../project/locale-data/README.md) that describe this module
