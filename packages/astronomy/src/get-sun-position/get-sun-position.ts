import { toDate } from "@sgx4u/date-time-toolkit";
import type {
    GetSunPositionArgumentsType,
    SunPositionType,
} from "./get-sun-position.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/day.constant.js";
import { degrees, radians, wrap360 } from "../utils/angle.util.js";
import { toJulianDay } from "../utils/julian-day.util.js";
import { isUsableLocation, readSun } from "../utils/sun.util.js";

/**
 * Returns the height and the compass direction of the sun at an instant.
 *
 * Use it for the direction of a shadow, the light in a map or a room, or to
 * ask whether it is day: the sun is up when `altitude` is above about -0.833.
 * The altitude is the geometric one, without the bending of light in the air,
 * which lifts a sun at the horizon by about half a degree. Both angles are
 * within about 0.1° between the years 1900 and 2100. When the sun is straight
 * overhead its direction has no meaning, and at a pole it is measured from the
 * meridian of `longitude`. A date that is not a real date, or a coordinate
 * that is not a finite number in range, gives `undefined`. The input is not
 * mutated.
 *
 * @example
 * getSunPosition({ date: "2024-06-21T17:00:00Z", location: { latitude: 40.7, longitude: -74 } })
 * // { altitude: 72.7, azimuth: 181.6 } (rounded)
 * @see {@link getSunTimes} Returns sunrise, sunset and solar noon.
 * @see {@link getSunTimesAtAltitude} Returns when the sun is at an altitude.
 */
export function getSunPosition({
    date,
    location,
}: GetSunPositionArgumentsType): SunPositionType | undefined {
    const timestamp = toDate(date)?.getTime();
    if (timestamp === undefined || !isUsableLocation(location)) {
        return undefined;
    }

    const { declinationDegrees, equationOfTimeMinutes } = readSun(
        toJulianDay(timestamp),
    );
    const dayFraction = (timestamp / MILLISECONDS_PER_DAY) % 1;
    const hourAngle = radians(
        dayFraction * 360 +
            equationOfTimeMinutes / 4 +
            location.longitude -
            180,
    );
    const latitude = radians(location.latitude);
    const declination = radians(declinationDegrees);
    const sine =
        Math.sin(latitude) * Math.sin(declination) +
        Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle);

    return {
        // Rounding can push the sine just past 1 when the sun is overhead.
        altitude: degrees(Math.asin(Math.min(1, Math.max(-1, sine)))),
        azimuth: wrap360(
            180 +
                degrees(
                    Math.atan2(
                        Math.sin(hourAngle),
                        Math.cos(hourAngle) * Math.sin(latitude) -
                            Math.tan(declination) * Math.cos(latitude),
                    ),
                ),
        ),
    };
}
