<div align="center">
<h1 align="center">⚙️ @sgx4u/contrast-toolkit ⚙️</h1>

<h3 align="center">Measures the WCAG 2.2 contrast of two colors, checks it against the AA and AAA thresholds, finds a color that passes, and rates whole palettes.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/contrast-toolkit` is 9 functions for checking that a color is readable on another: measure the luminance of a color, measure the WCAG 2.2 contrast ratio of a foreground on a background, check the ratio against a threshold, list the contrast of every pair in two color lists, find the lowest contrast of text over a gradient, find the nearest foreground that passes, build shades of a color at given contrast ratios, and choose the most readable of several colors for a background. Every function is a named export of one entry point, so a bundler keeps only the ones you import. Its one dependency is [`@sgx4u/color-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/color#readme), which reads the colors. Writing, blending and comparing colors, and color blindness, are there too.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/contrast-toolkit       # pnpm
npm install @sgx4u/contrast-toolkit    # npm
yarn add @sgx4u/contrast-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    createContrastScale,
    getContrastGrid,
    getContrastRatio,
    getGradientContrast,
    getMostReadableColor,
    getNearestPassingColor,
    getWcagContrastLevel,
    meetsWcagContrast,
} from "@sgx4u/contrast-toolkit";

getContrastRatio({ foreground: "black", background: "white" });
// 21

meetsWcagContrast({ foreground: "red", background: "white" });
// false
meetsWcagContrast({
    foreground: "red",
    background: "white",
    usage: "large-text",
});
// true

getWcagContrastLevel({ foreground: "#595959", background: "#fff" });
// "AAA"

getNearestPassingColor({ foreground: "red", background: "white" });
// "#ee0000"

getContrastGrid({
    foregrounds: ["#767676", "#595959"],
    backgrounds: ["#ffffff"],
});
// [{ foreground: "#767676", background: "#ffffff", ratio: 4.54..., level: "AA" }, ...]

getMostReadableColor({ background: "#1e3a8a" });
// "#ffffff"
getMostReadableColor({
    background: "white",
    candidates: ["#94a3b8", "#475569", "#e2e8f0"],
});
// "#475569"

createContrastScale({
    color: "#336699",
    background: "white",
    ratios: [3, 4.5, 7],
});
// ["#6499cf", "#477aae", "#285b8e"]

getGradientContrast({
    foreground: "#777777",
    stops: ["#000000", "#ffffff"],
});
// { ratio: 1, stop: 0, fraction: 0.466... }
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated.** No function changes an input.
- **The types are the contract.** A function takes what its types say and returns the plain result. It does not check a typed argument at run time, and no function throws.
- **Argument shape.** `getRelativeLuminance` takes the bare color. `createContrastScale` takes `color`, `background` and `ratios`. `getMostReadableColor` takes one flat object with `background` and `candidates`. `getContrastGrid` takes one flat object with `foregrounds`, `backgrounds` and `usage`. `getGradientContrast` takes `foreground` and `stops`. The other functions take one flat object with `foreground`, `background` and their options.
- **Colors.** A color is a CSS string or an object `{ red, green, blue, alpha? }` with channels from 0 to 255 and an alpha from 0 to 1. A string is read by `parseColor` of `@sgx4u/color-toolkit`: `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`, `oklab()`, the 148 CSS color names and `transparent`. Other notations are not read: `hwb()`, `lab()`, `lch()`, `color()`, `currentcolor`, system colors and the keyword `none`.
- **No answer is `undefined`.** A string that is not a color gives `undefined` from every function, and one candidate of `getMostReadableColor`, one color of `getContrastGrid` or one stop of `getGradientContrast` that is not a color does the same. A background that is not fully opaque gives `undefined` too, because what shows through it is unknown; `blendColors` of `@sgx4u/color-toolkit` over the solid color below it gives a background that works. `meetsWcagContrast` gives `undefined` then, not `false`. A gradient stop that is not fully opaque gives `undefined` as well.
- **See-through foreground.** A foreground with an alpha below 1 is first blended over the background, and the blended color is the one measured.
- **Colors outside sRGB.** WCAG contrast is defined on sRGB. An `oklch()` or `oklab()` color outside the sRGB range has each channel clipped to 0 or 255, which is what a browser shows on an sRGB screen.
- **Nothing is rounded.** Channels, luminance and the contrast ratio are not rounded, so a ratio of 4.499 fails a threshold of 4.5. `getNearestPassingColor` and `createContrastScale` round to the 8-bit channels of their `#rrggbb` results, and those results themselves pass.
- **Gradients.** `getGradientContrast` interpolates in sRGB, in a straight line between neighbouring stops, which is the CSS default. Stop positions are not needed for the lowest contrast.
- **Thresholds.** `level` is `"AA"` unless given, and `usage` is `"normal-text"`. Large text is at least 18pt, or at least 14pt and bold; the caller says which usage applies. Non-text contrast has no AAA criterion in WCAG 2.2, so `AAA` uses 3 there, and a non-text pair that reaches 3 is rated `"AAA"`.

| Usage         | AA  | AAA |
| ------------- | --- | --- |
| `normal-text` | 4.5 | 7   |
| `large-text`  | 3   | 4.5 |
| `non-text`    | 3   | 3   |

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/FUNCTIONS.md) lists all 9 in one table; `pnpm functions` writes it and these lines.

<h3 id="colors">Colors</h3>

Measure how bright a color is.

- [`getRelativeLuminance`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-relative-luminance/get-relative-luminance.ts) — Returns the WCAG 2.2 relative luminance of a color.

<h3 id="contrast">Contrast</h3>

Measure a foreground on a background, and rate WCAG 2.2 contrast.

- [`getContrastRatio`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-contrast-ratio/get-contrast-ratio.ts) — Returns the WCAG 2.2 contrast ratio of a foreground color on a background color.
- [`meetsWcagContrast`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/meets-wcag-contrast/meets-wcag-contrast.ts) — Tells whether two colors have enough contrast for a WCAG 2.2 level and usage.
- [`getWcagContrastLevel`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-wcag-contrast-level/get-wcag-contrast-level.ts) — Gives the strongest WCAG 2.2 level the contrast of two colors meets for a usage.
- [`getContrastGrid`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-contrast-grid/get-contrast-grid.ts) — Lists the WCAG 2.2 contrast of every foreground on every background.
- [`getGradientContrast`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-gradient-contrast/get-gradient-contrast.ts) — Returns the lowest WCAG 2.2 contrast of a text color over a gradient.

<h3 id="fixes">Fixes</h3>

Turn a failing foreground into one that passes, build a ramp of shades at given contrast ratios, or choose the most readable of several colors.

- [`getMostReadableColor`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-most-readable-color/get-most-readable-color.ts) — Returns the candidate color with the highest WCAG 2.2 contrast on a background.
- [`getNearestPassingColor`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-nearest-passing-color/get-nearest-passing-color.ts) — Returns the color nearest to a foreground whose contrast on a background meets a WCAG 2.2 threshold.
- [`createContrastScale`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/create-contrast-scale/create-contrast-scale.ts) — Returns shades of a color that reach given WCAG 2.2 contrast ratios on a background.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins. The package uses arithmetic and `Math` only.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
