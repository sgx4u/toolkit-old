import type { AsyncSourceType } from "../types/async-source.type.js";

export type TimeoutAsyncIterableArgumentsType<Item> = {
    /** The items to read, from an iterable or an async iterable. */
    source: AsyncSourceType<Item>;
    /** The most milliseconds to wait for the next item. */
    idleTimeout: number;
    /** Ends the loop: it rejects with the abort reason. */
    signal?: AbortSignal;
};
