import type {
    IcsAttendeeType,
    IcsCalendarEventType,
    IcsPersonType,
    IcsReminderType,
} from "../types/ics.type.js";
import type { DurationType } from "../types/duration.type.js";
import type { RecurrenceRuleType } from "../types/recurrence.type.js";
import { measureDuration } from "./duration-length.util.js";
import { parseIsoDurationText } from "./duration-text.util.js";
import {
    formatIcsStamp,
    moveWallTime,
    parseIcsStamp,
} from "./ics-date.util.js";
import {
    icsAttendeeRoles,
    icsAttendeeStatuses,
    icsEventStatuses,
    isMailbox,
} from "./ics-format.util.js";
import {
    type IcsComponentType,
    type IcsLineType,
    readIcsComponents,
    unescapeIcsText,
} from "./ics-text.util.js";
import {
    type FileTimeZoneType,
    readFileTimeZones,
    readIcsTimeZoneName,
} from "./ics-time-zone.util.js";
import { formatOffsetText } from "./offset-text.util.js";
import { parseRecurrenceText } from "./recurrence.util.js";

/** Where the dates of a calendar are read: the zone of a floating time, and the zones the file describes. */
type IcsReadingType = {
    timeZone: string;
    fileZones: ReadonlyMap<string, FileTimeZoneType>;
};

/** A date property: its instants, whether they are days, and the zone its `TZID` names. */
type IcsDatesType = {
    instants: number[];
    allDay: boolean;
    timeZone: string | undefined;
};

/**
 * Reads the events of iCalendar text.
 *
 * @returns The events in file order, or `undefined` when the text holds no calendar.
 */
export function parseIcsText({
    value,
    timeZone,
}: {
    value: string;
    timeZone: string;
}): IcsCalendarEventType[] | undefined {
    const calendars = readIcsComponents(value).filter(
        ({ name }) => name === "VCALENDAR",
    );
    if (calendars.length === 0) return undefined;

    return calendars.flatMap((calendar) => {
        const reading = { timeZone, fileZones: readFileTimeZones(calendar) };

        return calendar.children
            .filter(({ name }) => name === "VEVENT")
            .map((component) => readEvent({ component, reading }))
            .filter((event) => event !== undefined);
    });
}

/** Reads one event, or gives `undefined` when it has no identifier, no start, or a date or rule that cannot be read. */
function readEvent({
    component,
    reading,
}: {
    component: IcsComponentType;
    reading: IcsReadingType;
}): IcsCalendarEventType | undefined {
    const find = (name: string): IcsLineType | undefined =>
        component.lines.find((line) => line.name === name);
    const findText = (name: string): string | undefined => {
        const line = find(name);

        return line && unescapeIcsText(line.value);
    };
    const findDate = (name: string): Date | undefined => {
        const line = find(name);
        const instant = line && readDates({ line, reading })?.instants[0];

        return instant === undefined ? undefined : new Date(instant);
    };

    const uid = findText("UID");
    const startLine = find("DTSTART");
    const start = startLine && readDates({ line: startLine, reading });
    const length = start && readLength({ find, start, reading });
    const recurrenceId = findDate("RECURRENCE-ID");
    const recurrence =
        start && readRecurrence({ lines: component.lines, start, reading });
    if (
        !uid ||
        start === undefined ||
        length === undefined ||
        (find("RECURRENCE-ID") !== undefined && recurrenceId === undefined) ||
        recurrence === undefined
    ) {
        return undefined;
    }

    const organizer = find("ORGANIZER");
    const attendees = component.lines
        .filter(({ name }) => name === "ATTENDEE")
        .map(readAttendee)
        .filter((attendee) => attendee !== undefined);
    const fields = {
        title: findText("SUMMARY"),
        ...length,
        description: findText("DESCRIPTION"),
        location: findText("LOCATION"),
        url: find("URL")?.value.trim(),
        status: findWord(icsEventStatuses, find("STATUS")?.value),
        organizer: organizer && readPerson(organizer),
        attendees: attendees.length > 0 ? attendees : undefined,
        reminder: component.children
            .filter(({ name }) => name === "VALARM")
            .map(readReminder)
            .find((reminder) => reminder !== undefined),
        recurrence: recurrence === "none" ? undefined : recurrence,
        recurrenceId,
        timeZone: start.timeZone,
    };

    return {
        uid,
        start: new Date(start.instants[0] as number),
        allDay: start.allDay,
        ...(Object.fromEntries(
            Object.entries(fields).filter(([, value]) => value !== undefined),
        ) as Partial<IcsCalendarEventType>),
    };
}

