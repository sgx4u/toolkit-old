import { describe, expect, it } from "vitest";
import { assertNever } from "./assert-never.js";

describe("assertNever", () => {
    it("throws with the value or the message", () => {
        expect(() => assertNever("triangle" as never)).toThrow(
            "Unexpected value: triangle",
        );
        expect(() => assertNever({ kind: "x" } as never)).toThrow(
            'Unexpected value: {"kind":"x"}',
        );
        expect(() => assertNever(undefined as never, "Unknown shape")).toThrow(
            "Unknown shape",
        );
    });
});
