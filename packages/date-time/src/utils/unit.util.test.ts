import { describe, expect, it } from "vitest";
import {
    isCalendarUnit,
    isTimeUnit,
    readBoundaryUnit,
    readTimeUnit,
    readUnitOf,
} from "./unit.util.js";

describe("readTimeUnit", () => {
    it("returns a known unit and undefined otherwise", () => {
        expect(readTimeUnit("month")).toBe("month");
        expect(readTimeUnit("decade")).toBeUndefined();
    });
});

describe("readBoundaryUnit", () => {
    it("accepts decade and a time unit", () => {
        expect(readBoundaryUnit("decade")).toBe("decade");
        expect(readBoundaryUnit("day")).toBe("day");
        expect(readBoundaryUnit("fortnight")).toBeUndefined();
    });
});

describe("readUnitOf", () => {
    it("returns a member of the allowed list", () => {
        expect(readUnitOf({ value: "hour", allowed: ["hour", "minute"] })).toBe(
            "hour",
        );
        expect(
            readUnitOf({ value: "day", allowed: ["hour", "minute"] }),
        ).toBeUndefined();
    });
});

describe("isTimeUnit", () => {
    it("recognises a time unit", () => {
        expect(isTimeUnit("week")).toBe(true);
        expect(isTimeUnit("decade")).toBe(false);
    });
});

describe("isCalendarUnit", () => {
    it("recognises a calendar unit", () => {
        expect(isCalendarUnit("month")).toBe(true);
        expect(isCalendarUnit("hour")).toBe(false);
    });
});
