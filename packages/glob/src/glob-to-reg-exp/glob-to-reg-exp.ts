import { compileGlobRegExp } from "./write-glob-reg-exp.js";
import type { GlobToRegExpArgumentsType } from "./glob-to-reg-exp.type.js";

/**
 * Builds an anchored regular expression from a glob `pattern`.
 *
 * The syntax is the one {@link matchesGlob} uses, a leading `!` included,
 * and the expression matches the same paths. The call takes the bare
 * pattern or one arguments object. It takes one
 * pattern: for a list with `!` exclusions use {@link matchesGlob}. The
 * expression has no `u` flag, so `?` and a class each match one UTF-16
 * code unit.
 *
 * The result matches nothing when the pattern is past a limit of
 * {@link matchesGlob}, when the source would be longer than 30,000
 * characters, when a pattern with `!(…)` takes more than 100,000 pieces
 * to write, because each group copies what follows it, or when the
 * expression could backtrack badly. That last one covers a `*(…)` or
 * `+(…)` with an option that is empty or holds a star or another group,
 * as in `+(@(jpg|png))`, and one whose options can start alike, such as
 * `+(a|aa)`; a class or `?` counts as alike with any other option, so
 * write `+([a-z-])`, one class, in place of `+([a-z]|-)`. It also covers
 * more than two open-ended pieces that can try each other in one segment
 * or across `**`, and optional or overlapping groups that allow more than
 * 256 combinations. Common patterns such as `*-*-*.log`,
 * `src/*.test.*` or `*.@(ts|tsx)` are within it, and {@link matchesGlob}
 * has no such limit. Nothing is thrown: a refused pattern gives the
 * `source` `(?!)` and no other pattern does, so compare
 * `globToRegExp(pattern).source` with `"(?!)"` to notice it.
 *
 * An accepted expression can still take seconds on a path of thousands of
 * characters, as with many `?(a)` groups between two stars. Test a
 * pattern from someone you do not trust with {@link matchesGlob}, which
 * never backtracks.
 *
 * @example
 * globToRegExp("*.ts").test("index.ts") // true
 * globToRegExp({ pattern: "src/*.md" }).test("src/readme.md") // true
 * globToRegExp("*.ts").test("src/index.ts") // false
 * globToRegExp("+(a|aa)").source // "(?!)"
 * @see {@link matchesGlob} Tests a path without running a regular expression.
 * @see {@link escapeGlob} Makes a file name match only itself.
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
