<div align="center">
<h1 align="center">⚙️ @sgx4u/locale-data-toolkit ⚙️</h1>

<h3 align="center">Countries, currencies, calling codes, languages and subdivisions as typed data, with names in any locale.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/locale-data-toolkit` is the reference data an app needs to fill a country picker, a currency list, a phone prefix field, a language menu or a state field: 250 countries, 178 currencies, 183 languages and the subdivisions of 200 countries. Records are looked up by any of their codes, and names come in the user's language from `Intl.DisplayNames`. Every export is a named export of one entry point and each table is a file of its own, so a bundler keeps only what you use: `getCountry` does not load the subdivisions. There are no dependencies.

Every export is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version. The data changes with the world, so a new or a withdrawn code arrives in a minor version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/locale-data-toolkit       # pnpm
npm install @sgx4u/locale-data-toolkit    # npm
yarn add @sgx4u/locale-data-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    findCountryByName,
    findSubdivisionByName,
    getCountry,
    getCountryFlag,
    getCountryName,
    getCurrency,
    getMeasurementSystem,
    isCountryInGroup,
} from "@sgx4u/locale-data-toolkit";

getCountry("in")?.callingCode;
// "91"

findCountryByName("South Korea")?.alpha2;
// "KR"

getCountryName({ country: "DE", locale: "fr" });
// "Allemagne"

getCountryFlag("IN");
// "🇮🇳"

getCurrency("HUF")?.minorDigits;
// 2

findSubdivisionByName({ country: "US", name: "california" })?.code;
// "US-CA"

isCountryInGroup({ country: "GB", group: "europeanUnion" });
// false

getMeasurementSystem("US")?.distance;
// "mile"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Any code, any case.** A country is read by its alpha-2, alpha-3 or numeric code, a currency by its letters or digits, and a language by its two or three letters.
- **No answer is `undefined`.** An unknown code gives `undefined`, `false` or an empty array, never a guess. Only a locale that is not a BCP 47 locale throws a `RangeError`.
- **Records are shared.** A list is a new array on every call, and the records in it are read-only.
- **Names are English.** `getCountryName`, `getCurrencyName` and `getLanguageName` give them in another locale.
- **Subdivisions follow ISO 3166-2**, which can be behind a recent change of states or counties.
- **Kosovo** is listed as `XK` and `XKX`, user-assigned codes outside ISO 3166-1, with no numeric code.
- **A disputed territory or name** follows the sources. The package takes no position.
- **Codes are types.** `CountryCodeType`, `CountryAlpha3CodeType`, `CurrencyCodeType` and `LanguageCodeType` are unions.

<br />

<h2 id="sources">📚 Data and sources</h2>

The data was checked on 23 December 2026. Each data file holds its notice.

- **Unicode CLDR 49**, under the [Unicode License v3](https://www.unicode.org/license.txt): country names and codes, currencies in use, official and native languages, subdivisions, European Union and eurozone members, and units.
- **[GeoNames](https://www.geonames.org)**, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): continents, capitals, top-level domains and some country names.
- **ISO 4217 list one**, published by SIX on 17 September 2026: currency codes, names and minor digits.
- **ISO 639-2 list of the Library of Congress**: language codes.
- **Wikidata**, under CC0: the native names CLDR lacks and subdivision names and capitals that are corrected.
- **Wikipedia**, its lists and articles on official languages: which languages are added to or removed from those of CLDR.
- **Google libphonenumber** (Apache 2.0) through `@sgx4u/phone-toolkit`: calling codes.
- **European Payments Council**, EPC409-09 version 8.0: the SEPA area.

<br />

<h2 id="functions">📘 Functions</h2>

Every function and table links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/FUNCTIONS.md) lists all 23 in one table; `pnpm functions` writes it and these lines.

<h3 id="countries">Countries</h3>

Look a country up, list them for a picker and show its name and flag.

- [`getCountry`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-country/get-country.ts) — Returns a country by any of its codes.
- [`findCountryByName`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/find-country-by-name/find-country-by-name.ts) — Returns the country whose English or everyday name matches.
- [`listCountries`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/list-countries/list-countries.ts) — Lists countries sorted by name, for a country picker.
- [`getCountryName`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-country-name/get-country-name.ts) — Returns the name of a country in a locale.
- [`getCountryFlag`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-country-flag/get-country-flag.ts) — Returns the flag emoji of an alpha-2 country code.
- [`COUNTRIES`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/data/countries.data.ts) — Every country of ISO 3166-1, and Kosovo, in the order of the alpha-2 code.
- [`CONTINENTS`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/constants/continents.constant.ts) — The continents with their two-letter codes, sorted by name.

<h3 id="currencies">Currencies</h3>

Look a currency up with its minor digits, and see who uses it.

- [`getCurrency`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-currency/get-currency.ts) — Returns a currency by its code.
- [`listCurrencies`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/list-currencies/list-currencies.ts) — Lists the currencies countries use, sorted by name, for a currency picker.
- [`getCurrencyName`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-currency-name/get-currency-name.ts) — Returns the name of a currency in a locale.
- [`getCurrencyCountries`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-currency-countries/get-currency-countries.ts) — Returns the countries that use a currency, sorted by English name.
- [`CURRENCIES`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/data/currencies.data.ts) — Every active currency of ISO 4217, in the order of the code, with the funds, the metals and the `X` codes.

<h3 id="calling-codes">Calling codes</h3>

Read a telephone country code.

- [`getCountriesByCallingCode`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-countries-by-calling-code/get-countries-by-calling-code.ts) — Returns the countries that share a telephone country code, the main one first.

<h3 id="languages">Languages</h3>

Build a language menu with native names.

- [`getLanguage`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-language/get-language.ts) — Returns a language by its two- or three-letter code.
- [`listLanguages`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/list-languages/list-languages.ts) — Lists the languages of ISO 639-1 sorted by name, for a language menu.
- [`getLanguageName`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-language-name/get-language-name.ts) — Returns the name of a language in a locale.
- [`LANGUAGES`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/data/languages.data.ts) — Every language of ISO 639-1, in the order of the two-letter code.

<h3 id="subdivisions">Subdivisions</h3>

States and provinces for an address form or an import.

- [`getSubdivisions`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-subdivisions/get-subdivisions.ts) — Returns the states, provinces and other parts of a country, sorted by name.
- [`getSubdivision`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-subdivision/get-subdivision.ts) — Returns one state or province by its ISO 3166-2 code.
- [`findSubdivisionByName`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/find-subdivision-by-name/find-subdivision-by-name.ts) — Returns the state or province of a country that a name or short code means.

<h3 id="groups-and-units">Groups and units</h3>

Membership of the European Union and the like, and the units a country uses.

- [`isCountryInGroup`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/is-country-in-group/is-country-in-group.ts) — Reports whether a country is a member of a group of countries.
- [`getCountryGroups`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-country-groups/get-country-groups.ts) — Lists the groups of countries a country is a member of.
- [`getMeasurementSystem`](https://github.com/sgx4u/toolkit/blob/release/locale-data-toolkit/v1/packages/locale-data/src/get-measurement-system/get-measurement-system.ts) — Returns the distance unit, temperature unit and paper size a country uses.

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

The MIT licence covers the code. The data keep the terms of their sources: the Unicode License v3, CC BY 4.0, CC0 1.0 and Apache 2.0, as listed under [Data and sources](#sources). The ISO 4217 list published by SIX states no open licence.
