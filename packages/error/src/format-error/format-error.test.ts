import { describe, expect, it } from "vitest";
import { formatError } from "./format-error.js";

describe("formatError", () => {
    it("writes the chain with codes", () => {
        const cause = Object.assign(new Error("reset"), { code: "ECONNRESET" });
        expect(formatError(new Error("Could not save", { cause }))).toBe(
            "Error: Could not save\nCaused by: Error: reset [ECONNRESET]",
        );
    });

    it("writes aggregated errors indented, and a cause that is no error", () => {
        const error = new AggregateError(
            [new Error("a", { cause: "why" }), new TypeError("")],
            "All failed",
        );
        expect(formatError(error)).toBe(
            "AggregateError: All failed\n    Error 1 of 2: Error: a\n    Caused by: why\n    Error 2 of 2: TypeError",
        );
    });

    it("writes the frames of each stack when asked", () => {
        const error = new Error("first\nat the second line");
        error.stack = "Error: first\nat the second line\n    at run (a.js:1:1)";
        expect(formatError(error, { includeStack: true })).toBe(
            "Error: first\nat the second line\n    at run (a.js:1:1)",
        );
        error.stack = "run@a.js:1:1\n@a.js:2:2\n";
        expect(formatError(error, { includeStack: true })).toContain(
            "\n    run@a.js:1:1\n    @a.js:2:2",
        );
    });

    it("ends a cycle and takes any value", () => {
        const error = new Error("x");
        error.cause = error;
        expect(formatError(error)).toBe("Error: x\nCaused by: [Circular]");
        expect(formatError("boom")).toBe("Error: boom");
    });
});
