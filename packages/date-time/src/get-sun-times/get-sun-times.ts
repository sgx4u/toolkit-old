import type { SunTimesType } from "../types/astronomy.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { dateFromInstant, readDateInput } from "../utils/date-input.util.js";
import {
    instantFromWallTime,
    readDateParts,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import type {
    SunLocationType,
    GetSunTimesArgumentsType,
} from "./get-sun-times.type.js";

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
 * polar night. For latitudes between -65 and 65 the result is within about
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
 * @see {@link getMoonPhase} Returns the moon phase at an instant.
 * @see {@link getSeason} Returns the season of a date.
 */
export function getSunTimes(
    getSunTimesArguments: GetSunTimesArgumentsType,
): SunTimesType | undefined {
    const { date, location, timeZone: timeZoneOption } = getSunTimesArguments;
    if (
        !Number.isFinite(location.latitude) ||
        !Number.isFinite(location.longitude)
    ) {
        return undefined;
    }

    if (location.latitude < -90 || location.latitude > 90) {
        return undefined;
    }

    if (location.longitude < -180 || location.longitude > 180) {
        return undefined;
    }

    const timeZone = resolveTimeZone({ timeZone: timeZoneOption });
    if (timeZone === undefined) return undefined;

    const instant = readDateInput({ value: date, timeZone });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone,
    });
    const localNoon = instantFromWallTime({
        parts: {
            year: parts.year,
            month: parts.month,
            day: parts.day,
            hour: 12,
            minute: 0,
            second: 0,
            millisecond: 0,
        },
        timeZone,
        disambiguation: "compatible",
    }) as number;

    const utcMidnight =
        Math.floor(localNoon / MILLISECONDS_PER_DAY) * MILLISECONDS_PER_DAY;
    const firstNoonUtc =
        utcMidnight +
        Math.round(
            (localNoon -
                utcMidnight -
                (720 - 4 * location.longitude) * 60_000) /
                MILLISECONDS_PER_DAY,
        ) *
            MILLISECONDS_PER_DAY +
        12 * 3_600_000;
    const firstNoon = refinedEvent({
        noonUtc: firstNoonUtc,
        location,
        side: 0,
    });
    if (firstNoon === undefined) return undefined;

    // The rough guess ignores the equation of time; pick the nearer solar day.
    const noonUtc =
        firstNoonUtc +
        Math.round((localNoon - firstNoon.getTime()) / MILLISECONDS_PER_DAY) *
            MILLISECONDS_PER_DAY;
    const solarNoon =
        noonUtc === firstNoonUtc
            ? firstNoon
            : refinedEvent({ noonUtc, location, side: 0 });
    if (solarNoon === undefined) return undefined;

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

/**
 * Refines one sun event by reading the sun position at the candidate time.
 *
 * `side` is `-1` before noon, `1` after noon, and `0` for solar noon.
 *
 * @returns The event, or `undefined` when the sun does not cross `zenith`.
 */
function refinedEvent({
    noonUtc,
    location,
    side,
    zenith,
}: {
    noonUtc: number;
    location: SunLocationType;
    side: -1 | 0 | 1;
    zenith?: number | undefined;
}): Date | undefined {
    let minutes = 720 - 4 * location.longitude;
    for (let iteration = 0; iteration < 3; iteration += 1) {
        const position = sunPosition(
            (noonUtc - 12 * 3_600_000 + minutes * 60_000) /
                MILLISECONDS_PER_DAY +
                2_440_587.5,
        );
        const solarNoonMinutes =
            720 - 4 * location.longitude - position.equationOfTimeMinutes;
        if (side === 0 || zenith === undefined) {
            minutes = solarNoonMinutes;
            continue;
        }

        const angle = hourAngle({
            latitude: location.latitude,
            declination: position.declinationDegrees,
            zenith,
        });
        if (angle === undefined) return undefined;

        minutes = solarNoonMinutes + side * angle * 4;
    }

    return dateFromMinutes({ noonUtc, minutesFromUtcMidnight: minutes });
}

