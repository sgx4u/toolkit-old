import { describe, expect, it } from "vitest";
import { formatIcsCalendar } from "../format-ics-calendar/format-ics-calendar.js";
import { listRecurrenceOccurrences } from "../list-recurrence-occurrences/list-recurrence-occurrences.js";
import { parseIcsCalendar } from "./parse-ics-calendar.js";

describe("parseIcsCalendar", () => {
    it("reads a folded UTC event and skips a nested alarm field overwrite", () => {
        const text = [
            "BEGIN:VCALENDAR",
            "BEGIN:VEVENT",
            "UID:one@example.com",
            "DTSTART:20261126T090000Z",
            "DTEND:20261126T100000Z",
            "SUMMARY:Hello",
            "BEGIN:VALARM",
            "ACTION:DISPLAY",
            "DESCRIPTION:Ping",
            "TRIGGER:-PT10M",
            "SUMMARY:alarm-title",
            "END:VALARM",
            "END:VEVENT",
            "END:VCALENDAR",
            "",
        ].join("\r\n");
        const events = parseIcsCalendar({ value: text, timeZone: "UTC" });
        expect(events).toHaveLength(1);
        expect(events?.[0]?.title).toBe("Hello");
        expect(events?.[0]?.reminder?.minutesBefore).toBe(10);
        expect(events?.[0]?.reminder?.description).toBe("Ping");
    });

    it("reads VALUE=DATE, DURATION, STATUS and a Windows TZID", () => {
        const text = [
            "BEGIN:VCALENDAR",
            "BEGIN:VEVENT",
            "UID:day@example.com",
            "DTSTART;VALUE=DATE:20261126",
            "DTEND;VALUE=DATE:20261128",
            "STATUS:TENTATIVE",
            "END:VEVENT",
            "BEGIN:VEVENT",
            "UID:dur@example.com",
            "DTSTART:20261126T120000Z",
            "DURATION:PT2H",
            "END:VEVENT",
            "BEGIN:VEVENT",
            "UID:zone@example.com",
            "DTSTART;TZID=Eastern Standard Time:20261126T090000",
            "DTEND;TZID=Eastern Standard Time:20261126T100000",
            "END:VEVENT",
            "END:VCALENDAR",
            "",
        ].join("\n");
        const events = parseIcsCalendar({ value: text, timeZone: "UTC" });
        expect(events).toHaveLength(3);
        expect(events?.[0]?.allDay).toBe(true);
        expect(events?.[0]?.status).toBe("tentative");
        expect(events?.[1]?.duration).toEqual({ hours: 2 });
        expect((events?.[2]?.start as Date).toISOString()).toBe(
            "2026-11-26T14:00:00.000Z",
        );
        expect(events?.[2]?.timeZone).toBe("America/New_York");
    });

    it("leaves out an event it cannot read and returns undefined for non-calendar text", () => {
        const text = [
            "BEGIN:VCALENDAR",
            "BEGIN:VEVENT",
            "SUMMARY:No start",
            "END:VEVENT",
            "BEGIN:VEVENT",
            "UID:ok@example.com",
            "DTSTART:20261126T090000Z",
            "END:VEVENT",
            "END:VCALENDAR",
        ].join("\r\n");
        expect(parseIcsCalendar({ value: text, timeZone: "UTC" })).toHaveLength(
            1,
        );
        expect(parseIcsCalendar("not a calendar")).toBeUndefined();
    });

    it("reads a large file in linear time", () => {
        const events = Array.from({ length: 400 }, (_, index) => ({
            uid: `e${index}@example.com`,
            title: `Event ${index}`,
            start: "2026-11-26T09:00:00Z",
            end: "2026-11-26T10:00:00Z",
        }));
        const text = formatIcsCalendar({
            events,
            now: "2026-11-26T08:00:00Z",
            timeZone: "UTC",
        });
        const started = Date.now();
        const parsed = parseIcsCalendar({
            value: text as string,
            timeZone: "UTC",
        });
        expect(parsed).toHaveLength(400);
        expect(Date.now() - started).toBeLessThan(3_000);
    });

    it("reads a zone that the file describes, with the rules of its two halves", () => {
        const text = calendar([
            "BEGIN:VTIMEZONE",
            "TZID:Customized Time Zone",
            "BEGIN:STANDARD",
            "DTSTART:16010101T030000",
            "TZOFFSETFROM:+0200",
            "TZOFFSETTO:+0100",
            "RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=10",
            "END:STANDARD",
            "BEGIN:DAYLIGHT",
            "DTSTART:16010101T020000",
            "TZOFFSETFROM:+0100",
            "TZOFFSETTO:+0200",
            "RRULE:FREQ=YEARLY;BYDAY=-1SU;BYMONTH=3",
            "END:DAYLIGHT",
            "END:VTIMEZONE",
            ...event(["DTSTART;TZID=Customized Time Zone:20260115T090000"]),
            ...event(["DTSTART;TZID=Customized Time Zone:20260715T090000"]),
            ...event(["DTSTART;TZID=Customized Time Zone:20261025T040000"]),
            ...event(["DTSTART;TZID=Unknown Zone:20261025T040000"]),
        ]);

        expect(
            parseIcsCalendar(text)?.map(({ start, timeZone }) => [
                (start as Date).toISOString(),
                timeZone,
            ]),
        ).toEqual([
            ["2026-01-15T08:00:00.000Z", "+01:00"],
            ["2026-07-15T07:00:00.000Z", "+02:00"],
            ["2026-10-25T03:00:00.000Z", "+01:00"],
        ]);
    });

    it.each([
        "FREQ=SECONDLY",
        "FREQ=MINUTELY;INTERVAL=1",
        "FREQ=YEARLY;BYHOUR=1,2;BYMINUTE=1,2",
        "FREQ=NEVER",
    ])("leaves out an event whose zone has the rule %s", (rule) => {
        const text = calendar([
            "BEGIN:VTIMEZONE",
            "TZID:Odd Zone",
            "BEGIN:STANDARD",
            "DTSTART:16010101T030000",
            "TZOFFSETFROM:+0200",
            "TZOFFSETTO:+0100",
            `RRULE:${rule}`,
            "END:STANDARD",
            "END:VTIMEZONE",
            ...event(["DTSTART;TZID=Odd Zone:20260115T090000"]),
            ...event(["DTSTART:20260115T090000Z"]),
        ]);
        const started = Date.now();

        expect(parseIcsCalendar(text)).toHaveLength(1);
        expect(Date.now() - started).toBeLessThan(3_000);
    });

    it("reads a TZID that ends in an IANA name", () => {
        const text = calendar(
            event([
                "DTSTART;TZID=/mozilla.org/2007/Europe/Paris:20260715T090000",
            ]),
        );

        expect(parseIcsCalendar(text)?.[0]?.timeZone).toBe("Europe/Paris");
    });

    it("keeps the days of a repeating all-day event in the zone of the call", () => {
        const text = calendar(
            event([
                "DTSTART;VALUE=DATE:20260307",
                "RRULE:FREQ=DAILY;UNTIL=20260310",
                "EXDATE;VALUE=DATE:20260309",
            ]),
        );
        const rule = parseIcsCalendar({
            value: text,
            timeZone: "America/New_York",
        })![0]!.recurrence!;

        expect(
            listRecurrenceOccurrences({
                rule,
                start: "2026-01-01",
                end: "2027-01-01",
            })?.map((date) => date.toISOString()),
        ).toEqual([
            "2026-03-07T05:00:00.000Z",
            "2026-03-08T05:00:00.000Z",
            "2026-03-10T04:00:00.000Z",
        ]);
    });

    it("keeps a repeating UTC event in UTC, whatever the zone of the call is", () => {
        const text = [
            "BEGIN:VCALENDAR",
            "BEGIN:VEVENT",
            "UID:utc@example.com",
            "DTSTART:20260306T090000Z",
            "RRULE:FREQ=DAILY;COUNT=5",
            "EXDATE:20260309T090000Z",
            "END:VEVENT",
            "END:VCALENDAR",
        ].join("\r\n");
        const timeZone = "America/New_York";
        const expandFirst = (value: string): string[] | undefined => {
            const event = parseIcsCalendar({ value, timeZone })?.[0];
            expect(event?.timeZone).toBe("UTC");

            return listRecurrenceOccurrences({
                rule: event!.recurrence!,
                start: "2026-03-01T00:00:00Z",
                end: "2026-04-01T00:00:00Z",
            })?.map((date) => date.toISOString().slice(5, 16));
        };
        const expected = ["06", "07", "08", "10"].map(
            (day) => `03-${day}T09:00`,
        );

        expect(expandFirst(text)).toEqual(expected);
        expect(
            expandFirst(
                formatIcsCalendar({
                    events: parseIcsCalendar({ value: text, timeZone })!,
                    now: "2026-03-01T00:00:00Z",
                    timeZone,
                })!,
            ),
        ).toEqual(expected);
    });

    it("reads a start that ends in Z in UTC, also when the line names a zone", () => {
        const [read] = parseIcsCalendar({
            value: calendar(
                event([
                    "DTSTART;TZID=America/New_York:20260307T090000Z",
                    "RRULE:FREQ=DAILY;COUNT=3",
                ]),
            ),
            timeZone: "America/New_York",
        })!;

        expect(read?.timeZone).toBe("UTC");
        expect(read?.recurrence?.timeZone).toBe("UTC");
        expect(read?.start).toEqual(new Date("2026-03-07T09:00:00Z"));
    });

    it("gives an all-day event without a later end day one day, and can be written again", () => {
        const start = "DTSTART;VALUE=DATE:20260301";
        const events = parseIcsCalendar({
            value: calendar([
                ...event([start]),
                ...event([start, "DTEND;VALUE=DATE:20260301"]),
                ...event([start, "DURATION:PT1H"]),
                ...event([start, "DURATION:P2D"]),
            ]),
            timeZone: "UTC",
        })!;

        expect(events.map(({ end, duration }) => end ?? duration)).toEqual([
            undefined,
            undefined,
            undefined,
            { days: 2 },
        ]);
        expect(
            formatIcsCalendar({
                events,
                now: "2026-03-01T00:00:00Z",
                timeZone: "UTC",
            })?.match(/DTEND.*/g),
        ).toHaveLength(4);
    });

    it("reads dates without a rule as the start and those dates", () => {
        const text = calendar(
            event([
                "DTSTART:20260301T090000Z",
                "RDATE;VALUE=PERIOD:20260305T090000Z/PT1H,20260309T090000Z/PT1H",
            ]),
        );

        expect(
            listRecurrenceOccurrences({
                rule: parseIcsCalendar(text)![0]!.recurrence!,
                start: "2026-01-01",
                end: "2027-01-01",
            })?.map((date) => date.toISOString().slice(0, 10)),
        ).toEqual(["2026-03-01", "2026-03-05", "2026-03-09"]);
    });

    it("reads people, a replaced occurrence and text with escapes", () => {
        const [read] = parseIcsCalendar(
            calendar(
                event([
                    "DTSTART:20260301T090000Z",
                    "RECURRENCE-ID:20260228T090000Z",
                    "SUMMARY:one\\, two\\; three\\nfour\\\\n",
                    "ATTENDEE;CN=\"Lee, ^'Sam^' ^^\";ROLE=OPT-PARTICIPANT;PARTSTAT=DECLINED:MAILTO:sam@example.com",
                    "ATTENDEE:urn:uuid:1",
                ]),
            ),
        )!;

        expect(read!.recurrenceId).toEqual(new Date("2026-02-28T09:00:00Z"));
        expect(read!.title).toBe("one, two; three\nfour\\n");
        expect(read!.attendees).toEqual([
            {
                email: "sam@example.com",
                name: 'Lee, "Sam" ^',
                role: "optional",
                status: "declined",
            },
        ]);
    });

    it.each([
        ["-P1DT1H", 1500],
        ["PT0S", 0],
        ["PT5M", -5],
        ["20260301T080000Z", undefined],
    ])("reads the alarm trigger %s", (trigger, minutesBefore) => {
        const [read] = parseIcsCalendar(
            calendar(
                event([
                    "DTSTART:20260301T090000Z",
                    "BEGIN:VALARM",
                    "ACTION:DISPLAY",
                    `TRIGGER:${trigger}`,
                    "END:VALARM",
                ]),
            ),
        )!;

        expect(read!.reminder?.minutesBefore).toBe(minutesBefore);
    });

    it("leaves out an event whose dates, zone or rule cannot be read", () => {
        const start = "DTSTART:20260301T090000Z";

        expect(
            parseIcsCalendar(
                calendar([
                    ...event(["DTSTART:20260231T090000Z"]),
                    ...event([start, "DTEND:later"]),
                    ...event([start, "DTEND:20260301T080000Z"]),
                    ...event([start, "DTEND;VALUE=DATE:20260302"]),
                    ...event([start, "DURATION:long"]),
                    ...event([start, "DURATION:-PT1H"]),
                    ...event([
                        "DTSTART;VALUE=DATE:20260301",
                        "DTEND:20260302T100000Z",
                    ]),
                    ...event([
                        "DTSTART;VALUE=DATE:20260302",
                        "DTEND;VALUE=DATE:20260301",
                    ]),
                    ...event([start, "RRULE:FREQ=SOMETIMES"]),
                    ...event([start, "RRULE:FREQ=DAILY", "RRULE:FREQ=WEEKLY"]),
                    ...event([start, "RECURRENCE-ID:x"]),
                    ...event([start, "EXDATE:x"]),
                    "BEGIN:VEVENT",
                    "UID:cut-short",
                    start,
                ]),
            ),
        ).toEqual([]);
    });

    it("reads a file with a byte order mark and LF line endings", () => {
        const text = calendar(event(["DTSTART:20260301T090000Z"]));

        expect(
            parseIcsCalendar("\uFEFF" + text.replaceAll("\r\n", "\n")),
        ).toHaveLength(1);
    });
});

/** Wraps lines in a calendar. */
function calendar(lines: readonly string[]): string {
    return ["BEGIN:VCALENDAR", ...lines, "END:VCALENDAR", ""].join("\r\n");
}

/** Wraps lines in an event with an identifier. */
function event(lines: readonly string[]): string[] {
    return ["BEGIN:VEVENT", "UID:event@example.com", ...lines, "END:VEVENT"];
}
