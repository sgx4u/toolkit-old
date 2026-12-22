import { describe, expect, it } from "vitest";
import { pick } from "./pick.js";

describe("pick", () => {
    it("keeps the listed keys that exist", () => {
        const object = Object.freeze({ id: 1, name: "Ann", password: "x" });

        expect(pick({ object, keys: ["id", "name"] })).toEqual({
            id: 1,
            name: "Ann",
        });
        expect(
            pick<Record<string, number>, string>({
                object: { a: 1 },
                keys: ["b", "toString"],
            }),
        ).toEqual({});
    });
});
