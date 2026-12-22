import { describe, expect, it } from "vitest";
import { mapEntries } from "./map-entries.js";

describe("mapEntries", () => {
    it("maps and drops entries", () => {
        const object = Object.freeze({ a: 1, b: 2 });

        expect(
            mapEntries({
                object,
                mapper: (value, key) =>
                    value > 1 ? [key.toUpperCase(), value] : undefined,
            }),
        ).toEqual({ B: 2 });
    });
});
