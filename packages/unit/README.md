<div align="center">
<h1 align="center">⚙️ @sgx4u/unit-toolkit ⚙️</h1>

<h3 align="center">Converts units of measure and splits one measure into several units, such as feet and inches.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/unit-toolkit/v1/packages/unit/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/unit-toolkit` is 2 functions for the measures an app shows: `convertUnit` turns a measure into another unit, and `splitUnit` writes it in several units, such as 182.6 cm as 5 ft 11.9 in. Where `Intl.NumberFormat` has an identifier for a unit, the name is that identifier, so a result can go straight into it; `Intl` throws for the other names. Every function is a named export of one entry point, so a bundler keeps only the ones you import. Its one dependency is `@sgx4u/number-toolkit`, for decimal arithmetic.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/unit-toolkit       # pnpm
npm install @sgx4u/unit-toolkit    # npm
yarn add @sgx4u/unit-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { convertUnit, splitUnit } from "@sgx4u/unit-toolkit";

convertUnit({ value: 36.6, from: "celsius", to: "fahrenheit" });
// 97.88

convertUnit({ value: 5, from: "mile", to: "kilometer" });
// 8.04672

splitUnit({ value: 80, from: "kilogram", into: ["stone", "pound"] });
// [{ unit: "stone", value: 12 }, { unit: "pound", value: 8 }]

// Intl knows these units, so each part goes straight into it.
const parts = splitUnit({
    value: 182.6,
    from: "centimeter",
    into: ["foot", "inch"],
    fractionDigits: 1,
});
parts
    ?.map(({ unit, value }) =>
        new Intl.NumberFormat("en", { style: "unit", unit }).format(value),
    )
    .join(" ");
// "5 ft 11.9 in"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Unit names.** The name is the one `Intl` uses where it has one (`"kilometer"`, `"mile-per-hour"`, `"fahrenheit"`), and one in the same style otherwise (`"square-meter"`, `"kelvin"`). `Intl.NumberFormat` throws a `RangeError` for a name it does not know.
- **US and imperial volumes.** `"gallon"` and `"fluid-ounce"` are the US measures, as in `Intl`. Other US volumes end in `-us` and every imperial one in `-imperial`. For fuel, `"mile-per-gallon"` uses the US gallon.
- **One kind at a time.** The types refuse a conversion between two kinds of measure. At run time it gives `undefined`.
- **No answer is `undefined`.** A value that is not finite or too large, two kinds of measure, or a division by 0 gives `undefined`. No function throws or changes its input.
- **Split units divide evenly.** Each larger unit of `into` is a whole number, 2 or more, of the next smaller one, as a foot is 12 inches. Otherwise the parts could not add up, so `splitUnit` gives `undefined`, for meter with foot as for two units of the same size.
- **Results are not rounded** by `convertUnit`. `splitUnit` rounds the smallest unit, to whole numbers unless you set `fractionDigits`.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **Left out.** Money, time zones, calendar durations, data sizes (`formatBytes` and `parseBytes` of `@sgx4u/number-toolkit`), and units you define yourself.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/unit-toolkit/v1/packages/unit/FUNCTIONS.md) lists all 2 in one table; `pnpm functions` writes it and these lines.

- [`convertUnit`](https://github.com/sgx4u/toolkit/blob/release/unit-toolkit/v1/packages/unit/src/convert-unit/convert-unit.ts) — Converts a measure from one unit to another, such as miles to kilometers or Celsius to Fahrenheit.
- [`splitUnit`](https://github.com/sgx4u/toolkit/blob/release/unit-toolkit/v1/packages/unit/src/split-unit/split-unit.ts) — Writes one measure in several units, such as 182.6 cm as 5 ft 11.9 in.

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
