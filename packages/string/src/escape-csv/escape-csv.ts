import { readTextArguments } from "../utils/arguments.util.js";
import type { EscapeCsvArgumentsType } from "./escape-csv.type.js";

/**
 * Quotes a CSV field when the field would otherwise split or break a line.
 *
 * The call takes the field itself or one arguments object. The field is
 * wrapped in double quotes when it contains a character of `delimiter`, a
 * double quote, a carriage return, or a line feed. A double quote inside
 * the field is doubled. A field that needs no quotes is returned unchanged.
 * An empty `delimiter` is treated as `","`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * escapeCsv('say "hello"') // '"say ""hello"""'
 * escapeCsv("a,b") // '"a,b"'
 * escapeCsv({ text: "a|", delimiter: "||" }) // '"a|"'
 * escapeCsv("plain") // "plain"
 * @see {@link escapeHtml} Escapes HTML markup characters.
 * @see {@link escapeMarkdown} Escapes Markdown punctuation.
 * @see {@link parseCsv} Reads CSV text into rows or records.
 * @see {@link formatCsv} Writes CSV rows or records.
 */
export function escapeCsv(input: string | EscapeCsvArgumentsType): string {
    const { text, delimiter: delimiterInput } =
        readTextArguments<EscapeCsvArgumentsType>(input);
    const delimiter =
        delimiterInput === undefined || delimiterInput.length === 0
            ? ","
            : delimiterInput;

    return quoteField({ text, delimiter });
}

/** Quotes the field when it is not a plain token. */
function quoteField({
    text,
    delimiter,
}: {
    text: string;
    delimiter: string;
}): string {
    const doubled = text.replaceAll('"', '""');
    if (
        Array.from(delimiter).some((character) => text.includes(character)) ||
        text.includes('"') ||
        text.includes("\r") ||
        text.includes("\n")
    ) {
        return `"${doubled}"`;
    }

    return doubled;
}
