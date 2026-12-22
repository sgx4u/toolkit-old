import type { IterateeType } from "../types/iteratee.type.js";

/** The least-squares line of `y` on `x`. */
export type LinearRegressionType = {
    /** How much `y` changes when `x` grows by 1. */
    slope: number;
    /** The value of `y` when `x` is 0. */
    intercept: number;
    /** The share of the spread of `y` that the line explains, from 0 to 1. */
    rSquared: number;
};

export type GetLinearRegressionArgumentsType<Item> = {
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
