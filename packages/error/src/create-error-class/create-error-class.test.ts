import { describe, expect, expectTypeOf, it } from "vitest";
import { createErrorClass } from "./create-error-class.js";

describe("createErrorClass", () => {
    const NotFoundError = createErrorClass<{ id: string }>({
        name: "NotFoundError",
        code: "NOT_FOUND",
    });

    it("makes errors with the name, code, details and cause", () => {
        const cause = new Error("low");
        const error = new NotFoundError("No user", {
            details: { id: "7" },
            cause,
        });
        expect(error).toBeInstanceOf(NotFoundError);
        expect(error).toBeInstanceOf(Error);
        expect(String(error)).toBe("NotFoundError: No user");
        expect(error.stack).toMatch(/^NotFoundError: No user/);
        expect(error).toMatchObject({
            code: "NOT_FOUND",
            details: { id: "7" },
            cause,
        });
        expect(NotFoundError.name).toBe("NotFoundError");
        expectTypeOf(error.details).toEqualTypeOf<{ id: string }>();
    });

    it("needs no options without details", () => {
        const Plain = createErrorClass({ name: "Plain", code: "P" });
        const error = new Plain("x");
        expect(error.details).toBeUndefined();
        expect("cause" in error).toBe(false);
    });

    it("guards by name and code", () => {
        const Other = createErrorClass({
            name: "NotFoundError",
            code: "OTHER",
        });
        expect(
            NotFoundError.is(new NotFoundError("x", { details: { id: "1" } })),
        ).toBe(true);
        expect(NotFoundError.is(new Other("x"))).toBe(false);
        expect(
            NotFoundError.is({ name: "NotFoundError", code: "NOT_FOUND" }),
        ).toBe(false);
        expect(NotFoundError.is(undefined)).toBe(false);
    });
});
