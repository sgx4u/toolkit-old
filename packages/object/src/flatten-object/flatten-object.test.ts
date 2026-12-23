import { describe, expect, it } from "vitest";
import { flattenObject } from "./flatten-object.js";

describe("flattenObject", () => {
    it("flattens nested objects and arrays", () => {
        const date = new Date(0);
        const object = Object.freeze({
            a: Object.freeze({ b: [1, 2] }),
            empty: {},
            date,
        });

        expect(flattenObject(object)).toEqual({
            "a.b[0]": 1,
            "a.b[1]": 2,
            empty: {},
            date,
        });
        expect(flattenObject([{ a: 1 }])).toEqual({ "[0].a": 1 });
        expect(flattenObject({})).toEqual({});
    });

    it("keeps a repeating value as a value", () => {
        const object: Record<string, unknown> = { a: {} };
        (object["a"] as Record<string, unknown>)["self"] = object;

        expect(flattenObject(object)).toEqual({ "a.self": object });
    });

    it("reads a class instance given whole by its own properties", () => {
        class User {
            name = "Ann";
            password = "x";
            note = "";
            nick = null;
        }

        expect(flattenObject(new User())).toStrictEqual({
            name: "Ann",
            password: "x",
            note: "",
            nick: null,
        });
    });
});
