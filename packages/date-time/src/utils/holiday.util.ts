import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import type {
    HolidayType,
    HolidayRuleType,
    ObservancePolicyType,
} from "../types/holiday.type.js";
import type { CalendarDateType, WeekdayType } from "../types/time.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { readIntegerInRange } from "./integer.util.js";
import { readDateInput } from "./date-input.util.js";
import { parseStrictDateString } from "./date-string.util.js";
import { isDateValue } from "./date-value.util.js";
import {
    addGregorianDays,
    daysInGregorianMonth,
    gregorianDayNumber,
    isDateRangeYear,
    isRealGregorianDay,
    isoWeekdayNumber,
    utcEpochMilliseconds,
} from "./gregorian.util.js";
import { formatCalendarText } from "./iso.util.js";
import { readDateParts } from "./time-zone.util.js";

const defaultWeekend: readonly WeekdayType[] = [6, 7];

/**
 * Holiday rules expanded to `{ date, name }`.
 *
 * `date` is the observed calendar day, as `YYYY-MM-DD`.
 *
 * @returns The list, or `undefined` when `year` is not an integer in the `Date` range.
 */
export function configuredHolidaysInYear({
    year,
    rules,
}: {
    year: number;
    rules: readonly HolidayRuleType[];
}): ConfiguredHolidayType[] | undefined {
    if (!isDateRangeYear(year)) return undefined;

    return holidaysInYear({ year, rules }).map((holiday) => ({
        date: formatCalendarText({
            year: holiday.observedDate.year,
            month: holiday.observedDate.month,
            day: holiday.observedDate.day,
        }),
        name: holiday.name,
    }));
}

/**
 * Holidays produced by a list of rules in one year, sorted by observed date.
 *
 * A holiday is listed in the year of its own date, even when the observed
 * day falls in the neighbouring year. A year missing from a `"year-table"`
 * rule produces nothing for that rule. A holiday that stays on its own date
 * is placed before the substitutes, so a substitute never takes a day that
 * another holiday owns. When a substitute day lands on a taken day, it moves
 * forward to the next free day. Policies other than `"none"` also skip
 * Saturday and Sunday while moving. Two holidays that stay on the same date
 * both keep it.
 */
export function holidaysInYear({
    year,
    rules,
}: {
    year: number;
    rules: readonly HolidayRuleType[];
}): HolidayType[] {
    const weekendDays = defaultWeekend;
    const staying: PlacedHolidayType[] = [];
    const moving: PlacedHolidayType[] = [];
    for (const rule of rules) {
        if (!ruleIsActive({ rule, year })) {
            continue;
        }

        const policy = rule.observed ?? "none";
        for (const date of datesForRule({ rule, year })) {
            const observedDate = observeDate({ date, policy, weekendDays });
            (dateKey(observedDate) === dateKey(date) ? staying : moving).push({
                isSubstitute: dateKey(observedDate) !== dateKey(date),
                policy,
                holiday: {
                    name: rule.name,
                    type: rule.type ?? "public",
                    // Copies, so a caller cannot change the rule's own table.
                    date: { ...date },
                    observedDate: { ...observedDate },
                },
            });
        }
    }

    const taken = new Set<string>();
    const placed: HolidayType[] = [];
    for (const { isSubstitute, policy, holiday } of [...staying, ...moving]) {
        let observed = holiday.observedDate;
        // A holiday on its own date keeps it; only a substitute day yields.
        if (isSubstitute && policy !== "none") {
            while (
                taken.has(dateKey(observed)) ||
                isWeekend({ date: observed, weekendDays })
            ) {
                observed = addGregorianDays({ ...observed, dayCount: 1 });
            }
        }

        taken.add(dateKey(observed));
        placed.push({ ...holiday, observedDate: observed });
    }

    if (
        rules.some(
            (rule) =>
                rule.date.kind === "japan-rest-days" &&
                ruleIsActive({ rule, year }),
        )
    ) {
        addJapanRestDays({ year, placed, taken });
    }

    return placed.sort((first, second) => {
        const byDate =
            gregorianDayNumber(first.observedDate) -
            gregorianDayNumber(second.observedDate);

        // Code-unit order, so the result does not depend on the runtime locale.
        if (byDate !== 0) return byDate;
        if (first.name === second.name) return 0;

        return first.name < second.name ? -1 : 1;
    });
}

