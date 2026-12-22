<div align="center">
<h1 align="center">⚙️ @sgx4u/contrast-toolkit ⚙️</h1>

<h3 align="center">Reads and writes CSS colors, measures WCAG 2.2 and APCA contrast, checks contrast thresholds, simulates color blindness, and compares a palette.</h3>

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

`@sgx4u/contrast-toolkit` is 17 functions for checking that colors work together: read a CSS color, write a color as CSS text, measure its luminance, measure the WCAG 2.2 contrast ratio of a foreground on a background, measure the APCA lightness contrast of the same pair, check the ratio or the Lc against a threshold, list the contrast of every pair in two color lists, find the nearest foreground that passes, build shades of a color at given contrast ratios, choose the most readable of several colors for a background, simulate a color as a color blindness sees it, measure the CIEDE2000 difference of two colors, list palette pairs that a vision type confuses, and find the lowest contrast of text over a gradient. Colors are CSS strings, including the `oklch()` colors Tailwind CSS v4 writes, or channel numbers. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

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
    blendColors,
    createContrastScale,
    findConfusableColors,
    formatColor,
    getApcaContrast,
    getColorDifference,
    getContrastGrid,
    getContrastRatio,
    getGradientContrast,
    getMostReadableColor,
    getNearestPassingColor,
    getWcagContrastLevel,
    meetsApcaContrast,
    meetsWcagContrast,
    parseColor,
    simulateColorBlindness,
} from "@sgx4u/contrast-toolkit";

getContrastRatio({ foreground: "black", background: "white" });
// 21

getApcaContrast({ foreground: "#888", background: "#fff" });
// 63.056469930209424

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

parseColor("rgb(0 0 255 / 50%)");
// { red: 0, green: 0, blue: 255, alpha: 0.5 }

formatColor({ color: "#336699", format: "oklch" });
// "oklch(0.49931 0.09866 250.43305)"

createContrastScale({
    color: "#336699",
    background: "white",
    ratios: [3, 4.5, 7],
});
// ["#6499cf", "#477aae", "#285b8e"]

blendColors({ foreground: "rgb(0 0 0 / 50%)", background: "white" });
// { red: 127.5, green: 127.5, blue: 127.5, alpha: 1 }

meetsApcaContrast({ foreground: "#888", background: "#fff" });
// false

simulateColorBlindness({ color: "#ff0000", vision: "protanopia" });
// { red: 108.78..., green: 95.02..., blue: 0, alpha: 1 }

getColorDifference({ first: "red", second: "blue" });
// 52.88...

findConfusableColors({
    colors: ["#ff0000", "#fe0000", "#0000ff"],
    visions: ["normal"],
});
// [{ first: "#ff0000", second: "#fe0000", firstIndex: 0, secondIndex: 1, ... }]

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
- **Argument shape.** `parseColor` and `getRelativeLuminance` take the bare color. `formatColor` takes `color` and `format`. `createContrastScale` takes `color`, `background` and `ratios`. `getMostReadableColor` takes one flat object with `background` and `candidates`. `getContrastGrid` takes one flat object with `foregrounds`, `backgrounds` and `usage`. `simulateColorBlindness` takes `color`, `vision` and `severity`. `getColorDifference` takes `first` and `second`. `findConfusableColors` takes `colors`, `threshold` and `visions`. `getGradientContrast` takes `foreground` and `stops`. The other functions take one flat object with `foreground`, `background` and their options.
- **Colors.** A color is a CSS string or an object `{ red, green, blue, alpha? }` with channels from 0 to 255 and an alpha from 0 to 1. A string is read by `parseColor`: `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `oklch()`, `oklab()`, the 148 CSS color names and `transparent`. Other notations are not read: `hwb()`, `lab()`, `lch()`, `color()`, `currentcolor`, system colors and the keyword `none`.
- **No answer is `undefined`.** A string that is not a color gives `undefined` from every function, and one candidate of `getMostReadableColor`, one color of `getContrastGrid`, one color of `findConfusableColors` or one stop of `getGradientContrast` that is not a color does the same. A background that is not fully opaque gives `undefined` too, because what shows through it is unknown; `blendColors` over the solid color below it gives a background that works. `meetsWcagContrast` and `meetsApcaContrast` give `undefined` then, not `false`. A gradient stop that is not fully opaque gives `undefined` as well.
- **See-through foreground.** A foreground with an alpha below 1 is first blended over the background, and the blended color is the one measured.
- **Colors outside sRGB.** WCAG contrast is defined on sRGB. An `oklch()` or `oklab()` color outside the sRGB range has each channel clipped to 0 or 255, which is what a browser shows on an sRGB screen.
- **Nothing is rounded.** Channels, luminance, the contrast ratio, the APCA lightness contrast and the CIEDE2000 difference are not rounded, so a ratio of 4.499 fails a threshold of 4.5. `getNearestPassingColor` and `createContrastScale` round to the 8-bit channels of their `#rrggbb` results, and those results themselves pass. `formatColor` rounds to 8-bit channels so `parseColor` reads the same color back.
- **APCA.** `getApcaContrast` is a candidate method. It is not part of WCAG 2.2 and it is not a conformance test. The order of the two colors matters: the result is positive for dark text on a light background and negative for light text on a dark background. `meetsApcaContrast` compares the absolute Lc with a Bronze Simple level or a plain number; `getApcaContrast` itself still gives no pass or fail.
- **Color difference.** `getColorDifference` is CIEDE2000 of two sRGB colors under D65. Alpha plays no part. A see-through color is compared as its channels, not as it would look on a background.
- **Color blindness.** `simulateColorBlindness` uses the Machado, Oliveira and Fernandes 2009 matrices in linear RGB for protanopia, deuteranopia and tritanopia, and a gray of the same WCAG luminance for achromatopsia. Severity 0 is the color as given; 1 is the full deficiency. A severity between two published Machado steps uses the linear blend of those two matrices.
- **Gradients.** `getGradientContrast` interpolates in sRGB, in a straight line between neighbouring stops, which is the CSS default. Stop positions are not needed for the lowest contrast.
- **Thresholds.** `level` is `"AA"` unless given, and `usage` is `"normal-text"`. Large text is at least 18pt, or at least 14pt and bold; the caller says which usage applies. Non-text contrast has no AAA criterion in WCAG 2.2, so `AAA` uses 3 there, and a non-text pair that reaches 3 is rated `"AAA"`.

