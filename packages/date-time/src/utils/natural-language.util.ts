import { addDurationToInstant } from "./arithmetic.util.js";
import { dateFromInstant } from "./date-input.util.js";
import { longMonthNames, longWeekdayNames } from "./english-names.util.js";
import {
    addGregorianDays,
    daysInGregorianMonth,
    gregorianDayNumber,
    isRealGregorianDay,
    isoWeekdayNumber,
} from "./gregorian.util.js";
import { parseCalendarText } from "./iso.util.js";
import { instantFromWallTime, readDateParts } from "./time-zone.util.js";
import { startOfCivilDay } from "./wall-time.util.js";

const weekdays = longWeekdayNames.map((name) => name.toLowerCase());
const months = longMonthNames.map((name) => name.toLowerCase());

/** Longest English date phrase the finder tries, in characters. */
const maximumPhraseLength = 80;

/** What every phrase is read against. */
type ContextType = {
    now: number;
    timeZone: string;
    preferFuture: boolean;
    /** Whether ranges that only name a period, such as `2025`, are read. */
    readsPeriods?: boolean;
};

/** A civil day, with no zone. */
type DayType = { year: number; month: number; day: number };

/** A clock time that followed a date phrase. */
type ClockType = {
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
};

/** A phrase as instants: the start, and the end of a range. */
type RangeType = { start: number; end?: number };

/** A clock written at the end of a phrase. */
type TrailingClockType = {
    dateText: string;
    hasAt: boolean;
    hour: number;
    minutes?: string;
    meridiem?: string;
};

/**
 * Parses one English date phrase.
 *
 * @returns The instant, or `undefined` when the phrase is not recognized.
 */
export function parseEnglishDate({
    text,
    ...context
}: ContextType & { text: string }): Date | undefined {
    return parseEnglishRange({ text, ...context })?.date;
}

/**
 * Finds English date phrases in a longer text.
 *
 */
export function findEnglishDates({
    text,
    ...context
}: ContextType & { text: string }): {
    text: string;
    index: number;
    start: Date;
    end?: Date;
}[] {
    const found: {
        text: string;
        index: number;
        start: Date;
        end?: Date;
    }[] = [];
    const tokens = readTokens(text);
    for (let start = 0; start < tokens.length; start += 1) {
        const token = tokens[start] as { start: number; end: number };
        if (!isPhraseStart(text, token.start)) continue;
        if (!isDateStarter(text.slice(token.start, token.end))) continue;

        let matched:
            | { end: number; slice: string; parsed: { date: Date; end?: Date } }
            | undefined;
        const last = Math.min(tokens.length, start + 12);
        for (let stop = last; stop > start; stop -= 1) {
            const endToken = tokens[stop - 1] as { start: number; end: number };
            if (endToken.end - token.start > maximumPhraseLength) continue;
            const slice = trimPhraseEnd(text.slice(token.start, endToken.end));
            if (slice.length === 0) continue;
            const sliceEnd = token.start + slice.length;
            if (!isPhraseEnd(text, sliceEnd)) continue;
            if (looksLikeBrokenRange(text, sliceEnd)) continue;
            if (isBareClock(slice)) continue;
            const parsed = parseEnglishRange({ text: slice, ...context });
            if (parsed === undefined) continue;
            if (rejectsInAgo({ text, index: token.start, slice })) continue;

            matched = { end: sliceEnd, slice, parsed };
            break;
        }

        if (matched === undefined) continue;

        found.push({
            text: matched.slice,
            index: token.start,
            start: matched.parsed.date,
            ...(matched.parsed.end !== undefined
                ? { end: matched.parsed.end }
                : {}),
        });
        while (
            start + 1 < tokens.length &&
            (tokens[start + 1] as { start: number }).start < matched.end
        ) {
            start += 1;
        }
    }

    return found;
}

/** Whether a token can begin an English date phrase. */
function isDateStarter(token: string): boolean {
    const word = token.toLowerCase();
    if (isDigit(word[0] as string)) return true;
    if (
        word === "now" ||
        word === "today" ||
        word === "tomorrow" ||
        word === "yesterday" ||
        word === "tonight" ||
        word === "next" ||
        word === "this" ||
        word === "last" ||
        word === "in" ||
        word === "a" ||
        word === "an" ||
        word === "from" ||
        word === "half"
    ) {
        return true;
    }

    return (
        months.some(
            (month) => month.startsWith(word) || word.startsWith(month),
        ) || weekdays.includes(word)
    );
}

