import { describe, expect, it } from "vitest";
import { HttpError } from "../http-error/http-error.js";
import { isHttpError } from "./is-http-error.js";

describe("isHttpError", () => {
    it("knows an HttpError and a copy of one", () => {
        expect(isHttpError(new HttpError({ status: 500 }))).toBe(true);
        expect(
            isHttpError({
                name: "HttpError",
                status: 500,
                statusText: "",
                headers: {},
            }),
        ).toBe(true);
    });

    it.each([
        undefined,
        null,
        "HttpError",
        404,
        new Error("x"),
        { status: 404 },
    ])("gives false for %o", (value) => {
        expect(isHttpError(value)).toBe(false);
    });
});
