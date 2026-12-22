import { describe, expect, it } from "vitest";
import * as holidayPackage from "./index.js";

/** Years a caller passes by mistake, and the first and last year of `Date`. */
const awkwardYears = [
    0,
    -1,
    1.5,
    10_000,
    -271_821,
    275_760,
    275_761,
    Number.NaN,
    Number.POSITIVE_INFINITY,
];

const functions = Object.entries(holidayPackage) as [
    string,
    (year?: number) => readonly unknown[] | undefined,
][];
const listFunctions = functions.filter(([name]) => name.endsWith("Holidays"));
const ruleFunctions = functions.filter(([name]) =>
    name.endsWith("HolidayRules"),
);

describe("input sweep", () => {
    it("knows every export", () => {
        expect(listFunctions.length + ruleFunctions.length).toBe(
            functions.length,
        );
        expect(listFunctions).toHaveLength(ruleFunctions.length);
    });

    it.each(listFunctions)("%s returns for every year", (_name, list) => {
        expect(list(2026)?.length).toBeGreaterThan(0);
        for (const year of awkwardYears) expect(() => list(year)).not.toThrow();
        expect(list(1.5)).toBeUndefined();
    });

    it.each(ruleFunctions)(
        "%s returns the same rules on every call",
        (_name, rules) => {
            expect(rules()?.length).toBeGreaterThan(0);
            expect(rules()).toBe(rules());
        },
    );
});
