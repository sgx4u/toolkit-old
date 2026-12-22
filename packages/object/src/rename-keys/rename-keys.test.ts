import { describe, expect, it } from "vitest";
import { renameKeys } from "./rename-keys.js";

describe("renameKeys", () => {
    it("renames the listed keys", () => {
        const object = Object.freeze({ id: 1, nm: "Ann" });
        const renamed = renameKeys({ object, keys: { nm: "name" } });

        expect(renamed).toEqual({ id: 1, name: "Ann" });
        expect(renamed.name).toBe("Ann");
    });

    it("lets the later key win", () => {
        expect(
            renameKeys({ object: { a: 1, b: 2 }, keys: { a: "b" } }),
        ).toEqual({ b: 2 });
    });
});
