import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput, readNowInput } from "../utils/date-input.util.js";
import { readLocale } from "../utils/locale.util.js";
import { chooseRelativeTime } from "../utils/relative-time.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import { isTimeUnit } from "../utils/unit.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { FormatRelativeTimeArgumentsType } from "./format-relative-time.type.js";

/**
 * Formats a date as relative time, such as `3 days ago` or `in 2 hours`.
 *
 * The call takes the date itself or one arguments object. The text comes
 * from `Intl.RelativeTimeFormat`. A millisecond result uses
 * `Intl.NumberFormat`, because relative time has no millisecond unit.
 * Calendar units, such as days and months, and date-only strings follow
 * `timeZone`. `"auto"` chooses the unit from the elapsed time and does
 * not choose weeks. A value of zero is never negative zero. An unknown
 * `style`, `numeric`, or `unit`, an unusable locale or zone, or a date
 * or `now` that is not usable gives `undefined`.
 *
 * @example
 * formatRelativeTime({
 *     date: "2026-01-04T00:00:00Z",
 *     now: "2026-01-01T00:00:00Z",
 *     locale: "en",
 * }); // "in 3 days"
 * formatRelativeTime({
 *     date: "2026-01-01T03:00:00Z",
 *     now: "2026-01-01T00:00:00Z",
 *     locale: "en",
 *     unit: "hour",
 * }); // "in 3 hours"
 * @see {@link getRelativeTimeParts} Returns the value and the unit before formatting.
 * @see {@link formatRelativeCalendarDay} Writes today, yesterday, or a weekday with a time.
 */
export function formatRelativeTime(
    input: DateInputType | FormatRelativeTimeArgumentsType,
): string | undefined {
    const {
        date,
        now,
        unit = "auto",
        style = "long",
        numeric = "auto",
        locale,
        timeZone,
    }: FormatRelativeTimeArgumentsType = isArgumentsObject(input)
        ? input
        : { date: input };
    if (style !== "long" && style !== "short" && style !== "narrow") {
        return undefined;
    }
    if (numeric !== "always" && numeric !== "auto") return undefined;
    if (unit !== "auto" && !isTimeUnit(unit)) return undefined;
    if (locale !== undefined && readLocale({ locale }) === undefined) {
        return undefined;
    }

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;

    const instant = readDateInput({ value: date, timeZone: zone });
    if (instant === undefined) return undefined;

    const reference = readNowInput({ now, timeZone: zone });
    if (reference === undefined) return undefined;

    const parts = chooseRelativeTime({
        laterEpoch: instant.getTime(),
        earlierEpoch: reference.getTime(),
        timeZone: zone,
        unit,
    });
    if (parts.unit === "millisecond") {
        return new Intl.NumberFormat(locale, {
            style: "unit",
            unit: "millisecond",
            unitDisplay: style,
        }).format(parts.value);
    }

    return new Intl.RelativeTimeFormat(locale, {
        style,
        numeric,
    }).format(parts.value, parts.unit);
}
