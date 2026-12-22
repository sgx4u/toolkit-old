import type { IterateeType } from "../types/iteratee.type.js";

export type GetCorrelationArgumentsType<Item> = {
    /** Items that `x` and `y` each read one number from. The array is not mutated. */
    array: readonly Item[];
    /**
     * Property key or function that reads the first value of an item.
     */
    x: IterateeType<Item, number>;
    /**
     * Property key or function that reads the second value of an item.
     */
    y: IterateeType<Item, number>;
};
