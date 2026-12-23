<div align="center">
<h1 align="center">⚙️ How @sgx4u/cache-toolkit Works ⚙️</h1>

<h3 align="center">The rules the functions follow, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Limits](#limits)
- [Expiry](#expiry)
- [Shared calls](#shared-calls)
- [Stale values](#stale)
- [Storage](#storage)
- [Errors](#errors)

<br />

<h2 id="limits">📏 Limits</h2>

`createCache` drops the entry used longest ago when it is over `maximumSize`, or when the weights add up to more than `maximumWeight`. `onEvict` is told what left and why: `expired`, `size`, `replaced` or `deleted`.

```ts
import { createCache } from "@sgx4u/cache-toolkit";

const files = createCache<string, Uint8Array>({
    maximumWeight: 50_000_000,
    getWeight: ({ value }) => value.byteLength,
    onEvict: ({ key, reason }) => console.log(key, reason),
});
```

A stored `undefined` is a value: `get` gives `undefined` for it and for a missing key, and `has` tells them apart.

<br />

<h2 id="expiry">⏳ Expiry</h2>

No timer runs. An expired value is removed when something reads it, when a later write finds it among the entries used longest ago, or by `purgeExpired`. Until then it takes room. Every function but `shareInFlight` takes a `now`, so a test can move time itself.

<br />

<h2 id="shared-calls">🤝 Shared calls</h2>

`shareInFlight` gives callers who arrive while a call runs the same promise, and keeps nothing. `memoizeAsync` keeps the result too. Neither caches a failure. After you save something, `delete` its key, so that a request that started before the save does not answer the next caller.

```ts
import { memoizeAsync } from "@sgx4u/cache-toolkit";

const getProduct = memoizeAsync({
    run: async (id: string) => ({ id, price: 40 }),
    timeToLive: 60_000,
});

await getProduct("tea");
// { id: "tea", price: 40 }

getProduct.delete("tea");
// true
```

`createExpiringValue` does the same for one value with no input. When a renewal fails and the old value still lasts, callers get the old one and `onError` is told.

<br />

<h2 id="stale">🍞 Stale values</h2>

`createStaleWhileRevalidateCache` answers in three ways. A fresh value is returned. A stale one is returned at once, and one load starts behind it. With no value, or one older than `timeToLive` plus `maximumStaleTime`, the caller waits. A failed background load keeps the old value. `prime` stores an answer you already have, and `invalidate` forgets one.

<br />

<h2 id="storage">💾 Storage</h2>

`createStorageCache` writes JSON with an expiry into `localStorage`, `sessionStorage`, React Native's `AsyncStorage` or your own object. Every method returns a promise, so the same code works for both kinds.

```ts
import { createStorageCache } from "@sgx4u/cache-toolkit";

const drafts = createStorageCache<string>({
    storage: () => localStorage,
    prefix: "draft:v1:",
    timeToLive: 86_400_000,
    onError: ({ operation }) => console.warn("storage failed:", operation),
});

await drafts.set({ key: "7", value: "Hello" });
// true in a browser whose storage works
```

A function for `storage` matters: reading `window.localStorage` itself throws where storage is blocked. When a write fails, the old value of the key is removed, so it is not shown as current. A value you wrote after that write started stays. There is no `clear`; change the `prefix` to start over.

<br />

<h2 id="errors">🚨 Errors</h2>

A size or a time that cannot be right is a `RangeError` that names the function and the argument. A failed load rejects with its own error, except where an older value can be returned. A storage failure never rejects.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
