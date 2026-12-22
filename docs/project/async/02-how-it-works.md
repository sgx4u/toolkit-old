<div align="center">
<h1 align="center">⚙️ How @sgx4u/async-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Failures reject](#contract)
- [Retrying](#retrying)
- [Time limits](#timeouts)
- [Polling](#polling)
- [Limiting](#limiting)
- [Locks and queues](#locks)
- [Only the newest call](#latest)
- [Loading in batches](#batches)
- [Reading item by item](#iterables)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Failures reject</h2>

A call rejects with the error your work threw, unchanged, or with the reason of your `AbortSignal`. Running out of time is a `TimeoutError`. A call that something else replaced or cleared is an `AbortError`. `isTimeoutError` and `isAbortError` tell them from a real failure. A count or an interval that makes no sense, such as a `concurrency` of 0, is a `RangeError`, and a negative wait is no wait.

<br />

<h2 id="retrying">🔁 Retrying</h2>

`retry` tries three times unless you say otherwise. The wait doubles from 500 ms up to 30 seconds, with random jitter. `shouldRetry` stops early, and `getDelay` replaces the wait, for example with what [`getRateLimitReset`](../http/02-how-it-works.md#waiting) reads.

```ts
import { getBackoffDelay, retry } from "@sgx4u/async-toolkit";

await retry({ run: async ({ attempt }) => attempt });
// 1

getBackoffDelay({ attempt: 3, random: () => 0.5 });
// 1000
```

<br />

<h2 id="timeouts">⏱️ Time limits</h2>

The signal given to `run` aborts on a timeout, so pass it to `fetch`.

```ts
import { withTimeout } from "@sgx4u/async-toolkit";

await withTimeout({
    run: (signal) => fetch("https://example.com", { signal }),
    timeout: 5000,
});
```

<br />

<h2 id="polling">⏰ Polling</h2>

`poll` calls your check, waits, and calls it again until the result is the one you want. It never gives up by itself, so give it a `timeout`.

```ts
import { poll } from "@sgx4u/async-toolkit";

await poll({
    run: async () => ({ status: "done" }),
    shouldStop: (job) => job.status === "done",
    interval: 2000,
    timeout: 60_000,
});
// { status: "done" }
```

<br />

<h2 id="limiting">🚦 Limiting</h2>

`createLimiter` keeps a queue, so make one and share it. Tasks start in the order you added them. An aborted task that still waits is dropped.

```ts
import { createLimiter } from "@sgx4u/async-toolkit";

const limiter = createLimiter({ concurrency: 2, limit: 10, interval: 1000 });
await limiter({ run: async () => "done" });
// "done"
```

<br />

`createRateLimiter` works on the other side: it does not wait, it says at once whether a request is allowed and when to try again. It counts in the memory of one process.

```ts
import { createRateLimiter } from "@sgx4u/async-toolkit";

const signIns = createRateLimiter({ limit: 5, interval: 60_000 });
signIns.consume({ key: "203.0.113.7" });
// { isAllowed: true, remaining: 4, retryAfter: 0 }
```

<br />

<h2 id="locks">🔒 Locks and queues</h2>

- `createMutex` lets one piece of work run at a time, and `createSemaphore` a number of them.
- `createKeyedMutex` has one lock for each key, so changes to one order wait for each other and changes to another do not.
- `createQueue` starts tasks by priority. You can pause it, clear it, and wait until it is empty.

```ts
import { createKeyedMutex } from "@sgx4u/async-toolkit";

const orders = createKeyedMutex<string>();
await orders.runExclusive({ key: "order-7", run: async () => "saved" });
// "saved"
```

<br />

<h2 id="latest">🆕 Only the newest call</h2>

A search that runs on every key press can get its answers in the wrong order. `createLatestRunner` ends the older call when a newer one starts, so an old answer never replaces a new one.

<br />

<h2 id="batches">📦 Loading in batches</h2>

`createBatcher` gives you a function that loads one record. Calls made at about the same time become one call with all the keys. It keeps nothing afterwards, so it is not a cache.

<br />

<h2 id="iterables">🌊 Reading item by item</h2>

A `for await` loop reads a stream, a file or a list of pages without holding all of it. `toAsyncIterable` turns a source into one. The others change it: `mapAsyncIterable` works on a few items at once and keeps their order, `chunkAsyncIterable` groups them, `mergeAsyncIterables` reads several sources together, and `timeoutAsyncIterable` ends a stream that went silent. Leaving the loop early closes the source.

```ts
import { iteratePages } from "@sgx4u/async-toolkit";

const names = ["Ada", "Bo", "Cy"];
const pages = iteratePages({
    initialCursor: 0,
    getPage: async ({ cursor = 0 }) => ({
        name: names[cursor],
        next: cursor + 1,
    }),
    getNextCursor: (page) => (page.next < names.length ? page.next : undefined),
});
for await (const page of pages) console.log(page.name);
// "Ada", "Bo", "Cy"
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/async-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
