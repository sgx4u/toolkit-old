import { readTextArguments } from "../utils/arguments.util.js";
import {
    createCsvReader,
    createCsvRecord,
    readCsvDelimiter,
} from "../utils/csv.util.js";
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
 * @see {@link createCsvParseStream} Reads a file too large for memory.
 * @see {@link detectDelimiter} Guesses the delimiter of a file.
 * @see {@link findCsvProblems} Lists what is wrong in a file.
 * @see {@link matchCsvHeader} Matches the header to the columns expected.
 * @see {@link castCsvValues} Turns the text of records into values.
 */
export function parseCsv(text: string): string[][];
export function parseCsv(
    arguments_: ParseCsvArgumentsType & { header: true },
): Record<string, string>[];
export function parseCsv(
    arguments_: ParseCsvArgumentsType & { header?: false },
): string[][];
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
    const rows = readCsvRows(
        stripLeadingBom(text),
        readCsvDelimiter(delimiterInput),
    );
    if (!header) return rows;

    return rowsToRecords(rows);
}

/** Removes one leading U+FEFF. */
function stripLeadingBom(text: string): string {
    return text.startsWith("\uFEFF") ? text.slice(1) : text;
}

/** Rows of fields. */
function readCsvRows(text: string, delimiter: string): string[][] {
    const rows: string[][] = [];
    const reader = createCsvReader({
        delimiter,
        onRow: (row) => rows.push(row),
    });
    reader.write(text);
    reader.end();

    return rows;
}

/** Header records. */
function rowsToRecords(rows: readonly string[][]): Record<string, string>[] {
    const records: Record<string, string>[] = [];
    for (let index = 1; index < rows.length; index += 1) {
        const record = createCsvRecord(
            rows[0] as string[],
            rows[index] as string[],
        );
        if (record !== undefined) records.push(record);
    }

    return records;
}
