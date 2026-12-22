import {
    canFormatDotenvValue,
    chooseDotenvQuote,
    formatDotenvLine,
    isDotenvKey,
    needsDotenvQuotes,
} from "../utils/dotenv.util.js";

/**
 * Writes a record as `.env` text, one `KEY=value` line each.
 *
 * Keys are written in the order of the record. A value that needs it is
 * quoted so {@link parseDotenv} of that written line gives the same
 * value back. When an earlier quoted value ends with `\`, a later value
 * uses another quote if it can, because `dotenv.parse` can otherwise
 * read the later line as part of the earlier quoted value. If a later
 * line still holds that earlier quote, every later key is left out, so
 * the earlier value is not swallowed. A carriage return is written as
 * `\r` inside double quotes, because a raw `\r` is a line break to
 * `dotenv.parse`. A double-quoted value expands `\n` and `\r`, so a
 * value that holds a backslash followed by `n` or `r` is written in `'`
 * or a backtick when that quote is free. A key that dotenv could not
 * read is left out, and so is a value that holds `"`, `'` and a
 * backtick and needs quotes, because dotenv keeps the backslash of an
 * escaped quote, a value that holds `"` and a carriage return, because
 * `\r` is written only inside double quotes, a value that holds a
 * carriage return and a backslash followed by `n` or `r`, and a quoted
 * value that holds a backslash followed by `n` or `r` together with `'`
 * and a backtick. `$` is written as `$`, so `parseDotenv` without
 * `expand` round-trips, and a later `parseDotenv(..., { expand: true })`
 * still expands `$NAME`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * formatDotenv({ HELLO: "world" }) // "HELLO=world\n"
 * formatDotenv({ NOTE: "a # b" }) // "NOTE='a # b'\n"
 * formatDotenv({}) // ""
 * @see {@link parseDotenv} Reads the text this function writes.
 * @see {@link formatLogfmt} Writes a record as one logfmt line.
 * @see {@link updateDotenv} Changes values of a text that exists.
 */
export function formatDotenv(values: Readonly<Record<string, string>>): string {
    const lines: {
        line: string;
        quote: string | undefined;
        trailingBackslash: boolean;
    }[] = [];
    const avoidedQuotes = new Set<string>();
    for (const key of Object.keys(values)) {
        const value = values[key] ?? "";
        if (!isDotenvKey(key) || !canFormatDotenvValue(value)) continue;
        const quoted = needsDotenvQuotes(value);
        const quote = quoted
            ? chooseDotenvQuote(value, avoidedQuotes)
            : undefined;
        lines.push({
            line: formatDotenvLine(key, value, avoidedQuotes),
            quote,
            trailingBackslash: quoted && value.endsWith("\\"),
        });
        if (quoted && value.endsWith("\\") && quote !== undefined) {
            avoidedQuotes.add(quote);
        }
    }

    let result = "";
    for (let index = 0; index < lines.length; index += 1) {
        const item = lines[index] as {
            line: string;
            quote: string | undefined;
            trailingBackslash: boolean;
        };
        result += `${item.line}\n`;
        if (
            item.trailingBackslash &&
            item.quote !== undefined &&
            laterLinesHoldQuote(lines, index + 1, item.quote)
        ) {
            break;
        }
    }

    return result;
}

/** Whether a later written line holds `quote`. */
function laterLinesHoldQuote(
    lines: readonly { line: string }[],
    start: number,
    quote: string,
): boolean {
    for (let index = start; index < lines.length; index += 1) {
        if ((lines[index] as { line: string }).line.includes(quote)) {
            return true;
        }
    }

    return false;
}
