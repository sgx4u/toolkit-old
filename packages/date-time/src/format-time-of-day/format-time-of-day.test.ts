import { describe, expect, it } from "vitest";
import { formatTimeOfDay } from "./format-time-of-day.js";

const afternoon = { hour: 15, minute: 30, second: 4, millisecond: 7 };

describe("formatTimeOfDay", () => {
    it("formats to the minute and follows the locale hour cycle", () => {
        expect(
            formatTimeOfDay({
                time: afternoon,
                locale: "en-US",
                hourCycle: "h23",
            }),
        ).toBe("15:30");
        expect(formatTimeOfDay({ time: afternoon, locale: "en-US" })).toBe(
            "3:30 PM",
        );
        expect(formatTimeOfDay({ time: afternoon, locale: "en-GB" })).toBe(
            "15:30",
        );
        expect(formatTimeOfDay(afternoon)).toBeDefined();
    });

    it("shows seconds or milliseconds when precision asks for them", () => {
        expect(
            formatTimeOfDay({
                time: { hour: 0, minute: 0, second: 5, millisecond: 9 },
                locale: "en-GB",
                hourCycle: "h23",
                precision: "second",
            }),
        ).toBe("0:00:05");
        expect(
            formatTimeOfDay({
                time: { hour: 23, minute: 59, second: 59, millisecond: 7 },
                locale: "en-US",
                hourCycle: "h23",
                precision: "millisecond",
            }),
        ).toBe("23:59:59.007");
        expect(
            formatTimeOfDay({
                time: { hour: 0, minute: 0, second: 0, millisecond: 0 },
                locale: "en-US",
                hourCycle: "h12",
            }),
        ).toBe("12:00 AM");
    });

    it("defaults precision to the minute", () => {
        expect(
            formatTimeOfDay({
                time: afternoon,
                locale: "en-US",
                hourCycle: "h23",
                precision: "minute",
            }),
        ).toBe(
            formatTimeOfDay({
                time: afternoon,
                locale: "en-US",
                hourCycle: "h23",
            }),
        );
    });

    it("returns undefined for a time that is not usable or an unknown precision", () => {
        expect(
            formatTimeOfDay({
                time: { ...afternoon, hour: 25 },
            }),
        ).toBeUndefined();
        expect(
            formatTimeOfDay({ time: afternoon, precision: "hour" as never }),
        ).toBeUndefined();
        expect(
            formatTimeOfDay({ time: afternoon, hourCycle: "h99" as never }),
        ).toBeUndefined();
    });
});

describe("formatTimeOfDay data and option checks", () => {
    it.each([
        { scenario: "hour 25", time: { ...afternoon, hour: 25 } },
        { scenario: "hour 24", time: { ...afternoon, hour: 24 } },
        { scenario: "a negative hour", time: { ...afternoon, hour: -1 } },
        { scenario: "minute 60", time: { ...afternoon, minute: 60 } },
        { scenario: "second 60", time: { ...afternoon, second: 60 } },
        {
            scenario: "millisecond 1000",
            time: { ...afternoon, millisecond: 1000 },
        },
        {
            scenario: "a fractional minute",
            time: { ...afternoon, minute: 1.5 },
        },
    ])("returns undefined for $scenario", ({ time }) => {
        expect(formatTimeOfDay({ time, locale: "en-US" })).toBeUndefined();
    });

    it("returns undefined for a bad option even when the time is not usable", () => {
        expect(
            formatTimeOfDay({
                time: { ...afternoon, hour: 25 },
                precision: "hour" as never,
            }),
        ).toBeUndefined();
        expect(
            formatTimeOfDay({
                time: { ...afternoon, hour: 25 },
                locale: "not a tag",
            }),
        ).toBeUndefined();
    });

    it("returns undefined when the runtime cannot format the locale", () => {
        const original = Intl.DateTimeFormat;
        Intl.DateTimeFormat = class {
            constructor() {
                throw new RangeError("unsupported");
            }
        } as unknown as typeof Intl.DateTimeFormat;
        try {
            expect(
                formatTimeOfDay({ time: afternoon, locale: "en-US" }),
            ).toBeUndefined();
        } finally {
            Intl.DateTimeFormat = original;
        }
    });

    it("does not change a frozen time", () => {
        const time = Object.freeze({ ...afternoon });

        expect(
            formatTimeOfDay({ time, locale: "en-US", hourCycle: "h23" }),
        ).toBe("15:30");
        expect(time).toEqual(afternoon);
    });
});