/** Word tokens of `text`, with their start and end indexes. */
function readTokens(text: string): { start: number; end: number }[] {
    const tokens: { start: number; end: number }[] = [];
    let index = 0;
    while (index < text.length) {
        while (index < text.length && !isPhraseChar(text[index] as string)) {
            index += 1;
        }
        if (index >= text.length) break;
        const start = index;
        while (index < text.length && isPhraseChar(text[index] as string)) {
            index += 1;
        }
        tokens.push({ start, end: index });
    }

    return tokens;
}

/** Whether a phrase may start at `index`. */
function isPhraseStart(text: string, index: number): boolean {
    const character = text[index] as string;
    if (!isPhraseChar(character)) return false;
    if (index === 0) return true;

    const previous = text[index - 1] as string;
    if (isPhraseChar(previous)) return false;
    if (
        index >= 2 &&
        isDigit(text[index - 2] as string) &&
        (previous === "." || previous === "," || previous === ":")
    ) {
        return false;
    }

    return true;
}

/** Drops trailing spaces and punctuation that are not part of the phrase. */
function trimPhraseEnd(slice: string): string {
    let end = slice.length;
    while (end > 0) {
        const character = slice[end - 1] as string;
        if (isPhraseChar(character) || character === ".") {
            if (
                character === "." &&
                (end === 1 || !isPhraseChar(slice[end - 2] as string))
            ) {
                end -= 1;
                continue;
            }
            if (
                character === "." &&
                /(?:a|p)\.m\.$/i.test(slice.slice(0, end))
            ) {
                break;
            }
            if (character === ".") {
                end -= 1;
                continue;
            }
            break;
        }
        end -= 1;
    }

    return slice.slice(0, end);
}

/** Whether the text after a slice continues a day range that did not parse. */
function looksLikeBrokenRange(text: string, end: number): boolean {
    return (
        text[end] === "-" &&
        end + 1 < text.length &&
        isDigit(text[end + 1] as string)
    );
}

/** Whether `slice` is only a clock, which the finder does not treat as a date. */
function isBareClock(slice: string): boolean {
    return /^\d{1,2}:\d{2}$/.test(slice.trim());
}

/** Whether an `in …` phrase is really `… ago`. */
function rejectsInAgo({
    text,
    index,
    slice,
}: {
    text: string;
    index: number;
    slice: string;
}): boolean {
    if (!/^in\b/i.test(slice)) return false;

    return /^\s+ago\b/i.test(text.slice(index + slice.length));
}

/** Whether a phrase may end at `end`. */
function isPhraseEnd(text: string, end: number): boolean {
    if (end >= text.length) return true;

    const next = text[end] as string;
    if (isPhraseChar(next)) return false;
    if (
        next === "." &&
        end + 1 < text.length &&
        isDigit(text[end + 1] as string)
    ) {
        return false;
    }

    return true;
}

/** Whether `character` is a letter, a digit, or `_`. */
function isPhraseChar(character: string): boolean {
    return (
        isDigit(character) ||
        character === "_" ||
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z")
    );
}

/** Whether `character` is `0` through `9`. */
function isDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}

/**
 * Parses one English date or range.
 *
 * @returns The range, or `undefined` when the phrase is not recognized or
 * lands outside the `Date` range, as `in 99999999999 days` does.
 */
export function parseEnglishRange({
    text,
    ...context
}: ContextType & { text: string }): { date: Date; end?: Date } | undefined {
    const range = readEnglishRange({ text, context });
    if (range === undefined) return undefined;

    const date = dateFromInstant(range.start);
    const end =
        range.end === undefined ? undefined : dateFromInstant(range.end);
    if (date === undefined || (range.end !== undefined && end === undefined)) {
        return undefined;
    }

    return end === undefined ? { date } : { date, end };
}

