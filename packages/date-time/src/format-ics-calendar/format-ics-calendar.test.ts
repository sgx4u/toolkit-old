import { describe, expect, it } from "vitest";
import { parseIcsCalendar } from "../parse-ics-calendar/parse-ics-calendar.js";
import type { IcsCalendarEventType } from "../types/ics.type.js";
import { formatIcsCalendar } from "./format-ics-calendar.js";

const now = "2026-11-26T08:00:00Z";

describe("formatIcsCalendar", () => {
    it("writes a one-off UTC event that calendars can import", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "standup@example.com",
                    title: "Stand-up",
                    start: "2026-11-26T09:00:00Z",
                    end: "2026-11-26T09:30:00Z",
                },
            ],
            now,
            timeZone: "UTC",
        });
        expect(text).toContain("BEGIN:VCALENDAR\r\n");
        expect(text).toContain("DTSTART:20261126T090000Z");
        expect(text).toContain("DTEND:20261126T093000Z");
        expect(text).toContain("DTSTAMP:20261126T080000Z");
        expect(text?.includes("\n") && !text.includes("\r\n")).toBe(false);
    });

    it("escapes text, folds long lines, and keeps a line break from starting a property", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "note@example.com",
                    title: "A; B, C\\D",
                    description: "first\nSUMMARY:injected",
                    start: "2026-11-26T09:00:00Z",
                    location: "x".repeat(80),
                },
            ],
            now,
            timeZone: "UTC",
        });
        expect(text).toContain("SUMMARY:A\\; B\\, C\\\\D");
        expect(text).toContain("DESCRIPTION:first\\nSUMMARY:injected");
        expect(text).not.toMatch(/\r\nSUMMARY:injected/);
        const folded = text
            ?.split("\r\n")
            .find((line) => line.startsWith("LOCATION:"));
        expect(folded).toBeDefined();
        expect(
            new TextEncoder().encode(folded ?? "").length,
        ).toBeLessThanOrEqual(75);
    });

    it("writes an all-day event with an exclusive DATE end", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "holiday@example.com",
                    title: "Holiday",
                    start: "2026-11-26",
                    allDay: true,
                },
            ],
            now,
            timeZone: "UTC",
        });
        expect(text).toContain("DTSTART;VALUE=DATE:20261126");
        expect(text).toContain("DTEND;VALUE=DATE:20261127");
    });

    it("writes a recurring event with TZID and VTIMEZONE", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "weekly@example.com",
                    title: "Weekly",
                    start: "2026-03-09T14:00:00Z",
                    recurrence: {
                        start: new Date("2026-03-09T14:00:00Z"),
                        frequency: "weekly",
                        timeZone: "America/New_York",
                    },
                },
            ],
            now,
            timeZone: "America/New_York",
        });
        expect(text).toContain("BEGIN:VTIMEZONE");
        expect(text).toContain("TZID:America/New_York");
        expect(text).toContain("DTSTART;TZID=America/New_York:20260309T100000");
        expect(text).toContain("RRULE:FREQ=WEEKLY");
    });

    it("round-trips through parseIcsCalendar", () => {
        const events = [
            {
                uid: "meet@example.com",
                title: "Meet",
                start: "2026-11-26T15:00:00Z",
                end: "2026-11-26T16:00:00Z",
                description: "Room; 1",
                location: "Hall",
                status: "confirmed" as const,
                organizer: { email: "host@example.com", name: "Host" },
                attendees: [
                    {
                        email: "guest@example.com",
                        name: "Guest",
                        role: "required" as const,
                    },
                ],
                reminder: { minutesBefore: 15 },
            },
        ];
        const text = formatIcsCalendar({
            events,
            now,
            timeZone: "UTC",
        });
        const parsed = parseIcsCalendar({
            value: text as string,
            timeZone: "UTC",
        });
        expect(parsed).toHaveLength(1);
        expect(parsed?.[0]?.uid).toBe("meet@example.com");
        expect(parsed?.[0]?.title).toBe("Meet");
        expect(parsed?.[0]?.description).toBe("Room; 1");
        expect(parsed?.[0]?.status).toBe("confirmed");
        expect(parsed?.[0]?.reminder?.minutesBefore).toBe(15);
        expect((parsed?.[0]?.start as Date).toISOString()).toBe(
            "2026-11-26T15:00:00.000Z",
        );
    });

    it("describes the zone of a recurring event from before it to ten years ahead", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "a",
                    start: "2026-03-09T14:00:00Z",
                    timeZone: "America/New_York",
                    recurrence: {
                        start: new Date("2026-03-09T14:00:00Z"),
                        frequency: "weekly",
                    },
                },
            ],
            now,
            timeZone: "UTC",
        });

        expect(text?.split("\r\n").slice(4, 25)).toEqual([
            "BEGIN:VTIMEZONE",
            "TZID:America/New_York",
            "BEGIN:STANDARD",
            "DTSTART:20241231T190000",
            "TZOFFSETFROM:-0500",
            "TZOFFSETTO:-0500",
            "END:STANDARD",
            "BEGIN:DAYLIGHT",
            "DTSTART:20250309T020000",
            "TZOFFSETFROM:-0500",
            "TZOFFSETTO:-0400",
            "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
            "END:DAYLIGHT",
            "BEGIN:STANDARD",
            "DTSTART:20251102T020000",
            "TZOFFSETFROM:-0400",
            "TZOFFSETTO:-0500",
            "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
            "END:STANDARD",
            "END:VTIMEZONE",
            "BEGIN:VEVENT",
        ]);
    });

    it("lists the changes of a zone one by one when they follow no yearly weekday", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "a",
                    start: "2026-03-09T14:00:00Z",
                    timeZone: "Asia/Jerusalem",
                    recurrence: { start: new Date(0), frequency: "weekly" },
                },
            ],
            now,
        });

        expect(text).toMatch(/BEGIN:DAYLIGHT\r\nDTSTART:20250328T020000/);
        expect(text).toContain("RDATE:20260327T020000,20270326T020000");
    });

    it("writes the dates of a repeating all-day event as days", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "a",
                    start: "2026-03-01",
                    allDay: true,
                    timeZone: "America/New_York",
                    recurrence: {
                        start: new Date(0),
                        frequency: "daily",
                        until: new Date("2026-03-20T04:00:00Z"),
                        excludedDates: [new Date("2026-03-09T04:00:00Z")],
                    },
                },
            ],
            now,
        });

        expect(text).toContain("DTSTART;VALUE=DATE:20260301\r\n");
        expect(text).toContain("DTEND;VALUE=DATE:20260302\r\n");
        expect(text).toContain("RRULE:FREQ=DAILY;UNTIL=20260320\r\n");
        expect(text).toContain("EXDATE;VALUE=DATE:20260309\r\n");
        expect(text).not.toContain("VTIMEZONE");
    });

    it("writes a duration as the end, and no end for an event without a length", () => {
        const start = "2026-11-26T09:00:00Z";
        const write = (event: object): string | undefined =>
            formatIcsCalendar({ events: [{ uid: "a", start, ...event }], now });

        expect(write({ duration: { hours: 2 } })).toContain(
            "DTEND:20261126T110000Z",
        );
        expect(write({})).not.toContain("DTEND");
        expect(write({ end: start })).not.toContain("DTEND");
    });

    it("keeps a URL as it is, without its line breaks", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "a",
                    start: "2026-11-26T09:00:00Z",
                    url: "https://example.com/?a=1,2;3\r\nSUMMARY:injected",
                },
            ],
            now,
        });

        expect(text).toContain(
            "URL:https://example.com/?a=1,2;3SUMMARY:injected\r\n",
        );
    });

    it.each([
        ["an empty uid", { uid: "" }],
        ["an end before the start", { end: "2026-11-26T08:00:00Z" }],
        [
            "an end and a duration",
            { end: "2026-11-27", duration: { hours: 1 } },
        ],
        ["a negative duration", { duration: { hours: -1 } }],
        ["an all-day end on the same day", { allDay: true, end: "2026-11-26" }],
        ["an address without @", { organizer: { email: "host" } }],
        [
            "an address with a line break",
            { attendees: [{ email: "a@example.com\r\nX:1" }] },
        ],
        ["a part of a minute", { reminder: { minutesBefore: 0.5 } }],
        ["an unknown zone", { timeZone: "Nowhere/None" }],
        ["a date it cannot read", { recurrenceId: "someday" }],
        [
            "a rule that breaks RFC 5545",
            {
                recurrence: {
                    start: new Date(0),
                    frequency: "daily",
                    interval: 0,
                },
            },
        ],
        ["a year of five digits", { start: new Date(Date.UTC(12_000, 0, 1)) }],
    ])("gives undefined for %s", (_, event) => {
        expect(
            formatIcsCalendar({
                events: [
                    {
                        uid: "a",
                        start: "2026-11-26T09:00:00Z",
                        ...event,
                    } as IcsCalendarEventType,
                ],
                now,
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it("writes the recurrenceId of a replacement as a day of its series", () => {
        const text = formatIcsCalendar({
            events: [
                {
                    uid: "k",
                    allDay: true,
                    start: "2026-05-01",
                    timeZone: "America/New_York",
                    recurrence: { start: new Date(0), frequency: "daily" },
                },
                {
                    uid: "k",
                    allDay: true,
                    recurrenceId: new Date("2026-05-02T04:00:00Z"),
                    start: "2026-05-09",
                },
            ],
            now,
            timeZone: "America/Los_Angeles",
        });
        expect(text).toContain("RECURRENCE-ID;VALUE=DATE:20260502");
    });
});
