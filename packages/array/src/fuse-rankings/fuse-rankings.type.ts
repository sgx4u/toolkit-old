import type { IterateeType } from "../types/iteratee.type.js";

export type FuseRankingsArgumentsType<Item> = {
    /**
     * Ranked lists, each with the best item first. Rank 1 is the first item of
     * a list.
     */
    rankings: readonly (readonly Item[])[];
    /**
     * Property key or function that produces the key of an item. Keys compare
     * with SameValueZero. The item kept for a key is the first occurrence
     * across the lists, in list order.
     */
    by: IterateeType<Item>;
    /**
     * Added to the rank in the reciprocal-rank formula. Rank 1 with the
     * default constant contributes `weight / 61`.
     *
     * @defaultValue `60`
     */
    constant?: number;
    /**
     * Weight of each list, in the same order as `rankings`. A missing weight
     * is `1`.
     *
     * @defaultValue Every list has weight `1`.
     */
    weights?: readonly number[];
};

/** One fused item and its reciprocal-rank score. */
export type FuseRankingsEntryType<Item> = {
    /** The first-seen item for this key. */
    item: Item;
    /** Sum of `weight / (constant + rank)` over the lists that hold the key. */
    score: number;
};
