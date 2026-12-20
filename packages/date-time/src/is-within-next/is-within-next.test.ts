import { describe, expect, it } from "vitest";
import { isWithinNext } from "./is-within-next.js";

describe("isWithinNext", () => {
    it("matches every example", () => {
        expect(
            isWithinNext({
                date: "2026-01-01T12:00:00Z",
                duration: { hours: 24 },
                now: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBe(true);
        expect(
            isWithinNext({
                date: "2026-01-02T00:00:00Z",
                duration: { hours: 24 },
                now: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBe(true);
        expect(
            isWithinNext({
                date: "2026-01-02T00:00:00.001Z",
                duration: { hours: 24 },
                now: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBe(false);
    });

    it("uses the current time when now is omitted", () => {
        expect(
            isWithinNext({
                date: new Date(Date.now() + 1_000),
                duration: { minutes: 1 },
            }),
        ).toBe(true);
    });

    it("returns false for unusable values and a negative duration", () => {
        expect(
            isWithinNext({
                date: "2024-02-30",
                duration: { hours: 24 },
                now: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBe(false);
        expect(
            isWithinNext({
                date: "2026-01-01T12:00:00Z",
                duration: { hours: -24 },
                now: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBe(false);
        expect(
            isWithinNext({
                date: "2026-01-01T12:00:00Z",
                duration: { hours: 24 },
                now: "not-a-date",
                timeZone: "UTC",
            }),
        ).toBe(false);
        expect(
            isWithinNext({
                date: "2026-01-01T12:00:00Z",
                duration: { hours: 24 },
                now: "2026-01-01T00:00:00Z",
                timeZone: "Mars/Base",
            }),
        ).toBe(false);
    });

    it("does not mutate the input date", () => {
        const date = new Date("2026-01-01T12:00:00Z");
        const time = date.getTime();

        expect(
            isWithinNext({
                date,
                duration: { hours: 24 },
                now: "2026-01-01T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBe(true);
        expect(date.getTime()).toBe(time);
    });
});
