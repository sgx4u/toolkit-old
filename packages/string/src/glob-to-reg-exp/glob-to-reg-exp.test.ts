import { describe, expect, it } from "vitest";
import { globToRegExp } from "./glob-to-reg-exp.js";

describe("globToRegExp", () => {
    it("anchors the expression to the whole path", () => {
        expect(globToRegExp("*.ts").test("index.ts")).toBe(true);
        expect(globToRegExp("*.ts").test("src/index.ts")).toBe(false);
        expect(
            globToRegExp({ pattern: "src/*.md" }).test("src/readme.md"),
        ).toBe(true);
    });

    it("matches one UTF-16 code unit with ?, never / in a class, and an empty ** segment", () => {
        expect(globToRegExp("?").test("😀")).toBe(false);
        expect(globToRegExp("??").test("😀")).toBe(true);
        expect(globToRegExp("[/]").test("/")).toBe(false);
        expect(globToRegExp("**").test("a//b")).toBe(true);
    });

    it("returns a never-matching expression when the source is too long", () => {
        const allowed = globToRegExp("a".repeat(29_987));
        expect(allowed.source.length).toBe(30_000);
        expect(() => allowed.test("a".repeat(29_987))).not.toThrow();
        expect(allowed.test("a".repeat(29_987))).toBe(true);

        const tooLong = globToRegExp("a".repeat(29_988));
        expect(tooLong.test("a".repeat(29_988))).toBe(false);
        expect(tooLong.test("")).toBe(false);
        expect(() => tooLong.test("a".repeat(29_988))).not.toThrow();

        const huge = globToRegExp("a".repeat(32_767));
        expect(() => huge.test("aaa")).not.toThrow();
        expect(huge.test("aaa")).toBe(false);
    });
});
