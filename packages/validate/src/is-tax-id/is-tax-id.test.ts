import { describe, expect, it } from "vitest";
import { isNationalId } from "../is-national-id/is-national-id.js";
import { isTaxId } from "./is-tax-id.js";

describe("isTaxId", () => {
    it("accepts published tax numbers and rejects a bad check digit", () => {
        expect(isTaxId({ text: "AAPPV8261K", country: "IN" })).toBe(true);
        expect(isTaxId({ text: "aappv8261k", country: "in" })).toBe(true);
        expect(isTaxId({ text: "AAPPV82611", country: "IN" })).toBe(false);
        expect(isTaxId({ text: "36574261809", country: "DE" })).toBe(true);
        expect(isTaxId({ text: "1", country: "DE" })).toBe(false);
        expect(isTaxId({ text: "39053344705", country: "BR" })).toBe(true);
        expect(isTaxId({ text: "39053344706", country: "BR" })).toBe(false);
        expect(isTaxId({ text: "1", country: "ZZ" })).toBe(false);
    });

    it("takes eleven digits as a German Steuernummer", () => {
        const text = "36574261808";
        expect(isTaxId({ text, country: "DE" })).toBe(true);
        expect(isNationalId({ text, country: "DE" })).toBe(false);
    });

    it("knows the state codes of an Indian GSTIN", () => {
        expect(isTaxId({ text: "38AAPPV8261K1ZO", country: "IN" })).toBe(true);
        expect(isTaxId({ text: "39AAPPV8261K1ZM", country: "IN" })).toBe(false);
    });

    it("accepts an ITIN and rejects a serial of 0000", () => {
        expect(isTaxId({ text: "960-70-1234", country: "US" })).toBe(true);
        expect(isTaxId({ text: "960-69-1234", country: "US" })).toBe(false);
        expect(isNationalId({ text: "536-90-4399", country: "US" })).toBe(true);
        expect(isNationalId({ text: "536-90-0000", country: "US" })).toBe(
            false,
        );
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "AAPPV8261K", country: "IN" });
        expect(isTaxId(input)).toBe(true);
        expect(input).toEqual({ text: "AAPPV8261K", country: "IN" });
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isTaxId({ text: "1".repeat(100_000), country: "IN" })).toBe(
            false,
        );
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
