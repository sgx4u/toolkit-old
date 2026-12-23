import { describe, expect, it } from "vitest";
import { parseSetCookieHeader } from "./parse-set-cookie-header.js";

describe("parseSetCookieHeader", () => {
    it("reads every attribute", () => {
        expect(
            parseSetCookieHeader(
                "__Host-id=a%3Bb; expires=Thu, 26 Nov 2026 22:00:00 GMT; DOMAIN=.Example.COM; path=/app; samesite=NONE; secure; partitioned",
            ),
        ).toEqual({
            name: "__Host-id",
            value: "a;b",
            expires: new Date("2026-11-26T22:00:00.000Z"),
            domain: "example.com",
            path: "/app",
            sameSite: "none",
            isSecure: true,
            isHttpOnly: false,
            isPartitioned: true,
        });
    });

    it("reads the date PHP writes", () => {
        expect(
            parseSetCookieHeader(
                "a=; Expires=Thu, 01-Jan-1970 00:00:01 GMT",
            )?.expires?.getTime(),
        ).toBe(1000);
    });

    it("leaves out attributes it cannot read", () => {
        expect(
            parseSetCookieHeader(
                "a=1; Max-Age=soon; Expires=never; SameSite=maybe; Path=x; Domain=; Extra",
            ),
        ).toEqual({
            name: "a",
            value: "1",
            isSecure: false,
            isHttpOnly: false,
            isPartitioned: false,
        });
    });

    it.each(["", "a", "=1", "; Secure"])("gives undefined for %o", (value) => {
        expect(parseSetCookieHeader(value)).toBeUndefined();
    });
});