/**
 * Reads `DTEND`, or `DURATION` when there is none.
 *
 * @returns Nothing for an event without a length and for an all-day event of one day, or `undefined` when the end cannot be read, is of the other kind than the start, or is before it.
 */
function readLength({
    find,
    start,
    reading,
}: {
    find: (name: string) => IcsLineType | undefined;
    start: IcsDatesType;
    reading: IcsReadingType;
}): Pick<IcsCalendarEventType, "end" | "duration"> | undefined {
    const from = start.instants[0] as number;
    const timeZone = start.timeZone ?? reading.timeZone;
    const endLine = find("DTEND");
    const durationLine = find("DURATION");
    let to: number | undefined;
    let duration: DurationType | undefined;
    if (endLine !== undefined) {
        const end = readDates({ line: endLine, reading });
        if (end?.allDay !== start.allDay) return undefined;

        to = end.instants[0];
    } else if (durationLine !== undefined) {
        duration = parseIsoDurationText(durationLine.value.trim());
        const length =
            duration &&
            measureDuration({ duration, relativeTo: from, timeZone });
        to = length === undefined ? undefined : from + length;
    } else {
        return {};
    }
    if (to === undefined || to < from) return undefined;

    const readDay = (instant: number): string | undefined =>
        formatIcsStamp({ instant, timeZone })?.slice(0, 8);
    if (start.allDay && readDay(from) === readDay(to)) return {};

    return duration === undefined ? { end: new Date(to) } : { duration };
}

/** Reads the dates of `DTSTART`, `RDATE` and the like, or gives `undefined` when one cannot be read. */
function readDates({
    line: { value, parameters },
    reading: { timeZone, fileZones },
}: {
    line: IcsLineType;
    reading: IcsReadingType;
}): IcsDatesType | undefined {
    // A period, `start/end`, counts by its start.
    const stamps = value.split(",").map((stamp) => stamp.trim().split("/")[0]!);
    const allDay = stamps.every((stamp) => /^\d{8}$/.test(stamp));
    const name = allDay ? undefined : parameters.get("TZID");
    const zone = name === undefined ? undefined : readIcsTimeZoneName(name);
    const fileZone =
        name === undefined || zone !== undefined
            ? undefined
            : fileZones.get(name);
    if (name !== undefined && zone === undefined && fileZone === undefined) {
        return undefined;
    }

    const instants: number[] = [];
    let fileOffset = 0;
    for (const stamp of stamps) {
        const instant = parseIcsStamp({
            stamp,
            timeZone: fileZone ? "UTC" : (zone ?? timeZone),
        })?.getTime();
        if (instant === undefined) return undefined;

        if (fileZone && !/z$/i.test(stamp)) fileOffset = fileZone(instant);
        instants.push(instant - fileOffset * 60_000);
    }

    // A stamp that ends in Z is in UTC, also when the line names a zone.
    if (/z$/i.test(stamps[0] as string)) {
        return { instants, allDay, timeZone: "UTC" };
    }

    return {
        instants,
        allDay,
        timeZone: fileZone
            ? formatOffsetText({
                  offsetMinutes: Math.round(fileOffset),
                  style: "extended",
                  useZuluForZero: false,
              })
            : zone,
    };
}

/**
 * Reads `RRULE`, `RDATE` and `EXDATE`.
 *
 * @returns The rule, `"none"` when the event does not repeat, or `undefined` when a line cannot be read.
 */
