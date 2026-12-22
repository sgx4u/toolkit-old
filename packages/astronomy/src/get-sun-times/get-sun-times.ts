import type { SunTimesType } from "../types/astronomy.type.js";
import type { GetSunTimesArgumentsType } from "./get-sun-times.type.js";
import { findSolarDay, refinedEvent } from "../utils/sun.util.js";

const officialZenith = 90.833;
const civilZenith = 96;

/**
 * Returns sunrise, sunset, solar noon, and civil twilight for one day.
 *
 * The day is the civil day of `date` in `timeZone`. The events are those of
 * the solar day whose noon is nearest to local noon of that civil day, so a
 * zone far from the longitude of the place, such as Pacific/Apia, still gets
 * the events of its own day.
 *
 * The calculation is the NOAA solar-position approximation, iterated at the
 * candidate instant. `sunrise` and `sunset` are absent during polar day or
 * polar night; the altitude `getSunPosition` gives at `solarNoon` tells which
 * of the two it is. For latitudes between -65 and 65 the result is within about
 * one minute of the refraction-corrected sunrise. At the equator on the
 * March equinox that instant is near 06:04 UTC, because of the equation of
 * time and the 0.833° sunrise zenith, not 06:00. The further `date` is from
 * the year 2000 the less exact the times are, and near the ends of the
 * `Date` range (the last day, and some days in roughly the first four
 * months) solar noon can fall outside it, so the result is `undefined`.
 * Latitude must be -90 through 90 and longitude -180 through 180. A date
 * that is not a real date, a coordinate that is not a finite number in
 * range, a time zone the runtime cannot use, or a solar noon outside the
 * range of `Date` gives `undefined`. An event outside that range is left
 * out. The input is not mutated, and the result Dates are new objects.
 *
 * @returns The sun events for that day, or `undefined` when `date` is not usable or solar noon is outside the range of `Date`. An event outside that range is left out.
 * @example
 * getSunTimes({ date: "2024-03-20T12:00:00Z", location: { latitude: 0, longitude: 0 }, timeZone: "UTC" })?.sunrise?.toISOString() // "2024-03-20T06:04:01.924Z"
 * getSunTimes({ date: "2024-06-21T12:00:00Z", location: { latitude: 40.7, longitude: -74 }, timeZone: "America/New_York" })?.solarNoon.toISOString() // "2024-06-21T16:57:58.186Z"
 * getSunTimes({ date: "2024-06-21T12:00:00Z", location: { latitude: 90, longitude: 0 }, timeZone: "UTC" })?.sunrise // undefined
 * @see {@link getSunTimesAtAltitude} Returns when the sun crosses any other altitude, for the golden hour or another twilight.
 * @see {@link getSunPosition} Returns where the sun is at one instant.
 */
export function getSunTimes({
    date,
    location,
    timeZone,
}: GetSunTimesArgumentsType): SunTimesType | undefined {
    const day = findSolarDay({ date, location, timeZone });
    if (day === undefined) return undefined;

    const { noonUtc, solarNoon } = day;
    const result: SunTimesType = { solarNoon };
    const sunrise = refinedEvent({
        noonUtc,
        location,
        side: -1,
        zenith: officialZenith,
    });
    const sunset = refinedEvent({
        noonUtc,
        location,
        side: 1,
        zenith: officialZenith,
    });
    const civilDawn = refinedEvent({
        noonUtc,
        location,
        side: -1,
        zenith: civilZenith,
    });
    const civilDusk = refinedEvent({
        noonUtc,
        location,
        side: 1,
        zenith: civilZenith,
    });
    if (sunrise !== undefined) {
        result.sunrise = sunrise;
    }

    if (sunset !== undefined) {
        result.sunset = sunset;
    }

    if (civilDawn !== undefined) {
        result.civilDawn = civilDawn;
    }

    if (civilDusk !== undefined) {
        result.civilDusk = civilDusk;
    }

    return result;
}
