<div align="center">
<h1 align="center">🎨 What @sgx4u/color-toolkit Is 🎨</h1>

<h3 align="center">Reads, converts, adjusts and mixes CSS colors, makes scales and palettes, finds the main colors of an image, and compares colors, also for color-blind eyes.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/color-toolkit` is a set of 23 functions that read, write, convert, change, mix and compare CSS colors, and make palettes. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Read any common CSS color into numbers
- Convert between hex, `rgb()`, `hsl()` and `oklch()`
- Lighten, darken, mute or turn the hue of a brand color
- Make shades, gradient scales, related hues and chart colors
- Read a value's color off a heat map scale
- Name a color, and find the main colors of an image
- Keep a wide `oklch()` color inside sRGB
- Find the solid color of a see-through layer
- Measure how different two colors look
- See a color as a color-blind person does
- Find chart colors that people can mix up

The [Functions section of the package README](../../../packages/color/README.md#functions) lists every function.

<br />

<h2 id="leaves-out">🚧 What it leaves out</h2>

- The contrast of text on a background: [`@sgx4u/contrast-toolkit`](../contrast/README.md) does that.
- Wide-gamut output, such as `color(display-p3 …)`, and reading `hwb()`, `lab()` and `lch()`.
- One-line helpers: for gray use `desaturate` with an amount of 1, and for complementary or triadic hues use `getHarmonyColors`.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