/**
 * Adds Japan's substitute holidays and citizen's holidays to a placed year.
 *
 * A Sunday holiday keeps its own date. The next day that is not already a
 * holiday becomes a substitute holiday. From 1986, a day other than a Sunday
 * that is not a holiday and whose neighbours are holidays becomes a
 * citizen's holiday.
 */
function addJapanRestDays({
    year,
    placed,
    taken,
}: {
    year: number;
    placed: HolidayType[];
    taken: Set<string>;
}): void {
    const sundayHolidays = placed.filter(
        (holiday) =>
            holiday.date.year === year && isoWeekdayNumber(holiday.date) === 7,
    );
    for (const holiday of sundayHolidays) {
        let candidate = addGregorianDays({ ...holiday.date, dayCount: 1 });
        while (taken.has(dateKey(candidate))) {
            candidate = addGregorianDays({ ...candidate, dayCount: 1 });
        }
        taken.add(dateKey(candidate));
        placed.push({
            name: "Substitute Holiday",
            type: "public",
            date: { ...candidate },
            observedDate: { ...candidate },
        });
    }

    if (year < 1986) return;

    const start = { year, month: 1, day: 1 };
    const end = { year, month: 12, day: 31 };
    let cursor = start;
    while (gregorianDayNumber(cursor) <= gregorianDayNumber(end)) {
        const previous = addGregorianDays({ ...cursor, dayCount: -1 });
        const next = addGregorianDays({ ...cursor, dayCount: 1 });
        if (
            !taken.has(dateKey(cursor)) &&
            isoWeekdayNumber(cursor) !== 7 &&
            taken.has(dateKey(previous)) &&
            taken.has(dateKey(next))
        ) {
            taken.add(dateKey(cursor));
            placed.push({
                name: "Citizen's Holiday",
                type: "public",
                date: { ...cursor },
                observedDate: { ...cursor },
            });
        }
        cursor = next;
    }
}

/** A holiday with the policy that placed it. */
type PlacedHolidayType = {
    /** Whether the observed day is a substitute for the holiday's own date. */
    isSubstitute: boolean;
    policy: ObservancePolicyType;
    holiday: HolidayType;
};

/** Rule is active. */
function ruleIsActive({
    rule,
    year,
}: {
    rule: HolidayRuleType;
    year: number;
}): boolean {
    if (rule.activeFromYear !== undefined && year < rule.activeFromYear) {
        return false;
    }

    if (rule.activeUntilYear !== undefined && year > rule.activeUntilYear) {
        return false;
    }

    return true;
}

/** @returns Every date the rule produces. A missing year table returns none. */
function datesForRule({
    rule,
    year,
}: {
    rule: HolidayRuleType;
    year: number;
}): CalendarDateType[] {
    const ruleDate = rule.date;
    if (ruleDate.kind === "fixed") {
        const date = { year, month: ruleDate.month, day: ruleDate.day };

        return isRealGregorianDay(date) ? [date] : [];
    }

    if (ruleDate.kind === "nth-weekday") {
        const date = nthWeekday({
            year,
            month: ruleDate.month,
            weekday: ruleDate.weekday,
            occurrence: ruleDate.occurrence,
        });

        return date === undefined ? [] : [date];
    }

    if (ruleDate.kind === "easter-offset") {
        const easter = easterSunday({
            year,
            tradition: ruleDate.tradition ?? "western",
        });
        if (easter === undefined) return [];

        return [
            addGregorianDays({
                year: easter.year,
                month: easter.month,
                day: easter.day,
                dayCount: ruleDate.days,
            }),
        ];
    }

    if (ruleDate.kind === "year-table") {
        // Only the table's own keys count, so `Object.prototype` adds nothing.
        const published = Object.hasOwn(ruleDate.dates, year)
            ? ruleDate.dates[year]
            : undefined;
        return published === undefined ? [] : [published];
    }

    if (ruleDate.kind === "japan-rest-days") {
        return [];
    }

    return intlCalendarDates({
        year,
        calendar: ruleDate.calendar,
        month: ruleDate.month,
        day: ruleDate.day,
    });
}

/**
 * Moves a holiday off a weekend according to a policy.
 *
 * @returns The substitute date. `"none"` returns `date`.
 */
