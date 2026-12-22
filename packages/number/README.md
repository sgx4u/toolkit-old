<div align="center">
<h1 align="center">⚙️ @sgx4u/number-toolkit ⚙️</h1>

<h3 align="center">Reads numbers from text in any locale, converts Roman numerals, and splits a total by weights.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/number-toolkit` is 5 functions for numbers as people write and share them: read one in the format of a locale, find the numbers of a text, convert Roman numerals, and split a total by weights with no unit lost. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/number-toolkit       # pnpm
npm install @sgx4u/number-toolkit    # npm
yarn add @sgx4u/number-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    allocateByWeights,
    extractNumbers,
    fromRomanNumeral,
    parseLocaleNumber,
    toRomanNumeral,
} from "@sgx4u/number-toolkit";

parseLocaleNumber({ text: "1.234,56", locale: "de" });
// 1234.56

extractNumbers("paid 1,234.5 and -2e3");
// [1234.5, -2000]

toRomanNumeral(1994);
// "MCMXCIV"

fromRomanNumeral("IV");
// 4

allocateByWeights({ total: 100, weights: [1, 1, 1] });
// [34, 33, 33]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated.** No function changes its input, and every list or object it makes is a separate one.
- **Few things throw.** `allocateByWeights` throws a `RangeError` for a total that is not a safe integer, and for weights that are negative or cannot share the total. Nothing else throws.
- **No answer is `undefined`.** Text that is not a number in the locale, or not a standard Roman numeral, gives `undefined`.
- **A locale decides the signs.** `parseLocaleNumber` takes digits and separators from `Intl`. `extractNumbers` has no locale: the comma groups digits and the dot is the decimal sign.
- **Money is whole units.** `allocateByWeights` works on integers. Pass cents, not euros.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/FUNCTIONS.md) lists all 5 in one table; `pnpm functions` writes it and these lines.

<h3 id="read">Read</h3>

Get numbers out of text.

- [`parseLocaleNumber`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-locale-number/parse-locale-number.ts) — Reads a number written for `locale`.
- [`extractNumbers`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/extract-numbers/extract-numbers.ts) — Finds numbers written in the text.

<h3 id="roman-numerals">Roman numerals</h3>

Convert from and to Roman numerals, 1 to 3999.

- [`toRomanNumeral`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/to-roman-numeral/to-roman-numeral.ts) — Writes an integer from 1 to 3999 as a Roman numeral.
- [`fromRomanNumeral`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/from-roman-numeral/from-roman-numeral.ts) — Reads a standard Roman numeral as an integer from 1 to 3999.

<h3 id="share">Share</h3>

Split a total into whole parts.

- [`allocateByWeights`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/allocate-by-weights/allocate-by-weights.ts) — Splits an integer total into integers, one per weight, that add up to the total exactly.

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
