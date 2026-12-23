import { describe, expect, it } from "vitest";
import { globToRegExp } from "../glob-to-reg-exp/glob-to-reg-exp.js";
import { matchesGlob } from "./matches-glob.js";

/**
 * Pattern, paths that match and paths that do not. Most results are the ones
 * picomatch 4 gives, and number ranges with padding or steps follow bash and
 * micromatch. Some are choices of this package that picomatch does not
 * share, such as `./`, dot names, `@(a/b)` and `.` under `[[:punct:]]`.
 */
const cases: [string, string[], string[]][] = [
    ["f{1..5}.ts", ["f1.ts", "f3.ts", "f5.ts"], ["f6.ts", "f{1..5}.ts"]],
    ["f{5..1}", ["f3"], ["f0"]],
    ["f{01..12}", ["f01", "f09", "f12"], ["f1", "f13"]],
    ["v{1..10..3}", ["v1", "v4", "v10"], ["v2", "v13"]],
    ["{-2..0}", ["-2", "-1", "0"], ["1", "2"]],
    ["{-05..5..5}", ["-05", "000", "005"], ["0", "5"]],
    ["{a,{1..2}}", ["a", "1", "2"], ["3"]],
    ["{1..}", ["{1..}"], ["1"]],
    ["*.@(ts|tsx)", ["a.ts", "a.tsx"], ["a.js", "a.@(ts|tsx)", ".a.ts"]],
    ["*.@(js|jsx|ts|tsx)", ["a.jsx"], ["a.md"]],
    ["!(b).ts", ["a.ts", "c.ts"], ["b.ts", "a.js", ".a.ts"]],
    ["!(*.d).ts", ["a.ts", "a.test.ts"], ["a.d.ts"]],
    ["!(*.test).ts", ["a.ts"], ["a.test.ts"]],
    ["*.!(js)", ["a.ts"], ["a.js"]],
    ["a!(b)", ["a", "ac", "abc"], ["ab"]],
    ["+([a-z]).ts", ["ab.ts"], ["a1.ts", ".ts"]],
    ["?(x)a", ["a", "xa"], ["xxa"]],
    ["a?(b)c", ["ac", "abc"], ["abbc"]],
    ["*(ab)", ["ab", "abab"], ["aba"]],
    ["+(ab)", ["abab"], ["a"]],
    ["+(a|b)c", ["ac", "bac"], ["c", "xc"]],
    ["@(a|b)/*", ["a/x", "b/y"], ["c/y"]],
    ["src/!(node_modules)/**", ["src/a/b.ts"], ["src/node_modules/b.ts"]],
    ["**/!(*.min).js", ["a/b.js"], ["a/b.min.js"]],
    ["**/*.@(spec|test).[jt]s?(x)", ["x/y/a.spec.tsx"], ["a.tsx"]],
    [
        "**/__tests__/**/*.?([mc])[jt]s?(x)",
        ["__tests__/a.mjs", "p/__tests__/q/a.js"],
        ["p/q/a.js"],
    ],
    ["?(a).b", ["a.b", ".b"], ["aa.b"]],
    ["*(a).env", [".env", "a.env", "aa.env"], ["b.env"]],
    ["@(.env|x)", [".env", "x"], ["env"]],
    ["!(!(a))", ["a"], ["b"]],
    ["!(*.{test,spec}).ts", ["a.ts"], ["a.test.ts", "a.spec.ts"]],
    [
        "src/!({node_modules,dist})/**",
        ["src/a/b.js"],
        ["src/dist/a.js", "src/node_modules/a.js"],
    ],
    ["+({a,b})", ["a", "ab", "ba"], ["c", "{a,b}"]],
    ["*({a,b}c)", ["ac", "acbc"], ["ab"]],
    ["?(v{1..3})x", ["x", "v2x"], ["v4x"]],
    ["@(x{a,b{c,d}}|y)", ["xa", "xbc", "xbd", "y"], ["xb"]],
    ["@({a|b,c})", ["a", "b", "c"], ["a|b"]],
    ["{a,!(b)}", ["a", "c"], ["b"]],
    ["{!,x}(a)b", ["cb", "x(a)b"], ["ab"]],
    ["@({a/b,c})", ["@(a/b)", "c"], ["a/b"]],
    ["@(*.js|*.ts)", ["a.js", "a.ts"], ["a.md"]],
    ["f[[:digit:]].ts", ["f3.ts"], ["fa.ts", "f:.ts"]],
    ["[[:alpha:][:digit:]_]", ["a", "Z", "7", "_"], ["-"]],
    ["[![:upper:]]", ["a", "1"], ["Z", "/"]],
    ["[^[:space:]]", ["a"], [" "]],
    ["[[:punct:]]", ["!", ","], ["a", "/", "."]],
    ["[[:nothing:]]", [":]", "n]"], ["a"]],
    ["[z-a]", [], ["a", "m", "z"]],
    ["@(a", ["@(a"], ["a"]],
    ["@(a/b)", ["@(a/b)"], ["a/b"]],
    ["@(a\\/b)", ["@(a/b)"], ["a/b"]],
    ["a\\/b", ["a/b"], ["ab"]],
    ["./src/*.ts", ["src/a.ts", "./src/a.ts"], ["a.ts"]],
    ["src/*.ts", ["./src/a.ts"], ["./a.ts"]],
    ["{./a,b}", ["a", "./b"], ["./c"]],
    ["!**/*.test.ts", ["a.ts", "src/a.ts"], ["a.test.ts", "./s/a.test.ts"]],
    ["!./a", ["b"], ["a"]],
    ["!!a", ["a"], ["b"]],
    ["\\!a", ["!a"], ["a", "b"]],
    ["!!(a)", ["a"], ["b"]],
];

