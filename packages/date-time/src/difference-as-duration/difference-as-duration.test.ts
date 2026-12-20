import { describe, expect, it } from "vitest";
import { differenceAsDuration } from "./difference-as-duration.js";

describe("differenceAsDuration", () => {
    it("matches every example", () => {
        expect(
            differenceAsDuration({
                later: "2026-01-01T01:00:00Z",
                earlier: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toEqual({ hours: 1 });
        expect(
            differenceAsDuration({
                later: "2025-03-01T00:00:00Z",
                earlier: "2024-02-29T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toEqual({ years: 1, days: 1 });
        expect(
            differenceAsDuration({
                later: "2025-01-01T12:00:00Z",
                earlier: "2024-12-31T00:00:00Z",
                timeZone: "UTC",
                largestUnit: "day",
            }),
        ).toEqual({ days: 1, hours: 12 });
        expect(
            differenceAsDuration({
                later: "2024-03-10T08:00:00Z",
                earlier: "2024-03-10T06:00:00Z",
                timeZone: "America/New_York",
                largestUnit: "hour",
            }),
        ).toEqual({ hours: 2 });
    });

    it("returns undefined when units are inverted or a value is unusable", () => {
        expect(
            differenceAsDuration({
                later: "2026-01-01T01:00:00Z",
                earlier: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
                largestUnit: "hour",
                smallestUnit: "day",
            }),
        ).toBeUndefined();
        expect(
            differenceAsDuration({
                later: "2024-02-30",
                earlier: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            differenceAsDuration({
                later: "2026-01-01T01:00:00Z",
                earlier: "2026-01-01T00:00:00Z",
                timeZone: "Mars/Base",
            }),
        ).toBeUndefined();
        expect(
            differenceAsDuration({
                later: "2026-01-01T01:00:00Z",
                earlier: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
                largestUnit: "fortnight" as never,
            }),
        ).toBeUndefined();
    });

    it("does not mutate the input dates", () => {
        const later = new Date("2026-01-01T01:00:00Z");
        const earlier = new Date("2026-01-01T00:00:00Z");
        const times = [later.getTime(), earlier.getTime()];

        expect(
            differenceAsDuration({ later, earlier, timeZone: "UTC" }),
        ).toEqual({ hours: 1 });
        expect([later.getTime(), earlier.getTime()]).toEqual(times);
    });
});
