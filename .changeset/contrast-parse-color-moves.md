---
"@sgx4u/contrast-toolkit": major
---

Breaking: `parseColor` and the types `ColorInputType` and `RgbColorType` are in `@sgx4u/color-toolkit`, which this package now depends on. Every function reads the same colors as before. If you import them yourself, install that package and change the import:

```ts
// Before
import { parseColor, type RgbColorType } from "@sgx4u/contrast-toolkit";

// After
import { parseColor, type RgbColorType } from "@sgx4u/color-toolkit";
```