/** Declination and equation of time of the sun at a Julian day. */
function sunPosition(julianDay: number): {
    declinationDegrees: number;
    equationOfTimeMinutes: number;
} {
    const century = (julianDay - 2_451_545) / 36_525;
    const meanLongitude = wrap360(
        280.46646 + century * (36_000.76983 + century * 0.0003032),
    );
    const meanAnomaly =
        357.52911 + century * (35_999.05029 - 0.0001537 * century);
    const eccentricity =
        0.016708634 - century * (0.000042037 + 0.0000001267 * century);
    const anomalyRadians = radians(meanAnomaly);
    const center =
        Math.sin(anomalyRadians) *
            (1.914602 - century * (0.004817 + 0.000014 * century)) +
        Math.sin(2 * anomalyRadians) * (0.019993 - 0.000101 * century) +
        Math.sin(3 * anomalyRadians) * 0.000289;
    const trueLongitude = meanLongitude + center;
    const omega = 125.04 - 1934.136 * century;
    const apparentLongitude =
        trueLongitude - 0.00569 - 0.00478 * Math.sin(radians(omega));
    const meanObliquity =
        23 +
        (26 +
            (21.448 -
                century * (46.815 + century * (0.00059 - century * 0.001813))) /
                60) /
            60;
    const correctedObliquity =
        meanObliquity + 0.00256 * Math.cos(radians(omega));
    const declinationDegrees = degrees(
        Math.asin(
            Math.sin(radians(correctedObliquity)) *
                Math.sin(radians(apparentLongitude)),
        ),
    );
    const tangentSquared = Math.tan(radians(correctedObliquity / 2)) ** 2;
    const longitudeRadians = radians(meanLongitude);
    const equationOfTimeMinutes =
        4 *
        degrees(
            tangentSquared * Math.sin(2 * longitudeRadians) -
                2 * eccentricity * Math.sin(anomalyRadians) +
                4 *
                    eccentricity *
                    tangentSquared *
                    Math.sin(anomalyRadians) *
                    Math.cos(2 * longitudeRadians) -
                0.5 *
                    tangentSquared *
                    tangentSquared *
                    Math.sin(4 * longitudeRadians) -
                1.25 *
                    eccentricity *
                    eccentricity *
                    Math.sin(2 * anomalyRadians),
        );

    return { declinationDegrees, equationOfTimeMinutes };
}

/**
 * Hour angle of a zenith crossing.
 *
 * @returns The hour angle in degrees, or `undefined` when the sun does not cross that zenith.
 */
function hourAngle({
    latitude,
    declination,
    zenith,
}: {
    latitude: number;
    declination: number;
    zenith: number;
}): number | undefined {
    const latitudeRadians = radians(latitude);
    const declinationRadians = radians(declination);
    const cosine =
        Math.cos(radians(zenith)) /
            (Math.cos(latitudeRadians) * Math.cos(declinationRadians)) -
        Math.tan(latitudeRadians) * Math.tan(declinationRadians);
    if (cosine > 1 || cosine < -1) return undefined;

    return degrees(Math.acos(cosine));
}

/**
 * The instant of a sun event.
 *
 */
function dateFromMinutes({
    noonUtc,
    minutesFromUtcMidnight,
}: {
    noonUtc: number;
    minutesFromUtcMidnight: number;
}): Date | undefined {
    const utcMidnight = noonUtc - 12 * 3_600_000;
    return dateFromInstant(utcMidnight + minutesFromUtcMidnight * 60_000);
}

/** An angle in degrees, converted to radians. */
function radians(degreesValue: number): number {
    return (degreesValue * Math.PI) / 180;
}

/** An angle in radians, converted to degrees. */
function degrees(radiansValue: number): number {
    return (radiansValue * 180) / Math.PI;
}

/** An angle wrapped into 0 through 360. */
function wrap360(degreesValue: number): number {
    const wrapped = degreesValue % 360;
    return wrapped < 0 ? wrapped + 360 : wrapped;
}
