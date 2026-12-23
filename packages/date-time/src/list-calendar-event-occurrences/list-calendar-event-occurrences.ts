import type { IcsCalendarEventType } from "../types/ics.type.js";
import type { RecurrenceRuleType } from "../types/recurrence.type.js";
import { readDateInput } from "../utils/date-input.util.js";
import { hasCalendarUnits } from "../utils/duration.util.js";
import {
    addGregorianDays,
    gregorianDayNumber,
} from "../utils/gregorian.util.js";
import { readIcsEnd, readIcsSeriesTimeZones } from "../utils/ics-event.util.js";
import { readIntegerInRange } from "../utils/integer.util.js";
import {
    occurrencesBetween,
    readRecurrenceRule,
} from "../utils/recurrence.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import { startOfCivilDay } from "../utils/wall-time.util.js";
import type {
    IcsCalendarOccurrenceType,
    ListCalendarEventOccurrencesArgumentsType,
} from "./list-calendar-event-occurrences.type.js";

const millisecondsPerDay = 86_400_000;

/** The most days by which a length in days or months differs between two starts. */
const lengthSlackDays = 4;

/** An event with its dates read. */
type ReadEventType = {
    event: IcsCalendarEventType;
    timeZone: string;
    start: number;
    end: number;
    recurrenceId: number | undefined;
};

/** The range and the bound of a call. */
type RangeType = { from: number; to: number; limit: number };

/**
 * Lists the occurrences of calendar events inside a range, with recurring
 * events expanded.
 *
 * A recurring event gives one occurrence for each instant of its rule and
 * additional dates, without its excluded dates, as
 * `listRecurrenceOccurrences` counts them. It repeats on the wall clock of
 * its zone: the `timeZone` of the rule, else of the event, else of the call.
 * The `recurrenceId` of a replacement is read in the zone of its series.
 * An event with a `recurrenceId` replaces the occurrence of the series with
 * the same `uid` at that instant (that day for an all-day series), with its
 * own times and fields, wherever it moved to. When two events replace one
 * occurrence, the later one in the list counts. An event without a rule
 * gives itself. A cancelled event is listed with its `status`.
 *
 * An occurrence is listed when it overlaps the half-open range, so one that
 * started before the range and is still running counts. An event with no
 * length counts when it starts inside. Each occurrence of an all-day event
 * covers as many days as the event, and each occurrence of a timed event
 * with an `end` lasts as long as the first. A `duration` is added on the
 * wall clock. A change to every later occurrence, `RANGE=THISANDFUTURE`, is
 * not read.
 *
 * An event with a date, zone, or rule that cannot be used, a range that is
 * not real or ends before it starts, a `limit` outside 1 through
 * 10,000,000, or more occurrences than `limit` gives `undefined`. Nothing
 * throws, no input is mutated, and the returned dates are new. Other fields,
 * such as `attendees`, are the ones of the event, not copies.
 *
 * @returns The occurrences by start, or `undefined` when an argument cannot be used.
 * @example
 * listCalendarEventOccurrences({
 *   events: [
 *     {
 *       uid: "standup@example.com",
 *       start: "2026-11-26T09:00:00Z",
 *       duration: { minutes: 15 },
 *       recurrence: {
 *         start: new Date("2026-11-26T09:00:00Z"),
 *         frequency: "daily",
 *         excludedDates: [new Date("2026-11-27T09:00:00Z")],
 *       },
 *     },
 *   ],
 *   start: "2026-11-26T00:00:00Z",
 *   end: "2026-11-29T00:00:00Z",
 *   timeZone: "UTC",
 * })?.map((occurrence) => occurrence.start.toISOString())
 * // ["2026-11-26T09:00:00.000Z", "2026-11-28T09:00:00.000Z"]
 * @see {@link parseIcsCalendar} Reads the events from iCalendar text.
 * @see {@link listRecurrenceOccurrences} Lists the instants of one rule.
 */
