import { describe, expect, it } from "vitest";
import { isMatch } from "./is-match.js";

describe("isMatch", () => {
    const object = Object.freeze({
        id: 1,
        user: Object.freeze({ name: "Ann", age: 30 }),
        tags: ["a", "b"],
    });

    it.each([
        [{}, true],
        [{ user: { age: 30 } }, true],
        [{ tags: ["a", "b"] }, true],
        [{ tags: ["a"] }, false],
        [{ user: { age: 31 } }, false],
        [{ missing: undefined }, false],
        [{ id: { a: 1 } }, false],
    ])("matches %o", (source, expected) => {
        expect(isMatch({ object, source })).toBe(expected);
    });

    it("stops at the depth limit", () => {
        const source: Record<string, unknown> = {};
        source["self"] = source;

        expect(isMatch({ object: source, source })).toBe(false);
    });
});
