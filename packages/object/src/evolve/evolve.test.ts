import { describe, expect, it } from "vitest";
import { evolve } from "./evolve.js";

describe("evolve", () => {
    it("applies nested rules", () => {
        const object: Readonly<{ name: string; visits: { total: number } }> =
            Object.freeze({
                name: " Ann ",
                visits: Object.freeze({ total: 1 }),
            });

        expect(
            evolve({
                object,
                rules: {
                    name: (name) => name.trim(),
                    visits: { total: (total) => total + 1 },
                },
            }),
        ).toEqual({ name: "Ann", visits: { total: 2 } });
    });

    it("ignores rules it cannot apply", () => {
        const object: { a?: { b: number }; c: number } = { c: 1 };

        expect(evolve({ object, rules: { a: { b: (b) => b } } })).toEqual({
            c: 1,
        });
    });
});
