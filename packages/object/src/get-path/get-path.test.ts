import { describe, expect, it } from "vitest";
import { getPath } from "./get-path.js";

describe("getPath", () => {
    const object = Object.freeze({ users: [{ name: "Ann" }], none: null });

    it.each([
        ["users[0].name", "Ann"],
        ["users.0.name", "Ann"],
        [["users", 0, "name"], "Ann"],
        ["users.length", 1],
        ["none", null],
        ["users[3].name", undefined],
        ["none.a", undefined],
        ["__proto__", undefined],
        ["", undefined],
    ])("reads %j", (path, expected) => {
        expect(getPath({ object, path })).toBe(expected);
    });

    it("returns the fallback", () => {
        expect(getPath({ object: {}, path: "a.b", fallback: 0 })).toBe(0);
    });
});
