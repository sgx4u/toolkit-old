import { describe, expect, it } from "vitest";
import { endOfUnit } from "./end-of-unit.js";

describe("endOfUnit", () => {
    it("matches every example", () => {
        expect(
            endOfUnit({
                date: "2026-11-26T15:45:00Z",
                unit: "day",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-11-26T23:59:59.999Z");
        expect(
            endOfUnit({
                date: "2026-11-26T15:45:00Z",
                unit: "year",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-12-31T23:59:59.999Z");
    });

    it("ends February on the leap day and a skipped-midnight day at the next midnight", () => {
        expect(
            endOfUnit({
                date: "2024-02-10T00:00:00Z",
                unit: "month",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2024-02-29T23:59:59.999Z");
        expect(
            endOfUnit({
                date: "1991-10-20T12:00:00Z",
                unit: "day",
                timeZone: "America/Sao_Paulo",
            })?.toISOString(),
        ).toBe("1991-10-21T01:59:59.999Z");
    });

    it("returns undefined for unusable values", () => {
        expect(
            endOfUnit({
                date: "2024-02-30",
                unit: "day",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            endOfUnit({
                date: "2026-11-26T15:45:00Z",
                unit: "fortnight" as never,
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            endOfUnit({
                date: "2026-11-26T15:45:00Z",
                unit: "day",
                timeZone: "Mars/Base",
            }),
        ).toBeUndefined();
    });

    it("does not mutate the input date", () => {
        const date = new Date("2026-11-26T15:45:00Z");
        const time = date.getTime();

        expect(
            endOfUnit({ date, unit: "day", timeZone: "UTC" })?.toISOString(),
        ).toBe("2026-11-26T23:59:59.999Z");
        expect(date.getTime()).toBe(time);
    });
});
