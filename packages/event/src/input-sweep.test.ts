import { describe, expect, it } from "vitest";
import * as eventPackage from "./index.js";

/**
 * The input sweep: every export is called with awkward values its types
 * allow. A call may only return, resolve, or say with a `RangeError` which
 * count it cannot use.
 *
 * A new export needs one entry in `sweeps`; the first test fails until it
 * has one.
 */

const names = ["", "__proto__", "constructor", "toString", "x".repeat(10_000)];
const counts = [1, 2, Infinity, 0, -1, 1.5, Number.NaN];
const values = [undefined, null, 0, Number.NaN, "", "\uD800", [], {}];

const nothing = (): undefined => undefined;

/** One use of each export with awkward values, keyed by its name. */
const sweeps: Record<string, () => unknown> = {
    batchUpdates: () =>
        values.map((value) => eventPackage.batchUpdates(() => value)),
    createComputedValue: () =>
        values.map((value) => {
            const source = eventPackage.createObservableValue({
                initialValue: value,
            });
            const computed = eventPackage.createComputedValue({
                sources: [source],
                compute: (input) => input,
            });
            computed.subscribe(nothing)();

            return [
                computed.get(),
                eventPackage
                    .createComputedValue({
                        sources: [],
                        compute: () => value,
                    })
                    .get(),
            ];
        }),
    createEventEmitter: () => {
        const emitter =
            eventPackage.createEventEmitter<Record<string, unknown>>();
        for (const name of names) {
            emitter.off(name, nothing);
            emitter.on(name, nothing);
            for (const value of values) emitter.emit(name, value);
            emitter.clear(name);
        }
        emitter.clear();

        return emitter.listenerCount();
    },
    createHistory: () =>
        counts.map((maximumSize) =>
            useCounted(() => {
                const history = eventPackage.createHistory<unknown>({
                    initialValue: 0,
                    maximumSize,
                });
                for (const value of values) history.set(value);
                history.undo();
                history.redo();
                history.group(nothing);
                history.clear();
            }),
        ),
    createObservableValue: () =>
        values.map((value) => {
            const observable = eventPackage.createObservableValue({
                initialValue: value,
            });
            observable.subscribe(nothing);
            observable.set(value);

            return observable.get();
        }),
    createSelector: () =>
        values.map((value) =>
            eventPackage.createSelector({
                selectors: [(state: unknown) => state],
                combine: (state) => state,
            })(value),
        ),
    createStateMachine: () =>
        names.flatMap((type) =>
            values.map((value) => {
                const machine = eventPackage.createStateMachine<
                    "a" | "b",
                    unknown,
                    { type: string }
                >({
                    initialState: "a",
                    initialContext: value,
                    states: {
                        a: {
                            on: {
                                [type]: [
                                    { target: "b", guard: () => false },
                                    { target: "b", action: () => value },
                                ],
                            },
                            onExit: ({ context }) => context,
                        },
                        b: { on: { [type]: "a" }, onEnter: () => value },
                    },
                });
                machine.subscribe(nothing);
                const couldSend = machine.can({ type });
                machine.send({ type });
                machine.send({ type });
                machine.send({ type: "other" });

                return [couldSend, machine.getContext(), machine.matches()];
            }),
        ),
    createStore: () =>
        names.map((name) => {
            const store = eventPackage.createStore<Record<string, unknown>>({
                initialState: {},
            });
            store.setState({ [name]: 1 });
            store.setState(JSON.parse('{"__proto__":{"polluted":true}}'));
            expect(({} as { polluted?: boolean }).polluted).toBeUndefined();

            return store.getState();
        }),
    getNextState: () =>
        names.map((type) =>
            eventPackage.getNextState({
                definition: { initialState: "a", states: { a: { on: {} } } },
                state: type as "a",
                context: undefined,
                event: { type },
            }),
        ),
    iterateEvents: () =>
        counts.map((maximumBuffered) =>
            useCounted(() => {
                const iterator = eventPackage.iterateEvents({
                    source: new EventTarget(),
                    name: "",
                    maximumBuffered,
                });
                void iterator.return?.();
            }),
        ),
    listenOnce: () =>
        names.map((name) =>
            eventPackage
                .listenOnce({
                    target: new EventTarget(),
                    name,
                    signal: AbortSignal.abort(),
                })
                .catch(nothing),
        ),
};

const functionNames = Object.entries(eventPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("input sweep", () => {
    it("has a sweep for every export", () => {
        expect(Object.keys(sweeps).sort()).toEqual(functionNames);
    });

    it.each(functionNames)("%s takes awkward values", (name) => {
        expect(() => sweeps[name]!()).not.toThrow();
    });
});

/** Runs a call that may only refuse a count with a `RangeError`. */
function useCounted(run: () => void): void {
    try {
        run();
    } catch (error) {
        expect(error).toBeInstanceOf(RangeError);
    }
}
