---
"@sgx4u/date-time-toolkit": minor
---

Added: `parseNaturalRecurrence` reads a phrase such as `every weekday at 9am` or `monthly on the 15th` into a recurrence rule.

Added: `listCalendarEventOccurrences` expands calendar events, with their excluded, extra and moved occurrences, into the occurrences of a range.

Added: `getTimeZoneOfWindowsName` returns the IANA zone of a Windows zone name such as `India Standard Time`.

Added: `parseNaturalDate` reads lengths in hours and minutes, such as `in 2 hours` and `half an hour ago`, and `this`, `next` and `last` with `month`, `quarter` and `year`, as their first day. `findDatesInText` finds them too.

Added: `parseNaturalDateRange` reads `last month`, `this quarter`, `next year`, `last 7 days`, `next 2 weeks`, `Q3 2026`, `December 2026`, `2025` and `year to date`.

Fixed: the summary of `formatDurationAsClock` says it writes `HH:mm:ss`.
