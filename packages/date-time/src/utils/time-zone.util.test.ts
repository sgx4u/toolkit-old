import { describe, expect, it } from "vitest";
import {
    instantFromWallTime,
    isAcceptedTimeZone,
    readOptionalTimeZone,
    readTimeZoneName,
    resolveDisambiguation,
    resolveOverflow,
    resolveTimeZone,
    resolveWeekStartsOn,
} from "./time-zone.util.js";

describe("resolveTimeZone", () => {
    it("returns the system zone when omitted and the name when usable", () => {
        expect(resolveTimeZone({ timeZone: undefined })).toBe(
            new Intl.DateTimeFormat().resolvedOptions().timeZone,
        );
        expect(resolveTimeZone({ timeZone: "UTC" })).toBe("UTC");
        expect(resolveTimeZone({ timeZone: "+05:30" })).toBe("+05:30");
    });

    it("returns undefined for an unusable zone", () => {
        expect(resolveTimeZone({ timeZone: "Not/AZone" })).toBeUndefined();
        expect(resolveTimeZone({ timeZone: "" })).toBeUndefined();
    });
});

describe("readTimeZoneName", () => {
    it("returns a usable name and undefined otherwise", () => {
        expect(readTimeZoneName({ timeZone: "America/New_York" })).toBe(
            "America/New_York",
        );
        expect(readTimeZoneName({ timeZone: "Not/AZone" })).toBeUndefined();
    });
});

describe("readOptionalTimeZone", () => {
    it("returns undefined when omitted and the name when usable", () => {
        expect(readOptionalTimeZone({ timeZone: undefined })).toBeUndefined();
        expect(readOptionalTimeZone({ timeZone: "UTC" })).toBe("UTC");
        expect(readOptionalTimeZone({ timeZone: "Not/AZone" })).toBeUndefined();
    });
});

describe("isAcceptedTimeZone", () => {
    it("accepts IANA names and fixed offsets", () => {
        expect(isAcceptedTimeZone("UTC")).toBe(true);
        expect(isAcceptedTimeZone("+00:00")).toBe(true);
        expect(isAcceptedTimeZone("Not/AZone")).toBe(false);
        expect(isAcceptedTimeZone(1)).toBe(false);
    });
});

describe("resolveOverflow", () => {
    it("defaults to constrain and rejects an unknown mode", () => {
        expect(resolveOverflow({ value: undefined })).toBe("constrain");
        expect(resolveOverflow({ value: "reject" })).toBe("reject");
        expect(
            resolveOverflow({ value: "nope" as "constrain" }),
        ).toBeUndefined();
    });
});

describe("resolveDisambiguation", () => {
    it("defaults to compatible and rejects an unknown mode", () => {
        expect(resolveDisambiguation({ value: undefined })).toBe("compatible");
        expect(resolveDisambiguation({ value: "later" })).toBe("later");
        expect(
            resolveDisambiguation({ value: "nope" as "compatible" }),
        ).toBeUndefined();
    });
});

describe("resolveWeekStartsOn", () => {
    it("defaults to Monday and rejects a value outside 1 through 7", () => {
        expect(resolveWeekStartsOn({ weekStartsOn: undefined })).toBe(1);
        expect(resolveWeekStartsOn({ weekStartsOn: 7 })).toBe(7);
        expect(resolveWeekStartsOn({ weekStartsOn: 0 as 1 })).toBeUndefined();
    });
});

describe("instantFromWallTime", () => {
    const skipped = {
        year: 2026,
        month: 3,
        day: 8,
        hour: 2,
        minute: 30,
        second: 0,
        millisecond: 0,
    };

    it("places a unique wall time", () => {
        expect(
            instantFromWallTime({
                parts: {
                    year: 2026,
                    month: 5,
                    day: 1,
                    hour: 12,
                    minute: 0,
                    second: 0,
                    millisecond: 0,
                },
                timeZone: "UTC",
                disambiguation: "compatible",
            }),
        ).toBe(Date.UTC(2026, 4, 1, 12));
    });

    it("returns undefined when reject meets a skipped time", () => {
        expect(
            instantFromWallTime({
                parts: skipped,
                timeZone: "America/New_York",
                disambiguation: "reject",
            }),
        ).toBeUndefined();
        expect(
            instantFromWallTime({
                parts: skipped,
                timeZone: "America/New_York",
                disambiguation: "compatible",
            }),
        ).toEqual(expect.any(Number));
    });
});
