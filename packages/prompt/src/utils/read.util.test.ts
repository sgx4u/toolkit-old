import { describe, expect, it } from "vitest";
import { keepFields, requireNode, requireText } from "./read.util.js";

describe("read utils", () => {
    it("throws for another shape", () => {
        expect(() => requireNode("f", "a", [1])).toThrow(
            "f: a must be an object, received [1]",
        );
        expect(() => requireText("f", "a", 1)).toThrow(
            "f: a must be a string, received 1",
        );
    });

    it("keeps only the fields with a value that were not taken", () => {
        expect(
            keepFields("gemini", { a: 1, b: null, c: [], d: 2 }, ["a"]),
        ).toEqual({ providerFields: { gemini: { d: 2 } } });
        expect(keepFields("gemini", { a: 1 }, ["a"])).toEqual({});
    });
});
