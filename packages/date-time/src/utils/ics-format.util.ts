import type {
    IcsAttendeeRoleType,
    IcsAttendeeStatusType,
    IcsAttendeeType,
    IcsCalendarEventType,
    IcsEventStatusType,
    IcsPersonType,
    IcsReminderType,
} from "../types/ics.type.js";
import { addDurationToInstant } from "./arithmetic.util.js";
import { readDateInput } from "./date-input.util.js";
import { readDuration } from "./duration.util.js";
import { addGregorianDays } from "./gregorian.util.js";
import {
    formatIcsDates,
    formatIcsStamp,
    type IcsDateFormType,
    moveWallTime,
} from "./ics-date.util.js";
import {
    escapeIcsParameter,
    escapeIcsText,
    writeIcsLines,
} from "./ics-text.util.js";
import { formatIcsTimeZone } from "./ics-time-zone.util.js";
import { formatRecurrenceText, readRecurrenceRule } from "./recurrence.util.js";
import {
    instantFromWallTime,
    readDateParts,
    resolveTimeZone,
} from "./time-zone.util.js";

/** The iCalendar word of each event status. */
export const icsEventStatuses: Readonly<Record<IcsEventStatusType, string>> = {
    tentative: "TENTATIVE",
    confirmed: "CONFIRMED",
    cancelled: "CANCELLED",
};

/** The `ROLE` word of each attendee role. */
export const icsAttendeeRoles: Readonly<Record<IcsAttendeeRoleType, string>> = {
    required: "REQ-PARTICIPANT",
    optional: "OPT-PARTICIPANT",
    chair: "CHAIR",
    "non-participant": "NON-PARTICIPANT",
};

/** The `PARTSTAT` word of each attendee answer. */
export const icsAttendeeStatuses: Readonly<
    Record<IcsAttendeeStatusType, string>
> = {
    "needs-action": "NEEDS-ACTION",
    accepted: "ACCEPTED",
    declined: "DECLINED",
    tentative: "TENTATIVE",
    delegated: "DELEGATED",
};

/** An event as its lines, with its start and the zone its lines name. */
type WrittenEventType = {
    lines: string[];
    start: number;
    timeZone: string | undefined;
};

/**
 * Writes events as RFC 5545 text.
 *
 * @returns The text, or `undefined` when an event cannot be written.
 */
export function formatIcsText({
    events,
    now,
    timeZone,
    productId,
}: {
    events: readonly IcsCalendarEventType[];
    now: number;
    timeZone: string;
    productId: string;
}): string | undefined {
    const stamp = formatIcsDates({
        name: "DTSTAMP",
        instants: [now],
        form: { kind: "utc", timeZone },
    });
    if (stamp === undefined) return undefined;

    const written: WrittenEventType[] = [];
    for (const event of events) {
        const result = formatEvent({ event, stamp, timeZone });
        if (result === undefined) return undefined;

        written.push(result);
    }

    // One VTIMEZONE for each zone covers every event that names it.
    const startsByZone = new Map<string, number[]>();
    for (const { start, timeZone: zone } of written) {
        if (zone === undefined) continue;

        const starts = startsByZone.get(zone);
        if (starts === undefined) startsByZone.set(zone, [start]);
        else starts.push(start);
    }

    return writeIcsLines([
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        `PRODID:${escapeIcsText(productId)}`,
        "CALSCALE:GREGORIAN",
        ...[...startsByZone].flatMap(([zone, starts]) =>
            formatIcsTimeZone({
                timeZone: zone,
                from: starts.reduce((first, start) => Math.min(first, start)),
                to: starts.reduce((last, start) => Math.max(last, start), now),
            }),
        ),
        ...written.flatMap(({ lines }) => lines),
        "END:VCALENDAR",
    ]);
}

