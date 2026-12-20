import type { IntervalType } from "../types/interval.type.js";

/** How touching endpoints are counted. */
export type DoIntervalsOverlapOptionsType = {
    /**
     * When `true`, an endpoint touch counts as overlap.
     *
     * @defaultValue false
     */
    countTouchingAsOverlap?: boolean;
};

export type DoIntervalsOverlapArgumentsType = DoIntervalsOverlapOptionsType & {
    /** The first interval. */
    first: IntervalType;
    /** The second interval. */
    second: IntervalType;
};
