<div align="center">
<h1 align="center">⚙️ @sgx4u/color-toolkit ⚙️</h1>

<h3 align="center">Reads and writes CSS colors, blends them, measures their CIEDE2000 difference, and simulates color blindness.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/color-toolkit` is 6 functions for CSS colors: read one, write one in another notation, blend a see-through color, measure how different two colors are, see a color as a color-blind person does, and find the colors of a palette that are easy to confuse. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/color-toolkit       # pnpm
npm install @sgx4u/color-toolkit    # npm
yarn add @sgx4u/color-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    blendColors,
    findConfusableColors,
    formatColor,
    getColorDifference,
    parseColor,
} from "@sgx4u/color-toolkit";

parseColor("rgb(0 0 255 / 50%)");
// { red: 0, green: 0, blue: 255, alpha: 0.5 }

formatColor({ color: "#336699", format: "oklch" });
// "oklch(0.49931 0.09866 250.43305)"

blendColors({ foreground: "rgb(0 0 0 / 50%)", background: "white" });
// { red: 127.5, green: 127.5, blue: 127.5, alpha: 1 }

getColorDifference({ first: "black", second: "white" });
// 100.00000386666865

findConfusableColors({
    colors: ["#ff0000", "#0000ff", "#fe0000"],
    visions: ["normal"],
});
// [
//     {
//         first: "#ff0000",
//         second: "#fe0000",
//         firstIndex: 0,
//         secondIndex: 2,
//         vision: "normal",
//         difference: 0.20785207644382367,
//     },
// ]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **A color is text or an object.** A CSS string, or `{ red, green, blue, alpha? }` with channels from 0 to 255 and an alpha from 0 to 1. The result of one function is a color for the next.
- **Notations.** Hex, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`, `oklab()`, the 148 names and `transparent`. `hwb()`, `lab()`, `lch()`, `color()`, `currentcolor`, system colors and `none` are not read.
- **No answer is `undefined`.** A string that is not a color gives `undefined`, and so does a background that is not fully opaque.
- **Nothing is rounded.** Only `formatColor` rounds, to the 8-bit channels of its text.
- **Outside sRGB.** `oklch()` and `oklab()` can name a color a screen cannot show in sRGB. Each channel is clipped to 0 or 255.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/FUNCTIONS.md) lists all 6 in one table; `pnpm functions` writes it and these lines.

<h3 id="read-and-write">Read and write</h3>

Turn a CSS color into channels and back, and make a see-through color solid.

- [`parseColor`](https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/src/parse-color/parse-color.ts) — Parses a CSS color into sRGB channels from 0 to 255 and an alpha from 0 to 1.
- [`formatColor`](https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/src/format-color/format-color.ts) — Writes a color as CSS text.
- [`blendColors`](https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/src/blend-colors/blend-colors.ts) — Returns the solid color that a see-through color shows as over a background.

<h3 id="compare">Compare</h3>

Measure how far colors are apart, also for color-blind eyes.

- [`getColorDifference`](https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/src/get-color-difference/get-color-difference.ts) — Returns the CIEDE2000 difference of two colors.
- [`simulateColorBlindness`](https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/src/simulate-color-blindness/simulate-color-blindness.ts) — Returns a color as seen with protanopia, deuteranopia, tritanopia or achromatopsia.
- [`findConfusableColors`](https://github.com/sgx4u/toolkit/blob/release/color-toolkit/v1/packages/color/src/find-confusable-colors/find-confusable-colors.ts) — Lists the pairs of a palette whose CIEDE2000 difference is under a threshold, for normal vision and for simulated color blindness.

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