| Usage         | AA  | AAA |
| ------------- | --- | --- |
| `normal-text` | 4.5 | 7   |
| `large-text`  | 3   | 4.5 |
| `non-text`    | 3   | 3   |

`meetsApcaContrast` uses `"body-text"` unless given. A plain `threshold` replaces the named use.

| Usage                 | Lc  |
| --------------------- | --- |
| `body-text-preferred` | 90  |
| `body-text`           | 75  |
| `content-text`        | 60  |
| `large-text`          | 45  |
| `spot-text`           | 30  |
| `non-text`            | 15  |

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/FUNCTIONS.md) lists all 17 in one table; `pnpm functions` writes it and these lines.

<h3 id="colors">Colors</h3>

Read a color, write a color, blend one over another, and measure how bright it is.

- [`parseColor`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/parse-color/parse-color.ts) — Parses a CSS color into sRGB channels from 0 to 255 and an alpha from 0 to 1.
- [`formatColor`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/format-color/format-color.ts) — Writes a color as CSS text.
- [`blendColors`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/blend-colors/blend-colors.ts) — Returns the solid color that a see-through color shows as over a background.
- [`getRelativeLuminance`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-relative-luminance/get-relative-luminance.ts) — Returns the WCAG 2.2 relative luminance of a color.
- [`simulateColorBlindness`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/simulate-color-blindness/simulate-color-blindness.ts) — Returns a color as seen with protanopia, deuteranopia, tritanopia or achromatopsia.
- [`getColorDifference`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-color-difference/get-color-difference.ts) — Returns the CIEDE2000 difference of two colors.

<h3 id="contrast">Contrast</h3>

Measure a foreground on a background, including APCA, and rate WCAG 2.2 contrast.

- [`getContrastRatio`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-contrast-ratio/get-contrast-ratio.ts) — Returns the WCAG 2.2 contrast ratio of a foreground color on a background color.
- [`getApcaContrast`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-apca-contrast/get-apca-contrast.ts) — Returns the APCA lightness contrast (Lc) of a text color on a background.
- [`meetsWcagContrast`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/meets-wcag-contrast/meets-wcag-contrast.ts) — Tells whether two colors have enough contrast for a WCAG 2.2 level and usage.
- [`meetsApcaContrast`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/meets-apca-contrast/meets-apca-contrast.ts) — Tells whether a text color on a background reaches an APCA lightness contrast.
- [`getWcagContrastLevel`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-wcag-contrast-level/get-wcag-contrast-level.ts) — Gives the strongest WCAG 2.2 level the contrast of two colors meets for a usage.
- [`getContrastGrid`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-contrast-grid/get-contrast-grid.ts) — Lists the WCAG 2.2 contrast of every foreground on every background.
- [`getGradientContrast`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/get-gradient-contrast/get-gradient-contrast.ts) — Returns the lowest WCAG 2.2 contrast of a text color over a gradient.
- [`findConfusableColors`](https://github.com/sgx4u/toolkit/blob/release/contrast-toolkit/v1/packages/contrast/src/find-confusable-colors/find-confusable-colors.ts) — Lists the pairs of a palette whose CIEDE2000 difference is under a threshold, for normal vision and for simulated color blindness.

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
