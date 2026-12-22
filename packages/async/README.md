<div align="center">
<h1 align="center">⚙️ @sgx4u/async-toolkit ⚙️</h1>

<h3 align="center">Retries async work with backoff, limits how much runs at once and how often, and sets a time limit.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/async-toolkit` is 4 functions for async work: retry it with backoff, get the backoff delay, put a time limit on it, and limit how much runs at once and how often. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/async-toolkit       # pnpm
npm install @sgx4u/async-toolkit    # npm
yarn add @sgx4u/async-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    createLimiter,
    getBackoffDelay,
    retry,
    withTimeout,
} from "@sgx4u/async-toolkit";

await retry({
    run: async ({ attempt }) => {
        if (attempt < 3) throw new Error("busy");
        return "done";
    },
    baseDelay: 10,
});
// "done"

getBackoffDelay({ attempt: 3, jitter: "none" });
// 2000

await withTimeout({ run: async () => "done", timeout: 1000 });
// "done"

const limiter = createLimiter({ concurrency: 2 });
await Promise.all([1, 2, 3].map((id) => limiter({ run: async () => id })));
// [1, 2, 3]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **A promise rejects when the work fails.** `retry`, `withTimeout` and a limiter task reject with the error of `run`, unchanged, or with the reason of the abort. `withTimeout` also rejects with a `TimeoutError`. Nothing else throws.
- **Stop with a signal.** Pass an `AbortSignal` to stop a wait, and use the signal `run` receives to stop the work itself.
- **Bad numbers are clamped.** A negative or `NaN` time or count becomes the nearest usable value, and `maximumAttempts` is at most 1000.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **Argument shape.** Every function takes one flat object.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/FUNCTIONS.md) lists all 4 in one table; `pnpm functions` writes it and these lines.

<h3 id="retries">Retries</h3>

Try work again after it fails.

- [`retry`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/retry/retry.ts) — Calls `run` until it resolves, waiting longer after each failure.
- [`getBackoffDelay`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/get-backoff-delay/get-backoff-delay.ts) — Returns how long to wait before trying again, with exponential backoff.

<h3 id="limits">Limits</h3>

Bound how long work takes and how much of it runs.

- [`withTimeout`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/with-timeout/with-timeout.ts) — Runs `run` and rejects when it takes longer than `timeout` milliseconds.
- [`createLimiter`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-limiter/create-limiter.ts) — Returns a queue that limits how many tasks run at once and how often one starts.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
