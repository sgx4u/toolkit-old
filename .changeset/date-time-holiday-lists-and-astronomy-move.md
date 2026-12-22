---
"@sgx4u/date-time-toolkit": major
---

Breaking: `indiaHolidays`, `unitedKingdomHolidays` and `unitedStatesHolidays` with their `get…HolidayRules` functions are in `@sgx4u/holiday-toolkit`. `getSunTimes` and `getMoonPhase`, with their types, are in `@sgx4u/astronomy-toolkit`. The holiday functions work as before, except that `indiaHolidays` returns `undefined` for a year outside 2025 to 2030, and `unitedKingdomHolidays` has the one-off holidays of 1973 and 1977. `getSunTimes` gives the same times to within a few seconds up to 65° of latitude; nearer the poles a time can differ by minutes, and an event that was missing near the start or end of a polar day is there. `getMoonPhase` is more accurate: it was up to a day off and is within about ten minutes, so its `fraction`, and near a boundary its `name`, can differ, and it also returns `illumination`. Install the package you need and change the import:

```ts
// Before
import {
    getHoliday,
    getIndiaHolidayRules,
    getSunTimes,
} from "@sgx4u/date-time-toolkit";

// After
import { getSunTimes } from "@sgx4u/astronomy-toolkit";
import { getHoliday } from "@sgx4u/date-time-toolkit";
import { getIndiaHolidayRules } from "@sgx4u/holiday-toolkit";
```
