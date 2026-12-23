import { readTextArguments } from "../utils/arguments.util.js";
import { expandDotenv, readDotenv } from "../utils/dotenv.util.js";
import type { ParseDotenvArgumentsType } from "./parse-dotenv.type.js";

/**
 * Reads a `.env` file the way the `dotenv` package parses it.
 *
 * The call takes the bare text or one arguments object. `KEY=value` and
 * `KEY: value` are read, an `export ` prefix is ignored, blank and `#`
 * comment lines are skipped, and a `#` in an unquoted value starts a
 * comment. A value is read as dotenv's line pattern: a quoted
 * alternative, otherwise the unquoted fallback up to `#` or the line
 * end. The captured text is trimmed, then one matching pair of outer
 * quotes is stripped, so `KEY='foo'bar'` gives `foo'bar` and `KEY='''`
 * gives `'`. `\n` and `\r` expand only when the trimmed value started
 * with `"`. A line break may sit between the key and `=`. Single
 * quotes are otherwise literal. An escaped quote inside quotes keeps
 * its backslash, as `dotenv.parse` does. Backticks are supported. A
 * quoted value may span lines. `\r\n` and a lone `\r` are line breaks,
 * matching `dotenv.parse`. The later of two equal keys wins. The result
 * has a null prototype, so a key such as `__proto__` is safe. Malformed
 * lines are skipped. With `expand`, `${NAME}` and `$NAME` are replaced
 * from earlier keys and from `variables`. `${NAME:-default}` and
 * `${NAME-default}` supply a default, and `${NAME:+alt}` and
 * `${NAME+alt}` an alternative; the operator is read only at the top
 * level of the `${...}` body, so a nested expansion may hold its own.
 * `\$` becomes `$`, and a self-reference becomes empty. Nested expansion
 * stops after 256 levels. An expanded value is at most 1,000,000
 * characters; when an expansion would pass that, the value is kept as
 * written, unexpanded. Nothing throws and no input is mutated.
 *
 * @returns A record of keys to values.
 * @example
 * parseDotenv("HELLO=world") // { HELLO: "world" }
 * parseDotenv("A=1\nB=$A") // { A: "1", B: "$A" }
 * parseDotenv({ text: "A=1\nB=$A", expand: true }) // { A: "1", B: "1" }
 * @see {@link formatDotenv} Writes a record this function can read back.
 * @see {@link parseLogfmt} Reads one logfmt line of `key=value` fields.
 * @see {@link updateDotenv} Changes values and keeps comments.
 */
export function parseDotenv(
    input: string | ParseDotenvArgumentsType,
): Record<string, string> {
    const {
        text,
        expand = false,
        variables,
    } = readTextArguments<ParseDotenvArgumentsType>(input);
    const values = readDotenv(text);
    if (!expand) return values;

    return expandDotenv(values, variables);
}
