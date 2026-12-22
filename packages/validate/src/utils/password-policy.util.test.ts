import { describe, expect, it } from "vitest";
import { listFailedPasswordRules } from "./password-policy.util.js";

describe("listFailedPasswordRules", () => {
    it("returns an empty list when every required rule passes", () => {
        expect(
            listFailedPasswordRules({
                text: "Abcdef1!",
                minimumLength: 8,
                requireLowercase: true,
                requireUppercase: true,
                requireNumber: true,
                requireSymbol: true,
            }),
        ).toEqual([]);
    });

    it("lists every failing rule in a fixed order", () => {
        expect(
            listFailedPasswordRules({
                text: "abc",
                minimumLength: 8,
                requireLowercase: true,
                requireUppercase: true,
                requireNumber: true,
                requireSymbol: true,
            }),
        ).toEqual(["minimum-length", "uppercase", "number", "symbol"]);
    });
});
