import { describe, expect, it } from "vitest";
import { HttpError } from "../http-error/http-error.js";
import { toProblemDetails } from "./to-problem-details.js";

describe("toProblemDetails", () => {
    it("adds the members of a plain details object", () => {
        const error = new HttpError({
            status: 403,
            details: {
                balance: 30,
                type: "https://example.com/credit",
                status: 1,
            },
        });

        expect(toProblemDetails(error)).toEqual({
            title: "Forbidden",
            type: "https://example.com/credit",
            balance: 30,
            status: 403,
        });
    });

    it("puts other details in errors", () => {
        const details = Object.freeze([{ field: "name" }]);

        expect(
            toProblemDetails(new HttpError({ status: 422, details })).errors,
        ).toEqual(details);
    });

    it("hides what a server error says", () => {
        const error = new HttpError({
            status: 503,
            message: "db at 10.0.0.1 is down",
            details: { host: "10.0.0.1" },
        });

        expect(toProblemDetails(error)).toEqual({
            title: "Service Unavailable",
            status: 503,
        });
        expect(toProblemDetails("boom")).toEqual({
            title: "Internal Server Error",
            status: 500,
        });
    });

    it("has no title or detail for an unregistered status", () => {
        expect(toProblemDetails(new HttpError({ status: 499 }))).toEqual({
            status: 499,
        });
    });
});
