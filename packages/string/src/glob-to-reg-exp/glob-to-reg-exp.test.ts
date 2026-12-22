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

    it("compiles unclosed classes and braces without throwing", () => {
        const started = performance.now();
        const unclosedClass = globToRegExp("[".repeat(100_000));
        expect(() => unclosedClass.test("[")).not.toThrow();
        expect(unclosedClass.test("[")).toBe(false);

        const unclosedBrace = globToRegExp("{".repeat(100_000));
        expect(() => unclosedBrace.test("{")).not.toThrow();
        expect(unclosedBrace.test("{".repeat(100_000))).toBe(false);

        expect(() => globToRegExp("[!".repeat(50_000)).test("x")).not.toThrow();
        expect(() => globToRegExp("[^".repeat(50_000)).test("x")).not.toThrow();
        expect(() => globToRegExp("{,".repeat(50_000)).test("x")).not.toThrow();
        expect(() => globToRegExp("[]".repeat(50_000)).test("x")).not.toThrow();
        expect(() =>
            globToRegExp("\\".repeat(100_000)).test("x"),
        ).not.toThrow();
        expect(() => globToRegExp("*".repeat(100_000)).test("x")).not.toThrow();
        expect(performance.now() - started).toBeLessThan(1000);
    });

    it("returns a never-matching expression when braces nest deeper than 64", () => {
        expect(globToRegExp(nestedBracePattern(64)).test("b")).toBe(true);
        const tooDeep = globToRegExp(nestedBracePattern(65));
        expect(tooDeep.test("b")).toBe(false);
        expect(tooDeep.test("a")).toBe(false);
        const started = performance.now();
        expect(globToRegExp("{a,b}".repeat(8_000)).test("a")).toBe(false);
        expect(performance.now() - started).toBeLessThan(2000);
    });
});

/** A `{a,b}` group nested `depth` times, such as `{a,{a,b}}` at depth 2. */
function nestedBracePattern(depth: number): string {
    let pattern = "{a,b}";
    for (let level = 1; level < depth; level += 1) {
        pattern = `{a,${pattern}}`;
    }

    return pattern;
}
