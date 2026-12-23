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
        const build = (): object => {
            let value: object = {};
            for (let level = 0; level < 600; level += 1) value = { a: value };
            return value;
        };

        expect(isMatch({ object: build(), source: build() })).toBe(false);
    });

    it("matches data that contains itself", () => {
        const build = (name: string): Record<string, unknown> => {
            const node: Record<string, unknown> = { name };
            node["self"] = node;
            return node;
        };

        expect(isMatch({ object: build("a"), source: build("a") })).toBe(true);
        expect(isMatch({ object: build("a"), source: build("b") })).toBe(false);
    });

    it("asks for nothing at an empty slot of the pattern", () => {
        const source: number[] = new Array<number>(2);
        source[1] = 2;

        expect(isMatch({ object: [9, 2], source })).toBe(true);
        expect(isMatch({ object: [9, 3], source })).toBe(false);
    });
});
