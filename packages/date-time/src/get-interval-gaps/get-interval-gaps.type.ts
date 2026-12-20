import type { IntervalType } from "../types/interval.type.js";

export type GetIntervalGapsArgumentsType = {
    /** The covered intervals. */
    intervals: readonly IntervalType[];
    /** A window to measure inside. Omit it to measure between the intervals. */
    within?: IntervalType;
};
