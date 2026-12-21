---
"@sgx4u/date-time-toolkit": minor
---

Added: `assignIntervalLanes` places overlapping intervals on calendar lanes, and `getPeakOverlap` returns the busiest overlap of a list. `getBillingPeriod` returns the half-open subscription period that contains a date, counting every boundary from the anchor. `findCommonWorkingHours` finds the intervals when every participant is at work. `createCalendarLink` writes an add-to-calendar URL for Google, Outlook, Office 365 or Yahoo.

Fixed: `listDatesInInterval` no longer starts an hour early when `start` is the later pass of a repeated hour, such as the second 1:30 on the day clocks go back.
