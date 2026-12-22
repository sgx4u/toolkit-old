import { compileGlobRegExp } from "../utils/glob.util.js";
import type { GlobToRegExpArgumentsType } from "./glob-to-reg-exp.type.js";

/**
 * Builds an anchored regular expression from a glob `pattern`.
 *
 * The syntax is the one {@link matchesGlob} uses. The call takes the bare
 * pattern or one arguments object. The result matches the whole path. The
 * expression has no `u` flag, so `?` matches one UTF-16 code unit, the
 * same as {@link matchesGlob}. A class never matches `/`. A `**` segment
 * after brace expansion may be empty. Three or more stars are one `*`.
 * A whole-segment `*` needs at least one character. `a/**` does not
 * match `a`. The empty path matches `**`. When the compiled source is
 * longer than 30,000 characters, the pattern expands past 256 brace
 * alternatives, or `{a,b}` braces nest deeper than 64, the result is a
 * regular expression that matches nothing, because a longer source can
 * throw on `.test`. A regular expression built from a pattern a
 * stranger wrote can be slow, because `*` and `{a,b}` become
 * backtracking pieces; use {@link matchesGlob} for untrusted patterns.
 * Nothing throws and no input is mutated.
 *
 * @example
 * globToRegExp("*.ts").test("index.ts") // true
 * globToRegExp({ pattern: "src/*.md" }).test("src/readme.md") // true
 * globToRegExp("*.ts").test("src/index.ts") // false
 * @see {@link matchesGlob} Tests a path without running a regular expression.
 */
export function globToRegExp(
    input: string | GlobToRegExpArgumentsType,
): RegExp {
    const {
        pattern,
        dot = false,
        ignoreCase = false,
    } = typeof input === "string" ? { pattern: input } : input;

    return compileGlobRegExp(pattern, { dot, ignoreCase });
}
