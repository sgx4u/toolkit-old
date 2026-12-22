import { describe, expect, it } from "vitest";
import { isPlainObject } from "./is-plain-object.js";

describe("isPlainObject", () => {
    it.each([{}, { a: 1 }, Object.create(null) as object])(
        "accepts %o",
        (value) => {
            expect(isPlainObject(value)).toBe(true);
        },
    );

    it.each([[[1]], [new Date()], [new Map()], [null], [1], ["a"]])(
        "rejects %o",
        (value) => {
            expect(isPlainObject(value)).toBe(false);
        },
    );
});
