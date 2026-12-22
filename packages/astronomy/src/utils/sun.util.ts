import {
    createDate,
    getDateParts,
    type DateInputType,
} from "@sgx4u/date-time-toolkit";
import { MILLISECONDS_PER_DAY } from "../constants/day.constant.js";
import type { SunLocationType } from "../types/astronomy.type.js";
import { degrees, radians, wrap360 } from "./angle.util.js";
import { toJulianDay } from "./julian-day.util.js";

/** Whether both coordinates are finite and in range. */
export function isUsableLocation(location: SunLocationType): boolean {
    return (
        Math.abs(location.latitude) <= 90 && Math.abs(location.longitude) <= 180
    );
}

/**
 * Finds the solar day of a civil day: the one whose noon is nearest to local
 * noon.
 *
 * @returns Solar noon, and noon UTC of the day it is counted from, or `undefined` when the date, the zone or the location is not usable or solar noon is outside the range of `Date`.
 */
export function findSolarDay({
    date,
    location,
    timeZone,
}: {
    date: DateInputType;
    location: SunLocationType;
    timeZone: string | undefined;
}): { noonUtc: number; solarNoon: Date } | undefined {
    if (!isUsableLocation(location)) return undefined;

    const zone = timeZone === undefined ? {} : { timeZone };
    const parts = getDateParts({ date, ...zone });
    if (parts === undefined) return undefined;

    const { year, month, day } = parts;
    const localNoon = createDate({
        year,
        month,
        day,
        hour: 12,
        ...zone,
    })?.getTime();
    if (localNoon === undefined) return undefined;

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

    return { noonUtc, solarNoon };
}

/**
 * Refines one sun event by reading the sun position at the candidate time.
 *
 * `side` is `-1` before noon, `1` after noon, and `0` for solar noon.
 *
 * @returns The event, or `undefined` when the sun does not cross `zenith`.
 */
export function refinedEvent({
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
        const position = readSun(
            toJulianDay(noonUtc - 12 * 3_600_000 + minutes * 60_000),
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

/**
 * Position of the sun at a Julian day: its declination, the equation of time
 * and the longitude before nutation, which cancels out against the moon's.
 */
export function readSun(julianDay: number): {
    declinationDegrees: number;
    equationOfTimeMinutes: number;
    longitudeDegrees: number;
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

    return {
        declinationDegrees,
        equationOfTimeMinutes,
        longitudeDegrees: trueLongitude - 0.00569,
    };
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

/** The instant of a sun event, or `undefined` when it is outside the range of `Date`. */
function dateFromMinutes({
    noonUtc,
    minutesFromUtcMidnight,
}: {
    noonUtc: number;
    minutesFromUtcMidnight: number;
}): Date | undefined {
    const utcMidnight = noonUtc - 12 * 3_600_000;
    const instant = new Date(utcMidnight + minutesFromUtcMidnight * 60_000);

    return Number.isNaN(instant.getTime()) ? undefined : instant;
}
