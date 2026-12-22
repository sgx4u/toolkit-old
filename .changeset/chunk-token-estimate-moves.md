---
"@sgx4u/chunk-toolkit": major
---

Breaking: `estimateTokenCount` is in `@sgx4u/token-toolkit`, which this package now depends on for its default token count. Chunk sizes do not change. If you import the function yourself, install that package and change the import:

```ts
// Before
import { estimateTokenCount } from "@sgx4u/chunk-toolkit";

// After
import { estimateTokenCount } from "@sgx4u/token-toolkit";
```
