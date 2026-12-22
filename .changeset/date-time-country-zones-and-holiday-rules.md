---
"@sgx4u/date-time-toolkit": minor
---

Added: `listTimeZones`, `getTimeZonesOfCountry` and `getCountryOfTimeZone` read the IANA zone table. A holiday rule can use the `"sunday-to-monday"` policy, which moves a Sunday holiday to Monday and leaves a Saturday one, and the date kind `"japan-rest-days"`.
