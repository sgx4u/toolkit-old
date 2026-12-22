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
- [Limiting](#limiting)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Failures reject</h2>

A call rejects with the error your work threw, unchanged, or with the reason of your `AbortSignal`. `withTimeout` also rejects with a `TimeoutError`. Nothing else throws, and a bad number is clamped.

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

<h2 id="limiting">🚦 Limiting</h2>

`createLimiter` keeps a queue, so make one and share it. Tasks start in the order you added them. An aborted task that still waits is dropped.

```ts
import { createLimiter } from "@sgx4u/async-toolkit";

const limiter = createLimiter({ concurrency: 2, limit: 10, interval: 1000 });
await limiter({ run: async () => "done" });
// "done"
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
