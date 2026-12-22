import { describe, expect, it } from "vitest";
import { freezeDeep } from "./freeze-deep.js";

describe("freezeDeep", () => {
    it("freezes nested objects and arrays", () => {
        const value = { a: { list: [{}] }, map: new Map() };
        value.a.list.push(value);

        expect(freezeDeep(value)).toBe(value);
        expect(Object.isFrozen(value.a.list[0])).toBe(true);
        expect(Object.isFrozen(value.map)).toBe(false);
        expect(freezeDeep(1)).toBe(1);
    });
});
