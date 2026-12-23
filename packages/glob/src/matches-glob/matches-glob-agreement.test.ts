import { describe, expect, it } from "vitest";
import { globToRegExp } from "../glob-to-reg-exp/glob-to-reg-exp.js";
import { matchesGlob } from "./matches-glob.js";

type CaseType = [pattern: string, path: string, isMatch: boolean];

/** Expects both functions to give `isMatch`. */
function expectBoth(
    [pattern, path, isMatch]: CaseType,
    options: { dot?: boolean; ignoreCase?: boolean },
): void {
    expect(matchesGlob({ path, pattern, ...options })).toBe(isMatch);
    expect(globToRegExp({ pattern, ...options }).test(path)).toBe(isMatch);
}

describe("matchesGlob and globToRegExp", () => {
    it.each<CaseType>([
        ["σ", "ς", true],
        ["οδος", "ΟΔΟΣ", true],
        ["µ", "Μ", true],
        ["[σ]", "ς", true],
        ["[[:alpha:]]", "ß", false],
        ["[A-Z]", "ß", false],
        ["[[:upper:]]", "ſ", false],
        ["[a-z]", "İ", false],
        ["[a-z]", "\u212A", false],
        ["k", "\u212A", false],
        ["[!a-z]", "ß", true],
        ["[!a]", "A", false],
    ])("compares %j with %j without case as %s", (...example) => {
        expectBoth(example, { ignoreCase: true });
    });

    it.each(["+(σ|ς)b", "*(µ|μ)b"])(
        "refuses %j without case, whose options are one letter",
        (pattern) => {
            expect(globToRegExp({ pattern, ignoreCase: true }).source).toBe(
                "(?!)",
            );
        },
    );

    it.each<CaseType>([
        ["+(?)", "a.b", true],
        ["*(?)", "a.b", true],
        ["+(?)", ".ab", false],
        ["*(?)", "x/.a", false],
        ["x/+(?)", "x/a.", true],
        ["@(+(?)|x)", "a..", true],
        ["[!a]env", ".env", false],
        ["[^a]git/*", ".git/config", false],
        ["[[:punct:]]env", ".env", false],
        ["[+-0]env", ".env", false],
        ["[.]env", ".env", true],
        ["[.x]env", ".env", true],
        ["a/[!b]c", "a/.c", false],
        ["a[!b]c", "a.c", true],
        ["+([!a])", ".b", false],
        ["+([!a])", "b.b", true],
    ])("matches %j against %j as %s", (...example) => {
        expectBoth(example, {});
    });

    it.each<CaseType>([
        ["src/**", "src/../secret", false],
        ["src/**", "src/./a", false],
        ["src/**/a", "src/../a", false],
        ["**", "..", false],
        ["**/..", "a/..", true],
        ["**/*", "a/..", false],
        ["*", ".", false],
        ["*", "..", false],
        ["??", "..", false],
        [".*", ".", false],
        [".*", "..", false],
        ["[.][.]", "..", false],
        ["[.]", ".", false],
        ["@(..)", "..", false],
        ["!(a)", "..", false],
        ["a/*/b", "a/../b", false],
        ["a/../b", "a/../b", true],
        ["{.,..}/a", "../a", true],
        ["**/a?/**/.?/**", "a1/.x/y", true],
        ["**/a?/**/.?/**", "a1/../y", false],
        ["**", ".../a", true],
        ["*", "..a", true],
        ["!**", "..", true],
    ])("with dot, matches %j against %j as %s", (...example) => {
        expectBoth(example, { dot: true });
    });

    it("runs each brace alternative on its own, so many stay quick", () => {
        const pattern = `{1..64}${"!(a)".repeat(32)}`;
        const started = performance.now();
        matchesGlob({ path: "aaaaaaaaaaa", pattern });
        expect(performance.now() - started).toBeLessThan(10_000);
    }, 30_000);
});
