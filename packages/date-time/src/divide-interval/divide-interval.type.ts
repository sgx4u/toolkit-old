import type { IntervalType } from "../types/interval.type.js";

export type DivideIntervalArgumentsType = {
    /** The interval to divide. */
    interval: IntervalType;
    /**
     * How many parts to make. A whole number from 1 through 100000.
     */
    partCount: number;
};
