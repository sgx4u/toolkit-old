import { describe, expect, it } from "vitest";
import { roundToUnit } from "./round-to-unit.js";

describe("roundToUnit", () => {
    it("matches every example", () => {
        expect(
            roundToUnit({
                date: "2024-06-15T10:07:30Z",
                unit: "minute",
                timeZone: "UTC",
                increment: 15,
            })?.toISOString(),
        ).toBe("2024-06-15T10:15:00.000Z");
        expect(
            roundToUnit({
                date: "2024-06-15T10:07:00Z",
                unit: "minute",
                timeZone: "UTC",
                increment: 15,
                mode: "down",
            })?.toISOString(),
        ).toBe("2024-06-15T10:00:00.000Z");
        expect(
            roundToUnit({
                date: "2024-06-15T10:07:00Z",
                unit: "minute",
                timeZone: "UTC",
                increment: 15,
                mode: "up",
            })?.toISOString(),
        ).toBe("2024-06-15T10:15:00.000Z");
    });

    it("moves a skipped hour boundary forward and keeps a repeated hour", () => {
        expect(
            roundToUnit({
                date: "2024-03-10T06:40:00Z",
                unit: "hour",
                timeZone: "America/New_York",
            })?.toISOString(),
        ).toBe("2024-03-10T07:00:00.000Z");
        expect(
            roundToUnit({
                date: "2024-11-03T06:20:00Z",
                unit: "hour",
                timeZone: "America/New_York",
                mode: "down",
            })?.toISOString(),
        ).toBe("2024-11-03T06:00:00.000Z");
    });

    it("returns undefined for an unusable increment, mode, date, or zone", () => {
        expect(
            roundToUnit({
                date: "2024-06-15T10:07:00Z",
                unit: "minute",
                timeZone: "UTC",
                increment: 7,
            }),
        ).toBeUndefined();
        expect(
            roundToUnit({
                date: "2024-06-15T10:07:00Z",
                unit: "minute",
                timeZone: "UTC",
                mode: "sideways" as never,
            }),
        ).toBeUndefined();
        expect(
            roundToUnit({
                date: "2024-02-30",
                unit: "minute",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            roundToUnit({
                date: "2024-06-15T10:07:00Z",
                unit: "minute",
                timeZone: "Mars/Base",
            }),
        ).toBeUndefined();
    });

    it("does not mutate the input date", () => {
        const date = new Date("2024-06-15T10:07:30Z");
        const time = date.getTime();

        expect(
            roundToUnit({
                date,
                unit: "minute",
                timeZone: "UTC",
                increment: 15,
            })?.toISOString(),
        ).toBe("2024-06-15T10:15:00.000Z");
        expect(date.getTime()).toBe(time);
    });
});
