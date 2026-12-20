import type { DateInputType } from "../types/date-input.type.js";
import type { WeekdayType } from "../types/time.type.js";
import { dateFromInstant, readDateInput } from "./date-input.util.js";
import {
    addGregorianDays,
    gregorianDayNumber,
    isoWeekdayNumber,
} from "./gregorian.util.js";
import { readIntegerInRange } from "./integer.util.js";
import { readDateParts, resolveTimeZone } from "./time-zone.util.js";
import { startOfExistingCivilDay } from "./wall-time.util.js";

/** Week rules reported by `Intl` for a locale. */
type LocaleWeekInfoType = {
    firstDay: WeekdayType;
    weekendDays: WeekdayType[];
    minimumDaysInFirstWeek: number;
};

/** How many ISO weeks a year contains. */
export function isoWeeksInYear(year: number): 52 | 53 {
    const december28 = isoWeekOfDate({ year, month: 12, day: 28 });
    return december28.week === 53 ? 53 : 52;
}

/**
 * Week of the month, from 1 through 6.
 *
 */
export function weekOfMonth({
    year,
    month,
    day,
    weekStartsOn,
}: {
    year: number;
    month: number;
    day: number;
    weekStartsOn: WeekdayType;
}): number {
    const firstWeekday = isoWeekdayNumber({ year, month, day: 1 });
    const leadingDays = (firstWeekday - weekStartsOn + 7) % 7;
    return Math.floor((day + leadingDays - 1) / 7) + 1;
}

/**
 * Day of the year, from 1 through 366.
 *
 */
export function dayOfYear({
    year,
    month,
    day,
}: {
    year: number;
    month: number;
    day: number;
}): number {
    return (
        gregorianDayNumber({ year, month, day }) -
        gregorianDayNumber({ year, month: 1, day: 1 }) +
        1
    );
}

/**
 * Week rules for a locale, or the ISO defaults when the runtime has none.
 *
 */
export function localeWeekInfo(locale?: string): LocaleWeekInfoType {
    try {
        const tag =
            locale ?? new Intl.DateTimeFormat().resolvedOptions().locale;
        const intlLocale = new Intl.Locale(tag);
        const info = readWeekInfo(intlLocale);
        if (info !== undefined) return info;
    } catch {
        // The runtime locale can be missing week data. The ISO defaults apply.
    }

    return {
        firstDay: 1,
        weekendDays: [6, 7],
        minimumDaysInFirstWeek: 4,
    };
}

/**
 * ISO week and week-year of a calendar date.
 *
 * Week 1 is the week that contains the first Thursday of the year. The
 * result can belong to the previous or next calendar year.
 *
 * @returns The ISO week, from 1 through 53, and the week-year.
 */
export function isoWeekOfDate({
    year,
    month,
    day,
}: {
    year: number;
    month: number;
    day: number;
}): { week: number; weekYear: number } {
    return weekOfDate({
        year,
        month,
        day,
        weekStartsOn: 1,
        minimumDaysInFirstWeek: 4,
    });
}

/**
 * Regions whose first week needs four days, from CLDR 49 `weekData.minDays`.
 * Every other region needs one day.
 */
const fourDayRegions = new Set([
    "AD",
    "AN",
    "AT",
    "AX",
    "BE",
    "BG",
    "CH",
    "CZ",
    "DE",
    "DK",
    "EE",
    "ES",
    "FI",
    "FJ",
    "FO",
    "FR",
    "GB",
    "GF",
    "GG",
    "GI",
    "GP",
    "GR",
    "HU",
    "IE",
    "IM",
    "IS",
    "IT",
    "JE",
    "LI",
    "LT",
    "LU",
    "MC",
    "MQ",
    "NL",
    "NO",
    "PL",
    "PT",
    "RE",
    "RU",
    "SE",
    "SJ",
    "SK",
    "SM",
    "VA",
]);

/** The region of a `-u-rg-` key, such as `gb` in `en-US-u-rg-gbzzzz`. */
const regionOverridePattern =
    /-u(?:-[a-z0-9]{2,8})*?-rg-([a-z]{2})[a-z0-9]{4}(?:-|$)/i;

/**
 * The days the first week needs in the locale's region, for a runtime whose
 * week data leaves them out. A locale with no region, such as `de`, uses its
 * likely region.
 */
function regionMinimumDays(intlLocale: Intl.Locale): number {
    // A `-u-rg-` key overrides the region for regional preferences such as
    // the week, as the runtime's own `firstDay` already shows.
    const override = regionOverridePattern
        .exec(intlLocale.toString())?.[1]
        ?.toUpperCase();
    const region =
        override ?? intlLocale.region ?? intlLocale.maximize().region;

    return region !== undefined && fourDayRegions.has(region) ? 4 : 1;
}

/**
 * @returns Normalized week rules, or `undefined` when the runtime has none.
 */
