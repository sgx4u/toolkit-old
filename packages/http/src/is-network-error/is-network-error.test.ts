import { describe, expect, it } from "vitest";
import { isNetworkError } from "./is-network-error.js";

/** An error such as a runtime throws. */
function failure(message: string, extra: object = {}): Error {
    return Object.assign(new TypeError(message), extra);
}

describe("isNetworkError", () => {
    it.each([
        "Failed to fetch",
        "Failed to fetch (api.example.com)",
        "NetworkError when attempting to fetch resource.",
        "Load failed",
        "The network connection was lost.",
        "The Internet connection appears to be offline.",
        "Network connection lost.",
        "Network request failed",
        "error sending request for url (http://localhost:1/): client error (Connect)",
        "fetch failed",
    ])("knows the message %s", (message) => {
        expect(isNetworkError(failure(message))).toBe(true);
    });

    it.each([
        failure("fetch failed", { cause: { code: "ENOTFOUND" } }),
        failure("fetch failed", {
            cause: { errors: [{ code: "ECONNREFUSED" }] },
        }),
        failure("terminated", { cause: { code: "UND_ERR_SOCKET" } }),
        Object.assign(new Error("Unable to connect."), {
            code: "ConnectionRefused",
        }),
        Object.assign(new Error("socket hang up"), { code: "ECONNRESET" }),
    ])("knows the code of %o", (error) => {
        expect(isNetworkError(error)).toBe(true);
    });

    it.each([
        undefined,
        null,
        "Failed to fetch",
        new Error("Failed to fetch"),
        failure("Failed to fetch dynamically imported module: /a.js"),
        failure("Failed to parse URL from x"),
        failure("fetch failed", { cause: new Error("unknown scheme") }),
        failure("fetch failed", { cause: { code: "CERT_HAS_EXPIRED" } }),
        failure("terminated"),
        new DOMException("aborted", "AbortError"),
        new DOMException("timed out", "TimeoutError"),
    ])("gives false for %o", (error) => {
        expect(isNetworkError(error)).toBe(false);
    });

    it("knows the error of a name that does not resolve here", async () => {
        const error = await fetch("http://nonexistent.invalid/").catch(
            (reason: unknown) => reason,
        );

        expect(isNetworkError(error)).toBe(true);
    });

    it("gives false for a bad certificate that Deno names", () => {
        const message =
            "error sending request for url (https://expired.example/): client error (Connect): invalid peer certificate: Expired";

        expect(isNetworkError(new TypeError(message))).toBe(false);
    });
});
