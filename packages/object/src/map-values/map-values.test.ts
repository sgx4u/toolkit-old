import { describe, expect, it } from "vitest";
import { mapValues } from "./map-values.js";

describe("mapValues", () => {
    it("replaces each value", () => {
        const object = Object.freeze({ a: 1, b: 2 });

        expect(mapValues({ object, mapper: (value) => value * 10 })).toEqual({
            a: 10,
            b: 20,
        });
    });
});
