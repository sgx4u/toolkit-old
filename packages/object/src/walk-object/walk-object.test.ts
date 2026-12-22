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
});
