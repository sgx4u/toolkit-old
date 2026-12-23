/**
 * A place on Earth. Latitude and longitude are degrees. North and east are positive.
 */
export type SunLocationType = {
    /** Degrees north of the equator, from -90 to 90. Negative is south. */
    latitude: number;
    /** Degrees east of Greenwich, from -180 to 180. Negative is west. */
    longitude: number;
};

/**
 * Sun events for one civil day at one location.
 *
 * `sunrise` and `sunset` are absent during polar day and polar night.
 * Dawn and dusk are the moments the sun is 6 degrees below the horizon.
 */
export type SunTimesType = {
    solarNoon: Date;
    sunrise?: Date;
    sunset?: Date;
    civilDawn?: Date;
    civilDusk?: Date;
};

/** One of the eight named phases of the Moon. */
export type MoonPhaseNameType =
    | "new-moon"
    | "waxing-crescent"
    | "first-quarter"
    | "waxing-gibbous"
    | "full-moon"
    | "waning-gibbous"
    | "last-quarter"
    | "waning-crescent";

/** One of the four phases the calendar marks. */
export type PrincipalMoonPhaseType =
    "new-moon" | "first-quarter" | "full-moon" | "last-quarter";

/** Phase of the Moon at one instant. */
export type MoonPhaseType = {
    /**
     * Place in the cycle, in `[0, 1)`: 0 is the new moon, 0.25 the first
     * quarter, 0.5 the full moon and 0.75 the last quarter.
     */
    fraction: number;
    /** Share of the disc that is lit, from 0 at the new moon to 1 at the full moon. */
    illumination: number;
    /** The nearest of the eight named phases. */
    name: MoonPhaseNameType;
};
