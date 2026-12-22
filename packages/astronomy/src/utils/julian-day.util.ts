import { MILLISECONDS_PER_DAY } from "../constants/day.constant.js";

/** The Julian day of a timestamp: days since noon UTC on 1 January 4713 BC. */
export function toJulianDay(timestamp: number): number {
    return timestamp / MILLISECONDS_PER_DAY + 2_440_587.5;
}
