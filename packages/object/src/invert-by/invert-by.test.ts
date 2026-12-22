import { describe, expect, it } from "vitest";
import { invertBy } from "./invert-by.js";

describe("invertBy", () => {
    it("groups keys by value", () => {
        const object = Object.freeze({
            ann: "admin",
            bob: "user",
            cy: "admin",
        });

        expect(invertBy({ object })).toEqual({
            admin: ["ann", "cy"],
            user: ["bob"],
        });
    });

    it("groups by toKey", () => {
        expect(
            invertBy({
                object: { a: 1, b: 2, c: 3 },
                toKey: (value) => (value % 2 ? "odd" : "even"),
            }),
        ).toEqual({ odd: ["a", "c"], even: ["b"] });
    });
});
