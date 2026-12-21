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

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(
            isLicensePlate({ text: "A".repeat(100_000), country: "DE" }),
        ).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