export function listCalendarEventOccurrences({
    events,
    start,
    end,
    timeZone: timeZoneOption,
    limit: limitOption,
}: ListCalendarEventOccurrencesArgumentsType):
    IcsCalendarOccurrenceType[] | undefined {
    const timeZone = resolveTimeZone({ timeZone: timeZoneOption });
    const limit = readIntegerInRange({
        value: limitOption ?? 1000,
        minimum: 1,
        maximum: 10_000_000,
    });
    if (timeZone === undefined || limit === undefined) return undefined;

    const from = readDateInput({ value: start, timeZone })?.getTime();
    const to = readDateInput({ value: end, timeZone })?.getTime();
    if (from === undefined || to === undefined || to < from) return undefined;

    const seriesZones = readIcsSeriesTimeZones({ events, timeZone });
    const read: ReadEventType[] = [];
    for (const event of events) {
        const item = readEvent({
            event,
            timeZone,
            seriesTimeZone: seriesZones.get(event.uid),
        });
        if (item === undefined) return undefined;

        read.push(item);
    }

    const replacements = groupReplacements(read);
    const found: IcsCalendarOccurrenceType[] = [];
    for (const item of read) {
        if (item.recurrenceId !== undefined) continue;

        const occurrences = expandEvent({
            item,
            replaced: replacements.get(item.event.uid),
            range: { from, to, limit },
        });
        if (occurrences === undefined) return undefined;

        for (const occurrence of occurrences) found.push(occurrence);
        if (found.length > limit) return undefined;
    }
    for (const byInstant of replacements.values()) {
        for (const item of byInstant.values()) {
            if (overlaps({ ...item, from, to })) {
                found.push(toOccurrence({ ...item, id: item.recurrenceId }));
            }
        }
    }
    if (found.length > limit) return undefined;

    return found.sort(
        (first, second) => first.start.getTime() - second.start.getTime(),
    );
}

/** Reads the zone and the dates of an event, or gives `undefined` when one cannot be used. */
function readEvent({
    event,
    timeZone,
    seriesTimeZone,
}: {
    event: IcsCalendarEventType;
    timeZone: string;
    seriesTimeZone: string | undefined;
}): ReadEventType | undefined {
    const zone = resolveTimeZone({
        timeZone: event.recurrence?.timeZone ?? event.timeZone ?? timeZone,
    });
    if (zone === undefined) return undefined;

    const start = readDateInput({
        value: event.start,
        timeZone: zone,
    })?.getTime();
    if (start === undefined) return undefined;

    const end = readIcsEnd({
        event,
        start,
        allDay: event.allDay ?? false,
        timeZone: zone,
    });
    const recurrenceId =
        event.recurrenceId === undefined
            ? undefined
            : readDateInput({
                  value: event.recurrenceId,
                  timeZone: seriesTimeZone ?? zone,
              })?.getTime();
    if (
        end === undefined ||
        (event.recurrenceId !== undefined && recurrenceId === undefined)
    ) {
        return undefined;
    }

    return { event, timeZone: zone, start, end, recurrenceId };
}

/** The events that replace an occurrence, by `uid` and then by the instant they replace. */
function groupReplacements(
    read: readonly ReadEventType[],
): Map<string, Map<number, ReadEventType>> {
    const groups = new Map<string, Map<number, ReadEventType>>();
    for (const item of read) {
        if (item.recurrenceId === undefined) continue;

        let group = groups.get(item.event.uid);
        if (group === undefined) {
            group = new Map();
            groups.set(item.event.uid, group);
        }
        group.set(item.recurrenceId, item);
    }

    return groups;
}

