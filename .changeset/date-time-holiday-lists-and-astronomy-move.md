---
"@sgx4u/date-time-toolkit": major
---

Breaking: `indiaHolidays`, `unitedKingdomHolidays` and `unitedStatesHolidays` with their `get…HolidayRules` functions are in `@sgx4u/holiday-toolkit`. `getSunTimes` and `getMoonPhase`, with their types, are in `@sgx4u/astronomy-toolkit`. The holiday functions and `getSunTimes` work as before, to the second. `getMoonPhase` is more accurate: it was up to a day off and is within about ten minutes, so its `fraction`, and near a boundary its `name`, can differ, and it also returns `illumination`. Install the package you need and change the import:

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
