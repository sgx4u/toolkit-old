<div align="center">
<h1 align="center">🎨 What @sgx4u/contrast-toolkit Is 🎨</h1>

<h3 align="center">Checks that text and interface parts are readable, with WCAG 2.2 contrast, color difference, and the color strings you already have.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

Text is hard to read when it is too close in brightness to the color behind it. WCAG 2.2 gives a number for this, the contrast ratio, and a minimum for each use. `@sgx4u/contrast-toolkit` is a set of 15 functions that read a color, write a color as CSS text, measure the contrast ratio of a foreground on a background, check it against a minimum, list the contrast of every pair in two color lists, find a color that passes when your pair does not, build shades of a color at given contrast ratios, choose the most readable of several colors for a background, simulate a color as a color blindness sees it, measure how different two colors are, list palette pairs that look alike, find the lowest contrast of text over a gradient, and blend a see-through surface into a solid color. It reads the color strings a project already has in its stylesheets, including the `oklch()` colors that Tailwind CSS v4 writes. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="functions">🧩 The fifteen functions</h2>

- `parseColor` — reads a CSS color string into red, green and blue from 0 to 255, and an alpha.
- `formatColor` — writes a color as CSS text in hex, `rgb()`, `hsl()` or `oklch()`.
- `blendColors` — gives the solid color a see-through color shows as over another.
- `getRelativeLuminance` — tells how bright a color is, from 0 (black) to 1 (white).
- `getContrastRatio` — gives the contrast ratio of a foreground on a background, from 1 to 21.
- `meetsWcagContrast` — says `true` or `false` for one level and usage, or `undefined` when the pair has no ratio.
- `getWcagContrastLevel` — names the strongest level a pair reaches: `"AAA"`, `"AA"` or `"fail"`.
- `getContrastGrid` — lists every foreground on every background, with the WCAG ratio and level of each pair.
- `getGradientContrast` — gives the lowest WCAG contrast of text over a gradient, and where it happens.
- `getNearestPassingColor` — gives the color closest to your foreground that passes.
- `createContrastScale` — gives shades of a color that reach the contrast ratios you name on a background.
- `getMostReadableColor` — gives the color with the most contrast on a background, from the colors you offer. Without a list it chooses black or white.
- `simulateColorBlindness` — gives a color as protanopia, deuteranopia, tritanopia or achromatopsia sees it.
- `getColorDifference` — gives the CIEDE2000 difference of two colors.
- `findConfusableColors` — lists palette pairs whose CIEDE2000 difference is under a threshold, for normal vision and for simulated color blindness.

Each function has its own line in the [Functions section of the package README](../../../packages/contrast/README.md#functions).

<br />

<h2 id="example">🔬 A small example</h2>

Is red text readable on white?

```ts
import {
    getContrastRatio,
    getMostReadableColor,
    getNearestPassingColor,
    meetsWcagContrast,
} from "@sgx4u/contrast-toolkit";

getContrastRatio({ foreground: "red", background: "white" });
// 3.9984767707539985

meetsWcagContrast({ foreground: "red", background: "white" });
// false

meetsWcagContrast({
    foreground: "red",
    background: "white",
    usage: "large-text",
});
// true

getNearestPassingColor({ foreground: "red", background: "white" });
// "#ee0000"

getMostReadableColor({ background: "#1e3a8a" });
// "#ffffff"
```

The ratio is a little under 4.5, so normal text fails. Large text only needs 3, so it passes. And `#ee0000` is the red closest to yours that passes for normal text. On a dark blue background, white is the more readable text color.

A color can also be a Tailwind CSS v4 color, or an object of channels:

```ts
getContrastRatio({
    foreground: "oklch(0.7 0.15 250)",
    background: { red: 255, green: 255, blue: 255 },
});
// 2.661572202271357
```

<br />

<h2 id="not-included">🚧 What it does not do</h2>

- **APCA.** Its licence limits how a caller may use an implementation, so this MIT package measures WCAG 2.2 contrast only. See [contrast D-005](../../brain/modules/contrast/README.md#d-005).
- **Other notations.** `hwb()`, `lab()`, `lch()`, `color()`, `currentcolor`, system colors and the keyword `none` are not read. The result is `undefined`.
- **Font size.** It does not look at your text to decide what large text is. You say which usage applies. See [Thresholds](./02-how-it-works.md#thresholds).
- **See-through backgrounds.** A background that is not fully opaque has no answer, because what shows through it is unknown. Blend it over the solid color below it with `blendColors`, and measure on the result.
- **Gamut mapping.** A color outside sRGB is clipped, not mapped into the range. See [Colors outside sRGB](./02-how-it-works.md#gamut).

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

It is on npm as [`@sgx4u/contrast-toolkit`](https://www.npmjs.com/package/@sgx4u/contrast-toolkit). What each version changed is in the package's [changelog](../../../packages/contrast/CHANGELOG.md).

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
