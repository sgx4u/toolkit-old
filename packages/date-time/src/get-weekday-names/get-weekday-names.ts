import { cachedDateTimeFormat } from "../utils/date-time-format-cache.util.js";
import { readLocale } from "../utils/locale.util.js";
import { resolveWeekStartsOn } from "../utils/time-zone.util.js";
import type { GetWeekdayNamesArgumentsType } from "./get-weekday-names.type.js";

/**
 * Returns the 7 weekday names, starting on `weekStartsOn`.
 *
 * The names come from `Intl` for a fixed UTC week, so the result does
 * not depend on the system zone. Monday 3 January 2000 is the reference
 * Monday. An unknown `width`, a `weekStartsOn` outside 1 through 7, or
 * an unusable locale gives `undefined`.
 *
 * @example
 * getWeekdayNames({ locale: "en-US" })?.[0]; // "Monday"
 * getWeekdayNames({ locale: "en-US", width: "short" })?.[0]; // "Mon"
 * getWeekdayNames({ locale: "en-US", weekStartsOn: 7 })?.[0]; // "Sunday"
 * @see {@link getMonthNames} Lists the locale's month names.
 * @see {@link getNextWeekday} Finds the next date that falls on a weekday.
 */
export function getWeekdayNames(
    getWeekdayNamesArguments: GetWeekdayNamesArgumentsType = {},
): string[] | undefined {
    const { width = "long", locale } = getWeekdayNamesArguments;
    if (width !== "long" && width !== "short" && width !== "narrow") {
        return undefined;
    }

    const weekStartsOn = resolveWeekStartsOn({
        weekStartsOn: getWeekdayNamesArguments.weekStartsOn,
    });
    if (weekStartsOn === undefined) return undefined;
    if (locale !== undefined && readLocale({ locale }) === undefined) {
        return undefined;
    }

    const formatter = cachedDateTimeFormat({
        locale,
        options: {
            weekday: width,
            calendar: "gregory",
            timeZone: "UTC",
        },
    });
    if (formatter === undefined) return undefined;

    const names: string[] = [];
    for (let offset = 0; offset < 7; offset += 1) {
        const day = 3 + ((weekStartsOn - 1 + offset) % 7);
        names.push(formatter.format(new Date(Date.UTC(2000, 0, day))));
    }

    return names;
}
