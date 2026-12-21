import { describe, expect, it } from "vitest";
import { formatOpeningHours } from "./format-opening-hours.js";

const weekdayHours = {
    hours: {
        1: [{ start: "09:00", end: "17:00" }],
        2: [{ start: "09:00", end: "17:00" }],
        3: [{ start: "09:00", end: "17:00" }],
        4: [{ start: "09:00", end: "17:00" }],
        5: [{ start: "09:00", end: "17:00" }],
        6: [{ start: "10:00", end: "14:00" }],
    },
} as const;

describe("formatOpeningHours", () => {
    it("groups consecutive days and writes closed", () => {
        expect(
            formatOpeningHours({
                schedule: weekdayHours,
                closedLabel: "closed",
                locale: "en-US",
                hourCycle: "h23",
            }),
        ).toBe("Mon–Fri 09:00–17:00, Sat 10:00–14:00, Sun closed");
    });

    it("writes several periods, overnight hours and a Sunday week start", () => {
        expect(
            formatOpeningHours({
                schedule: {
                    hours: {
                        1: [
                            { start: "09:00", end: "12:00" },
                            { start: "13:00", end: "17:00" },
                        ],
                        5: [{ start: "22:00", end: "02:00" }],
                        6: [{ start: "00:00", end: "00:00" }],
                    },
                },
                closedLabel: "closed",
                locale: "en-GB",
                hourCycle: "h23",
                weekStartsOn: 7,
            }),
        ).toContain("Sun closed");
        const text = formatOpeningHours({
            schedule: {
                hours: {
                    1: [
                        { start: "09:00", end: "12:00" },
                        { start: "13:00", end: "17:00" },
                    ],
                    5: [{ start: "22:00", end: "02:00" }],
                    6: [{ start: "00:00", end: "00:00" }],
                },
            },
            closedLabel: "closed",
            locale: "en-GB",
            hourCycle: "h23",
        });
        expect(text).toContain("9:00–12:00, 13:00–17:00");
        expect(text).toContain("22:00–2:00");
        expect(text).toContain("0:00–0:00");
    });

    it("returns undefined for an unusable schedule", () => {
        expect(
            formatOpeningHours({
                schedule: {
                    hours: { 1: [{ start: "nope", end: "17:00" }] },
                },
                closedLabel: "closed",
            }),
        ).toBeUndefined();
    });
});