describe("matchesGlob syntax", () => {
    it.each(cases)("reads %j", (pattern, matching, other) => {
        const expression = globToRegExp(pattern);
        for (const path of [...matching, ...other]) {
            const expected = matching.includes(path);
            expect(matchesGlob({ path, pattern }), path).toBe(expected);
            expect(expression.test(path), path).toBe(expected);
        }
    });

    it.each([
        ["src/a.ts", ["src/**", "!**/*.test.ts"], true],
        ["src/a.test.ts", ["src/**", "!**/*.test.ts"], false],
        ["src/a.test.ts", ["!**/*.test.ts", "src/**"], true],
        ["src/a.test.ts", ["src/**", "!**/*.test.ts", "src/a.*"], true],
        ["docs/a.md", ["src/**", "!**/*.test.ts"], false],
        ["a.ts", ["!*.md", "!*.js"], true],
        ["a.js", ["!*.md", "!*.js"], false],
        [".env", ["!*.md"], true],
        ["!a", ["\\!a"], true],
        ["a", [], false],
        ["a", ["!b", "!a", "a"], true],
    ])("reads the list for %j: %j", (path, pattern, expected) => {
        expect(matchesGlob({ path, pattern })).toBe(expected);
    });

    it("applies dot and ignoreCase to groups", () => {
        expect(matchesGlob({ path: ".a", pattern: "!(b)" })).toBe(false);
        expect(matchesGlob({ path: ".a", pattern: "!(b)", dot: true })).toBe(
            true,
        );
        const options = { pattern: "*.@(JPG|PNG)", ignoreCase: true };
        expect(matchesGlob({ path: "a.png", ...options })).toBe(true);
        expect(globToRegExp(options).test("a.png")).toBe(true);
    });

    it.each([
        "{1..300}",
        "{1..99999999999999999999}",
        "{1..1}".repeat(2000),
        "@({1..200}|{1..100})",
        `${"@(".repeat(65)}{a,b}${")".repeat(65)}`,
        "!(a)".repeat(33),
        `${"@(".repeat(65)}a${")".repeat(65)}`,
        "*(!(a))",
    ])("matches nothing past a limit (%#)", (pattern) => {
        expect(matchesGlob({ path: "1", pattern })).toBe(false);
        expect(matchesGlob({ path: "1", pattern: `!${pattern}` })).toBe(false);
        expect(matchesGlob({ path: "1", pattern: [`!${pattern}`, "1"] })).toBe(
            false,
        );
        expect(globToRegExp(pattern).test("1")).toBe(false);
    });

    it.each([
        ["!(a)".repeat(32), "bbb".repeat(11)],
        [`${"@(".repeat(64)}a${")".repeat(64)}`, "a"],
        [`${"@(".repeat(64)}{a,b}${")".repeat(64)}`, "b"],
        ["@({1..200}|{1..56})", "200"],
    ])("reads a pattern at a limit (%#)", (pattern, path) => {
        expect(matchesGlob({ path, pattern })).toBe(true);
    });

    it("agrees with globToRegExp on many patterns with groups", () => {
        const pieces = [
            "a",
            "b",
            ".",
            "/",
            "*",
            "**",
            "?",
            "[.a]",
            "[!a]",
            "@(a|.b)",
            "?(a)",
            "*(a)",
            "+(a|b)",
            "!(a)",
            "!(*.b)",
            "@(*a|b)",
            "{a,.b}",
            "@({a,.b}*)",
            "!(*.{a,b})",
            "+({a,b}|1)",
            "{a,!(b)}",
            "{1..3}",
            "\\/",
            "!",
            "./",
            "(",
        ];
        const characters = ["a", "b", ".", "/", "1", "!"];
        const next = createRandom(7);
        const pick = (list: string[]): string => list[next(list.length)]!;
        let compared = 0;
        for (let count = 0; count < 3000; count += 1) {
            const pattern = Array.from({ length: 1 + next(6) }, () =>
                pick(pieces),
            ).join("");
            const options = { pattern, dot: next(2) === 1 };
            const expression = globToRegExp(options);
            if (expression.source === "(?!)") continue;
            for (let turn = 0; turn < 20; turn += 1) {
                const path = Array.from({ length: next(8) }, () =>
                    pick(characters),
                ).join("");
                compared += 1;
                expect(
                    expression.test(path),
                    `${pattern} against ${path}`,
                ).toBe(matchesGlob({ path, ...options }));
            }
        }
        expect(compared).toBeGreaterThan(40_000);
    });
});

/** A repeatable source of whole numbers below a limit. */
function createRandom(seed: number): (limit: number) => number {
    let state = seed;

    return (limit) => {
        state = (state * 48_271) % 2_147_483_647;
        return state % limit;
    };
}