/** The occurrences of a series or single event that are in the range and are not replaced. */
function expandEvent({
    item,
    replaced,
    range: { from, to, limit },
}: {
    item: ReadEventType;
    replaced: ReadonlyMap<number, ReadEventType> | undefined;
    range: RangeType;
}): IcsCalendarOccurrenceType[] | undefined {
    const { event, timeZone, start, end } = item;
    if (event.recurrence === undefined) {
        return overlaps({ start, end, from, to })
            ? [toOccurrence({ ...item, id: undefined })]
            : [];
    }

    const isAllDay = event.allDay ?? false;
    const rule = readRecurrenceRule({
        rule: { ...event.recurrence, start: new Date(start), timeZone },
    });
    if (rule === undefined) return undefined;

    // An all-day series repeats on calendar days, also in a zone that skips a
    // midnight, so its rule runs on the days written as UTC midnights.
    const toRuleTime = (instant: number): number =>
        isAllDay ? dayOfInstant({ instant, timeZone }) : instant;
    const days = isAllDay ? toRuleTime(end) - toRuleTime(start) : 0;
    // Only a length in days or months differs from one occurrence to the
    // next. Looking further back for any other would read instants for
    // nothing, very many of them in a frequent series.
    const isExact =
        !isAllDay &&
        (event.duration === undefined || !hasCalendarUnits(event.duration));
    const length = isExact
        ? end - start
        : end - start + lengthSlackDays * millisecondsPerDay;
    const replacedTimes = new Set(
        [...(replaced?.keys() ?? [])].map(toRuleTime),
    );
    const instants = occurrencesBetween({
        rule: isAllDay ? toDayRule({ rule, toRuleTime }) : rule,
        start: toRuleTime(from) - length,
        end: isAllDay ? toRuleTime(to) + millisecondsPerDay : to,
        // Some of these end before the range or are replaced.
        limit: Math.min(10_000_000, limit + replacedTimes.size + 10_000),
    });
    if (instants === undefined) return undefined;

    const occurrences: IcsCalendarOccurrenceType[] = [];
    for (const instant of instants) {
        const time = instant.getTime();
        if (replacedTimes.has(time)) continue;

        const occurrenceStart = isAllDay
            ? startOfDay({ day: time, timeZone })
            : time;
        const occurrenceEnd = isAllDay
            ? startOfDay({ day: time + days, timeZone })
            : isExact
              ? time + (end - start)
              : readIcsEnd({ event, start: time, allDay: false, timeZone });
        if (occurrenceEnd === undefined) return undefined;

        const bounds = { start: occurrenceStart, end: occurrenceEnd };
        if (!overlaps({ ...bounds, from, to })) continue;

        occurrences.push(
            toOccurrence({ event, ...bounds, id: occurrenceStart }),
        );
    }

    return occurrences;
}

/** The calendar day of an instant in a zone, as the UTC midnight of that day. */
function dayOfInstant({
    instant,
    timeZone,
}: {
    instant: number;
    timeZone: string;
}): number {
    const parts = readDateParts({ epochMilliseconds: instant, timeZone });

    return gregorianDayNumber(parts) * millisecondsPerDay;
}

/** The first instant in a zone of a day written as a UTC midnight. */
function startOfDay({
    day,
    timeZone,
}: {
    day: number;
    timeZone: string;
}): number {
    return startOfCivilDay({
        date: addGregorianDays({
            year: 1970,
            month: 1,
            day: 1,
            dayCount: day / millisecondsPerDay,
        }),
        timeZone,
    });
}

/** The rule of an all-day series, with every date as the UTC midnight of its day. */
function toDayRule({
    rule,
    toRuleTime,
}: {
    rule: RecurrenceRuleType;
    toRuleTime: (instant: number) => number;
}): RecurrenceRuleType {
    const toDay = (date: Date): Date => new Date(toRuleTime(date.getTime()));
    const { until, additionalDates, excludedDates } = rule;

    return {
        ...rule,
        start: toDay(rule.start),
        timeZone: "UTC",
        ...(until === undefined ? {} : { until: toDay(until) }),
        ...(additionalDates && {
            additionalDates: additionalDates.map(toDay),
        }),
        ...(excludedDates && { excludedDates: excludedDates.map(toDay) }),
    };
}

/** Whether an event is in the half-open range. */
function overlaps({
    start,
    end,
    from,
    to,
}: {
    start: number;
    end: number;
    from: number;
    to: number;
}): boolean {
    return start < to && (end > from || start >= from);
}

/** An event with the times of one occurrence. */
function toOccurrence({
    event,
    start,
    end,
    id,
}: {
    event: IcsCalendarEventType;
    start: number;
    end: number;
    id: number | undefined;
}): IcsCalendarOccurrenceType {
    const {
        start: _start,
        end: _end,
        duration: _duration,
        recurrence: _recurrence,
        recurrenceId: _recurrenceId,
        ...fields
    } = event;

    return {
        ...fields,
        start: new Date(start),
        end: new Date(end),
        ...(id === undefined ? {} : { recurrenceId: new Date(id) }),
    };
}
