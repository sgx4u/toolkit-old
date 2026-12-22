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
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/locale-data` does not exist. This page is the plan for `@sgx4u/locale-data-toolkit`: what it must do, its 28 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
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

**Out of scope:** checking a country or currency code, postal codes and tax numbers, which are the [`validate`](../validate/README.md) package's; the time zones of a country, which are the [`date-time`](../date-time/README.md) package's; holidays, which are the [`holiday`](../holiday/README.md) package's; PIN regions, which are the [`india`](../india/README.md) package's; the writing direction of a text, which is the [`string`](../string/README.md) package's; addresses, cities and stored translations.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

28 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="countries">🔹 Countries</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export               | What it does                                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `COUNTRIES`          | Every ISO 3166-1 country: alpha-2, alpha-3, numeric code, English name, continent, capital, currency codes, language codes, calling code and top-level domain. |
| `getCountry`         | Returns a country by any of its codes.                                                                                                                         |
| `findCountryByName`  | Returns the country whose English or common name matches.                                                                                                      |
| `listCountries`      | Lists countries, optionally of one continent, sorted by name.                                                                                                  |
| `convertCountryCode` | Converts between alpha-2, alpha-3 and numeric.                                                                                                                 |
| `getCountryName`     | Returns the country's name in a locale.                                                                                                                        |
| `getCountryFlag`     | Returns the flag emoji of an alpha-2 code.                                                                                                                     |
| `CONTINENTS`         | The continents with their codes and names.                                                                                                                     |
| `getContinent`       | Returns the continent of a country.                                                                                                                            |

<h3 id="currencies">🔹 Currencies</h3>

Built by [T-002](./T-002-currencies-and-calling-codes.md).

| Export                 | What it does                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `CURRENCIES`           | Every active ISO 4217 currency: code, numeric code, minor digits, symbol, narrow symbol and English name. |
| `getCurrency`          | Returns a currency by its code.                                                                           |
| `listCurrencies`       | Lists currencies sorted by name.                                                                          |
| `getCurrencyName`      | Returns the currency's name in a locale.                                                                  |
| `getCountryCurrencies` | Returns the currencies a country uses.                                                                    |
| `getCurrencyCountries` | Returns the countries that use a currency.                                                                |

<h3 id="calling-codes">🔹 Calling codes</h3>

Built by [T-002](./T-002-currencies-and-calling-codes.md).

| Export                      | What it does                                                     |
| --------------------------- | ---------------------------------------------------------------- |
| `CALLING_CODES`             | The telephone country code of each country.                      |
| `getCallingCode`            | Returns the calling code of a country.                           |
| `getCountriesByCallingCode` | Returns the countries that share a calling code.                 |
| `listCallingCodes`          | Lists the codes with their countries, for a phone prefix picker. |

<h3 id="languages">🔹 Languages</h3>

Built by [T-003](./T-003-languages.md).

| Export                | What it does                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `LANGUAGES`           | The ISO 639-1 languages: two-letter code, three-letter code, English name, native name and writing direction. |
| `getLanguage`         | Returns a language by a two- or three-letter code.                                                            |
| `listLanguages`       | Lists languages sorted by name.                                                                               |
| `isLanguageCode`      | Type guard for a two-letter code.                                                                             |
| `getLanguageName`     | Returns the language's name in a locale.                                                                      |
| `getCountryLanguages` | Returns the official languages of a country.                                                                  |

<h3 id="subdivisions">🔹 Subdivisions</h3>

Built by [T-004](./T-004-subdivisions.md).

| Export                     | What it does                                             |
| -------------------------- | -------------------------------------------------------- |
| `getSubdivisions`          | Returns the ISO 3166-2 states or provinces of a country. |
| `getSubdivision`           | Returns one subdivision by its code, such as `US-CA`.    |
| `listSubdivisionCountries` | Lists the countries the subdivision data covers.         |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/locale-data/    not created yet; locale-data/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/locale-data-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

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

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** Reference data is large and changes a few times a year. Translated names for every locale would multiply its size, and every supported runtime has `Intl.DisplayNames`.

**Decision.** The package stores codes, English names and relations only, generated by a script from pinned public sources. Each data set is a separate file. Localized names come from `Intl.DisplayNames` at run time.

**Options.**

- **Generated data, `Intl` for names** — preferred: small imports, names in every language at no size cost, and an update is one script run.
- **Stored translations** — they multiply the size and go stale.
- **An npm data package as a dependency** — such packages rarely let a bundler drop what is not used.

**Consequences.**

- A source update is a task of its own: change the pinned version, run the script, review the diff.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Which source and license do the data files come from?** Raised 2026-12-23. Default applied: Unicode CLDR, whose license allows redistribution with a notice, pinned to one release; the task checks the license text before it commits data.
- 🟠 **Q-002 — Does the subdivision data cover every country at first?** Raised 2026-12-23. Default applied: yes, with a lookup per country; if it is too large, the task splits it per country and says so in its handoff.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on        | Status   |
| ------------------------------------------------------------------------------------------------- | ----------------- | -------- |
| [locale-data/T-001](./T-001-create-the-package.md): Create the locale-data package with countries | —                 | 🟢 ready |
| [locale-data/T-002](./T-002-currencies-and-calling-codes.md): Add currencies and calling codes    | locale-data/T-001 | ⬜ todo  |
| [locale-data/T-003](./T-003-languages.md): Add languages                                          | locale-data/T-001 | ⬜ todo  |
| [locale-data/T-004](./T-004-subdivisions.md): Add states and provinces                            | locale-data/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; locale-data/T-001 writes `docs/project/locale-data/`
