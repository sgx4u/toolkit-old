import {
    intervalsOverlap,
    readIntervalOrUndefined,
} from "../utils/interval.util.js";
import type { DoIntervalsOverlapArgumentsType } from "./do-intervals-overlap.type.js";

/**
 * Reports whether two half-open intervals share an instant.
 *
 * Intervals that only touch at an endpoint do not overlap unless
 * `countTouchingAsOverlap` is `true`. A non-empty interval overlaps itself.
 * An empty interval covers nothing, so it never overlaps; with
 * `countTouchingAsOverlap` it still touches the intervals that share its
 * instant. The inputs are not mutated. An interval that is not usable
 * gives `false`.
 *
 * @example
 * doIntervalsOverlap({
 *     first: { start: new Date(0), end: new Date(10) },
 *     second: { start: new Date(10), end: new Date(20) },
 * }) // false
 * @example
 * doIntervalsOverlap({
 *     first: { start: new Date(0), end: new Date(10) },
 *     second: { start: new Date(10), end: new Date(20) },
 *     countTouchingAsOverlap: true,
 * }) // true
 * @see {@link getIntervalIntersection} Returns the overlapping range.
 * @see {@link mergeIntervals} Joins overlapping intervals.
 * @see {@link isWithinInterval} Tests one instant against an interval.
 * @see {@link doesIntervalContain} Reports whether one interval contains another.
 * @see {@link findAvailableSlots} Finds free slots of a fixed length inside a window.
 * @see {@link findIntervalConflicts} Lists every pair of overlapping intervals.
 * @see {@link assignIntervalLanes} Places overlapping intervals on calendar lanes.
 * @see {@link getPeakOverlap} Returns the busiest overlap of a list.
 */
export function doIntervalsOverlap(
    doIntervalsOverlapArguments: DoIntervalsOverlapArgumentsType,
): boolean {
    const {
        first,
        second,
        countTouchingAsOverlap: countTouchingAsOverlapOption,
    } = doIntervalsOverlapArguments;
    const countTouchingAsOverlap = countTouchingAsOverlapOption ?? false;

    const firstInterval = readIntervalOrUndefined({ value: first });
    const secondInterval = readIntervalOrUndefined({ value: second });
    if (firstInterval === undefined || secondInterval === undefined) {
        return false;
    }

    return intervalsOverlap({
        first: firstInterval,
        second: secondInterval,
        countTouchingAsOverlap,
    });
}