function readRecurrence({
    lines,
    start,
    reading,
}: {
    lines: readonly IcsLineType[];
    start: IcsDatesType;
    reading: IcsReadingType;
}): RecurrenceRuleType | "none" | undefined {
    const rules = lines.filter(({ name }) => name === "RRULE");
    const additionalDates = readDateLines({ name: "RDATE", lines, reading });
    const excludedDates = readDateLines({ name: "EXDATE", lines, reading });
    if (
        rules.length > 1 ||
        additionalDates === undefined ||
        excludedDates === undefined
    ) {
        return undefined;
    }
    if (rules.length === 0 && additionalDates.length === 0) return "none";

    // Dates without a rule are the start once, and those dates.
    const ruleText = rules[0]?.value.trim() ?? "FREQ=DAILY;COUNT=1";
    const instant = start.instants[0] as number;
    const timeZone = start.timeZone ?? reading.timeZone;
    // The rule is read with its wall times in UTC, whatever its zone is
    // called. An `UNTIL` that ends in Z is an instant already.
    const stamp = formatIcsStamp({ instant, timeZone });
    const rule = parseRecurrenceText({
        value: `DTSTART:${start.allDay ? stamp?.slice(0, 8) : stamp}\nRRULE:${ruleText}`,
    });
    if (rule === undefined) return undefined;

    const isUntilExact = !start.allDay && /UNTIL=\w+Z/i.test(ruleText);

    return {
        ...rule,
        start: new Date(instant),
        timeZone,
        ...(rule.until === undefined || isUntilExact
            ? {}
            : {
                  until: new Date(
                      moveWallTime({
                          instant: rule.until.getTime(),
                          from: "UTC",
                          to: timeZone,
                      }),
                  ),
              }),
        ...(additionalDates.length === 0 ? {} : { additionalDates }),
        ...(excludedDates.length === 0 ? {} : { excludedDates }),
    };
}

/** Reads every date of the lines with a name. */
function readDateLines({
    name,
    lines,
    reading,
}: {
    name: string;
    lines: readonly IcsLineType[];
    reading: IcsReadingType;
}): Date[] | undefined {
    const dates: Date[] = [];
    for (const line of lines) {
        if (line.name !== name) continue;

        const read = readDates({ line, reading });
        if (read === undefined) return undefined;

        for (const instant of read.instants) dates.push(new Date(instant));
    }

    return dates;
}

/** Reads an `ATTENDEE`, or gives `undefined` when its value is not an email address. */
function readAttendee(line: IcsLineType): IcsAttendeeType | undefined {
    const person = readPerson(line);
    if (person === undefined) return undefined;

    const role = findWord(icsAttendeeRoles, line.parameters.get("ROLE"));
    const status = findWord(
        icsAttendeeStatuses,
        line.parameters.get("PARTSTAT"),
    );

    return {
        ...person,
        ...(role === undefined ? {} : { role }),
        ...(status === undefined ? {} : { status }),
    };
}

/** Reads a `mailto:` address and its name. */
function readPerson({
    value,
    parameters,
}: IcsLineType): IcsPersonType | undefined {
    const email = value.trim().replace(/^mailto:/i, "");
    if (!isMailbox(email)) return undefined;

    const name = parameters.get("CN");

    return name === undefined ? { email } : { email, name };
}

/** Reads a display alarm that rings at a distance from the start. */
function readReminder({
    lines,
}: IcsComponentType): IcsReminderType | undefined {
    const find = (name: string): IcsLineType | undefined =>
        lines.find((line) => line.name === name);
    const trigger = find("TRIGGER");
    const action = find("ACTION")?.value.trim().toUpperCase();
    if (
        trigger === undefined ||
        trigger.parameters.get("RELATED")?.toUpperCase() === "END" ||
        (action !== undefined && action !== "DISPLAY")
    ) {
        return undefined;
    }

    const duration = parseIsoDurationText(
        trigger.value.trim().replace(/^\+/, ""),
    );
    const length =
        duration &&
        measureDuration({ duration, relativeTo: undefined, timeZone: "UTC" });
    if (length === undefined) return undefined;

    const description = find("DESCRIPTION");

    return {
        minutesBefore: Math.round(-length / 60_000) + 0,
        ...(description === undefined
            ? {}
            : { description: unescapeIcsText(description.value) }),
    };
}

/** Finds the key whose iCalendar word is `value`, in any case. */
function findWord<Key extends string>(
    words: Readonly<Record<Key, string>>,
    value: string | undefined,
): Key | undefined {
    const word = value?.trim().toUpperCase();

    return (Object.keys(words) as Key[]).find((key) => words[key] === word);
}
