---
"@sgx4u/array-toolkit": major
---

Breaking: `getSum`, `getProduct`, `getMean`, `getMedian`, `getMode`, `getPercentile`, `getVariance`, `getStandardDeviation`, `getRunningTotals` and `binItems`, with the type `NumberSourceType` and the types of their arguments, are in `@sgx4u/statistics-toolkit`, and `flattenTree` is in `@sgx4u/tree-toolkit`. The functions work as before. Install the package you need and change the import:

```ts
// Before
import { flattenTree, getMean } from "@sgx4u/array-toolkit";

// After
import { getMean } from "@sgx4u/statistics-toolkit";
import { flattenTree } from "@sgx4u/tree-toolkit";
```
