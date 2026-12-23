# Function reference

Every function `@sgx4u/function-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                       | What it does                                                                                                                      |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [`collectCalls`](./src/collect-calls/collect-calls.ts)                                         | Returns a function that collects the items of many calls and hands them to `run` as one list.                                     |
| [`debounce`](./src/debounce/debounce.ts)                                                       | Returns a function that runs only after its calls stop for a while.                                                               |
| [`debounceAsync`](./src/debounce-async/debounce-async.ts)                                      | Returns an async function that runs after its calls stop for a while, and settles every waiting call with the result of that run. |
| [`debounceByKey`](./src/debounce-by-key/debounce-by-key.ts)                                    | Returns a function that debounces the calls of each key on their own.                                                             |
| [`memoize`](./src/memoize/memoize.ts)                                                          | Returns a function that keeps its results, so that the same key runs once.                                                        |
| [`memoizeLatest`](./src/memoize-latest/memoize-latest.ts)                                      | Returns a function that keeps the last call only: the same arguments give the same result again.                                  |
| [`once`](./src/once/once.ts)                                                                   | Returns a function that runs on its first call only and gives that first result ever after.                                       |
| [`pipe`](./src/pipe/pipe.ts)                                                                   | Passes a value through functions, from the first to the last.                                                                     |
| [`pipeAsync`](./src/pipe-async/pipe-async.ts)                                                  | Passes a value through functions that may be async, from the first to the last, and awaits each one.                              |
| [`throttle`](./src/throttle/throttle.ts)                                                       | Returns a function that runs at most once per interval, however often it is called.                                               |
| [`throttleByAnimationFrame`](./src/throttle-by-animation-frame/throttle-by-animation-frame.ts) | Returns a function that runs at most once per frame of the screen.                                                                |
