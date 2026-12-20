import type { SeasonType } from "../types/astronomy.type.js";
import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { GetSeasonArgumentsType } from "./get-season.type.js";

const northern: readonly SeasonType[] = [
    "winter",
    "winter",
    "spring",
    "spring",
    "spring",
    "summer",
    "summer",
    "summer",
    "autumn",
    "autumn",
    "autumn",
    "winter",
];

/**
 * Returns the season for a date.
 *
 * The call takes the date itself or one arguments object. Northern
 * meteorological seasons are spring in March through May, summer in June
 * through August, autumn in September through November, and winter in
 * December through February. Astronomical boundaries are about 20 March,
 * 21 June, 22 September, and 21 December, accurate to about a day. The
 * southern hemisphere uses the same boundaries and the opposite name for
 * both methods, so the astronomical `"spring"` of the north is `"autumn"`
 * in the south. The season is read from the wall-clock date in `timeZone`.
 * A date that is not a real date, an unknown hemisphere or method, or a
 * time zone the runtime cannot use gives `undefined`. The input is not
 * mutated.
 *
 * @example
 * getSeason({ date: "2026-07-01T00:00:00Z", timeZone: "UTC" }) // "summer"
 * getSeason({ date: "2026-07-01T00:00:00Z", timeZone: "UTC", hemisphere: "southern" }) // "winter"
 * getSeason({ date: "2026-03-01T00:00:00Z", timeZone: "UTC" }) // "spring"
 * getSeason({ date: "2026-03-01T00:00:00Z", timeZone: "UTC", method: "astronomical" }) // "winter"
 * @see {@link getQuarter} Returns the calendar quarter of a date.
 * @see {@link getSunTimes} Returns sunrise, sunset, and solar noon.
 * @see {@link getMoonPhase} Returns the moon phase at an instant.
 */
export function getSeason(
    input: DateInputType | GetSeasonArgumentsType,
): SeasonType | undefined {
    const {
        date,
        hemisphere = "northern",
        method = "meteorological",
        timeZone: timeZoneOption,
    }: GetSeasonArgumentsType = isArgumentsObject(input)
        ? input
        : { date: input };
    if (hemisphere !== "northern" && hemisphere !== "southern") {
        return undefined;
    }

    if (method !== "meteorological" && method !== "astronomical") {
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
    const month =
        hemisphere === "southern" ? ((parts.month + 5) % 12) + 1 : parts.month;
    if (method === "astronomical") {
        return astronomicalSeason({
            month: parts.month,
            day: parts.day,
            hemisphere,
        });
    }

    return northern[month - 1] as SeasonType;
}

/**
 * A mean-orbit approximation of the equinoxes and solstices, accurate to
 * about a day. The southern hemisphere swaps the names.
 */
function astronomicalSeason({
    month,
    day,
    hemisphere,
}: {
    month: number;
    day: number;
    hemisphere: "northern" | "southern";
}): SeasonType {
    const dayOfYear = monthDayNumber({ month, day });
    const northernSeason = seasonFromDay(dayOfYear);
    if (hemisphere === "northern") return northernSeason;

    const swapped: Record<SeasonType, SeasonType> = {
        spring: "autumn",
        summer: "winter",
        autumn: "spring",
        winter: "summer",
    };
    return swapped[northernSeason];
}

/**
 * Approximate northern boundaries: March 20, June 21, September 22, December 21.
 */
function seasonFromDay(dayOfYear: number): SeasonType {
    if (dayOfYear >= 355 || dayOfYear < 79) return "winter";
    if (dayOfYear < 172) return "spring";
    if (dayOfYear < 265) return "summer";

    return "autumn";
}

/** Day of a common year for a month and day, used by the astronomical approximation. */
function monthDayNumber({
    month,
    day,
}: {
    month: number;
    day: number;
}): number {
    const lengths = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let total = day;
    for (let index = 1; index < month; index += 1) {
        total += lengths[index] as number;
    }

    return total;
}
