---
"@sgx4u/date-time-toolkit": major
---

Breaking: `HolidayRuleType` and its `date` rule have read-only fields, so writing to a rule of a shared list is a compile error. A mutable object is still a valid rule.

To change a rule, copy it:

```ts
// Before
rule.name = "Company day";

// After
const companyDay = { ...rule, name: "Company day" };
```
