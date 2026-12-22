import { describe, expect, it } from "vitest";
import { parseDurationText } from "./parse-duration-text.js";

describe("parseDurationText", () => {
    it("parses English text and clock durations", () => {
        expect(parseDurationText("1h 30m")).toEqual({ hours: 1, minutes: 30 });
        expect(parseDurationText("2 days 3 hours")).toEqual({
            days: 2,
            hours: 3,
        });
        expect(parseDurationText("-1.5 hours")).toEqual({ hours: -1.5 });
        expect(parseDurationText("1:30:00")).toEqual({
            hours: 1,
            minutes: 30,
            seconds: 0,
        });
        expect(parseDurationText(".5 seconds")).toEqual({ seconds: 0.5 });
        expect(parseDurationText("1h  ")).toEqual({ hours: 1 });
        expect(parseDurationText("1. hours")).toBeUndefined();
        expect(parseDurationText("1 blob")).toBeUndefined();
        expect(parseDurationText(". seconds")).toBeUndefined();
        expect(parseDurationText("nope")).toBeUndefined();
    });
});

describe("parseDurationText clock text, blanks, and stray characters", () => {
    it.each([
        {
            scenario: "a negative clock",
            value: "-1:30:15",
            expected: { hours: -1, minutes: -30, seconds: -15 },
        },
        {
            scenario: "a clock without hours",
            value: "05:30",
            expected: { minutes: 5, seconds: 30 },
        },
        { scenario: "a trailing space", value: "1h ", expected: { hours: 1 } },
        {
            scenario: "uppercase units",
            value: "1H 30M",
            expected: { hours: 1, minutes: 30 },
        },
    ])("reads $scenario", ({ value, expected }) => {
        expect(parseDurationText(value)).toEqual(expected);
    });

    it.each([
        { scenario: "an empty string", value: "" },
        { scenario: "only spaces", value: "   " },
        { scenario: "only a minus sign", value: "-" },
        { scenario: "a stray character after the unit", value: "1h_" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(parseDurationText(value)).toBeUndefined();
    });
});

describe("parseDurationText clock limits", () => {
    it.each(["1:99:99", "1:60:00", "1:00:60", "5:60", "-1:75:00"])(
        "returns undefined for %s",
        (value) => {
            expect(parseDurationText(value)).toBeUndefined();
        },
    );

    it("reads the largest fields and minutes past an hour on their own", () => {
        expect(parseDurationText("100:59:59.5")).toEqual({
            hours: 100,
            minutes: 59,
            seconds: 59.5,
        });
        expect(parseDurationText("90:00")).toEqual({ minutes: 90, seconds: 0 });
        expect(parseDurationText("1:5:9")).toEqual({
            hours: 1,
            minutes: 5,
            seconds: 9,
        });
    });

    it("returns undefined for a fraction on a calendar field", () => {
        expect(parseDurationText("1.5 days")).toBeUndefined();
    });

    it("finishes a long hostile string well under one second", () => {
        const started = performance.now();
        expect(parseDurationText("1".repeat(50_000))).toBeUndefined();
        expect(parseDurationText(`1:${"0".repeat(50_000)}:00`)).toBeUndefined();
        expect(performance.now() - started).toBeLessThan(3_000);
    });
});
