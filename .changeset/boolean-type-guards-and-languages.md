---
"@sgx4u/boolean-toolkit": minor
---

Added: `allPass` and `anyPass` return a type guard when the list in the call holds only type guards for known types, so `filter` and `if` narrow the type.

Added: `parseBoolean`, `formatBoolean` and `getBooleanWords` know the yes and no words of Bulgarian, Croatian, Kannada, Malay, Malayalam, Persian and Slovak.

Added: `parseBoolean` and `getBooleanWords` know `होय` for yes in Marathi, and `ના` in Gujarati and `ไม่ใช่` in Thai for no.

Fixed: `parseBoolean` takes `null` as `locale`, such as a missing query parameter, in place of a crash.
