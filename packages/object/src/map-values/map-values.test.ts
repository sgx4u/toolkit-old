import { describe, expect, expectTypeOf, it } from "vitest";
import { mapValues } from "./map-values.js";

describe("mapValues", () => {
    it("replaces each value", () => {
        const object = Object.freeze({ a: 1, b: 2 });

        expect(mapValues({ object, mapper: (value) => value * 10 })).toEqual({
            a: 10,
            b: 20,
        });
    });

    it("keeps an optional key optional in the type", () => {
        const result = mapValues({
            object: {} as { readonly a?: number },
            mapper: String,
        });

        expectTypeOf(result).toEqualTypeOf<{ a?: string }>();
    });
});
