import { describe, expect, it } from "vitest";
import { subdivisionsByCountry } from "../data/subdivisions.data.js";
import { getSubdivisions } from "./get-subdivisions.js";

describe("getSubdivisions", () => {
    it.each([
        ["US", 57],
        ["IN", 36],
        ["CA", 13],
        ["AU", 8],
        ["DE", 16],
        ["JP", 47],
        ["BR", 27],
        ["AE", 7],
    ])("has the parts of %s", (country, count) => {
        expect(getSubdivisions(country)).toHaveLength(count);
    });

    it("sorts by name and names the larger part", () => {
        expect(getSubdivisions("ae")[0]).toEqual({
            code: "AE-AZ",
            name: "Abu Dhabi",
            country: "AE",
        });
        const london = getSubdivisions("GBR").find(
            (part) => part.code === "GB-BNE",
        );
        expect(london?.parent).toBe("GB-ENG");
    });

    it("gives each part a code of its own and a parent that exists", () => {
        const countries = Object.keys(subdivisionsByCountry);
        expect(countries).toHaveLength(200);
        for (const country of countries) {
            const parts = getSubdivisions(country);
            const codes = new Set(parts.map((part) => part.code));
            expect(codes.size).toBe(parts.length);
            for (const part of parts) {
                expect(part.name).not.toBe("");
                expect(codes.has(part.parent ?? part.code)).toBe(true);
            }
        }
    });

    it("returns a new array, empty without parts", () => {
        getSubdivisions("AE").pop();
        expect(getSubdivisions("AE")).toHaveLength(7);
        expect(getSubdivisions("XK")).toEqual([]);
        expect(getSubdivisions("ZZ")).toEqual([]);
    });
});
