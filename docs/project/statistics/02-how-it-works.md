<div align="center">
<h1 align="center">⚙️ How @sgx4u/statistics-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed](#contract)
- [Numbers inside objects](#by)
- [When there is no answer](#no-answer)
- [Sample or population](#sample)
- [Bins with clean edges](#bins)
- [A share from few trials](#proportion)
- [A long series in a chart](#downsample)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed</h2>

No function changes a value you pass in. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call. `binItems`, `downsampleSeries`, `findOutliers`, `getPercentile`, `getProportionInterval` and `getWeightedMean` throw a `RangeError` for an argument outside its range. Nothing else throws.

<br />

<h2 id="by">🔎 Numbers inside objects</h2>

Pass `by` to say where the number is. It is a key or a function. A key must hold a number: a key of text, a `Date` or an optional property does not compile, and the same is true of `x`, `y`, `value` and `weight`. Code with a type parameter for its items passes a function.

```ts
import { getMean, getSum } from "@sgx4u/statistics-toolkit";

const orders = [{ total: 20 }, { total: 40 }];

getSum({ array: orders, by: "total" });
// 60

getMean({ array: orders, by: (order) => order.total / 2 });
// 15
```

<br />

<h2 id="no-answer">❓ When there is no answer</h2>

The mean of nothing is not zero. It is `undefined`, and your type says so.

```ts
import { getMean, getStandardDeviation } from "@sgx4u/statistics-toolkit";

getMean([]);
// undefined

getStandardDeviation([5]);
// undefined
```

<br />

<h2 id="sample">🎲 Sample or population</h2>

A list is usually a part of a larger group, so the spread is the sample one. When the list is the whole group, say so.

```ts
import { getStandardDeviation } from "@sgx4u/statistics-toolkit";

getStandardDeviation({ array: [2, 4, 4, 4, 5, 5, 7, 9], sample: false });
// 2
```

<br />

<h2 id="bins">📶 Bins with clean edges</h2>

Edges are the decimals you meant, not `0.30000000000000004`.

```ts
import { binItems } from "@sgx4u/statistics-toolkit";

binItems({ array: [0, 0.1, 0.2, 0.3], binWidth: 0.1 }).map((bin) => bin.end);
// [0.1, 0.2, 0.3]
```

When all values are equal, the bins of a `binCount` call cover a range of width 1 around that value. With `start` or `end` given, the range goes up from `start`, or else down from `end`.

<br />

<h2 id="proportion">🎯 A share from few trials</h2>

1 good vote of 1 is not better than 95 of 100. `getProportionInterval` gives the range in which the true share is likely to lie, the Wilson score interval. Sort by `lower`.

```ts
import { getProportionInterval } from "@sgx4u/statistics-toolkit";

getProportionInterval({ successes: 1, total: 1 })?.lower.toFixed(2);
// "0.21"

getProportionInterval({ successes: 95, total: 100 })?.lower.toFixed(2);
// "0.89"
```

<br />

<h2 id="downsample">📈 A long series in a chart</h2>

A chart 800 pixels wide cannot show 100,000 points. `downsampleSeries` keeps the ones that draw the shape, with the first, the last and the peaks that stand out. An average per range would flatten them. The points must be in ascending order of `x`.

```ts
import { downsampleSeries } from "@sgx4u/statistics-toolkit";

const points = [1, 2, 30, 2, 1].map((value, day) => ({ day, value }));

downsampleSeries({ array: points, x: "day", y: "value", count: 3 }).map(
    (point) => point.value,
);
// [1, 30, 1]
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/statistics-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