/** Read english range. */
function readEnglishRange({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): RangeType | undefined {
    // A dot inside a number stays, so `3.5 days ago` is not read as 35 days.
    const normalized = text
        .toLowerCase()
        .replace(/\.(?!\d)/g, "")
        .replace(/[\s,]+/g, " ")
        .trim();
    if (normalized.length === 0) return undefined;

    const range = parseRangePhrase({ text: normalized, context });
    if (range !== undefined) return range;

    const { dateText, time } = splitTime(normalized);
    // A length in hours or minutes is an instant, which takes no second clock.
    if (
        time !== undefined &&
        /(?:hour|hr|minute|min)s?(?: |$)/.test(dateText)
    ) {
        return undefined;
    }

    const day = parseDayPhrase({ text: dateText, context });
    if (day === undefined) return undefined;
    if (time === undefined) return { start: day };

    return {
        start:
            instantFromWallTime({
                parts: { ...civilDay({ instant: day, context }), ...time },
                timeZone: context.timeZone,
                disambiguation: "compatible",
            }) ?? day,
    };
}

/** Civil day. */
function civilDay({
    instant,
    context,
}: {
    instant: number;
    context: ContextType;
}): DayType {
    const { year, month, day } = readDateParts({
        epochMilliseconds: instant,
        timeZone: context.timeZone,
    });

    return { year, month, day };
}

/** The first instant of a civil day. */
function startOf({ day, context }: { day: DayType; context: ContextType }) {
    return startOfCivilDay({ date: day, timeZone: context.timeZone });
}

/** The start of the civil day `dayCount` days from the day of `instant`. */
function startOfDayFrom({
    instant,
    dayCount,
    context,
}: {
    instant: number;
    dayCount: number;
    context: ContextType;
}): number {
    return startOf({
        day: addGregorianDays({
            ...civilDay({ instant, context }),
            dayCount,
        }),
        context,
    });
}

/** Today. */
function today(context: ContextType): DayType {
    return civilDay({ instant: context.now, context });
}

/** The day of the week `weekOffset` weeks from this one, weeks starting Monday. */
function dayOfWeek({
    weekday,
    weekOffset,
    context,
}: {
    weekday: number;
    weekOffset: number;
    context: ContextType;
}): DayType {
    const current = today(context);

    return addGregorianDays({
        ...current,
        dayCount: weekday - isoWeekdayNumber(current) + 7 * weekOffset,
    });
}

/**
 * The end of a `from ... to ...` phrase, on or after its start.
 *
 * A bare weekday or a month day with no year names no exact day. When it
 * lands before the start, it moves to its first occurrence after the start.
 *
 * @returns The day, or `undefined` when the phrase is not a day or names one before the start.
 */
function parseRangeEnd({
    text,
    start,
    context,
}: {
    text: string;
    start: number;
    context: ContextType;
}): number | undefined {
    const startDay = civilDay({ instant: start, context });
    const isBeforeStart = (instant: number) =>
        gregorianDayNumber(civilDay({ instant, context })) <
        gregorianDayNumber(startDay);
    const end = parseDayPhrase({ text, context });
    if (end === undefined || !isBeforeStart(end)) return end;

    const namesExactDay =
        !weekdays.includes(text) &&
        (/\d{4}/.test(text) || parseMonthDay({ text, context }) === undefined);

    return namesExactDay
        ? undefined
        : parseDayPhrase({
              text,
              context: { ...context, now: start, preferFuture: true },
          });
}

/** @returns A range, or `undefined` when the phrase is a single date. */
function parseRangePhrase({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): RangeType | undefined {
    const fromTo = splitFromTo(text);
    if (fromTo !== undefined) {
        const start = parseDayPhrase({ text: fromTo.start, context });
        if (start === undefined) return undefined;

        const end = parseRangeEnd({ text: fromTo.end, start, context });
        if (end === undefined) return undefined;

        return {
            start,
            end: startOfDayFrom({ instant: end, dayCount: 1, context }),
        };
    }

    const span = /^(this|next|last) (weekend|week|month|quarter|year)$/.exec(
        text,
    );
    if (span?.[1] === undefined) {
        return (
            parseMonthSpan({ text, context }) ??
            (context.readsPeriods ? parsePeriod({ text, context }) : undefined)
        );
    }

    const offset = span[1] === "next" ? 1 : span[1] === "last" ? -1 : 0;
    if (span[2] === "week" || span[2] === "weekend") {
        const weekend = span[2] === "weekend";
        const first = dayOfWeek({
            weekday: weekend ? 6 : 1,
            weekOffset: offset,
            context,
        });

        return rangeOfDays({
            first,
            after: addGregorianDays({ ...first, dayCount: weekend ? 2 : 7 }),
            context,
        });
    }

    const length = span[2] === "month" ? 1 : span[2] === "quarter" ? 3 : 12;
    const { year, month } = today(context);
    const firstMonth = month - ((month - 1) % length) + offset * length;

    return rangeOfMonths({ year, month: firstMonth, length, context });
}

/** Handles `last 7 days`, `next 2 weeks`, `Q3 2026`, `December 2026`, `2025`, and `year to date`. */
function parsePeriod({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): RangeType | undefined {
    const rolling = /^(last|past|next) (\d{1,4}) (day|week|month|year)s?$/.exec(
        text,
    );
    if (rolling !== null) {
        return parseRollingPeriod({
            isNext: rolling[1] === "next",
            amount: Number(rolling[2]),
            unit: rolling[3] as string,
            context,
        });
    }

    const current = today(context);
    if (text === "year to date") {
        return rangeOfDays({
            first: { year: current.year, month: 1, day: 1 },
            after: addGregorianDays({ ...current, dayCount: 1 }),
            context,
        });
    }

    const quarter = /^q([1-4]) (\d{4})$/.exec(text);
    if (quarter !== null) {
        return rangeOfMonths({
            year: Number(quarter[2]),
            month: Number(quarter[1]) * 3 - 2,
            length: 3,
            context,
        });
    }

    const named = /^(?:([a-z]+) )?(\d{4})$/.exec(text);
    if (named === null) return undefined;

    const month = named[1] === undefined ? 1 : monthNumber(named[1]);
    if (month === undefined) return undefined;

    return rangeOfMonths({
        year: Number(named[2]),
        month,
        length: named[1] === undefined ? 12 : 1,
        context,
    });
}

/**
 * The days of `last N days` and `next N weeks`. Both include today.
 *
 * @returns The range, or `undefined` for an amount of 0.
 */
function parseRollingPeriod({
    isNext,
    amount,
    unit,
    context,
}: {
    isNext: boolean;
    amount: number;
    unit: string;
    context: ContextType;
}): RangeType | undefined {
    if (amount === 0) return undefined;

    const current = today(context);
    // A period back ends after today, and a period ahead starts on it.
    const anchor = isNext
        ? current
        : addGregorianDays({ ...current, dayCount: 1 });
    const signed = isNext ? amount : -amount;
    const other =
        unit === "day" || unit === "week"
            ? addGregorianDays({
                  ...anchor,
                  dayCount: signed * (unit === "week" ? 7 : 1),
              })
            : addCalendarMonths({
                  day: anchor,
                  months: signed * (unit === "year" ? 12 : 1),
              });

    return rangeOfDays({
        first: isNext ? anchor : other,
        after: isNext ? other : anchor,
        context,
    });
}

/** The day `months` months away, kept inside a shorter month. */
function addCalendarMonths({
    day,
    months,
}: {
    day: DayType;
    months: number;
}): DayType {
    const first = monthStart({ year: day.year, month: day.month + months });

    return {
        ...first,
        day: Math.min(day.day, daysInGregorianMonth(first)),
    };
}

/** The first day of a month, where a month past 12 or below 1 is in another year. */
function monthStart({ year, month }: { year: number; month: number }): DayType {
    const index = year * 12 + month - 1;

    return {
        year: Math.floor(index / 12),
        month: (((index % 12) + 12) % 12) + 1,
        day: 1,
    };
}

/** The range of whole months that starts at a month. */
function rangeOfMonths({
    year,
    month,
    length,
    context,
}: {
    year: number;
    month: number;
    length: number;
    context: ContextType;
}): RangeType {
    return rangeOfDays({
        first: monthStart({ year, month }),
        after: monthStart({ year, month: month + length }),
        context,
    });
}

/** The range from the start of one day to the start of another. */
function rangeOfDays({
    first,
    after,
    context,
}: {
    first: DayType;
    after: DayType;
    context: ContextType;
}): RangeType {
    return {
        start: startOf({ day: first, context }),
        end: startOf({ day: after, context }),
    };
}

/** Split time. */
function splitTime(text: string): { dateText: string; time?: ClockType } {
    const clock = readTrailingClock(text);
    if (
        clock !== undefined &&
        (clock.meridiem !== undefined ||
            clock.minutes !== undefined ||
            clock.hasAt)
    ) {
        const dateText = clock.dateText.trim();
        const hour = toHour({ hour: clock.hour, meridiem: clock.meridiem });
        const minute = Number(clock.minutes ?? "0");
        if (hour === undefined || minute > 59) return { dateText: text };

        return {
            dateText,
            time: {
                // A bare hour after `tonight` is in the evening: `tonight at 9`.
                hour:
                    dateText === "tonight" &&
                    clock.meridiem === undefined &&
                    hour >= 1 &&
                    hour <= 11
                        ? hour + 12
                        : hour,
                minute,
                second: 0,
                millisecond: 0,
            },
        };
    }

    for (const [word, hour] of [
        ["noon", 12],
        ["midnight", 0],
    ] as const) {
        if (text === word) {
            return {
                dateText: "today",
                time: { hour, minute: 0, second: 0, millisecond: 0 },
            };
        }

        if (text.endsWith(` ${word}`)) {
            return {
                dateText: withoutAt(text.slice(0, -word.length - 1)),
                time: { hour, minute: 0, second: 0, millisecond: 0 },
            };
        }
    }

    return { dateText: text };
}

/** @returns The text without a trailing `at`, trimmed. */
function withoutAt(text: string): string {
    const trimmed = text.trim();

    return trimmed.endsWith(" at") ? trimmed.slice(0, -3).trim() : trimmed;
}

/** Parse day phrase. */
function parseDayPhrase({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): number | undefined {
    return (
        parseKeywordDay({ text, context }) ??
        parseRelativeDay({ text, context }) ??
        parseWeekdayDay({ text, context }) ??
        parseIsoDay({ text, context }) ??
        parseMonthDay({ text, context })
    );
}

/**
 * Splits `from Monday to Wednesday` on the last ` to `.
 *
 * The search is a single scan, so a long chain of ` to ` stays linear.
 *
 * @returns The two sides, or `undefined` when the phrase is not that shape.
 */
function splitFromTo(text: string): { start: string; end: string } | undefined {
    if (!text.startsWith("from ")) return undefined;

    const rest = text.slice("from ".length);
    const separator = rest.lastIndexOf(" to ");
    if (separator <= 0) return undefined;

    return {
        start: rest.slice(0, separator),
        end: rest.slice(separator + " to ".length),
    };
}

/**
 * @returns The inclusive day span as a half-open interval.
 */
function parseMonthSpan({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): RangeType | undefined {
    const match =
        /^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s*-\s*(\d{1,2})(?:st|nd|rd|th)?(?:\s+(\d{4}))?$/.exec(
            text,
        );
    if (
        match?.[1] === undefined ||
        match[2] === undefined ||
        match[3] === undefined ||
        Number(match[3]) < Number(match[2])
    ) {
        return undefined;
    }

    const start = parseMonthDay({
        text: `${match[1]} ${match[2]}${match[4] ? ` ${match[4]}` : ""}`,
        context,
    });
    if (start === undefined) return undefined;

    const end = parseMonthDay({
        text: `${match[1]} ${match[3]} ${String(civilDay({ instant: start, context }).year)}`,
        context,
    });
    if (end === undefined) return undefined;

    return {
        start,
        end: startOfDayFrom({ instant: end, dayCount: 1, context }),
    };
}

/**
 * Reads a trailing `4pm`, `16:30`, or `at 4` without trying every earlier split.
 *
 * @returns The date words and the clock, or `undefined` when the end is not a clock.
 */
function readTrailingClock(text: string): TrailingClockType | undefined {
    let cursor = text.length;
    let meridiem: string | undefined;
    if (text.endsWith("am") || text.endsWith("pm")) {
        meridiem = text.slice(cursor - 2);
        cursor -= 2;
        if (text[cursor - 1] === " ") {
            cursor -= 1;
        }
    }

    let minutes: string | undefined;
    if (
        cursor >= 3 &&
        text[cursor - 3] === ":" &&
        isDigitCharacter(text[cursor - 2] as string) &&
        isDigitCharacter(text[cursor - 1] as string)
    ) {
        minutes = text.slice(cursor - 2, cursor);
        cursor -= 3;
    }

    if (cursor === 0 || !isDigitCharacter(text[cursor - 1] as string)) {
        return undefined;
    }

    let hourStart = cursor - 1;
    if (hourStart > 0 && isDigitCharacter(text[hourStart - 1] as string)) {
        hourStart -= 1;
    }

    if (hourStart > 0 && isDigitCharacter(text[hourStart - 1] as string)) {
        return undefined;
    }

    if (hourStart > 0 && text[hourStart - 1] !== " ") return undefined;

    const hasAt = text.slice(0, hourStart).endsWith(" at ");
    const clock: TrailingClockType = {
        dateText: text.slice(0, Math.max(0, hourStart - 1 - (hasAt ? 3 : 0))),
        hasAt,
        hour: Number(text.slice(hourStart, cursor)),
    };
    if (minutes !== undefined) {
        clock.minutes = minutes;
    }

    if (meridiem !== undefined) {
        clock.meridiem = meridiem;
    }

    return clock;
}

/**
 * @returns The hour from 0 through 23, or `undefined`.
 */
function toHour({
    hour,
    meridiem,
}: {
    hour: number;
    meridiem: string | undefined;
}): number | undefined {
    if (meridiem === undefined) {
        return hour >= 0 && hour <= 23 ? hour : undefined;
    }

    if (hour < 1 || hour > 12) return undefined;

    const afternoon = meridiem.startsWith("p");
    if (hour === 12) return afternoon ? 12 : 0;

    return afternoon ? hour + 12 : hour;
}

/** Handles `today`, `now`, `tomorrow`, `yesterday`, `tonight`, and the empty phrase. */
function parseKeywordDay({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): number | undefined {
    const current = today(context);
    if (text === "" || text === "today")
        return startOf({ day: current, context });
    if (text === "now") return context.now;

    if (text === "tomorrow" || text === "yesterday") {
        return startOf({
            day: addGregorianDays({
                ...current,
                dayCount: text === "tomorrow" ? 1 : -1,
            }),
            context,
        });
    }

    if (text === "tonight") {
        return (
            instantFromWallTime({
                parts: {
                    ...current,
                    hour: 18,
                    minute: 0,
                    second: 0,
                    millisecond: 0,
                },
                timeZone: context.timeZone,
                disambiguation: "compatible",
            }) ?? undefined
        );
    }

    return undefined;
}

/** Handles `in 3 days`, `2 weeks ago`, `half an hour ago`, and `a month from now`. */
function parseRelativeDay({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): number | undefined {
    const relative =
        /^(in )?(\d+|a|an|half an) (day|week|month|year|hour|hr|minute|min)s?( ago| from now)?$/.exec(
            text,
        );
    if (
        relative?.[2] === undefined ||
        (relative[1] === undefined
            ? relative[4] === undefined
            : relative[4] === " ago")
    ) {
        return undefined;
    }

    const name = String(relative[3]);
    const isHour = name === "hour" || name === "hr";
    const isHalf = relative[2] === "half an";
    if (isHalf && !isHour) return undefined;

    const count =
        relative[2] === "a" || relative[2] === "an" ? 1 : Number(relative[2]);
    const unit = (
        isHalf || name === "min" || name === "minute"
            ? "minutes"
            : isHour
              ? "hours"
              : `${name}s`
    ) as "minutes" | "hours" | "days" | "weeks" | "months" | "years";
    const sign = relative[4] === " ago" ? -1 : 1;

    return addDurationToInstant({
        epochMilliseconds: context.now,
        duration: { [unit]: sign * (isHalf ? 30 : count) },
        timeZone: context.timeZone,
        disambiguation: "compatible",
        overflow: "constrain",
    });
}

/** Handles `monday`, `this friday`, `next tuesday`, and `last sunday`. */
function parseWeekdayDay({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): number | undefined {
    const qualified =
        /^(this|next|last) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.exec(
            text,
        );
    if (qualified?.[1] !== undefined && qualified[2] !== undefined) {
        return startOf({
            day: dayOfWeek({
                weekday: weekdays.indexOf(qualified[2]) + 1,
                weekOffset:
                    qualified[1] === "next"
                        ? 1
                        : qualified[1] === "last"
                          ? -1
                          : 0,
                context,
            }),
            context,
        });
    }

    const bareWeekday = weekdays.indexOf(text);
    if (bareWeekday < 0) return undefined;

    const thisWeek = dayOfWeek({
        weekday: bareWeekday + 1,
        weekOffset: 0,
        context,
    });
    const difference =
        gregorianDayNumber(thisWeek) - gregorianDayNumber(today(context));
    const moved =
        context.preferFuture && difference < 0
            ? 7
            : !context.preferFuture && difference > 0
              ? -7
              : 0;

    return startOf({
        day: addGregorianDays({ ...thisWeek, dayCount: moved }),
        context,
    });
}

/** Handles `2026-11-28`. */
function parseIsoDay({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): number | undefined {
    const day = parseCalendarText(text);

    return day === undefined ? undefined : startOfWritten({ day, context });
}

/** Parse month day. */
function parseMonthDay({
    text,
    context,
}: {
    text: string;
    context: ContextType;
}): number | undefined {
    const monthFirst =
        /^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s+(\d{4}))?$/.exec(text);
    const dayFirst =
        /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)(?:\s+(\d{4}))?$/.exec(text);
    let monthName: string | undefined;
    let dayText: string | undefined;
    let yearText: string | undefined;
    if (monthFirst?.[1] !== undefined && monthFirst[2] !== undefined) {
        monthName = monthFirst[1];
        dayText = monthFirst[2];
        yearText = monthFirst[3];
    } else if (dayFirst?.[1] !== undefined && dayFirst[2] !== undefined) {
        dayText = dayFirst[1];
        monthName = dayFirst[2];
        yearText = dayFirst[3];
    } else {
        return undefined;
    }

    const month = monthNumber(monthName);
    const day = Number(dayText);
    if (month === undefined || day < 1 || day > 31) return undefined;

    const year =
        yearText === undefined
            ? resolveYear({
                  month,
                  day,
                  today: today(context),
                  preferFuture: context.preferFuture,
              })
            : Number(yearText);
    if (year === undefined || !isRealGregorianDay({ year, month, day })) {
        return undefined;
    }

    return startOfWritten({ day: { year, month, day }, context });
}

/** The first instant of a day written out in the text, or `undefined` when the zone skipped that day whole. */
function startOfWritten({
    day,
    context,
}: {
    day: DayType;
    context: ContextType;
}): number | undefined {
    const start = startOf({ day, context });

    return civilDay({ instant: start, context }).day === day.day
        ? start
        : undefined;
}

/** @returns Whether it is `0` through `9`. */
function isDigitCharacter(character: string): boolean {
    return character >= "0" && character <= "9";
}

/** @returns The month from 1, or `undefined`. */
function monthNumber(name: string): number | undefined {
    const index = months.findIndex(
        (month) =>
            name === month ||
            name === month.slice(0, 3) ||
            (name === "sept" && month === "september"),
    );

    return index < 0 ? undefined : index + 1;
}

/**
 * The nearest year in the chosen direction that has the day.
 *
 * Today counts as the future when `preferFuture` is true and as the past
 * when it is false. A leap day waits for the next leap year.
 *
 * @returns The year, or `undefined` when no year has the day.
 */
function resolveYear({
    month,
    day,
    today,
    preferFuture,
}: {
    month: number;
    day: number;
    today: { year: number; month: number; day: number };
    preferFuture: boolean;
}): number | undefined {
    const step = preferFuture ? 1 : -1;
    const sameYearUsable = preferFuture
        ? month > today.month || (month === today.month && day >= today.day)
        : month < today.month || (month === today.month && day <= today.day);
    for (let distance = sameYearUsable ? 0 : 1; distance <= 8; distance += 1) {
        const year = today.year + step * distance;
        if (isRealGregorianDay({ year, month, day })) return year;
    }

    return undefined;
}
