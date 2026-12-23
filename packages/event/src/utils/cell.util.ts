import { createChannel, markChanged, runBatch } from "./channel.util.js";
import type { ChannelType } from "./channel.util.js";
import { waitForValue } from "./wait-for.util.js";
import type { ReadableValueType } from "../types/observable.type.js";

/** One held value and the ways to read, write and watch it. */
export type CellType<Value> = ReadableValueType<Value> & {
    write: (value: Value) => void;
    channel: ChannelType<Value>;
};

/**
 * Creates a held value. A write of an equal value changes nothing; any other
 * write is seen by `get` at once and then reported to the listeners.
 */
export function createCell<Value>({
    initialValue,
    isEqual = Object.is,
    onError,
}: {
    initialValue: Value;
    isEqual?: ((value: Value, nextValue: Value) => boolean) | undefined;
    onError?: ((error: unknown) => void) | undefined;
}): CellType<Value> {
    let current = initialValue;
    const get = (): Value => current;
    const channel = createChannel({ read: get, isEqual, onError });

    return {
        get,
        channel,
        subscribe: channel.subscribe,
        waitFor: (predicate, signal) =>
            waitForValue({
                read: get,
                subscribe: channel.subscribe,
                predicate,
                signal,
            }),
        write: (value) => {
            if (isEqual(current, value)) return;
            runBatch(() => {
                current = value;
                markChanged(channel);
            });
        },
    };
}
