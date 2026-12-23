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

    it("writes a long text whole, with its lines indented", () => {
        const text = "x".repeat(5000);
        expect(formatError(new Error("a", { cause: text }))).toBe(
            `Error: a\nCaused by: ${text}`,
        );
        const error = new AggregateError(
            [text, new Error("b", { cause: "one\ntwo" })],
            "All",
        );
        expect(formatError(error)).toBe(
            `AggregateError: All\n    Error 1 of 2: ${text}\n    Error 2 of 2: Error: b\n    Caused by: one\n    two`,
        );
    });

    it.each(["app", "load", "main"])(
        "keeps every frame of a stack without a header, message %s",
        (message) => {
            const error = new Error(message);
            error.stack =
                "loadUser@http://x.test/app.js:1:1\nmain@http://x.test/app.js:2:2";
            expect(formatError(error, { includeStack: true })).toBe(
                `Error: ${message}\n    loadUser@http://x.test/app.js:1:1\n    main@http://x.test/app.js:2:2`,
            );
        },
    );

    it("drops a header that has no name", () => {
        const error = new Error("mail a@b.test");
        error.stack = "mail a@b.test\n    at run (a.js:1:1)";
        expect(formatError(error, { includeStack: true })).toBe(
            "Error: mail a@b.test\n    at run (a.js:1:1)",
        );
    });

    it("does not print the stack of a plain object", () => {
        const stack = "Error: Boom\n    at run (/srv/app.js:1:2)";
        expect(formatError({ message: "Boom", stack })).not.toContain("/srv");
    });

    it("writes aggregated errors nested six deep", () => {
        let error: Error = new Error("leaf");
        for (let index = 0; index < 6; index += 1) {
            error = new AggregateError([error], `g${index}`);
        }
        expect(formatError(error)).toContain("Error: leaf");
    });

    it("marks aggregated errors past the depth limit", () => {
        let error: Error = new AggregateError(
            [new Error("a"), new Error("b")],
            "all",
        );
        for (let index = 0; index < 10; index += 1) {
            error = new Error("up", { cause: error });
        }
        expect(formatError(error)).toContain(
            "    Error 1 of 2: [Truncated]\n    Error 2 of 2: [Truncated]",
        );
    });

    it("marks a list of errors past the value limit", () => {
        const error = Object.assign(new AggregateError([], "all"), {
            errors: [new Error("a")],
        });
        error.cause = Array.from({ length: 100_000 }, () => 1);
        expect(formatError(error)).toContain("Errors: [Truncated]");
    });
});
