<div align="center">
<h1 align="center">⚙️ How @sgx4u/event-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [When a listener fails](#failures)
- [Events](#events)
- [Values and the store](#values)
- [Several changes at once](#batches)
- [Undo and redo](#history)
- [State machines](#machines)
- [What you can import](#import)

<br />

<h2 id="failures">🧯 When a listener fails</h2>

One failing listener never stops the others. What it throws goes to the `onError` you gave. Without one, the call that made the change (`emit`, `set`, `setState`, `send`) throws after every listener ran; several errors come as one `AggregateError`. The change itself has happened.

A listener may be async. Its rejection goes to `onError` too. Without `onError` it is left unhandled, as if you had called the function yourself, and that ends a Node process. `emitAsync` waits for the listeners, and rejects when one fails.

<br />

<h2 id="events">📨 Events</h2>

```ts
import {
    createEventEmitter,
    iterateEvents,
    listenOnce,
} from "@sgx4u/event-toolkit";

const emitter = createEventEmitter<{ progress: number; done: undefined }>();

const done = emitter.waitFor("done");
const progress = iterateEvents({ source: emitter, name: "progress" });
emitter.emit("progress", 50);
emitter.emit("done");

const socket = new EventTarget();
const opened = listenOnce({ target: socket, name: "open" });
```

`emit` calls the listeners that were there when it started. `iterateEvents` listens from the call, keeps at most 1000 unread events and drops the oldest one after that; `maximumBuffered` and `drop` change both. An abort of its `signal` ends the loop without an error.

<br />

<h2 id="values">👀 Values and the store</h2>

```ts
import {
    createComputedValue,
    createObservableValue,
    createStore,
} from "@sgx4u/event-toolkit";

const price = createObservableValue({ initialValue: 100 });
const cart = createStore({ initialState: { quantity: 2 } });
const total = createComputedValue({
    sources: [price, cart],
    compute: (amount, { quantity }) => amount * quantity,
});
total.get();
// 200
```

A new value can be read at once. A listener hears of it only when it differs from the one it last heard of, or had when it subscribed. A computed value is worked out when it is needed, listens to its sources only while something listens to it, and takes values, stores and state machines made by this package. A state machine gives its state name, so a change of its context alone is not seen.

`setState` merges the given fields into a new object, one level deep. `getState` gives the same object until a change, and `getState` and `subscribe` work without `this`, which is what React's `useSyncExternalStore` asks for. `store.select` gives one part of the state as a value of its own; make it once, not on every render. `createSelector` is for derived data that nothing needs to watch.

`waitFor` on a value, a store, a history or a machine resolves with the first state that passes your test, the current one included.

<br />

<h2 id="batches">📦 Several changes at once</h2>

```ts
import { batchUpdates, createStore } from "@sgx4u/event-toolkit";

const form = createStore({ initialState: { name: "", email: "" } });
form.subscribe((state) => console.log(state));
batchUpdates(() => {
    form.setState({ name: "Ada" });
    form.setState({ email: "ada@example.com" });
});
// logs once
```

Only the listeners wait. An `await` inside the function ends the batch there. A listener is not told of a value that ends as it last saw it, but a store and a machine compare their state and context objects, so a new object with the same fields counts as a change.

<br />

<h2 id="history">↩️ Undo and redo</h2>

```ts
import { createHistory } from "@sgx4u/event-toolkit";

const text = createHistory({ initialValue: "" });
text.group(() => {
    text.set("Hello");
    text.set("Hello, world");
});
text.undo();
text.get();
// ""
```

`group` makes its changes one step, up to the first `await` of an async function. A history keeps 100 steps unless `maximumSize` says otherwise. A change after an `undo` drops the redo steps. `clear` forgets the steps without telling the listeners.

<br />

<h2 id="machines">🚦 State machines</h2>

```ts
import { createStateMachine } from "@sgx4u/event-toolkit";

type Event = { type: "submit" } | { type: "reject"; message: string };

const signIn = createStateMachine<
    "signedOut" | "signingIn",
    { error: string },
    Event
>({
    initialState: "signedOut",
    initialContext: { error: "" },
    states: {
        signedOut: { on: { submit: "signingIn" } },
        signingIn: {
            on: {
                reject: {
                    target: "signedOut",
                    action: ({ event }) => ({ error: event.message }),
                },
            },
        },
    },
});
signIn.send({ type: "submit" });
signIn.getState();
// "signingIn"
```

For each event a state names the next state, or a list of transitions of which the first whose `guard` passes is taken. Then `onExit`, `action` and `onEnter` run, and each may return the next context. An event the state does not name is ignored. Guards and actions only work out data: start a request in a listener, which may call `send`. `getNextState` computes the same step without a machine.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/event-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
