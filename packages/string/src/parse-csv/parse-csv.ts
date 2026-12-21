import { readTextArguments } from "../utils/arguments.util.js";
import type { ParseCsvArgumentsType } from "./parse-csv.type.js";

/**
 * Reads CSV by RFC 4180.
 *
 * Quoted fields may hold the delimiter, doubled quotes and line breaks.
 * Records may end with CRLF, LF or CR. One leading BOM is ignored. A final
 * line break does not add an extra row, and a blank line is a row with one
 * empty field. An unclosed quote takes the rest of the text as that field, and
 * text between a closing quote and the next delimiter stays in the field.
 *
 * With `header: true`, the first row names the fields: a later duplicate
 * header wins, a short row fills missing fields with `""`, and extra fields
 * are dropped. A blank line gives no record when there are two headers or
 * more. A header `"__proto__"` is a normal key. Empty text returns `[]`.
 * Nothing throws and no input is mutated.
 *
 * The call takes the bare text or one arguments object.
 *
 * @example
 * parseCsv("a,b\nc,d") // [["a", "b"], ["c", "d"]]
 * parseCsv({ text: "name,city\nAda,London", header: true })
 * // [{ name: "Ada", city: "London" }]
 * parseCsv('"a,b",c') // [["a,b", "c"]]
 * @see {@link escapeCsv} Quotes one CSV field.
 * @see {@link formatCsv} Writes CSV that this function can read back.
 * @see {@link stripBom} Removes one leading byte order mark.
 */
export function parseCsv(text: string): string[][];
export function parseCsv(
    arguments_: ParseCsvArgumentsType & { header: true },
): Record<string, string>[];
export function parseCsv(
    arguments_: ParseCsvArgumentsType,
): string[][] | Record<string, string>[];
export function parseCsv(
    input: string | ParseCsvArgumentsType,
): string[][] | Record<string, string>[] {
    const {
        text,
        delimiter: delimiterInput = ",",
        header = false,
    } = readTextArguments<ParseCsvArgumentsType>(input);
    const delimiter =
        delimiterInput.length === 0 || /["\r\n]/u.test(delimiterInput)
            ? ","
            : delimiterInput;
    const rows = readCsvRows(stripLeadingBom(text), delimiter);
    if (!header) return rows;

    return rowsToRecords(rows);
}

/** Removes one leading U+FEFF. */
function stripLeadingBom(text: string): string {
    return text.startsWith("\uFEFF") ? text.slice(1) : text;
}

/** Rows of fields. */
function readCsvRows(text: string, delimiter: string): string[][] {
    if (text.length === 0) return [];

    const rows: string[][] = [];
    let row: string[] = [];
    let index = 0;
    while (index <= text.length) {
        const field = readCsvField(text, index, delimiter);
        row.push(field.value);
        index = field.next;
        if (field.ended === "end") {
            rows.push(row);
            break;
        }
        if (field.ended === "row") {
            rows.push(row);
            row = [];
            if (index >= text.length) break;
        }
    }

    return rows;
}

type FieldEndType = "delimiter" | "row" | "end";

/** One field and the index after it. */
function readCsvField(
    text: string,
    start: number,
    delimiter: string,
): { value: string; next: number; ended: FieldEndType } {
    if (text.charAt(start) === '"') {
        return readQuotedField(text, start + 1, delimiter);
    }

    return readPlainField(text, start, delimiter);
}

/** The text up to the delimiter, a line break or the end. */
function readPlainField(
    text: string,
    start: number,
    delimiter: string,
): { value: string; next: number; ended: FieldEndType } {
    let index = start;
    while (index < text.length) {
        if (startsWithAt(text, index, delimiter)) {
            return {
                value: text.slice(start, index),
                next: index + delimiter.length,
                ended: "delimiter",
            };
        }
        const line = lineBreakLength(text, index);
        if (line > 0) {
            return {
                value: text.slice(start, index),
                next: index + line,
                ended: "row",
            };
        }
        index += 1;
    }

    return { value: text.slice(start), next: text.length, ended: "end" };
}

/** A quoted field. An unclosed quote takes the rest of the text. */
function readQuotedField(
    text: string,
    start: number,
    delimiter: string,
): { value: string; next: number; ended: FieldEndType } {
    let value = "";
    let index = start;
    while (index < text.length) {
        const character = text.charAt(index);
        if (character === '"') {
            if (text.charAt(index + 1) === '"') {
                value += '"';
                index += 2;
                continue;
            }
            return finishQuotedField(text, index + 1, delimiter, value);
        }
        value += character;
        index += 1;
    }

    return { value, next: text.length, ended: "end" };
}

/** The rest of a field after its closing quote, which is usually nothing. */
function finishQuotedField(
    text: string,
    start: number,
    delimiter: string,
    value: string,
): { value: string; next: number; ended: FieldEndType } {
    const rest = readPlainField(text, start, delimiter);

    return { ...rest, value: value + rest.value };
}

/** Whether `search` starts at `index` in `text`. */
function startsWithAt(text: string, index: number, search: string): boolean {
    return text.startsWith(search, index);
}

/** Length of `\r\n`, `\n` or `\r` at `index`, or `0`. */
function lineBreakLength(text: string, index: number): number {
    const code = text.charCodeAt(index);
    if (code === 13) return text.charCodeAt(index + 1) === 10 ? 2 : 1;
    if (code === 10) return 1;

    return 0;
}

/** Header records. Duplicate names keep the last value. */
function rowsToRecords(rows: readonly string[][]): Record<string, string>[] {
    if (rows.length === 0) return [];
    const headers = rows[0] as string[];
    const records: Record<string, string>[] = [];
    for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
        const row = rows[rowIndex] as string[];
        if (headers.length > 1 && row.length === 1 && row[0] === "") continue;

        const record: Record<string, string> = {};
        for (let column = 0; column < headers.length; column += 1) {
            const key = headers[column] as string;
            Object.defineProperty(record, key, {
                value: row[column] ?? "",
                writable: true,
                enumerable: true,
                configurable: true,
            });
        }
        records.push(record);
    }

    return records;
}