export function observeDate({
    date,
    policy,
    weekendDays = defaultWeekend,
}: {
    date: CalendarDateType;
    policy: ObservancePolicyType;
    weekendDays?: readonly WeekdayType[] | undefined;
}): CalendarDateType {
    if (policy === "none" || !isWeekend({ date, weekendDays })) return date;
    if (policy === "nearest-weekday") {
        const weekday = isoWeekdayNumber({
            year: date.year,
            month: date.month,
            day: date.day,
        });
        const preferred = weekday === 7 ? 1 : -1;
        for (let distance = 1; distance <= 6; distance += 1) {
            for (const direction of [preferred, -preferred]) {
                const candidate = addGregorianDays({
                    year: date.year,
                    month: date.month,
                    day: date.day,
                    dayCount: direction * distance,
                });
                if (!isWeekend({ date: candidate, weekendDays })) {
                    return candidate;
                }
            }
        }

        return addGregorianDays({
            year: date.year,
            month: date.month,
            day: date.day,
            dayCount: preferred,
        });
    }

    if (policy === "next-monday") {
        const weekday = isoWeekdayNumber({
            year: date.year,
            month: date.month,
            day: date.day,
        });
        const daysUntilMonday = weekday === 7 ? 1 : 8 - weekday;

        return addGregorianDays({
            year: date.year,
            month: date.month,
            day: date.day,
            dayCount: daysUntilMonday,
        });
    }

    if (policy === "sunday-to-monday") {
        const weekday = isoWeekdayNumber({
            year: date.year,
            month: date.month,
            day: date.day,
        });
        if (weekday !== 7) return date;

        return addGregorianDays({
            year: date.year,
            month: date.month,
            day: date.day,
            dayCount: 1,
        });
    }

    let cursor = date;
    do {
        cursor = addGregorianDays({
            year: cursor.year,
            month: cursor.month,
            day: cursor.day,
            dayCount: 1,
        });
    } while (isWeekend({ date: cursor, weekendDays }));
    return cursor;
}

