import { readTextArguments } from "../utils/arguments.util.js";
import type { QuoteStyleType } from "../types/quote-style.type.js";
import type { UnquoteStringArgumentsType } from "./unquote-string.type.js";

const quoteCharacters: Record<QuoteStyleType, string> = {
    double: '"',
    single: "'",
    backtick: "`",
};

/**
 * Removes one matching surrounding quote pair and unescapes it.
 *
 * The call takes the text itself or one arguments object. Backslashes and
 * the chosen quote are unescaped, and in backticks `$` too. A string that
 * is not wrapped in the chosen quote is returned unchanged. When `style`
 * is omitted, the first and last characters must be the same `"`, `'`, or
 * backtick. Nothing throws and no input is mutated.
 *
 * @example
 * unquoteString('"a"') // "a"
 * unquoteString("a") // "a"
 * unquoteString({ text: "'a'", style: "double" }) // "'a'"
 * @see {@link quoteString} Wraps text in quotes and escapes that quote.
 */
export function unquoteString(
    input: string | UnquoteStringArgumentsType,
): string {
    const { text, style } =
        readTextArguments<UnquoteStringArgumentsType>(input);
    const quote =
        style === undefined ? detectedQuote(text) : quoteCharacters[style];
    if (quote === undefined || !isWrapped(text, quote)) {
        return text;
    }

    return unescapeQuoted(text.slice(1, -1), quote);
}

/**
 * The quote character when both ends use the same supported quote.
 */
function detectedQuote(text: string): string | undefined {
    if (text.length < 2) return undefined;

    const first = text[0];
    const last = text[text.length - 1];
    if (
        first !== undefined &&
        first === last &&
        (first === '"' || first === "'" || first === "`")
    ) {
        return first;
    }

    return undefined;
}

/** Whether `text` starts and ends with `quote`. */
function isWrapped(text: string, quote: string): boolean {
    return text.length >= 2 && text.startsWith(quote) && text.endsWith(quote);
}

/**
 * Turns `\\`, an escaped quote, and `\$` in backticks back into the
 * original characters. Other backslash pairs are left as written.
 */
function unescapeQuoted(text: string, quote: string): string {
    let result = "";
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (character === "\\" && index + 1 < text.length) {
            const next = text.charAt(index + 1);
            if (
                next === "\\" ||
                next === quote ||
                (next === "$" && quote === "`")
            ) {
                result += next;
                index += 1;
                continue;
            }
        }

        result += character;
    }

    return result;
}
