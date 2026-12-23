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

    it("takes a value typed as an interface", () => {
        // An interface is what this test is about.
        // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
        interface Roles {
            ann: string;
        }
        const roles: Roles = { ann: "admin" };

        expect(invertBy({ object: roles })).toEqual({ admin: ["ann"] });
    });
});
