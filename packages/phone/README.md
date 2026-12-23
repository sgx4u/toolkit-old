<div align="center">
<h1 align="center">⚙️ @sgx4u/phone-toolkit ⚙️</h1>

<h3 align="center">Checks, splits, formats and finds phone numbers of 245 countries and regions.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/phone-toolkit` is 6 functions for telephone numbers: check one against the numbering plan of its country, read its country and line type, write it in a standard form, group it while it is typed, find numbers in a text, and list the countries the package knows. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/phone-toolkit       # pnpm
npm install @sgx4u/phone-toolkit    # npm
yarn add @sgx4u/phone-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    findPhoneNumbers,
    formatPartialPhoneNumber,
    formatPhoneNumber,
    isPhoneNumber,
    listPhoneNumberCountries,
    parsePhoneNumber,
} from "@sgx4u/phone-toolkit";

isPhoneNumber({ text: "2015550123", country: "US" });
// true

isPhoneNumber("+1 201 555 0123");
// true

formatPhoneNumber({ text: "020 7946 0958", country: "GB", format: "e164" });
// "+442079460958"

parsePhoneNumber("+44 7400 123456")?.type;
// "mobile"

formatPartialPhoneNumber({ text: "201555", country: "US" });
// "(201) 555"

findPhoneNumbers({ text: "Desk: (201) 555-0123", countries: ["US"] });
// [{ text: "(201) 555-0123", e164: "+12015550123", start: 6, end: 20 }]

listPhoneNumberCountries().length;
// 245
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **Say the country.** A national number needs `country`, an ISO 3166-1 alpha-2 code. Without it only the `+` form is read.
- **Pasted numbers are read.** No-break spaces, dashes, direction marks, full-width characters and the digits of other scripts count as their plain forms.
- **Store E.164.** Keep `+442079460958` in a database, and format it for people when you show it.
- **Valid is not in use.** A number that fits the plan can still be nobody's. Send a code to be sure.
- **The plans are data.** `isPhoneNumber` brings about 28 kB (compressed) of plans, and `formatPhoneNumber` and `formatPartialPhoneNumber` the format rules as well.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/FUNCTIONS.md) lists all 6 in one table; `pnpm functions` writes it and these lines.

<h3 id="telephone-numbers">Telephone numbers</h3>

Check, read, write, find and list.

- [`isPhoneNumber`](https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/src/is-phone-number/is-phone-number.ts) — Reports whether text is a telephone number in a country's numbering plan.
- [`parsePhoneNumber`](https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/src/parse-phone-number/parse-phone-number.ts) — Splits a telephone number into its country, calling code, national number and line type.
- [`formatPhoneNumber`](https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/src/format-phone-number/format-phone-number.ts) — Writes a telephone number in E.164, international or national form.
- [`formatPartialPhoneNumber`](https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/src/format-partial-phone-number/format-partial-phone-number.ts) — Groups a telephone number while it is being typed.
- [`findPhoneNumbers`](https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/src/find-phone-numbers/find-phone-numbers.ts) — Finds the telephone numbers in a text, such as a message or a signature.
- [`listPhoneNumberCountries`](https://github.com/sgx4u/toolkit/blob/release/phone-toolkit/v1/packages/phone/src/list-phone-number-countries/list-phone-number-countries.ts) — Lists the countries `isPhoneNumber` knows.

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
