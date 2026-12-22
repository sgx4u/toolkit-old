import { matchGlobPattern } from "../utils/glob.util.js";
import type { MatchesGlobArgumentsType } from "./matches-glob.type.js";

/**
 * Reports whether `path` matches a glob `pattern`.
 *
 * `/` is the only separator. Turn a Windows `\` into `/` before the call.
 * `*` matches any run of characters except `/`. A `*` that is a whole
 * path segment needs at least one character, so a star, a slash and a
 * star do not match `/`, while `a*` still matches `a`. `?` matches one
 * UTF-16 code unit except `/`. `{a,b}` is expanded first, and braces
 * nest. Two stars as a whole path segment after that expansion match
 * zero or more segments, including an empty segment, so a pattern `a`,
 * two stars, `b` matches `a/b` and `**` matches `a//b`. `**{foo,bar}`
 * expands to `**foo` and `**bar`, which are not globstars. Three or
 * more stars are one `*`. `a/**` matches `a/` and `a/b/c` and does not
 * match `a`. `[abc]`, `[a-z]`, `[!abc]` and `[^abc]` are character
 * classes and never match `/`. `\` escapes the next character. An
 * unclosed `[` or `{` is a literal. Without `dot`, a path segment that
 * starts with `.` matches only when the pattern can take that leading
 * `.` itself, as picomatch does. The empty path matches `**` and does
 * not match `*`, `?`, `{,a}` or `a` followed by slash and two stars. A
 * pattern that expands past 256 brace alternatives matches nothing. A
 * pattern whose `{a,b}` braces nest deeper than 64 matches nothing. A
 * `pattern` list matches when any glob matches. The pattern is
 * simulated as an automaton, so a long path stays linear in the pattern
 * length times the path length. Nothing throws and no input is mutated.
 *
 * @example
 * matchesGlob({ path: "src/index.ts", pattern: "src/*.ts" }) // true
 * matchesGlob({ path: "readme.md", pattern: ["*.ts", "*.md"] }) // true
 * matchesGlob({ path: ".env", pattern: "*" }) // false
 * @see {@link globToRegExp} Builds a regular expression from the same glob.
 */
export function matchesGlob({
    path,
    pattern,
    dot = false,
    ignoreCase = false,
}: MatchesGlobArgumentsType): boolean {
    const options = { dot, ignoreCase };
    if (typeof pattern !== "string") {
        for (const item of pattern) {
            if (matchGlobPattern(path, item, options)) return true;
        }

        return false;
    }

    return matchGlobPattern(path, pattern, options);
}
