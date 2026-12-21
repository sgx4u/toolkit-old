import { describe, expect, it } from "vitest";
import { isNationalId } from "./is-national-id.js";

describe("isNationalId", () => {
    it("accepts published identity numbers and rejects a bad check digit", () => {
        expect(isNationalId({ text: "234123412346", country: "IN" })).toBe(
            true,
        );
        expect(isNationalId({ text: "2341 2341 2346", country: "in" })).toBe(
            true,
        );
        expect(isNationalId({ text: "234123412347", country: "IN" })).toBe(
            false,
        );
        expect(isNationalId({ text: "39053344705", country: "BR" })).toBe(true);
        expect(isNationalId({ text: "39053344706", country: "BR" })).toBe(
            false,
        );
        expect(isNationalId({ text: "1", country: "ZZ" })).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "234123412346",
            country: "IN",
        });
        expect(isNationalId(input)).toBe(true);
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isNationalId({ text: "1".repeat(100_000), country: "IN" })).toBe(
            false,
        );
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
