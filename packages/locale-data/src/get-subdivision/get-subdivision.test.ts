import { describe, expect, it } from "vitest";
import { getSubdivision } from "./get-subdivision.js";

describe("getSubdivision", () => {
    it("reads a code in any case", () => {
        expect(getSubdivision("us-ca")).toEqual({
            code: "US-CA",
            name: "California",
            country: "US",
        });
        expect(getSubdivision("GB-ENG")?.name).toBe("England");
    });

    it("returns undefined for other text", () => {
        for (const code of ["", "US", "US-", "US-ZZ", "USA-CA", "ZZ-CA"]) {
            expect(getSubdivision(code)).toBeUndefined();
        }
    });
});
