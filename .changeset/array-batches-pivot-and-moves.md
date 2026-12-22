---
"@sgx4u/array-toolkit": minor
---

Added: `chunkWhen` starts a new group where two neighbours meet a condition.

Added: `chunkByWeight` splits an array into batches that stay within a total weight and an optional count.

Added: `sortByOrder` sorts items to follow a list of keys.

Added: `moveItems` moves several items together to one place.

Added: `getOrderKeysBetween` returns several evenly spread keys between two keys.

Added: `getDependencyLevels` groups items into levels that can run one after another.

Added: `pivotRows` turns records into a table with one row and one column for each key.

Fixed: `createRange` counts the steps correctly when `step` is a fraction such as `1 / 3`. It could add `end` to a range that excludes it, or leave it out of an inclusive one.

Fixed: `getMin`, `getMax` and `getExtent` skip an item whose value is `null` or `undefined`. A missing field in the first item was returned as the answer, and `null` counted as 0.

Fixed: `distributeItems` throws `RangeError` for an item whose weight is negative, `NaN` or missing. Such a weight put every later item in one group.
