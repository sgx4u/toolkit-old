import { describe, expect, it } from "vitest";
import {
    cleanUrlText,
    isHostWithPort,
    readUrl,
    splitUrl,
} from "./url-text.util.js";

describe("URL text helpers", () => {
    it("cleans text as a browser does", () => {
        expect(cleanUrlText("\u0000 java\t\nscript:x \r")).toBe("javascript:x");
        expect(cleanUrlText("   ")).toBe("");
    });

    it("reads a URL or gives undefined", () => {
        expect(readUrl("/a", "https://example.com")?.href).toBe(
            "https://example.com/a",
        );
        expect(readUrl("http://[")).toBeUndefined();
    });

    it("cuts a URL into parts", () => {
        expect(splitUrl("/a#b?c")).toEqual({
            path: "/a",
            query: undefined,
            hash: "b?c",
        });
        expect(splitUrl("?#")).toEqual({ path: "", query: "", hash: "" });
    });

    it.each([
        ["localhost:3000", true],
        ["example.com:8080/a", true],
        ["127.0.0.1:80", true],
        ["tel:5551234", false],
        ["SMS:12345", false],
        ["sip:1001", false],
        ["sips:1001", false],
        ["mailto:a@b.com", false],
        ["http://a.com", false],
        ["a.com:999999", false],
    ])("tells whether %s starts with a host and port", (text, expected) => {
        expect(isHostWithPort(text)).toBe(expected);
    });
});
