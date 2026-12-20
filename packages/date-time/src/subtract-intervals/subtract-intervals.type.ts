import type { DateInputType } from "../types/date-input.type.js";
import type { IntervalType } from "../types/interval.type.js";

export type SubtractIntervalsArgumentsType = {
    /** The inclusive start of the interval to cut. */
    start: DateInputType;
    /** The exclusive end of the interval to cut. */
    end: DateInputType;
    /** Intervals to take away from `start` through `end`. */
    removed: readonly IntervalType[];
};
