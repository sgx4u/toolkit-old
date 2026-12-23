<div align="center">
<h1 align="center">⚙️ @sgx4u/number-toolkit ⚙️</h1>

<h3 align="center">Decimal arithmetic, rounding and interpolation, numbers and arithmetic read from text, ranges, axis ticks, Roman numerals, and a total split by weights.</h3>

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

`@sgx4u/number-toolkit` is 52 functions for numbers: arithmetic and rounding that follow the decimals you wrote, percentages, ranges, axis ticks and interpolation, integer math, numbers, money, byte sizes and arithmetic read from text, Roman numerals, and a total split by weights with no unit lost. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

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
    addPrecise,
    allocateByWeights,
    formatBytes,
    parseCurrency,
    parseLocaleNumber,
    roundNumber,
    toRomanNumeral,
} from "@sgx4u/number-toolkit";

addPrecise({ first: 0.1, second: 0.2 });
// 0.3

roundNumber({ value: 1.005, precision: 2 });
// 1.01

parseLocaleNumber({ text: "1.234,56", locale: "de" });
// 1234.56

parseCurrency("$1,234.50");
// 1234.5

formatBytes(1_500_000);
// "1.5 MB"

toRomanNumeral(1994);
// "MCMXCIV"

allocateByWeights({ total: 100, weights: [1, 1, 1] });
// [34, 33, 33]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated.** No function changes its input, and every list or object it makes is a separate one.
- **Few things throw.** `allocateByWeights` throws a `RangeError` for a total that is not a safe integer, and for weights that are negative or cannot share the total. Nothing else throws.
- **No answer means `undefined`.** A number that is not finite, a division by zero, reversed bounds or text that cannot be read gives `undefined`. A test such as `isPrime` gives `false`.
- **Decimals as written.** The precise, rounding and percentage functions work on the decimal text of each number, so `0.1 + 0.2` is `0.3`. They still take and return ordinary numbers.
- **A locale decides the signs.** `parseLocaleNumber`, `parsePercent` and `parseCurrency` take digits and separators from `Intl`, and `"en"` is the default where the locale is optional. `parseCurrency` uses the separators the locale writes money with, which can differ from those of plain numbers. `parseCompactNumber` reads the locale's short suffixes and the English ones. `extractNumbers` has no locale: the comma groups digits and the dot is the decimal sign.
- **Digit groups are checked.** Where a locale reads groups, the last has three digits and those before it three, or two as in India, so `1,50` in `en` is `undefined` and not 150.
- **Text is never run.** `evaluateExpression` reads arithmetic only.
- **Argument shape.** A function with one required value takes it bare, or in one flat object with its options.
- **Sharing is in whole units.** `allocateByWeights` works on integers. Pass cents, not euros.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/FUNCTIONS.md) lists all 52 in one table; `pnpm functions` writes it and these lines.

<h3 id="arithmetic">Arithmetic and rounding</h3>

Work in the decimals the numbers are written as.

- [`addPrecise`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/add-precise/add-precise.ts) — Adds two numbers as the decimals they are written as.
- [`subtractPrecise`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/subtract-precise/subtract-precise.ts) — Subtracts one number from another as the decimals they are written as.
- [`multiplyPrecise`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/multiply-precise/multiply-precise.ts) — Multiplies two numbers as the decimals they are written as.
- [`dividePrecise`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/divide-precise/divide-precise.ts) — Divides one number by another as the decimals they are written as.
- [`roundNumber`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/round-number/round-number.ts) — Rounds a number to decimal places, as its decimal text reads.
- [`roundToIncrement`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/round-to-increment/round-to-increment.ts) — Rounds a number to a multiple of a step, in decimal.
- [`areAlmostEqual`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/are-almost-equal/are-almost-equal.ts) — Tells whether two numbers are equal within a small tolerance.

<h3 id="percentages">Percentages</h3>

Take, add and compare percentages.

- [`applyPercentage`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/apply-percentage/apply-percentage.ts) — Returns a percentage of a number, in decimal.
- [`increaseByPercentage`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/increase-by-percentage/increase-by-percentage.ts) — Adds a percentage of a number to it, in decimal.
- [`decreaseByPercentage`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/decrease-by-percentage/decrease-by-percentage.ts) — Takes a percentage of a number off it, in decimal.
- [`getPercentage`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-percentage/get-percentage.ts) — Returns what percentage one number is of another.
- [`getPercentageChange`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-percentage-change/get-percentage-change.ts) — Returns the change from one number to another as a percentage.

<h3 id="ranges">Ranges and interpolation</h3>

Keep a number in a range, move it between ranges, join ranges, mark an axis and blend.

