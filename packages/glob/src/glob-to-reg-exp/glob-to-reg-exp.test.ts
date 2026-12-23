import { describe, expect, it } from "vitest";
import { matchesGlob } from "../matches-glob/matches-glob.js";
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
        const allowed = globToRegExp("a".repeat(29_976));
        expect(allowed.source.length).toBe(30_000);
        expect(() => allowed.test("a".repeat(29_976))).not.toThrow();
        expect(allowed.test("a".repeat(29_976))).toBe(true);

        const tooLong = globToRegExp("a".repeat(29_977));
        expect(tooLong.test("a".repeat(29_977))).toBe(false);
        expect(tooLong.test("")).toBe(false);
        expect(() => tooLong.test("a".repeat(29_977))).not.toThrow();

        const huge = globToRegExp("a".repeat(32_767));
        expect(() => huge.test("aaa")).not.toThrow();
        expect(huge.test("aaa")).toBe(false);
    });

    it("compiles an unclosed class or brace that matches only itself", () => {
        const unclosedClass = globToRegExp("[".repeat(100_000));
        expect(unclosedClass.test("[")).toBe(false);
        const unclosedBrace = globToRegExp("{".repeat(100_000));
        expect(unclosedBrace.test("{")).toBe(false);
        expect(unclosedBrace.test("{".repeat(100_000))).toBe(false);
    });

    it.each([
        "[".repeat(100_000),
        "{".repeat(100_000),
        "[!".repeat(50_000),
        "[^".repeat(50_000),
        "{,".repeat(50_000),
        "[]".repeat(50_000),
        "\\".repeat(100_000),
        "*".repeat(100_000),
    ])("compiles a long unclosed pattern in linear time (%#)", (pattern) => {
        const started = performance.now();
        expect(() => globToRegExp(pattern).test("x")).not.toThrow();
        expect(performance.now() - started).toBeLessThan(2000);
    });

    it.each([
        "+(a|aa)",
        "+([a-z]|-).ts",
        "*(*a)",
        "@(a|a)".repeat(9),
        "*@(a)*@(a)*@(a)b",
        "**/*/**/*/**/b",
    ])("refuses %j, which could backtrack badly", (pattern) => {
        expect(globToRegExp(pattern).source).toBe("(?!)");
    });

    it("accepts one class where two options could start alike", () => {
        expect(globToRegExp("+([a-z-]).ts").test("my-file.ts")).toBe(true);
    });

    it("stays quick on long paths that almost match", () => {
        const paths = [
            `${"a".repeat(3000)}!`,
            `${"a/".repeat(1500)}!`,
            `${"a.".repeat(1500)}!`,
        ];
        const patterns = [
            "*a*a*a*a*a*a*b",
            "**/a/**/a/**/a/**/b",
            "@(a|aa)@(a|aa)@(a|aa)@(a|aa)b",
            "*.@(a|b)*b",
            "!(*.a)b",
            "+(a|b)c",
        ];
        const started = performance.now();
        for (const pattern of patterns) {
            const expression = globToRegExp(pattern);
            expect(expression.source).not.toBe("(?!)");
            for (const path of paths) expect(expression.test(path)).toBe(false);
        }
        expect(performance.now() - started).toBeLessThan(5000);
    });

    it("compiles a long pattern that only excludes with a leading !", () => {
        const pattern = `{1..30}${"/@(a)".repeat(10)}/${"x".repeat(500)}`;
        const path = `1${"/a".repeat(10)}/${"x".repeat(500)}`;
        expect(globToRegExp(pattern).test(path)).toBe(true);
        expect(globToRegExp(`!${pattern}`).test(path)).toBe(false);
        expect(globToRegExp(`!${pattern}`).test("other")).toBe(true);
    });

    it("returns a never-matching expression when !(…) copies too much", () => {
        const pattern = `{1..30}/!(b)${"/@(a)".repeat(10)}/${"x".repeat(500)}`;
        const path = `1/c${"/a".repeat(10)}/${"x".repeat(500)}`;
        expect(globToRegExp(pattern).source).toBe("(?!)");
        expect(matchesGlob({ path, pattern })).toBe(true);
    });

    it.each(["+(@(jpg|png))", "*(*.)js", "+(x|)"])(
        "refuses the repeated group %s",
        (pattern) => {
            expect(globToRegExp(pattern).source).toBe("(?!)");
        },
    );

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
