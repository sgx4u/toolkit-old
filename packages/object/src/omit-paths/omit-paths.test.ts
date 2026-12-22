import { describe, expect, it } from "vitest";
import { omitPaths } from "./omit-paths.js";

describe("omitPaths", () => {
    it("removes the listed paths", () => {
        const object = Object.freeze({
            user: Object.freeze({ name: "Ann", key: "x" }),
        });

        expect(omitPaths({ object, paths: ["user.key", "no.path"] })).toEqual({
            user: { name: "Ann" },
        });
    });

    it("reads indexes as positions in the input", () => {
        const object = { list: [0, 1, 2, { a: 1 }, 4] };

        expect(
            omitPaths({
                object,
                paths: ["list[0]", "list.1", "list[1]", "list[3].a"],
            }),
        ).toEqual({ list: [2, {}, 4] });
        expect(omitPaths({ object, paths: ["list[3]", "list[3].a"] })).toEqual({
            list: [0, 1, 2, 4],
        });
    });
});