- [`clamp`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/clamp/clamp.ts) — Keeps a number between two bounds.
- [`wrapNumber`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/wrap-number/wrap-number.ts) — Wraps a number around a range, as an angle wraps around 360.
- [`isInRange`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/is-in-range/is-in-range.ts) — Tells whether a number lies between two bounds.
- [`mergeRanges`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/merge-ranges/merge-ranges.ts) — Sorts ranges of numbers and joins those that overlap or touch.
- [`getNiceTicks`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-nice-ticks/get-nice-ticks.ts) — Returns round, evenly spaced values that cover a range, for an axis.
- [`remapRange`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/remap-range/remap-range.ts) — Moves a number from one range to the same place in another.
- [`interpolateLinear`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/interpolate-linear/interpolate-linear.ts) — Returns the value a given part of the way from `start` to `end`.
- [`interpolateInverse`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/interpolate-inverse/interpolate-inverse.ts) — Returns where a value sits between `start` and `end`, as an amount.
- [`interpolateAngle`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/interpolate-angle/interpolate-angle.ts) — Turns from one angle towards another the short way round.
- [`interpolateSmoothstep`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/interpolate-smoothstep/interpolate-smoothstep.ts) — Blends from `start` to `end` with a soft start and stop.
- [`interpolateSmootherstep`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/interpolate-smootherstep/interpolate-smootherstep.ts) — Blends from `start` to `end` with a very soft start and stop.
- [`interpolateAlongValues`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/interpolate-along-values/interpolate-along-values.ts) — Blends along a list of values, such as the stops of an animation.
- [`damp`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/damp/damp.ts) — Moves a value towards a target by exponential smoothing, at any frame rate.

<h3 id="integers">Integers, fractions and angles</h3>

Parity, primes, divisors, powers of two, bases and units.

- [`isEven`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/is-even/is-even.ts) — Tells whether a number is an even integer.
- [`isOdd`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/is-odd/is-odd.ts) — Tells whether a number is an odd integer.
- [`isMultipleOf`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/is-multiple-of/is-multiple-of.ts) — Tells whether a number is a whole multiple of another.
- [`isPrime`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/is-prime/is-prime.ts) — Tells whether a number is a prime.
- [`isPowerOfTwo`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/is-power-of-two/is-power-of-two.ts) — Tells whether a number is 1, 2, 4, 8 and so on.
- [`getNextPowerOfTwo`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-next-power-of-two/get-next-power-of-two.ts) — Returns the smallest power of two that is at least a number.
- [`getGreatestCommonDivisor`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-greatest-common-divisor/get-greatest-common-divisor.ts) — Returns the greatest common divisor of a list of integers.
- [`getLeastCommonMultiple`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-least-common-multiple/get-least-common-multiple.ts) — Returns the least common multiple of a list of integers.
- [`toFraction`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/to-fraction/to-fraction.ts) — Writes a number as the closest fraction with a limited denominator.
- [`toDegrees`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/to-degrees/to-degrees.ts) — Converts an angle from radians to degrees.
- [`toRadians`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/to-radians/to-radians.ts) — Converts an angle from degrees to radians.
- [`fromBase`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/from-base/from-base.ts) — Reads an integer written in a base from 2 to 36.

<h3 id="read">Read and write</h3>

Get numbers, ranges and sums out of text, and the signs a locale writes numbers with.

- [`parseNumber`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-number/parse-number.ts) — Reads a plain decimal number from text.
- [`parseLocaleNumber`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-locale-number/parse-locale-number.ts) — Reads a number written for `locale`.
- [`parsePercent`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-percent/parse-percent.ts) — Reads a percentage as a ratio.
- [`parseCurrency`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-currency/parse-currency.ts) — Reads an amount of money.
- [`parseBytes`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-bytes/parse-bytes.ts) — Reads a byte size as a number of bytes.
- [`parseCompactNumber`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-compact-number/parse-compact-number.ts) — Reads a short number such as `1.2K` or `2.5 lakh`.
- [`parseNumberRanges`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/parse-number-ranges/parse-number-ranges.ts) — Reads a list such as `1-3, 5, 8-10` as ranges of whole numbers.
- [`evaluateExpression`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/evaluate-expression/evaluate-expression.ts) — Works out arithmetic written as text, without running it as code.
- [`formatBytes`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/format-bytes/format-bytes.ts) — Writes a number of bytes with the unit that fits it.
- [`extractNumbers`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/extract-numbers/extract-numbers.ts) — Finds numbers written in the text.
- [`getCurrencySymbol`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-currency-symbol/get-currency-symbol.ts) — Returns the symbol a locale writes for a currency.
- [`getLocaleNumberSymbols`](https://github.com/sgx4u/toolkit/blob/release/number-toolkit/v1/packages/number/src/get-locale-number-symbols/get-locale-number-symbols.ts) — Returns the digits and signs a locale writes numbers with.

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
