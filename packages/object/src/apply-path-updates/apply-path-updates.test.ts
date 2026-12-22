import { describe, expect, it } from "vitest";
import { applyPathUpdates } from "./apply-path-updates.js";

describe("applyPathUpdates", () => {
    it("writes each path", () => {
        const object = Object.freeze({ a: 1 });

        expect(
            applyPathUpdates({
                object,
                updates: { "b.c": 2, a: 3, "__proto__.x": 4 },
            }),
        ).toEqual({ a: 3, b: { c: 2 } });
        expect(applyPathUpdates({ object, updates: {} })).toBe(object);
    });
});