/** Writes one event, or gives `undefined` when a field cannot be written. */
function formatEvent({
    event,
    stamp,
    timeZone,
}: {
    event: IcsCalendarEventType;
    stamp: string;
    timeZone: string;
}): WrittenEventType | undefined {
    const zone = resolveTimeZone({
        timeZone: event.recurrence?.timeZone ?? event.timeZone ?? timeZone,
    });
    if (zone === undefined || event.uid === "") return undefined;

    const form: IcsDateFormType = {
        kind:
            event.allDay === true
                ? "day"
                : event.recurrence === undefined || zone === "UTC"
                  ? "utc"
                  : "local",
        timeZone: zone,
    };
    const start = readDateInput({
        value: event.start,
        timeZone: zone,
    })?.getTime();
    if (start === undefined) return undefined;

    const { title, description, location, url, status } = event;
    const lines = [
        "BEGIN:VEVENT",
        `UID:${escapeIcsText(event.uid)}`,
        stamp,
        formatIcsDates({ name: "DTSTART", instants: [start], form }),
        ...formatEnd({ event, start, form }),
        ...formatRecurrenceId({ event, form }),
        ...formatRecurrence({ event, start, form }),
        ...(title === undefined ? [] : [`SUMMARY:${escapeIcsText(title)}`]),
        ...(description === undefined
            ? []
            : [`DESCRIPTION:${escapeIcsText(description)}`]),
        ...(location === undefined
            ? []
            : [`LOCATION:${escapeIcsText(location)}`]),
        // A URL is not a TEXT value: a comma or semicolon in it stays as it is.
        ...(url === undefined
            ? []
            : [`URL:${url.replace(/[\p{Cc}\s]/gu, "")}`]),
        ...(status === undefined ? [] : [`STATUS:${icsEventStatuses[status]}`]),
        ...(event.organizer === undefined
            ? []
            : [formatPerson({ name: "ORGANIZER", person: event.organizer })]),
        ...(event.attendees ?? []).map(formatAttendee),
        ...(event.reminder === undefined
            ? []
            : formatReminder({ reminder: event.reminder, title })),
        "END:VEVENT",
    ];

    return lines.includes(undefined)
        ? undefined
        : {
              lines: lines as string[],
              start,
              timeZone: form.kind === "local" ? zone : undefined,
          };
}

/** Writes `DTEND`. An event with no length has none, and an all-day event without an end lasts one day. */
function formatEnd({
    event,
    start,
    form,
}: {
    event: IcsCalendarEventType;
    start: number;
    form: IcsDateFormType;
}): (string | undefined)[] {
    const end = readEnd({ event, start, form });
    if (end === undefined) return [undefined];
    if (form.kind !== "day") {
        if (end < start) return [undefined];
        if (end === start) return [];

        return [formatIcsDates({ name: "DTEND", instants: [end], form })];
    }

    const startDay = formatIcsStamp({
        instant: start,
        timeZone: form.timeZone,
    });
    const endDay = formatIcsStamp({ instant: end, timeZone: form.timeZone });
    const isLater =
        startDay !== undefined &&
        endDay !== undefined &&
        endDay.slice(0, 8) > startDay.slice(0, 8);

    return [
        isLater
            ? formatIcsDates({ name: "DTEND", instants: [end], form })
            : undefined,
    ];
}

/** Finds the end of an event, or `undefined` when its `end` and `duration` give none. */
function readEnd({
    event: { end, duration },
    start,
    form: { kind, timeZone },
}: {
    event: IcsCalendarEventType;
    start: number;
    form: IcsDateFormType;
}): number | undefined {
    if (end !== undefined) {
        return duration === undefined
            ? readDateInput({ value: end, timeZone })?.getTime()
            : undefined;
    }

    if (duration === undefined) {
        if (kind !== "day") return start;

        const parts = readDateParts({ epochMilliseconds: start, timeZone });

        return instantFromWallTime({
            parts: { ...parts, ...addGregorianDays({ ...parts, dayCount: 1 }) },
            timeZone,
            disambiguation: "compatible",
        });
    }

    const length = readDuration(duration);

    return (
        length &&
        addDurationToInstant({
            epochMilliseconds: start,
            duration: length,
            timeZone,
            disambiguation: "compatible",
            overflow: "constrain",
        })
    );
}

