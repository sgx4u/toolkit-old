---
"@sgx4u/date-time-toolkit": minor
---

**Pay attention, changed behavior:** `parseRecurrenceRule` returns `undefined`, and `isValidRecurrenceRule` returns `false`, for a `DTSTART` that has both a `TZID` and a `Z`, such as `DTSTART;TZID=America/New_York:20260307T090000Z`. RFC 5545 does not allow the two together. Such a rule was read in the named zone, so its occurrences could be an hour off after a clock change when UTC was meant.

If you read rules like this, keep only one of the two before the call:

```ts
// Repeats at 09:00 UTC
parseRecurrenceRule("DTSTART:20260307T090000Z\nRRULE:FREQ=DAILY");

// Repeats at 04:00 in New York, the same first instant
parseRecurrenceRule(
    "DTSTART;TZID=America/New_York:20260307T040000\nRRULE:FREQ=DAILY",
);
```

`RDATE` and `EXDATE` lines are read as before.
