---
id: color
type: module
code: [packages/color/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Color ⚙️</h1>

<h3 align="center">Reads, converts, adjusts and mixes CSS colors, makes scales and palettes, finds the main colors of an image, and compares colors, also for color-blind eyes.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **23 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/color`](../../../project/color/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

1. `parseColor` reads a CSS color into sRGB channels and an alpha, not rounded. `formatColor` writes `"hex"`, `"rgb"`, `"hsl"` or `"oklch"` that `parseColor` reads back as the same 8-bit color.
2. `blendColors` gives the solid color a see-through color shows as over an opaque one, mixed in sRGB as a browser does.
3. `getColorDifference` is the [CIEDE2000](../../../glossary.md#color-words) difference under D65. Alpha plays no part.
4. `simulateColorBlindness` shows a color as protanopia, deuteranopia, tritanopia or achromatopsia sees it, with a severity from 0 to 1.
5. `findConfusableColors` lists the pairs of a palette whose difference is under a threshold, for each vision type.
6. `convertColor` gives the values of a color as `rgb`, `hsl`, `hsv`, `oklab` or `oklch`. `isInGamut` tells whether it fits in sRGB, and `clampToGamut` maps it in as CSS Color 4 does.
7. `lighten`, `darken`, `saturate`, `desaturate`, `rotateHue`, `setColorChannel` and `mixColors` change and mix colors, in OKLCH unless a space is chosen, and give colors inside sRGB.
8. `createColorScale`, `getColorAtPosition`, `createShades`, `getHarmonyColors` and `createCategoricalPalette` make scales and palettes.
9. `getColorName` gives the nearest CSS name, and `getDominantColors` the main colors of RGBA pixels with their share.
10. Nothing throws and nothing mutates its input.
11. One entry point, `@sgx4u/color-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** the contrast of a text on a background, which is the [`contrast`](../contrast/README.md) package's, also the choice of black or white text on a color; wide-gamut output; reading `hwb()`, `lab()`, `lch()` and `color()`.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/color/package.json      name @sgx4u/color-toolkit, one export ".", scripts
packages/color/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/color/src/data/         the color-blindness matrices and the named colors
packages/color/src/types/        the color, color space and interpolation types
packages/color/src/utils/        reading a color, the color space conversions, gamut mapping and mixing
packages/color/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/color/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/color/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- [contrast/D-003](../contrast/README.md#d-003) decides which notations `parseColor` reads. It holds here.
- A color string is data, so `parseColor` is exact about it. It reads only what CSS reads for its notations: only the five CSS whitespace characters are whitespace, a string with any character outside printable ASCII is not a color, `5.` is not a number, and a number past the JavaScript number range is not a color. A value outside its range is clamped, as a browser paints it.
- `oklch()` and `oklab()` share one reader and the matrices in `utils/oklab.util.ts`.
- `parseColor` clips `oklch()` and `oklab()` to sRGB. Functions that change or convert a color read through `utils/read-oklab.util.ts`, which takes the written OKLab values after `parseColor` has accepted the string, and map into sRGB with `utils/gamut.util.ts`.
- Gamut mapping follows CSS Color 4 and is tested against properties of its result; conversions are tested against published values.
- Protan, deutan and tritan use the Machado, Oliveira and Fernandes 2009 matrices in linear sRGB. Achromatopsia moves the color toward the gray of the same WCAG relative luminance.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<h3 id="d-001">⚖️ color/D-001 · Colors are adjusted and mixed in OKLCH</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Lighten, darken and mix need a default space. Equal HSL steps do not look equal between hues.

**Decision.** Adjusting, mixing, scales and palettes work in OKLCH and return colors inside sRGB. `mixColors`, `createColorScale` and `getColorAtPosition` take `space` to mix in `oklab` or `srgb` instead, and `setColorChannel` sets a channel of the space it is given. The other adjustments, the shades, the harmonies and the categorical palette work in OKLCH only.

**Options.**

- **OKLCH** — chosen: equal steps look equal, and the conversion is in the package.
- **HSL** — rejected: equal steps differ visibly between hues.

**Consequences.**

- `mixColors` gives another result than CSS `color-mix()` in sRGB; its JSDoc says so.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                      | Depends on | Status  |
| ------------------------------------------------------------------------- | ---------- | ------- |
| [color/T-001](./T-001-converting.md): Add conversion between color spaces | —          | ✅ done |
| [color/T-002](./T-002-adjusting-and-mixing.md): Add adjusting and mixing  | —          | ✅ done |
| [color/T-003](./T-003-palettes.md): Add palettes and color scales         | —          | ✅ done |
| [color/T-004](./T-004-names-and-lightness.md): Add color names            | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/color`](../../../project/color/README.md) that describe this module
