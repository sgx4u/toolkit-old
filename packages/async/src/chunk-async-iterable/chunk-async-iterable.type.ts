import type { AsyncSourceType } from "../types/async-source.type.js";

export type ChunkAsyncIterableArgumentsType<Item> = {
    /** The items to read, from an iterable or an async iterable. */
    source: AsyncSourceType<Item>;
    /** The most items of one group, a whole number of at least 1. */
    size: number;
    /**
     * The most milliseconds the first item of a group waits for the group to
     * fill up.
     *
     * @defaultValue no limit
     */
    maximumWait?: number;
};
