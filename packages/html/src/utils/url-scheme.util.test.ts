import { describe, expect, it } from "vitest";
import { readUrlScheme } from "./url-scheme.util.js";

describe("readUrlScheme", () => {
    it("reads the scheme as a browser does", () => {
        expect(readUrlScheme("HTTPS://a.com")).toBe("https");
        expect(readUrlScheme("\u0001 java\nscript:x")).toBe("javascript");
        expect(readUrlScheme("//a.com/x:y")).toBeUndefined();
        expect(readUrlScheme("page?q=a:b")).toBeUndefined();
        expect(readUrlScheme("")).toBeUndefined();
    });
});