function readWeekInfo(intlLocale: Intl.Locale): LocaleWeekInfoType | undefined {
    const localeWithWeek = intlLocale as Intl.Locale & {
        getWeekInfo?: () => RuntimeWeekInfoType;
        weekInfo?: RuntimeWeekInfoType;
    };
    const info =
        typeof localeWithWeek.getWeekInfo === "function"
            ? localeWithWeek.getWeekInfo()
            : localeWithWeek.weekInfo;
    if (info?.firstDay === undefined || !Array.isArray(info.weekend)) {
        return undefined;
    }

    const firstDay = normalizeWeekday(info.firstDay);
    const weekendDays = info.weekend.map((day) => normalizeWeekday(day));
    const minimum =
        info.minimalDays ?? info.minimumDays ?? regionMinimumDays(intlLocale);
    if (
        firstDay === undefined ||
        weekendDays.some((day) => day === undefined)
    ) {
        return undefined;
    }

    return {
        firstDay,
        weekendDays: weekendDays.filter(
            (day): day is WeekdayType => day !== undefined,
        ),
        minimumDaysInFirstWeek: minimum,
    };
}

/**
 * Week number for a week start and a minimum first-week length.
 *
 */
export function weekOfDate({
    year,
    month,
    day,
    weekStartsOn,
    minimumDaysInFirstWeek,
}: {
    year: number;
    month: number;
    day: number;
    weekStartsOn: WeekdayType;
    minimumDaysInFirstWeek: number;
}): { week: number; weekYear: number } {
    const dayNumber = gregorianDayNumber({ year, month, day });
    const firstDayOf = (weekYear: number) =>
        firstDayOfWeekOne({ weekYear, weekStartsOn, minimumDaysInFirstWeek });
    let weekYear = year;
    if (dayNumber < firstDayOf(year)) {
        weekYear -= 1;
    } else if (dayNumber >= firstDayOf(year + 1)) {
        weekYear += 1;
    }

    const week = Math.floor((dayNumber - firstDayOf(weekYear)) / 7) + 1;

    return { week, weekYear };
}

/**
 * @returns The ISO weekday, or `undefined` when the number is outside 1 through 7.
 */
function normalizeWeekday(day: number): WeekdayType | undefined {
    if (day === 0) return 7;
    if (day >= 1 && day <= 7) return day as WeekdayType;

    return undefined;
}

/**
 * @returns The day number of the day that starts week 1.
 */
function firstDayOfWeekOne({
    weekYear,
    weekStartsOn,
    minimumDaysInFirstWeek,
}: {
    weekYear: number;
    weekStartsOn: WeekdayType;
    minimumDaysInFirstWeek: number;
}): number {
    const january1 = { year: weekYear, month: 1, day: 1 };
    const daysBefore = (isoWeekdayNumber(january1) - weekStartsOn + 7) % 7;
    const isWeekOne = 7 - daysBefore >= minimumDaysInFirstWeek;

    return gregorianDayNumber(january1) - daysBefore + (isWeekOne ? 0 : 7);
}

/**
 * The start of the next or previous day that falls on `weekday`.
 *
 * @returns The start of the chosen day, or `undefined` when the inputs are not usable.
 */
export function stepToWeekday({
    weekdayArguments,
    direction,
}: {
    weekdayArguments: {
        date: DateInputType;
        weekday: WeekdayType;
        includeCurrentDay?: boolean;
        timeZone?: string;
    };
    direction: 1 | -1;
}): Date | undefined {
    const checkedWeekday = readIntegerInRange({
        value: weekdayArguments.weekday,
        minimum: 1,
        maximum: 7,
    }) as WeekdayType | undefined;
    if (checkedWeekday === undefined) return undefined;

    const includeCurrentDay = weekdayArguments.includeCurrentDay ?? false;

    const timeZone = resolveTimeZone({
        timeZone: weekdayArguments.timeZone,
    });
    if (timeZone === undefined) return undefined;

    const instant = readDateInput({
        value: weekdayArguments.date,
        timeZone,
    });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone,
    });
    let distance =
        direction === 1
            ? (checkedWeekday - parts.weekday + 7) % 7
            : (parts.weekday - checkedWeekday + 7) % 7;
    if (distance === 0 && !includeCurrentDay) {
        distance = 7;
    }

    // A zone that skipped the day whole has no such weekday that week, so
    // the search goes on to the same weekday one week further.
    for (const dayCount of [distance, distance + 7]) {
        const start = startOfExistingCivilDay({
            date: addGregorianDays({
                year: parts.year,
                month: parts.month,
                day: parts.day,
                dayCount: direction * dayCount,
            }),
            timeZone,
        });
        if (start !== undefined) return dateFromInstant(start);
    }

    return undefined;
}

/** Week fields as `Intl.Locale` exposes them, under either name. */
type RuntimeWeekInfoType = {
    firstDay?: number;
    weekend?: readonly number[];
    minimalDays?: number;
    minimumDays?: number;
};
