import { describe, expect, it } from "vitest";
import { pickPaths } from "./pick-paths.js";

describe("pickPaths", () => {
    const object = Object.freeze({
        user: Object.freeze({ name: "Ann", key: "x" }),
        byId: Object.freeze({ 42: { a: 1, b: 2 } }),
        list: Object.freeze([{ a: 1 }]),
    });

    it("keeps the listed paths", () => {
        expect(pickPaths({ object, paths: ["user.name"] })).toEqual({
            user: { name: "Ann" },
        });
        expect(
            pickPaths({ object, paths: ["byId.42.a", "list[0].a", "no.path"] }),
        ).toEqual({ byId: { 42: { a: 1 } }, list: [{ a: 1 }] });
    });

    it("does not write into a value taken whole", () => {
        expect(pickPaths({ object, paths: ["user", "user.name"] })).toEqual({
            user: object.user,
        });
        expect(pickPaths({ object, paths: ["list.length"] })).toEqual({
            list: [],
        });
    });
});
