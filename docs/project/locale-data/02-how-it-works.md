<div align="center">
<h1 align="center">⚙️ How @sgx4u/locale-data-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Codes](#codes)
- [Names](#names)
- [Currencies](#currencies)
- [States and provinces](#subdivisions)
- [Groups and units](#groups)
- [Size](#size)
- [Updating the data](#data)

<br />

<h2 id="codes">🔑 Codes</h2>

A record is found by any of its codes, in any letter case. An unknown code gives `undefined`.

```ts
import { getCountry, getLanguage } from "@sgx4u/locale-data-toolkit";

getCountry("ind")?.name;
// "India"

getCountry("356")?.alpha2;
// "IN"

getCountry("UK");
// undefined, the code is GB

getLanguage("ger")?.nativeName;
// "Deutsch"
```

Kosovo is not in ISO 3166-1. It is listed as `XK` and `XKX`, which are user-assigned codes that the European Union and payment services use, and it has no numeric code. `isCountryCode` of the validate package gives `false` for it.

<br />

<h2 id="names">🔤 Names</h2>

Records hold English names. The name getters and the list functions take a locale and ask `Intl.DisplayNames`. A locale the runtime does not have gives the English name, and a malformed one is a `RangeError`.

```ts
import { getCountryName, listCountries } from "@sgx4u/locale-data-toolkit";

getCountryName({ country: "EG", locale: "de" });
// "Ägypten"

listCountries({ locale: "de" })[1]?.alpha2;
// "EG", second in the German order
```

`findCountryByName` reads a name without case, accents or punctuation, and knows the everyday names.

<br />

<h2 id="currencies">💱 Currencies</h2>

`CURRENCIES` is ISO 4217 list one, with funds, metals and test codes. `listCurrencies` keeps those a country uses. `minorDigits` is the number of ISO 4217, which differs from what `Intl.NumberFormat` shows for some currencies.

```ts
import { getCurrency } from "@sgx4u/locale-data-toolkit";

getCurrency("HUF")?.minorDigits;
// 2
```

<br />

<h2 id="subdivisions">🏙️ States and provinces</h2>

`getSubdivisions` gives every level of ISO 3166-2. A part of a larger part has a `parent`.

```ts
import { getSubdivisions } from "@sgx4u/locale-data-toolkit";

getSubdivisions("GB").filter((part) => part.parent === undefined).length;
// 4
```

Names are the English ones of Unicode CLDR, so a local name that differs is not found.

<br />

<h2 id="groups">🇪🇺 Groups and units</h2>

`isCountryInGroup` and `getCountryGroups` know the European Union, the European Economic Area, the eurozone, the Schengen area, SEPA, EFTA, the Gulf Cooperation Council and ASEAN, as of 23 December 2026. SEPA holds the territories the European Payments Council lists; the other groups hold states only. This is not legal or tax advice.

`getMeasurementSystem` gives the distance unit, temperature unit and paper size of a country.

<br />

<h2 id="size">📦 Size</h2>

Each table is a file of its own. A bundler keeps only those an import needs: the flag function needs none, the country functions need the countries, and only the subdivision functions load the subdivisions, which are the largest table.

<br />

<h2 id="data">🔁 Updating the data</h2>

`node scripts/write-data.mjs` in the package folder downloads the sources and writes `src/data`. Never edit those files by hand: a test compares them with the hashes the script records. The CLDR release is pinned in the script; change it there, run the script and review the diff. The other sources are read as they are on the day, so record the new date in `scripts/sources.json`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
