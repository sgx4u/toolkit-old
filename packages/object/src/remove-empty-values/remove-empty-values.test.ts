import { describe, expect, it } from "vitest";
import { removeEmptyValues } from "./remove-empty-values.js";

describe("removeEmptyValues", () => {
    it("cleans nested values when deep", () => {
        const object = Object.freeze({
            a: "",
            b: 0,
            c: { d: null },
            list: [1, undefined, []],
        });

        expect(removeEmptyValues({ object, deep: true })).toEqual({
            b: 0,
            list: [1],
        });
    });

    it("cleans only the top level by default", () => {
        expect(
            removeEmptyValues({ object: { a: [], b: false, c: { d: null } } }),
        ).toEqual({ b: false, c: { d: null } });
    });

    it("reads a class instance given whole by its own properties", () => {
        class User {
            name = "Ann";
            password = "x";
            note = "";
            nick = null;
        }

        expect(removeEmptyValues({ object: new User() })).toStrictEqual({
            name: "Ann",
            password: "x",
        });
    });

    it("points a value that contains itself to its cleaned copy", () => {
        const loop: Record<string, unknown> = { id: 1, note: "" };
        loop["self"] = loop;

        const result = removeEmptyValues({ object: loop, deep: true });

        expect(Object.keys(result)).toEqual(["id", "self"]);
        expect(result["self"]).toBe(result);
    });
});
