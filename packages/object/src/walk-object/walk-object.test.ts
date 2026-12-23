import { describe, expect, it } from "vitest";
import { walkObject } from "./walk-object.js";

describe("walkObject", () => {
    it("visits parents before children", () => {
        const paths: string[] = [];
        walkObject({
            object: Object.freeze({ a: [1] }),
            visit: (_value, path) => paths.push(path.join(".")),
        });

        expect(paths).toEqual(["a", "a.0"]);
    });

    it("stops at a cycle", () => {
        const object: Record<string, unknown> = {};
        object["self"] = object;
        let count = 0;
        walkObject({ object, visit: () => (count += 1) });

        expect(count).toBe(1);
    });

    it("reads a class instance given whole by its own properties", () => {
        class Box {
            size = 1;
        }
        const seen: unknown[] = [];
        walkObject({ object: new Box(), visit: (value) => seen.push(value) });

        expect(seen).toStrictEqual([1]);
    });

    it("enters an object of a loop once and a shared one at each place", () => {
        const shared = { id: 1 };
        const loop: Record<string, unknown> = { shared };
        loop["self"] = loop;
        const paths: string[] = [];

        walkObject({
            object: { a: loop, b: loop, c: shared },
            visit: (_value, path) => paths.push(path.join(".")),
        });

        expect(paths).toEqual([
            "a",
            "a.shared",
            "a.shared.id",
            "a.self",
            "b",
            "c",
            "c.id",
        ]);
    });
});
