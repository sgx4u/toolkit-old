---
"@sgx4u/array-toolkit": major
---

Breaking: `getSum`, `getProduct`, `getMean`, `getMedian`, `getMode`, `getPercentile`, `getVariance`, `getStandardDeviation`, `getRunningTotals` and `binItems`, with the type `NumberSourceType` and the types of their arguments, are in `@sgx4u/statistics-toolkit`, and `flattenTree` is in `@sgx4u/tree-toolkit`. `binItems` with a `binCount` and equal values splits a range of width 1 around the value, so `[5, 5]` in two bins runs from `4.5` to `5.5`, not from `5` to `7`. It also throws a `RangeError` for a `start` or `end` that is not finite and for bins with no width. A `by` key must name a number property: a key that holds text, a `Date` or an optional number does not compile. Install the package you need and change the import:

```ts
// Before
import { flattenTree, getMean } from "@sgx4u/array-toolkit";

// After
import { getMean } from "@sgx4u/statistics-toolkit";
import { flattenTree } from "@sgx4u/tree-toolkit";
```
