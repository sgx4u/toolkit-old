import { describe, expect, it } from "vitest";
import { getMoonPhase } from "./get-moon-phase.js";

describe("getMoonPhase", () => {
    it("matches every documented example", () => {
        expect(getMoonPhase("2000-01-06T18:14:00.000Z")?.name).toBe("new-moon");
        expect(getMoonPhase("2000-01-13T18:14:00.000Z")?.name).toBe(
            "first-quarter",
        );
        expect(getMoonPhase("2000-01-21T12:36:00.000Z")?.name).toBe(
            "full-moon",
        );
    });

    it("is a new moon at the reference instant and stays inside the cycle", () => {
        const phase = getMoonPhase("2000-01-06T18:14:00.000Z");
        expect(phase?.name).toBe("new-moon");
        expect(phase?.fraction).toBe(0);
        const later = getMoonPhase("2000-01-21T12:00:00.000Z");
        expect(later?.fraction).toBeGreaterThanOrEqual(0);
        expect(later?.fraction).toBeLessThan(1);
        expect(later?.name).toBe("full-moon");
    });

    it.each([
        { date: "2000-01-06T18:14:00Z", name: "new-moon", fraction: 0 },
        {
            date: "2000-01-14T00:00:00Z",
            name: "first-quarter",
            fraction: 0.245,
        },
        { date: "2000-01-21T00:00:00Z", name: "full-moon", fraction: 0.482 },
        { date: "2000-01-28T00:00:00Z", name: "last-quarter", fraction: 0.719 },
    ])("names $date as $name", ({ date, name, fraction }) => {
        const phase = getMoonPhase(date);

        expect(phase?.name).toBe(name);
        expect(phase?.fraction).toBeCloseTo(fraction, 3);
    });

    it("keeps the fraction in [0, 1) for dates before the reference new moon", () => {
        const phase = getMoonPhase("1990-01-01T00:00:00Z");

        expect(phase?.fraction).toBeGreaterThanOrEqual(0);
        expect(phase?.fraction).toBeLessThan(1);
        expect(phase?.fraction).toBeCloseTo(0.1366, 3);
        expect(phase?.name).toBe("waxing-crescent");
    });

    it("names the remaining phases of the cycle", () => {
        expect(getMoonPhase("2000-01-10T00:00:00Z")?.name).toBe(
            "waxing-crescent",
        );
        expect(getMoonPhase("2000-01-18T00:00:00Z")?.name).toBe(
            "waxing-gibbous",
        );
        expect(getMoonPhase("2000-01-25T00:00:00Z")?.name).toBe(
            "waning-gibbous",
        );
        expect(getMoonPhase("2000-02-01T00:00:00Z")?.name).toBe(
            "waning-crescent",
        );
    });

    it("returns undefined for a date that is not usable", () => {
        expect(getMoonPhase("nope")).toBeUndefined();
        expect(getMoonPhase(new Date(Number.NaN))).toBeUndefined();
    });

    it("does not mutate a frozen date", () => {
        const date = Object.freeze(new Date("2000-01-06T18:14:00.000Z"));
        const time = date.getTime();

        expect(getMoonPhase(date)?.name).toBe("new-moon");
        expect(date.getTime()).toBe(time);
    });
});
