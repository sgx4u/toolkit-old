import { readTextArguments } from "../utils/arguments.util.js";
import type { QuoteStyleType } from "../types/quote-style.type.js";
import type { QuoteStringArgumentsType } from "./quote-string.type.js";

const quotes: Record<QuoteStyleType, string> = {
    double: '"',
    single: "'",
    backtick: "`",
};

/**
 * Wraps text in quotes and escapes that quote and backslashes inside it.
 *
 * The call takes the text itself or one arguments object. In backticks,
 * `${` is escaped too, so it does not start a substitution. The default
 * style is a double quote. Nothing throws and no input is mutated.
 *
 * @example
 * quoteString("a") // "\"a\""
 * quoteString({ text: "a", style: "single" }) // "'a'"
 * quoteString({ text: "${a}`", style: "backtick" }) // "`\\${a}\\``"
 * @see {@link unquoteString} Removes one matching surrounding quote pair.
 */
export function quoteString(input: string | QuoteStringArgumentsType): string {
    const { text, style = "double" } =
        readTextArguments<QuoteStringArgumentsType>(input);
    const quote = quotes[style];
    let body = "";
    for (const character of text) {
        if (character === "\\") {
            body += "\\\\";
            continue;
        }

        if (character === quote) {
            body += `\\${quote}`;
            continue;
        }

        body += character;
    }

    if (quote === "`") {
        body = body.replaceAll("${", "\\${");
    }

    return quote + body + quote;
}
