import { describe, expect, it } from "vitest";
import { parseIcsCalendar } from "../parse-ics-calendar/parse-ics-calendar.js";
import type { IcsCalendarEventType } from "../types/ics.type.js";
import { listCalendarEventOccurrences } from "./list-calendar-event-occurrences.js";

function calendar(...events: string[][]): IcsCalendarEventType[] {
    const text = [
        "BEGIN:VCALENDAR",
        ...events.flatMap((lines) => ["BEGIN:VEVENT", ...lines, "END:VEVENT"]),
        "END:VCALENDAR",
    ].join("\r\n");

    return parseIcsCalendar({ value: text, timeZone: "UTC" })!;
}

function list(
    events: IcsCalendarEventType[],
    start = "2026-03-01",
    end = "2026-04-01",
    timeZone = "UTC",
) {
    return listCalendarEventOccurrences({
        events,
        start,
        end,
        timeZone,
    })?.map((item) => [
        item.title,
        item.start.toISOString().slice(0, 16),
        item.end.toISOString().slice(0, 16),
    ]);
}

const series = [
    "UID:a",
    "SUMMARY:Sync",
    "DTSTART;TZID=America/New_York:20260301T090000",
    "DTEND;TZID=America/New_York:20260301T100000",
    "RRULE:FREQ=WEEKLY;COUNT=4",
    "EXDATE;TZID=America/New_York:20260315T090000",
    "RDATE;TZID=America/New_York:20260318T090000",
];
const moved = [
    "UID:a",
    "SUMMARY:Moved",
    "RECURRENCE-ID;TZID=America/New_York:20260308T090000",
    "DTSTART;TZID=America/New_York:20260310T110000",
    "DTEND;TZID=America/New_York:20260310T113000",
];

describe("listCalendarEventOccurrences", () => {
    it("expands a series in its zone with EXDATE, RDATE, and a moved occurrence", () => {
        expect(list(calendar(series, moved))).toEqual([
            ["Sync", "2026-03-01T14:00", "2026-03-01T15:00"],
            ["Moved", "2026-03-10T15:00", "2026-03-10T15:30"],
            ["Sync", "2026-03-18T13:00", "2026-03-18T14:00"],
            ["Sync", "2026-03-22T13:00", "2026-03-22T14:00"],
        ]);
    });

    it("keeps the instant the rule gave as the recurrenceId", () => {
        const found = listCalendarEventOccurrences({
            events: calendar(series, moved),
            start: "2026-03-08",
            end: "2026-03-12",
            timeZone: "UTC",
        });
        expect(found).toHaveLength(1);
        expect(found?.[0]?.recurrenceId?.toISOString()).toBe(
            "2026-03-08T13:00:00.000Z",
        );
        expect(found?.[0]).not.toHaveProperty("recurrence");
    });

    it("leaves out an occurrence moved out of the range and keeps one moved in", () => {
        expect(
            list(calendar(series, moved), "2026-03-08", "2026-03-09"),
        ).toEqual([]);
        expect(
            list(calendar(series, moved), "2026-03-10", "2026-03-11"),
        ).toEqual([["Moved", "2026-03-10T15:00", "2026-03-10T15:30"]]);
    });

    it("counts an occurrence that is still running", () => {
        expect(
            list(
                calendar(series),
                "2026-03-01T14:30:00Z",
                "2026-03-01T14:31:00Z",
            ),
        ).toHaveLength(1);
        expect(
            list(
                calendar(series),
                "2026-03-01T15:00:00Z",
                "2026-03-01T16:00:00Z",
            ),
        ).toEqual([]);
    });

    it("gives a single event, and one with no length, when in the range", () => {
        const events = calendar([
            "UID:b",
            "SUMMARY:Call",
            "DTSTART:20260305T100000Z",
        ]);
        expect(list(events)).toEqual([
            ["Call", "2026-03-05T10:00", "2026-03-05T10:00"],
        ]);
        expect(list(events, "2026-03-05T10:00:00Z")).toHaveLength(1);
        expect(list(events, "2026-04-01", "2026-05-01")).toEqual([]);
    });

    it("expands all-day events by days, also over a skipped midnight", () => {
        const events: IcsCalendarEventType[] = [
            {
                uid: "c",
                title: "Trip",
                start: "2022-09-10",
                end: "2022-09-12",
                allDay: true,
                recurrence: {
                    start: new Date(0),
                    frequency: "daily",
                    interval: 3,
                    count: 2,
                },
            },
        ];
        expect(
            list(events, "2022-09-01", "2022-10-01", "America/Santiago"),
        ).toEqual([
            ["Trip", "2022-09-10T04:00", "2022-09-12T03:00"],
            ["Trip", "2022-09-13T03:00", "2022-09-15T03:00"],
        ]);
    });

    it("adds a duration on the wall clock", () => {
        const events = calendar([
            "UID:d",
            "SUMMARY:Night",
            "DTSTART;TZID=America/New_York:20260306T120000",
            "DURATION:P1D",
            "RRULE:FREQ=DAILY;COUNT=2",
        ]);
        expect(list(events)).toEqual([
            ["Night", "2026-03-06T17:00", "2026-03-07T17:00"],
            ["Night", "2026-03-07T17:00", "2026-03-08T16:00"],
        ]);
    });

    it("returns undefined above the limit and for unusable input", () => {
        const events = calendar(series);
        const range = { start: "2026-03-01", end: "2026-04-01" };
        expect(
            listCalendarEventOccurrences({ events, ...range, limit: 3 }),
        ).toBeUndefined();
        expect(
            listCalendarEventOccurrences({ events, ...range, limit: 0 }),
        ).toBeUndefined();
        expect(
            listCalendarEventOccurrences({
                events,
                start: range.end,
                end: range.start,
            }),
        ).toBeUndefined();
        expect(
            listCalendarEventOccurrences({
                events: [{ uid: "x", start: "no" }],
                ...range,
            }),
        ).toBeUndefined();
        expect(
            listCalendarEventOccurrences({
                events: [{ uid: "x", start: 0, timeZone: "Mars/Base" }],
                ...range,
            }),
        ).toBeUndefined();
    });

    it("reads the recurrenceId of a replacement in the zone of its series", () => {
        const occurrences = listCalendarEventOccurrences({
            events: [
                {
                    uid: "k",
                    allDay: true,
                    start: "2026-05-01",
                    timeZone: "America/New_York",
                    recurrence: {
                        start: new Date(0),
                        frequency: "daily",
                        count: 3,
                    },
                },
                {
                    uid: "k",
                    allDay: true,
                    recurrenceId: "2026-05-02",
                    start: "2026-05-09",
                },
            ],
            start: "2026-04-01",
            end: "2026-06-01",
            timeZone: "Asia/Kolkata",
        });
        expect(occurrences?.map(({ start }) => start.toISOString())).toEqual([
            "2026-05-01T04:00:00.000Z",
            "2026-05-03T04:00:00.000Z",
            "2026-05-08T18:30:00.000Z",
        ]);
    });

    it.each([{ seconds: 5 }, { days: 0, seconds: 5 }])(
        "lists a short range of a secondly series that lasts %j",
        (duration) => {
            const occurrences = listCalendarEventOccurrences({
                events: [
                    {
                        uid: "s",
                        start: "2026-11-01T00:00:00Z",
                        duration,
                        recurrence: {
                            start: new Date(0),
                            frequency: "secondly",
                        },
                    },
                ],
                start: "2026-11-26T00:00:00Z",
                end: "2026-11-26T00:01:00Z",
                timeZone: "UTC",
            });
            expect(occurrences).toHaveLength(64);
        },
    );
});
