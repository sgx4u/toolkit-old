import { describe, expect, it } from "vitest";
import { isCalendarDate, isCompactDate } from "./birth-date.util.js";

describe("birth date helpers", () => {
    it("accepts a real date and rejects an impossible one", () => {
        expect(isCalendarDate("75", "03", "30")).toBe(true);
        expect(isCalendarDate("75", "02", "30")).toBe(false);
        expect(isCompactDate("750330", "yymmdd")).toBe(true);
        expect(isCompactDate("300375", "ddmmyy")).toBe(true);
        expect(isCompactDate("19750330", "yyyymmdd")).toBe(true);
        expect(isCompactDate("3003750", "ddmmyyy")).toBe(true);
        expect(isCalendarDate("xx", "03", "30")).toBe(false);
        expect(isCompactDate("750330", "yymmdd", true)).toBe(true);
    });
});