/** Date key. */
function dateKey(date: CalendarDateType): string {
    return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

/** Days treated as the weekend. */
function isWeekend({
    date,
    weekendDays,
}: {
    date: CalendarDateType;
    weekendDays: readonly WeekdayType[];
}): boolean {
    return weekendDays.includes(
        isoWeekdayNumber({ year: date.year, month: date.month, day: date.day }),
    );
}

/**
 * @returns The date, or `undefined` when it does not exist.
 */
function nthWeekday({
    year,
    month,
    weekday,
    occurrence,
}: {
    year: number;
    month: number;
    weekday: WeekdayType;
    occurrence: number;
}): CalendarDateType | undefined {
    const firstWeekday = isoWeekdayNumber({ year, month, day: 1 });
    const firstOffset = (weekday - firstWeekday + 7) % 7;
    const index = occurrence > 0 ? occurrence - 1 : undefined;
    if (index !== undefined) {
        const day = 1 + firstOffset + index * 7;
        const probe = addGregorianDays({
            year,
            month,
            day: 1,
            dayCount: day - 1,
        });

        return probe.month === month ? probe : undefined;
    }

    const lastDay = addGregorianDays({
        year,
        month: month + 1,
        day: 1,
        dayCount: -1,
    });
    const lastWeekday = isoWeekdayNumber({
        year: lastDay.year,
        month: lastDay.month,
        day: lastDay.day,
    });
    const back = (lastWeekday - weekday + 7) % 7;
    const fromEnd = -occurrence - 1;
    const candidate = addGregorianDays({
        year: lastDay.year,
        month: lastDay.month,
        day: lastDay.day,
        dayCount: -(back + fromEnd * 7),
    });
    return candidate.month === month && candidate.year === year
        ? candidate
        : undefined;
}

/** The latest instant a `Date` holds, in milliseconds. */
const MAXIMUM_DATE_MILLISECONDS = 8.64e15;

/**
 * Gregorian dates whose Intl calendar fields match a month and day. Days
 * outside the `Date` range are skipped, and a year the engine cannot format
 * has none.
 */
function intlCalendarDates({
    year,
    calendar,
    month,
    day,
}: {
    year: number;
    calendar: string;
    month: number;
    day: number;
}): CalendarDateType[] {
    let formatter: Intl.DateTimeFormat;
    try {
        formatter = new Intl.DateTimeFormat("en-US-u-ca-" + calendar, {
            timeZone: "UTC",
            year: "numeric",
            month: "numeric",
            day: "numeric",
        });
    } catch {
        return [];
    }
    const matches: CalendarDateType[] = [];
    let cursor = utcEpochMilliseconds({
        year,
        monthIndex: 0,
        day: 1,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
    });
    const end = utcEpochMilliseconds({
        year: year + 1,
        monthIndex: 0,
        day: 1,
        hour: 0,
        minute: 0,
        second: 0,
        millisecond: 0,
    });
    // A day outside the `Date` range cannot be formatted, so the walk skips it.
    cursor = Math.max(cursor, -MAXIMUM_DATE_MILLISECONDS);
    const last = Math.min(end - 1, MAXIMUM_DATE_MILLISECONDS);
    try {
        for (; cursor <= last; cursor += MILLISECONDS_PER_DAY) {
            const parts = formatter.formatToParts(new Date(cursor));
            const monthValue = calendarMonthNumber({
                calendar,
                value: parts.find((part) => part.type === "month")?.value,
            });
            const dayValue = Number(
                parts.find((part) => part.type === "day")?.value,
            );
            if (monthValue === month && dayValue === day) {
                const date = new Date(cursor);
                matches.push({
                    year: date.getUTCFullYear(),
                    month: date.getUTCMonth() + 1,
                    day: date.getUTCDate(),
                });
            }
        }
    } catch {
        // The engine's calendar data fails for some far years, such as 100000 in the Chinese calendar. Bad data gives no match.
        return [];
    }

    return matches;
}

/**
 * Hebrew months in the order of the year from Tishri, as `en-US` names
 * them. Adar I is month 6 and only leap years have it; Adar and Adar II are
 * both month 7, so a rule for Purim matches every year.
 */
const hebrewMonths: Readonly<Record<string, number>> = {
    Tishri: 1,
    Heshvan: 2,
    Kislev: 3,
    Tevet: 4,
    Shevat: 5,
    "Adar I": 6,
    Adar: 7,
    "Adar II": 7,
    Nisan: 8,
    Iyar: 9,
    Sivan: 10,
    Tamuz: 11,
    Av: 12,
    Elul: 13,
};

/**
 * The month number of a formatted calendar month. `Intl` names Hebrew months
 * and marks a Chinese or Korean leap month as `6bis`, which is no month
 * number, so a rule never matches a leap month.
 *
 * @returns The month number, or `undefined` for a leap month.
 */
function calendarMonthNumber({
    calendar,
    value,
}: {
    calendar: string;
    value: string | undefined;
}): number | undefined {
    if (value !== undefined && /^\d+$/.test(value)) return Number(value);

    return calendar === "hebrew" && value !== undefined
        ? hebrewMonths[value]
        : undefined;
}

/** A configured holiday as a civil day in one zone. */
export type ConfiguredHolidayDayType = {
    /** The holiday's date, as the caller wrote it. */
    date: DateInputType;
    /** The civil day number, from `gregorianDayNumber`. */
    day: number;
    /** The holiday's label, when it has one. */
    name?: string;
};

/**
 * Reads a list of configured holidays as civil days in a zone.
 *
 * A date-only string is that calendar date. A date-time is the calendar
 * day it falls on in `timeZone`. The first entry for a day comes first.
 *
 * @returns The holidays, or `undefined` when an entry is not a date or `{ date, name? }`, or an entry's date is not a real date.
 */
export function readConfiguredHolidays({
    holidays,
    timeZone,
}: {
    holidays: readonly (ConfiguredHolidayType | DateInputType)[] | undefined;
    timeZone: string;
}): ConfiguredHolidayDayType[] | undefined {
    if (holidays === undefined) return [];

    const read: ConfiguredHolidayDayType[] = [];
    for (const holiday of holidays) {
        const isDateLike =
            typeof holiday === "string" ||
            typeof holiday === "number" ||
            isDateValue(holiday);
        if (
            !isDateLike &&
            (holiday === null ||
                typeof holiday !== "object" ||
                !("date" in holiday))
        ) {
            return undefined;
        }

        const entry = isDateLike
            ? { date: holiday as DateInputType }
            : (holiday as ConfiguredHolidayType);
        if (
            !isDateLike &&
            !isDateValue(entry.date) &&
            typeof entry.date !== "string" &&
            typeof entry.date !== "number"
        ) {
            return undefined;
        }

        const day = civilDayOf({ value: entry.date, timeZone });
        if (day === undefined) return undefined;

        read.push(
            entry.name === undefined
                ? { date: entry.date, day }
                : { date: entry.date, day, name: entry.name },
        );
    }

    return read;
}

/**
 * The civil day a holiday date names.
 *
 * A date-only string is that calendar day itself, even when `timeZone` skipped
 * it. Any other date is the calendar day it falls on in `timeZone`.
 *
 * @returns The day number, or `undefined` when the value is not a real date.
 */
function civilDayOf({
    value,
    timeZone,
}: {
    value: unknown;
    timeZone: string;
}): number | undefined {
    if (typeof value === "string" && dateOnlyExpression.test(value)) {
        const parsed = parseStrictDateString(value);

        return parsed === undefined ? undefined : gregorianDayNumber(parsed);
    }

    const date = readDateInput({ value, timeZone });

    return date === undefined
        ? undefined
        : gregorianDayNumber(
              readDateParts({ epochMilliseconds: date.getTime(), timeZone }),
          );
}

const dateOnlyExpression = /^(\d{4}|[+-]\d{6})-\d{2}-\d{2}$/;

/**
 * Finds the holiday that falls on a calendar date.
 *
 * A holiday is listed with its own year, but its observed day can fall in
 * the year before or after, so the neighbouring years are read as well when
 * observed days match. The year of the date comes first.
 *
 */
export function holidayOnDate({
    date,
    matchObservedDate,
    holidaysOfYear,
}: {
    date: CalendarDateType;
    matchObservedDate: boolean;
    holidaysOfYear: (year: number) => readonly HolidayType[];
}): HolidayType | undefined {
    const key = dateKey(date);
    const years = matchObservedDate
        ? [date.year, date.year - 1, date.year + 1]
        : [date.year];
    for (const year of years) {
        const match = holidaysOfYear(year).find(
            (holiday) =>
                dateKey(holiday.date) === key ||
                (matchObservedDate && dateKey(holiday.observedDate) === key),
        );
        if (match !== undefined) return match;
    }

    return undefined;
}

const holidayCategories = ["public", "bank", "optional", "observance"];
const observancePolicies = [
    "none",
    "nearest-weekday",
    "next-weekday",
    "next-monday",
    "sunday-to-monday",
];

/**
 * A list of holiday rules.
 *
 * @returns The same list, or `undefined` when a rule or a value is outside what the rule allows, such as 30 February.
 */
export function readHolidayRules({
    rules,
}: {
    rules: readonly HolidayRuleType[];
}): readonly HolidayRuleType[] | undefined {
    for (const rule of rules) {
        if (!isUsableRule(rule)) return undefined;
    }

    return rules;
}

/** Whether one holiday rule can be used. */
function isUsableRule(rule: HolidayRuleType): boolean {
    for (const [name, allowed] of [
        ["type", holidayCategories],
        ["observed", observancePolicies],
    ] as const) {
        const value: unknown = rule[name];
        if (value !== undefined && !allowed.includes(value as string)) {
            return false;
        }
    }

    for (const name of ["activeFromYear", "activeUntilYear"] as const) {
        if (
            rule[name] !== undefined &&
            readIntegerInRange({
                value: rule[name],
                minimum: -271_820,
                maximum: 275_759,
            }) === undefined
        ) {
            return false;
        }
    }

    return isUsableDateRule(rule.date);
}

/** Whether one holiday date rule can be used. */
function isUsableDateRule(dateRule: HolidayRuleType["date"]): boolean {
    const integer = (
        name: string,
        minimum: number,
        maximum: number,
    ): number | undefined =>
        readIntegerInRange({
            value: (dateRule as unknown as Record<string, number>)[
                name
            ] as number,
            minimum,
            maximum,
        });
    switch (dateRule.kind) {
        case "fixed": {
            const month = integer("month", 1, 12);
            if (month === undefined) return false;

            return (
                integer(
                    "day",
                    1,
                    daysInGregorianMonth({ year: 2024, month }),
                ) !== undefined
            );
        }
        case "nth-weekday": {
            const occurrence = integer("occurrence", -5, 5);
            return (
                integer("month", 1, 12) !== undefined &&
                integer("weekday", 1, 7) !== undefined &&
                occurrence !== undefined &&
                occurrence !== 0
            );
        }
        case "easter-offset":
            return (
                integer("days", -366, 366) !== undefined &&
                (dateRule.tradition === undefined ||
                    dateRule.tradition === "western" ||
                    dateRule.tradition === "orthodox")
            );
        case "intl-calendar":
            return (
                integer("month", 1, 13) !== undefined &&
                integer("day", 1, 31) !== undefined &&
                isKnownCalendar(dateRule.calendar)
            );
        case "year-table":
            for (const [year, date] of Object.entries(dateRule.dates)) {
                if (
                    ![date.year, date.month, date.day].every(
                        Number.isInteger,
                    ) ||
                    !isRealGregorianDay(date) ||
                    String(date.year) !== year
                ) {
                    return false;
                }
            }
            return true;
        case "japan-rest-days":
            return true;
        default:
            return false;
    }
}

/**
 * Easter Sunday as a Gregorian calendar date.
 *
 * Valid for years 1583 through 9999.
 */
function easterSunday({
    year,
    tradition,
}: {
    year: number;
    tradition: "western" | "orthodox";
}): CalendarDateType | undefined {
    if (year < 1583 || year > 9999) return undefined;
    if (tradition === "orthodox") return orthodoxEaster(year);

    return westernEaster(year);
}

/** Anonymous Gregorian computus. */
function westernEaster(year: number): CalendarDateType {
    const goldenCycleYear = year % 19;
    const century = Math.floor(year / 100);
    const yearInCentury = year % 100;
    const centuryQuarter = Math.floor(century / 4);
    const centuryRemainder = century % 4;
    const moonCorrectionCycle = Math.floor((century + 8) / 25);
    const moonCorrection = Math.floor((century - moonCorrectionCycle + 1) / 3);
    const daysToPaschalFullMoon =
        (19 * goldenCycleYear +
            century -
            centuryQuarter -
            moonCorrection +
            15) %
        30;
    const leapYearQuarter = Math.floor(yearInCentury / 4);
    const leapYearRemainder = yearInCentury % 4;
    const daysToSunday =
        (32 +
            2 * centuryRemainder +
            2 * leapYearQuarter -
            daysToPaschalFullMoon -
            leapYearRemainder) %
        7;
    const lateFullMoonCorrection = Math.floor(
        (goldenCycleYear + 11 * daysToPaschalFullMoon + 22 * daysToSunday) /
            451,
    );
    const month = Math.floor(
        (daysToPaschalFullMoon +
            daysToSunday -
            7 * lateFullMoonCorrection +
            114) /
            31,
    );
    const day =
        ((daysToPaschalFullMoon +
            daysToSunday -
            7 * lateFullMoonCorrection +
            114) %
            31) +
        1;

    return { year, month, day };
}

/** Julian computus, then the Gregorian-Julian difference for that year. */
function orthodoxEaster(year: number): CalendarDateType {
    const leapCycleYear = year % 4;
    const weekCycleYear = year % 7;
    const goldenCycleYear = year % 19;
    const daysToPaschalFullMoon = (19 * goldenCycleYear + 15) % 30;
    const daysToSunday =
        (2 * leapCycleYear + 4 * weekCycleYear - daysToPaschalFullMoon + 34) %
        7;
    const month = Math.floor((daysToPaschalFullMoon + daysToSunday + 114) / 31);
    const day = ((daysToPaschalFullMoon + daysToSunday + 114) % 31) + 1;
    const difference = Math.floor(year / 100) - Math.floor(year / 400) - 2;

    return addGregorianDays({ year, month, day, dayCount: difference });
}

/** A calendar the runtime formats with, not one it quietly replaces by Gregorian. */
function isKnownCalendar(calendar: string): boolean {
    // A two-letter part starts another locale key, as in `hebrew-nu-arab`.
    if (!/^[a-z\d]{3,8}(?:-[a-z\d]{3,8})*$/i.test(calendar)) {
        return false;
    }

    try {
        const resolved = new Intl.DateTimeFormat(
            `en-US-u-ca-${calendar}`,
        ).resolvedOptions().calendar;

        return resolved === calendar || resolved !== "gregory";
    } catch {
        return false;
    }
}
