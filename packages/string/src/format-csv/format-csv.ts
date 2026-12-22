import { escapeCsv } from "../escape-csv/escape-csv.js";
import type {
    CsvFieldValueType,
    CsvRecordType,
    FormatCsvArgumentsType,
} from "./format-csv.type.js";

/**
 * Writes CSV by RFC 4180, matching `parseCsv`.
 *
 * Rows of fields and records are both accepted, and reading the result back
 * gives the same data as text: the number `1` comes back as `"1"`. Records
 * write a header first: `columns` when given, otherwise the union of keys in
 * first-seen order. A missing key writes an empty field. Each row ends with
 * `lineEnding`, including a row of one empty field, which is a blank line. A
 * row without a field is a blank line too, and is read back as one empty
 * field. A string is written as it is. A number is written with `String`.
 * `true` and `false` are written as those words. `null` and `undefined` write
 * an empty field. With `guardFormulas`, a text that starts with `=`, `+`, `-`,
 * `@`, a tab or a carriage return is prefixed with `'`, column names included;
 * a number such as `-5` stays a number. An empty `rows` list writes only the
 * header when `columns` is given, and otherwise returns `""`. Nothing throws
 * and no input is mutated.
 *
 * @example
 * formatCsv({ rows: [["a", "b"], ["c", "d"]] }) // "a,b\r\nc,d\r\n"
 * formatCsv({ rows: [{ name: "Ada", city: "London" }] })
 * // "name,city\r\nAda,London\r\n"
 * formatCsv({ rows: [[""]] }) // "\r\n"
 * @see {@link parseCsv} Reads CSV text into rows or records.
 * @see {@link escapeCsv} Quotes one CSV field.
 * @see {@link formatTextTable} Lines up rows as a text table.
 * @see {@link formatMarkdownTable} Writes the same rows as a Markdown table.
 */
export function formatCsv({
    rows,
    delimiter: delimiterInput = ",",
    columns,
    lineEnding = "\r\n",
    guardFormulas = false,
}: FormatCsvArgumentsType): string {
    if (rows.length === 0 && columns === undefined) return "";

    const delimiter =
        delimiterInput.length === 0 || /["\r\n]/u.test(delimiterInput)
            ? ","
            : delimiterInput;
    const table = isRecordRows(rows) ? recordsToRows(rows, columns) : rows;

    const csv = table
        .map(
            (row) =>
                row
                    .map((value) =>
                        escapeCsv({
                            text: writeField(value, guardFormulas),
                            delimiter,
                        }),
                    )
                    .join(delimiter) + lineEnding,
        )
        .join("");

    // A reader drops a byte order mark at the start of a file, unless it is
    // inside quotes.
    return csv.startsWith("\uFEFF")
        ? quoteFirstField(csv, delimiter, lineEnding)
        : csv;
}

/** Quotes the first field of `csv`, which has no quotes yet. */
function quoteFirstField(
    csv: string,
    delimiter: string,
    lineEnding: string,
): string {
    const ends = [csv.indexOf(delimiter), csv.indexOf(lineEnding)];
    const end = Math.min(...ends.filter((index) => index !== -1));

    return `"${csv.slice(0, end)}"${csv.slice(end)}`;
}

/** Whether `rows` holds records. An empty list counts as one. */
function isRecordRows(
    rows: FormatCsvArgumentsType["rows"],
): rows is readonly CsvRecordType[] {
    return !Array.isArray(rows[0]);
}

/** The header, then the values of each record in the order of the header. */
function recordsToRows(
    records: readonly CsvRecordType[],
    columns: readonly string[] | undefined,
): (readonly CsvFieldValueType[])[] {
    const header = columns ?? unionKeys(records);
    const rows: (readonly CsvFieldValueType[])[] = [header];
    for (const record of records) {
        rows.push(
            header.map((key) =>
                Object.hasOwn(record, key) ? record[key] : undefined,
            ),
        );
    }

    return rows;
}

/** Keys of `records` in first-seen order. */
function unionKeys(records: readonly CsvRecordType[]): string[] {
    const keys: string[] = [];
    const seen = new Set<string>();
    for (const record of records) {
        for (const key of Object.keys(record)) {
            if (seen.has(key)) continue;
            seen.add(key);
            keys.push(key);
        }
    }

    return keys;
}

/** The text of one value, with a guarded text that starts like a formula. */
function writeField(value: CsvFieldValueType, guardFormulas: boolean): string {
    if (value === null || value === undefined) return "";
    if (typeof value !== "string") return String(value);

    return guardFormulas && /^[=+\-@\t\r]/u.test(value) ? `'${value}` : value;
}
