import { describe, expect, it } from "vitest";
import { maskValues } from "./mask-values.js";

describe("maskValues", () => {
    it("masks keys at any depth", () => {
        const object = Object.freeze({
            user: "ann",
            auth: Object.freeze({ token: "abc" }),
            list: [{ token: "d" }],
        });

        expect(maskValues({ object, keys: ["token"] })).toEqual({
            user: "ann",
            auth: { token: "***" },
            list: [{ token: "***" }],
        });
    });

    it("masks paths with a chosen text", () => {
        expect(
            maskValues({
                object: { card: ["4111", "x"] },
                paths: ["card[0]", "card.9"],
                mask: "-",
            }),
        ).toEqual({ card: ["-", "x"] });
    });

    it("masks inside a cycle and below the depth limit", () => {
        const object: Record<string, unknown> = { token: "a" };
        object["self"] = object;
        const result = maskValues({ object, keys: ["token"] });

        expect(result["self"]).toBe(result);

        let deep: Record<string, unknown> = { token: "secret" };
        for (let level = 0; level < 600; level += 1) deep = { next: deep };
        expect(
            JSON.stringify(maskValues({ object: deep, keys: ["token"] })),
        ).not.toContain("secret");
    });
});
