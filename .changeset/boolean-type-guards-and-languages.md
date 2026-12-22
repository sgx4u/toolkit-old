---
"@sgx4u/boolean-toolkit": minor
---

Added: `allPass` and `anyPass` return a type guard when the list in the call holds only type guards, so `filter` and `if` narrow the type.

Added: `parseBoolean`, `formatBoolean` and `getBooleanWords` know the yes and no words of Bulgarian, Croatian, Kannada, Malay, Malayalam, Persian and Slovak.
