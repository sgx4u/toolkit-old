import { describe, expect, it } from "vitest";
import { omit } from "./omit.js";

describe("omit", () => {
    it("leaves out the listed keys", () => {
        const object = Object.freeze({ id: 1, password: "x" });

        expect(omit({ object, keys: ["password"] })).toEqual({ id: 1 });
        expect(omit({ object, keys: [] })).toEqual(object);
    });
});
