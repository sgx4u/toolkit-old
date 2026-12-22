import { describe, expect, it } from "vitest";
import { mapKeys } from "./map-keys.js";

describe("mapKeys", () => {
    it("replaces each key", () => {
        const object = Object.freeze({ a: 1, b: 2 });

        expect(
            mapKeys({ object, mapper: (value, key) => `${key}${value}` }),
        ).toEqual({ a1: 1, b2: 2 });
    });
});
