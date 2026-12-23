import { isArgumentsObject } from "../utils/arguments.util.js";
import { parseIcsText } from "../utils/ics-parse.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { IcsCalendarEventType } from "../types/ics.type.js";
import type { ParseIcsCalendarArgumentsType } from "./parse-ics-calendar.type.js";

/**
 * Reads the events of RFC 5545 iCalendar text.
 *
 * The call takes the text itself or one arguments object. Each `VEVENT`
 * becomes an event of the shape `formatIcsCalendar` takes, and other
 * components, such as to-dos, are left out. A day, and a time without a
 * zone, are read in `timeZone`, and an event whose start ends in `Z` has the
 * `timeZone` `"UTC"`, so it repeats at the same UTC time. A `TZID` is an
 * IANA name, a Windows zone name such as `Eastern Standard Time`, or a name
 * that a `VTIMEZONE` of the file describes. An event in a zone of the last kind gets the fixed offset
 * of its start as `timeZone`, and repeats with that offset. The first
 * display alarm that is set from the start becomes `reminder`. An event that
 * replaces one occurrence of a series is returned on its own, with
 * `recurrenceId`, and `RANGE` is not read. An all-day event whose end is not
 * on a later day has no `end` and lasts one day.
 *
 * An event is left out when it has no `UID` or `DTSTART`, a date, zone,
 * duration or recurrence rule that cannot be read, an end before its start,
 * a day as the start and a time as the end or the other way round, or no end
 * tag.
 * Text without a `VCALENDAR`, or an unusable `timeZone`, gives `undefined`.
 * Nothing throws and no input is mutated.
 *
 * @returns The events, in file order, or `undefined` when the text is not a calendar.
 * @example
 * parseIcsCalendar(
 *     "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:standup@example.com\r\nDTSTART:20261126T090000Z\r\nDTEND:20261126T093000Z\r\nSUMMARY:Stand-up\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n",
 * )?.[0]?.title // "Stand-up"
 * @see {@link formatIcsCalendar} Writes events as this text.
 * @see {@link parseRecurrenceRule} Reads a recurrence rule.
 * @see {@link listCalendarEventOccurrences} Expands the events into occurrences.
 * @see {@link getTimeZoneOfWindowsName} Reads a Windows zone name.
 */
export function parseIcsCalendar(
    input: string | ParseIcsCalendarArgumentsType,
): IcsCalendarEventType[] | undefined {
    const { value, timeZone: timeZoneOption }: ParseIcsCalendarArgumentsType =
        isArgumentsObject(input) ? input : { value: input };
    const timeZone = resolveTimeZone({ timeZone: timeZoneOption });
    if (timeZone === undefined) return undefined;

    return parseIcsText({ value, timeZone });
}
