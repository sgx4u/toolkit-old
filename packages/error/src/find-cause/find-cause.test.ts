import { describe, expect, it } from "vitest";
import { createErrorClass } from "../create-error-class/create-error-class.js";
import { isErrorWithCode } from "../is-error-with-code/is-error-with-code.js";
import { findCause } from "./find-cause.js";

describe("findCause", () => {
    const driver = Object.assign(new TypeError("duplicate key"), {
        code: "23505",
    });
    const failed = new Error("Query failed", { cause: driver });

    it("finds by class, the error itself included", () => {
        expect(findCause({ error: failed, match: TypeError })).toBe(driver);
        expect(findCause({ error: failed, match: Error })).toBe(failed);
        expect(findCause({ error: failed, match: RangeError })).toBeUndefined();
    });

    it("finds by a test", () => {
        expect(
            findCause({
                error: failed,
                match: (cause) =>
                    isErrorWithCode(cause) && cause.code === "23505",
            }),
        ).toBe(driver);
        expect(
            findCause({
                error: failed,
                match: function isText(cause: unknown): cause is string {
                    return typeof cause === "string";
                },
            }),
        ).toBeUndefined();
    });

    it("finds by a class of your own and by its guard", () => {
        const DbError = createErrorClass({ name: "DbError", code: "DB" });
        const inner = new DbError("down");
        const outer = new Error("x", { cause: inner });
        expect(findCause({ error: outer, match: DbError })).toBe(inner);
        expect(findCause({ error: outer, match: DbError.is })).toBe(inner);
    });

    it("refuses a class that is no error at compile time", () => {
        class Other {
            id = 1;
        }
        expect(() =>
            // @ts-expect-error A class must be `Error` or extend it.
            findCause({ error: new Error("x"), match: Other }),
        ).toThrow(TypeError);
    });
});
