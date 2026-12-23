import { describe, expect, it } from "vitest";
import { COUNTRIES } from "../data/countries.data.js";
import { getSubdivisions } from "../get-subdivisions/get-subdivisions.js";
import { findSubdivisionByName } from "./find-subdivision-by-name.js";

const find = (country: string, name: string) =>
    findSubdivisionByName({ country, name })?.code;

describe("findSubdivisionByName", () => {
    it("reads names without case and accents", () => {
        expect(find("US", "NEW YORK")).toBe("US-NY");
        expect(find("IN", "tamil nadu")).toBe("IN-TN");
        expect(find("IN", "Telangana")).toBe("IN-TS");
        expect(find("JP", "Tokyo")).toBe("JP-13");
        expect(find("CA", "Québec")).toBe("CA-QC");
    });

    it("reads names typed with plain letters", () => {
        expect(find("TR", "Adiyaman")).toBe("TR-02");
        expect(find("PL", "Lodz")).toBe("PL-10");
        expect(find("VN", "Dong Nai")).toBe("VN-39");
        expect(find("NO", "Trondelag")).toBe("NO-50");
    });

    it("reads the code too", () => {
        expect(find("US", " ca ")).toBe("US-CA");
        expect(find("USA", "us-ca")).toBe("US-CA");
        expect(find("JP", "13")).toBe("JP-13");
    });

    it("returns undefined for other text", () => {
        expect(find("US", "")).toBeUndefined();
        expect(find("US", "Ontario")).toBeUndefined();
        expect(find("ZZ", "California")).toBeUndefined();
    });

    it.each([
        ["US", "Hawai'i", "US-HI"],
        ["TD", "NDjamena", "TD-ND"],
        ["IT", "LAquila", "IT-AQ"],
        ["YE", "Sanaa", "YE-SN"],
        ["MX", "Mexico City", "MX-CMX"],
        ["ES", "Madrid", "ES-M"],
        ["CO", "Bogota", "CO-DC"],
        ["KE", "Nairobi", "KE-30"],
        ["GB", "Peterborough", "GB-PTE"],
    ])("reads %s %s", (country, name, code) => {
        expect(findSubdivisionByName({ country, name })?.code).toBe(code);
    });

    it("finds every name with an apostrophe however it is typed", () => {
        const named = COUNTRIES.flatMap((country) =>
            getSubdivisions(country.alpha2),
        ).filter((subdivision) => /['’ʻʼ]/.test(subdivision.name));

        expect(named.length).toBeGreaterThan(30);
        for (const { country, name } of named) {
            const exact = findSubdivisionByName({ country, name })?.code;
            expect(exact).toBeDefined();
            for (const mark of ["'", "’", "", " "]) {
                const typed = name.replace(/['’ʻʼ]/g, mark);
                expect([
                    typed,
                    findSubdivisionByName({ country, name: typed })?.code,
                ]).toEqual([typed, exact]);
            }
        }
    });
});
