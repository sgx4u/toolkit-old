import type { IterateeType } from "../types/iteratee.type.js";

export type DownsampleSeriesArgumentsType<Item> = {
    /** The points, in ascending order of `x`. */
    array: readonly Item[];
    /** Property key or function that reads the horizontal value of a point. */
    x: IterateeType<Item, number>;
    /** Property key or function that reads the vertical value of a point. */
    y: IterateeType<Item, number>;
    /** The most points to keep, a whole number of at least 2. */
    count: number;
};
