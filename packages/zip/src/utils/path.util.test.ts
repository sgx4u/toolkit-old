import { describe, expect, it } from "vitest";
import { isSafePath } from "./path.util.js";

describe("isSafePath", () => {
    it.each(["a.txt", "a/b/c.txt", ".env", "..a/b..", "a b/résumé.pdf"])(
        "allows %j",
        (path) => {
            expect(isSafePath(path)).toBe(true);
        },
    );

    it.each([
        "",
        "/etc/passwd",
        "../a",
        "a/../../b",
        "a/..",
        "./a",
        "a//b",
        "a/",
        "a\\b",
        "..\\a",
        "C:/a",
        "c:a",
        "a\0b",
    ])("refuses %j", (path) => {
        expect(isSafePath(path)).toBe(false);
    });
});