/** Writes `RECURRENCE-ID`, the occurrence that this event replaces. */
function formatRecurrenceId({
    event,
    form,
}: {
    event: IcsCalendarEventType;
    form: IcsDateFormType;
}): (string | undefined)[] {
    if (event.recurrenceId === undefined) return [];

    const instant = readDateInput({
        value: event.recurrenceId,
        timeZone: form.timeZone,
    })?.getTime();

    return [
        instant === undefined
            ? undefined
            : formatIcsDates({
                  name: "RECURRENCE-ID",
                  instants: [instant],
                  form,
              }),
    ];
}

/**
 * Writes `RRULE`, `RDATE` and `EXDATE`, each date in the form of `DTSTART`,
 * as RFC 5545 asks.
 */
function formatRecurrence({
    event: { recurrence },
    start,
    form,
}: {
    event: IcsCalendarEventType;
    start: number;
    form: IcsDateFormType;
}): (string | undefined)[] {
    if (recurrence === undefined) return [];

    const rule = readRecurrenceRule({
        rule: { ...recurrence, start: new Date(start) },
    });
    if (rule === undefined) return [undefined];

    const {
        additionalDates = [],
        excludedDates = [],
        until,
        timeZone: _timeZone,
        ...pattern
    } = rule;
    const isDay = form.kind === "day";
    const ruleLine = formatRecurrenceText({
        ...pattern,
        ...(until === undefined
            ? {}
            : {
                  until: isDay
                      ? new Date(
                            moveWallTime({
                                instant: until.getTime(),
                                from: form.timeZone,
                                to: "UTC",
                            }),
                        )
                      : until,
              }),
    })?.split("\n")[1];

    return [
        isDay ? ruleLine?.replace(/(UNTIL=\d{8})T\d{6}Z/, "$1") : ruleLine,
        ...[
            { name: "RDATE", dates: additionalDates },
            { name: "EXDATE", dates: excludedDates },
        ]
            .filter(({ dates }) => dates.length > 0)
            .map(({ name, dates }) =>
                formatIcsDates({
                    name,
                    instants: dates.map((date) => date.getTime()),
                    form,
                }),
            ),
    ];
}

/** Writes an `ATTENDEE`, or gives `undefined` when the address is not one. */
function formatAttendee(attendee: IcsAttendeeType): string | undefined {
    const { role, status } = attendee;

    return formatPerson({
        name: [
            "ATTENDEE",
            ...(role === undefined ? [] : [`ROLE=${icsAttendeeRoles[role]}`]),
            ...(status === undefined
                ? []
                : [`PARTSTAT=${icsAttendeeStatuses[status]}`]),
        ].join(";"),
        person: attendee,
    });
}

/** Writes a person as a `mailto:` address with an optional name. */
function formatPerson({
    name,
    person,
}: {
    name: string;
    person: IcsPersonType;
}): string | undefined {
    if (!isMailbox(person.email)) return undefined;

    const parameter =
        person.name === undefined
            ? ""
            : `;CN=${escapeIcsParameter(person.name)}`;

    return `${name}${parameter}:mailto:${person.email}`;
}

/** Whether a text has an `@` after its first character, and no space or control character. */
export function isMailbox(value: string): boolean {
    return value.indexOf("@") > 0 && !/[\s\p{Cc}]/u.test(value);
}

/** Writes a display alarm. Minutes below zero ring after the start. */
function formatReminder({
    reminder: { minutesBefore, description },
    title,
}: {
    reminder: IcsReminderType;
    title: string | undefined;
}): (string | undefined)[] {
    if (!Number.isInteger(minutesBefore)) return [undefined];

    return [
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeIcsText(description ?? title ?? "Reminder")}`,
        `TRIGGER:${minutesBefore > 0 ? "-" : ""}PT${Math.abs(minutesBefore)}M`,
        "END:VALARM",
    ];
}
