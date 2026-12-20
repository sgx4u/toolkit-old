import type { DateInputType } from "../types/date-input.type.js";

/**
 * A place on Earth. Latitude and longitude are degrees. North and east are positive.
 */
export type SunLocationType = {
    /** Degrees north of the equator. Negative is south. */
    latitude: number;
    /** Degrees east of Greenwich. Negative is west. */
    longitude: number;
};

export type GetSunTimesArgumentsType = {
    /**
     * The civil day to measure, as a `Date`, a timestamp, or a date string.
     * A date-only string is midnight in `timeZone`.
     */
    date: DateInputType;
    /** The place on Earth, with `latitude` and `longitude` in degrees. North and east are positive. */
    location: SunLocationType;
    /**
     * The time zone of that civil day. The events returned are those of the
     * solar day whose noon is nearest to local noon of that civil day, so a
     * zone far from the longitude, such as `Pacific/Apia`, still gets the
     * events of its own day.
     *
     * @defaultValue The system time zone, read on each call.
     */
    timeZone?: string;
};
