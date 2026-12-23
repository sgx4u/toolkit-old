import { describe, expect, it } from "vitest";
import { createErrorClass } from "../create-error-class/create-error-class.js";
import { serializeError } from "../serialize-error/serialize-error.js";
import { deserializeError } from "./deserialize-error.js";

/** The error after a trip through JSON. */
function travel(error: unknown): Error | undefined {
    return deserializeError(JSON.parse(JSON.stringify(serializeError(error))));
}

describe("deserializeError", () => {
    it("rebuilds the class, code, cause and properties", () => {
        const cause = Object.assign(new RangeError("low"), { code: "R" });
        const error = travel(
            Object.assign(new TypeError("Bad", { cause }), { status: 400 }),
        );
        expect(error).toBeInstanceOf(TypeError);
        expect(error).toMatchObject({ message: "Bad", status: 400 });
        expect(error?.cause).toBeInstanceOf(RangeError);
        expect(error?.cause).toMatchObject({ code: "R" });
        expect(Object.keys(error!)).toEqual(["status"]);
    });

    it("rebuilds aggregated errors", () => {
        const error = travel(new AggregateError([new Error("a"), "b"], "All"));
        expect(error).toBeInstanceOf(AggregateError);
        expect((error as AggregateError).errors).toEqual([new Error("a"), "b"]);
    });

    it("keeps an own name, which the guard of the class knows", () => {
        const NotFound = createErrorClass({ name: "NotFound", code: "NF" });
        const error = travel(new NotFound("gone"));
        expect(error?.name).toBe("NotFound");
        expect(NotFound.is(error)).toBe(true);
        expect(serializeError(error)).toStrictEqual(
            serializeError(new NotFound("gone")),
        );
    });

    it("takes the stack of the data, or writes a short one", () => {
        expect(
            deserializeError({ name: "Error", message: "x", stack: "s" })
                ?.stack,
        ).toBe("s");
        expect(deserializeError({ name: "Error", message: "x" })?.stack).toBe(
            "Error: x",
        );
    });

    it.each([
        undefined,
        null,
        "Error",
        1,
        {},
        { name: "Error" },
        { message: "x" },
        { name: 1, message: "x" },
    ])("gives undefined for %o", (data) => {
        expect(deserializeError(data)).toBeUndefined();
    });

    it("skips keys that would change the error itself", () => {
        const error = deserializeError(
            JSON.parse(
                '{"name":"Error","message":"x","toString":1,"__proto__":{"a":1}}',
            ),
        );
        expect(String(error)).toBe("Error: x");
        expect((error as unknown as { a?: number }).a).toBeUndefined();
    });

    it("leaves a cycle as the data it is", () => {
        const data: Record<string, unknown> = { name: "Error", message: "x" };
        data.cause = data;
        data.errors = [data, data];
        const error = deserializeError(data) as AggregateError;
        expect(error.cause).toBe(data);
        expect(error.errors).toEqual([data, data]);
    });

    it("stops after 10,000 errors", () => {
        const item = { name: "Error", message: "x" };
        const error = deserializeError({
            name: "AggregateError",
            message: "many",
            errors: Array.from({ length: 10_001 }, () => item),
        }) as AggregateError;
        expect(error.errors[0]).toBeInstanceOf(Error);
        expect(error.errors.at(-1)).toBe(item);
    });

    it("survives very deep data", () => {
        let data: object = { name: "Error", message: "root" };
        for (let index = 0; index < 20_000; index += 1) {
            data = { name: "Error", message: "x", cause: data };
        }
        expect(deserializeError(data)).toBeInstanceOf(Error);
    });

    it("keeps errors that are not a list", () => {
        const errors = { email: { message: "required" } };
        const error = Object.assign(new Error("Invalid"), {
            name: "ValidationError",
            errors,
        });
        const data: unknown = JSON.parse(JSON.stringify(serializeError(error)));
        expect(deserializeError(data)).toMatchObject({ errors });
    });

    it("rebuilds 500 levels of causes and keeps the rest as data", () => {
        let data: Record<string, unknown> = { name: "Error", message: "leaf" };
        for (let index = 0; index < 502; index += 1) {
            data = { name: "Error", message: "up", cause: data };
        }
        let cause: unknown = deserializeError(data);
        let count = 0;
        while (cause instanceof Error) {
            count += 1;
            cause = cause.cause;
        }
        // The error itself and 500 levels of causes.
        expect(count).toBe(501);
        expect(cause).toHaveProperty("name", "Error");
    });

    it("rebuilds 10,000 errors and keeps the rest as data", () => {
        const errors = Array.from({ length: 10_001 }, () => ({
            name: "Error",
            message: "x",
        }));
        const error = deserializeError({
            name: "AggregateError",
            message: "all",
            errors,
        }) as AggregateError;
        const rebuilt = error.errors.filter((item) => item instanceof Error);
        // The outer error is one of the 10,000.
        expect(rebuilt).toHaveLength(9_999);
        expect(error.errors).toHaveLength(10_001);
    });
});
