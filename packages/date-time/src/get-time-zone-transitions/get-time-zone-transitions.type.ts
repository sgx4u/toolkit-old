import type { IntervalType } from "../types/interval.type.js";

export type GetTimeZoneTransitionsArgumentsType = {
    /** The half-open interval to scan. */
    interval: IntervalType;
    /** An IANA name or a fixed offset. */
    timeZone: string;
};
