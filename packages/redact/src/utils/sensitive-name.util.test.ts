import { describe, expect, it } from "vitest";
import { isSensitiveName, normalizeName } from "./sensitive-name.util.js";

describe("isSensitiveName", () => {
    it("knows secret names in any spelling", () => {
        for (const name of [
            "password",
            "X-API-Key",
            "client_secret",
            "refreshToken",
            "Set-Cookie",
            "user[password]",
            "token[]",
        ]) {
            expect(isSensitiveName(name)).toBe(true);
        }
        for (const name of ["tokenCount", "code", "key", "passenger", ""]) {
            expect(isSensitiveName(name)).toBe(false);
        }
        expect(isSensitiveName("P-in", new Set(["pin"]))).toBe(true);
        expect(normalizeName("%zz")).toBe("%zz");
    });
});
