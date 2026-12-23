import { describe, expect, it } from "vitest";
import { isLicensePlate } from "./is-license-plate.js";

describe("isLicensePlate", () => {
    it("matches known country shapes", () => {
        expect(isLicensePlate({ text: "MH 12 AB 1234", country: "IN" })).toBe(
            true,
        );
        expect(isLicensePlate({ text: "mh12ab1234", country: "in" })).toBe(
            true,
        );
        expect(isLicensePlate({ text: "ABC1D23", country: "BR" })).toBe(true);
        expect(isLicensePlate({ text: "AA-00-00", country: "PT" })).toBe(true);
        expect(isLicensePlate({ text: "AA·00·00", country: "PT" })).toBe(true);
        expect(isLicensePlate({ text: "AA!00!00", country: "PT" })).toBe(false);
        expect(isLicensePlate({ text: "123", country: "IN" })).toBe(false);
        expect(isLicensePlate({ text: " MH 12 AB 1234", country: "IN" })).toBe(
            false,
        );
        expect(isLicensePlate({ text: "MH 12 AB 1234\n", country: "IN" })).toBe(
            false,
        );
        expect(isLicensePlate({ text: "MH 12 AB 1234", country: "ZZ" })).toBe(
            false,
        );
    });

    // Examples printed by the sources named in the data file. `ES`, `IT`,
    // `IE` and `NL` print the layout, so their samples fill it in.
    it.each([
        ["GB", "AB51 DVL"],
        ["GB", "ab51dvl"],
        ["GB", "Y541 BCY"],
        ["FR", "AA-123-AA"],
        ["FR", "aa 123 aa"],
        ["IT", "AA 000 AA"],
        ["IT", "ZZ999ZZ"],
        ["ES", "0000 BBB"],
        ["ES", "9999-ZZZ"],
        ["IE", "131-D-12345"],
        ["IE", "11-KE-1"],
        ["NL", "99-XXX-9"],
        ["NL", "X-999-XX"],
        ["NL", "XX9999"],
        ["IN", "22 BH 1234 AA"],
        ["IN", "22bh1234aa"],
        ["US", "ABC123"],
        ["US", "ABC 1234"],
        ["US", "ABC-123"],
        ["US", "7ABC123"],
    ])("accepts a %s plate %s", (country, text) => {
        expect(isLicensePlate({ text, country })).toBe(true);
    });

    it.each([
        ["GB", "IQ51 DVL"],
        ["GB", "AB51-DVL"],
        ["FR", "AI-123-AA"],
        ["IT", "AO 123 AA"],
        ["ES", "1234 ABC"],
        ["IE", "131-XX-1"],
        ["NL", "999999"],
        ["IN", "22 BH 1234"],
        ["US", "A"],
        ["US", "ABCDEFGHI"],
        ["US", "ABC  123"],
        ["US", "-ABC1"],
    ])("refuses %s text %s", (country, text) => {
        expect(isLicensePlate({ text, country })).toBe(false);
    });

    it("finishes a long hostile input quickly", () => {
        const start = performance.now();
        expect(
            isLicensePlate({ text: "A".repeat(100_000), country: "DE" }),
        ).toBe(false);
        expect(performance.now() - start).toBeLessThan(3000);
    });
});
