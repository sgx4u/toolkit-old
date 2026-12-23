<div align="center">
<h1 align="center">⚙️ @sgx4u/function-toolkit ⚙️</h1>

<h3 align="center">Runs a function once, keeps its results, delays or limits its runs, and passes a value through functions.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/function-toolkit` is 11 functions that control when a function runs, keep its results and pass a value through several functions. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/function-toolkit       # pnpm
npm install @sgx4u/function-toolkit    # npm
yarn add @sgx4u/function-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`). Its types need TypeScript 5.7 or newer.

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { debounce, memoize, once, pipe } from "@sgx4u/function-toolkit";

let count = 0;
const getId = once(() => ++count);
getId(); // 1
getId(); // 1

const square = memoize((value: number) => value * value);
square(3); // 9

const save = debounce({ run: (text: string) => text.length, wait: 500 });
save("a");
save("ab");
save.flush(); // 2

pipe(
    "  Ada Lovelace ",
    (name) => name.trim(),
    (name) => name.split(" "),
    (words) => words.length,
); // 2
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Full types.** The function you get back is typed from yours. `once`, `memoize`, `memoizeLatest` and `debounceAsync` have the type of your function, so generics and overloads stay. `debounce`, `throttle`, `throttleByAnimationFrame` and `debounceByKey` return something else than your function does, so they keep its parameter types but not generics, and only the last of its overloads. These all pass `this` on. `collectCalls` takes one item of your list and calls `run` with no `this`.
- **Annotate inline parameters.** A parameter of an inline function you hand to a wrapper needs a type or a default. Without either it is `never`, and the function you get back cannot be called; in `collectCalls` the item is `unknown`.
- **One argument for `memoize`.** Without `getKey`, a function with a second parameter, an optional or defaulted one too, or a rest parameter is refused. A call with a second argument throws a `RangeError`, unless a method of an array such as `map` added it.
- **A failure is not kept.** `once`, `memoize` and `memoizeLatest` keep no throw and no rejected promise, so the next call tries again. A thenable that is not a `Promise`, such as some database query builders, is kept like any other value.
- **Times are milliseconds.** A `wait` or `interval` below 0 or `NaN`, a `maximumWait` below `wait` and a `maximumSize` that is not a positive integer or `Infinity` give a `RangeError`. A time over 2147483647 milliseconds, about 24.8 days, is cut to that, so a `wait` or `interval` of `Infinity` still runs.
- **Delayed runs have no caller.** A throw of a run that a timer makes comes out of the timer, and a rejected promise of such a run is not handled for you. Handle errors inside `run`. `debounceAsync` is the exception: its callers get the error.
- **Clean up.** `cancel` drops what waits, as when a component goes away, and `flush` runs it at once, as before a page is left.
- **The types are the contract.** A function takes what its types say and does not check the type of an argument at run time.
- **Argument shape.** A function that takes one value takes it directly, such as `once(run)`. One that takes several takes one flat object.

Waiting, retries, queues and limits on how much work runs at once are in [`@sgx4u/async-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/async).

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/FUNCTIONS.md) lists all 11 in one table; `pnpm functions` writes it and these lines.

<h3 id="once-and-kept-results">Once and kept results</h3>

Run less by keeping what a function returned.

- [`once`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/once/once.ts) — Returns a function that runs on its first call only and gives that first result ever after.
- [`memoize`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/memoize/memoize.ts) — Returns a function that keeps its results, so that the same key runs once.
- [`memoizeLatest`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/memoize-latest/memoize-latest.ts) — Returns a function that keeps the last call only: the same arguments give the same result again.

<h3 id="rate-control">Rate control</h3>

Delay or limit the runs.

- [`debounce`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/debounce/debounce.ts) — Returns a function that runs only after its calls stop for a while.
- [`debounceAsync`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/debounce-async/debounce-async.ts) — Returns an async function that runs after its calls stop for a while, and settles every waiting call with the result of that run.
- [`debounceByKey`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/debounce-by-key/debounce-by-key.ts) — Returns a function that debounces the calls of each key on their own.
- [`throttle`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/throttle/throttle.ts) — Returns a function that runs at most once per interval, however often it is called.
- [`throttleByAnimationFrame`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/throttle-by-animation-frame/throttle-by-animation-frame.ts) — Returns a function that runs at most once per frame of the screen.
- [`collectCalls`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/collect-calls/collect-calls.ts) — Returns a function that collects the items of many calls and hands them to `run` as one list.

<h3 id="composition">Composition</h3>

Pass a value through functions.

- [`pipe`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/pipe/pipe.ts) — Passes a value through functions, from the first to the last.
- [`pipeAsync`](https://github.com/sgx4u/toolkit/blob/release/function-toolkit/v1/packages/function/src/pipe-async/pipe-async.ts) — Passes a value through functions that may be async, from the first to the last, and awaits each one.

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
