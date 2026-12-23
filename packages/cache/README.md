<div align="center">
<h1 align="center">⚙️ @sgx4u/cache-toolkit ⚙️</h1>

<h3 align="center">In-memory and storage caches with a size limit and an expiry, shared async calls and stale-while-revalidate.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/cache-toolkit` is 6 functions that keep computed and fetched values: in memory with a size limit and an expiry, shared between calls that arrive together, served stale while they reload, or in `localStorage`. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/cache-toolkit       # pnpm
npm install @sgx4u/cache-toolkit    # npm
yarn add @sgx4u/cache-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    createCache,
    createExpiringValue,
    createStorageCache,
    memoizeAsync,
} from "@sgx4u/cache-toolkit";

// Least recently used, and nothing older than a minute.
const pages = createCache<string, string>({
    maximumSize: 500,
    timeToLive: 60_000,
});
pages.set({ key: "/", value: "<h1>Home</h1>" });
pages.get("/");
// "<h1>Home</h1>"

// One request for callers who arrive together, then cached.
const getUser = memoizeAsync({
    run: async (id: string) => ({ id }),
    timeToLive: 30_000,
});
await getUser("7");
// { id: "7" }

// A token that is renewed a minute before it ends.
const token = createExpiringValue({
    load: async () => ({ accessToken: "abc", expiresIn: 3600 }),
    timeToLive: ({ expiresIn }) => expiresIn * 1000,
    renewBefore: 60_000,
});
await token.get();
// { accessToken: "abc", expiresIn: 3600 }

// Kept across page loads.
const settings = createStorageCache<{ theme: string }>({
    storage: () => localStorage,
    prefix: "app:v1:",
});
await settings.set({ key: "ui", value: { theme: "dark" } });
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Keys are compared as a `Map` compares them.** For object inputs, pass `getKey`.
- **Times are milliseconds**, from `Date.now` unless you pass `now`. No function starts a timer.
- **A failed load is not cached.** The next call tries again.
- **A number that cannot be right is a `RangeError`**, such as a `maximumSize` of 0.
- **The memory is one process's.** Several servers each have their own cache.
- **Presets are one argument.** A least recently used cache is `createCache` with `maximumSize`, and a cache with expiry is `createCache` with `timeToLive`.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/FUNCTIONS.md) lists all 6 in one table; `pnpm functions` writes it and these lines.

<h3 id="stores">Stores</h3>

Keep values in memory or in a storage.

- [`createCache`](https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/src/create-cache/create-cache.ts) — Returns an in-memory cache that evicts the entry used longest ago and forgets values that are too old.
- [`createStorageCache`](https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/src/create-storage-cache/create-storage-cache.ts) — Returns a cache that keeps values as JSON, with an expiry, in `localStorage` or any store with `getItem`, `setItem` and `removeItem`.

<h3 id="cached-calls">Cached calls</h3>

Run less work for the same answer.

- [`memoizeAsync`](https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/src/memoize-async/memoize-async.ts) — Returns a cached form of an async function: a result is kept by its key, and calls that arrive while it loads share that one load.
- [`shareInFlight`](https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/src/share-in-flight/share-in-flight.ts) — Returns a form of an async function in which calls with the same key that arrive while one is running share its promise, so the work runs once.
- [`createExpiringValue`](https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/src/create-expiring-value/create-expiring-value.ts) — Keeps one loaded value, such as an access token, and loads it again shortly before it expires.
- [`createStaleWhileRevalidateCache`](https://github.com/sgx4u/toolkit/blob/release/cache-toolkit/v1/packages/cache/src/create-stale-while-revalidate-cache/create-stale-while-revalidate-cache.ts) — Returns a cache that answers at once with a stale value and loads the fresh one in the background.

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
