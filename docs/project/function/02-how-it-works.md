<div align="center">
<h1 align="center">⚙️ How @sgx4u/function-toolkit Works ⚙️</h1>

<h3 align="center">The rules the functions follow, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Keeping a result](#keeping)
- [Debounce or throttle](#rate)
- [Delayed runs and errors](#errors)
- [Passing a value through](#pipe)
- [Numbers that make no sense](#numbers)

<br />

<h2 id="keeping">🧠 Keeping a result</h2>

`once` keeps one result whatever the arguments, `memoize` keeps one for each key, and `memoizeLatest` keeps the last call only. None of them keeps a failure: after a throw or a rejected promise the next call runs again. A thenable that is not a `Promise`, such as some database query builders, is kept like any other value.

```ts
import { memoize } from "@sgx4u/function-toolkit";

const add = memoize({
    run: (first: number, second: number) => first + second,
    getKey: (first, second) => `${first},${second}`,
});

add(1, 2);
// 3
```

Without `getKey`, `memoize` takes a function of one argument at most. A second argument would not be part of the key, and the answer for other arguments would come back. So the types refuse a second parameter, an optional or defaulted one too, and a rest parameter, and a call with a second argument throws a `RangeError`. The one call let through is the one a method of an array makes, so `list.map(square)` works; the index and the list are not passed on.

`memoize` keeps every result until `clear`, so use it where the keys are few.

The function you get back from `once`, `memoize`, `memoizeLatest` or `debounceAsync` has the type of yours, so a generic function stays generic. `debounce`, `throttle`, `throttleByAnimationFrame` and `debounceByKey` return something else than yours does, so they keep its parameter types only. `collectCalls` takes one item of your list and calls `run` with no `this`.

<br />

<h2 id="rate">⏱️ Debounce or throttle</h2>

A debounced function runs when the calls **stop**. A throttled function runs at a steady rate **while** they come.

```ts
import { debounce, throttle } from "@sgx4u/function-toolkit";

const save = debounce({
    run: (text: string) => text,
    wait: 500,
    maximumWait: 5000,
});

const report = throttle({ run: (percent: number) => percent, interval: 100 });

report(10);
// 10
report(20);
// 10, and 20 runs when the interval ends
```

`maximumWait` saves during typing that never pauses. `flush` runs what waits, and `cancel` drops it.

For work on the screen there is `throttleByAnimationFrame`. A save for each of several rows needs `debounceByKey`, because one shared timer would drop the save of the first row when the second changes. `collectCalls` keeps every item instead of the newest call.

<br />

<h2 id="errors">🧯 Delayed runs and errors</h2>

A run that a timer makes has no caller, so its error is not caught by the code that asked for it, and a promise that rejects is left unhandled. Handle errors inside `run`. `debounceAsync` is the exception: every waiting caller gets the result or the error of the run.

A run that has started is not stopped, and an older one can finish after a newer one. Where only the newest answer may be used, pass the calls through `createLatestRunner` of `@sgx4u/async-toolkit`.

<br />

<h2 id="pipe">🔗 Passing a value through</h2>

```ts
import { pipeAsync } from "@sgx4u/function-toolkit";

await pipeAsync(
    "7",
    async (id) => ({ id: Number(id) }),
    (user) => user.id + 1,
);
// 8
```

Each step is typed by the step before it, up to nine steps. More steps need to take and return one type.

<br />

<h2 id="numbers">🚫 Numbers that make no sense</h2>

A negative or `NaN` time, a `maximumWait` below `wait`, and a `maximumSize` that is not a positive integer or `Infinity` throw a `RangeError` that names the argument, when the function is made.

A timer takes at most 2147483647 milliseconds, about 24.8 days. A longer time is cut to that, so a `wait` or `interval` of `Infinity` still runs. A `maximumWait` of `Infinity` is no limit.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
