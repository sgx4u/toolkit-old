<div align="center">
<h1 align="center">⚙️ @sgx4u/statistics-toolkit ⚙️</h1>

<h3 align="center">Statistics for lists of numbers: averages, spread, percentiles, histograms, outliers, correlation, regression and chart downsampling.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/statistics-toolkit` is 22 functions that describe a list of numbers: sums, averages, spread, percentiles, a histogram, outliers, scaling, the interval of a proportion, correlation, a regression line and downsampling for charts. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/statistics-toolkit       # pnpm
npm install @sgx4u/statistics-toolkit    # npm
yarn add @sgx4u/statistics-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    binItems,
    findOutliers,
    getCorrelation,
    getMean,
    getMedian,
    getPercentile,
    getPercentileRank,
    getQuartiles,
    getStandardDeviation,
    getZScore,
} from "@sgx4u/statistics-toolkit";

getMean([1, 2, 3, 4]);
// 2.5

getMedian({ array: [{ price: 5 }, { price: 9 }, { price: 7 }], by: "price" });
// 7

getPercentile({ array: [1, 2, 3, 4], percentile: 50 });
// 2.5

getPercentileRank({ array: [1, 2, 3, 4, 5], value: 4 });
// 75

getStandardDeviation([1, 2, 3]);
// 1

getZScore({ array: [1, 2, 3], value: 4 });
// 2

getQuartiles([1, 2, 3, 4, 5]);
// { lower: 2, median: 3, upper: 4, interquartileRange: 2 }

findOutliers([1, 2, 3, 4, 5, 6, 7, 8, 9, 100]);
// [100]

getCorrelation({
    array: [
        [1, 2],
        [2, 4],
        [3, 6],
    ],
    x: (row) => row[0],
    y: (row) => row[1],
});
// 1

binItems({ array: [1, 2, 3, 4, 5], binCount: 2 });
// [
//     { start: 1, end: 3, count: 2, items: [1, 2] },
//     { start: 3, end: 5, count: 3, items: [3, 4, 5] },
// ]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated.** No function changes its input, and every list or object it makes is a separate one.
- **Few things throw.** `binItems`, `downsampleSeries`, `findOutliers`, `getPercentile`, `getProportionInterval` and `getWeightedMean` throw a `RangeError` for an argument outside its range. Nothing else throws.
- **Numbers, or items with `by`.** A function takes an array of numbers, or any array with a `by` that reads a number: the key of a number property, or a function. An array of text does not compile, and neither does a key that holds text, a `Date` or `undefined`. The same holds for `x`, `y`, `value` and `weight`. Code with a type parameter for its items passes a function.
- **No answer is `undefined`.** An empty array has no mean, and one item has no sample deviation.
- **Sample by default.** `getVariance` and `getStandardDeviation` give the sample value. Pass `sample: false` for the population. `normalizeValues` with `"z-score"` uses the population deviation.
- **Plain floating point.** Sums are ordinary JavaScript sums. `binItems` alone keeps the decimals you meant, so a bin of width `0.1` ends at `0.3`.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/FUNCTIONS.md) lists all 22 in one table; `pnpm functions` writes it and these lines.

<h3 id="averages">Totals and averages</h3>

Add numbers up, and find the middle.

- [`getSum`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-sum/get-sum.ts) — Adds up the numbers in an array.
- [`getProduct`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-product/get-product.ts) — Multiplies the numbers in an array.
- [`getRunningTotals`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-running-totals/get-running-totals.ts) — Returns the running total after each number in an array.
- [`getMean`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-mean/get-mean.ts) — Returns the arithmetic mean of the numbers in an array.
- [`getWeightedMean`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-weighted-mean/get-weighted-mean.ts) — Returns the weighted mean of the values in an array.
- [`getGeometricMean`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-geometric-mean/get-geometric-mean.ts) — Returns the geometric mean of the numbers in an array.
- [`getHarmonicMean`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-harmonic-mean/get-harmonic-mean.ts) — Returns the harmonic mean of the numbers in an array.
- [`getMedian`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-median/get-median.ts) — Returns the median of the numbers in an array.
- [`getMode`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-mode/get-mode.ts) — Returns the most frequent items, in first-seen order.

<h3 id="spread">Spread</h3>

See how far the values lie apart.

- [`getVariance`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-variance/get-variance.ts) — Returns the variance of the numbers in an array.
- [`getStandardDeviation`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-standard-deviation/get-standard-deviation.ts) — Returns the standard deviation of the numbers in an array.
- [`getPercentile`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-percentile/get-percentile.ts) — Returns a percentile of the numbers in an array.
- [`getPercentileRank`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-percentile-rank/get-percentile-rank.ts) — Returns the percentile, from 0 through 100, at which a number stands in an array.
- [`getQuartiles`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-quartiles/get-quartiles.ts) — Returns the quartiles of the numbers in an array and their interquartile range.
- [`getZScore`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-z-score/get-z-score.ts) — Returns how many standard deviations a number lies from the mean of an array.
- [`binItems`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/bin-items/bin-items.ts) — Builds a histogram of the numbers in an array.
- [`findOutliers`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/find-outliers/find-outliers.ts) — Returns the items whose value is an outlier, in input order.
- [`getProportionInterval`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-proportion-interval/get-proportion-interval.ts) — Returns the Wilson score interval of a proportion, such as 8 successes in 10 trials.
- [`normalizeValues`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/normalize-values/normalize-values.ts) — Returns the numbers of an array scaled to a common range, in input order.

<h3 id="two-values">Two values</h3>

Measure how two values of each item move together.

- [`getCorrelation`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-correlation/get-correlation.ts) — Returns the Pearson or Spearman correlation of two values per item.
- [`getLinearRegression`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/get-linear-regression/get-linear-regression.ts) — Returns the least-squares line of `y` on `x`.

<h3 id="charts">Charts</h3>

Draw a long series with few points.

- [`downsampleSeries`](https://github.com/sgx4u/toolkit/blob/release/statistics-toolkit/v1/packages/statistics/src/downsample-series/downsample-series.ts) — Keeps `count` points of a series that still draw its shape, for a chart.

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
