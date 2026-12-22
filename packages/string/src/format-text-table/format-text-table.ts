import { measureDisplayWidth } from "../utils/display-width.util.js";
import { splitLineTexts } from "../utils/lines.util.js";
import type {
    FormatTextTableArgumentsType,
    TextTableAlignType,
} from "./format-text-table.type.js";

/**
 * Lines up rows as a text table for a terminal.
 *
 * Columns are padded by display width, so a wide CJK character or an emoji
 * keeps the columns straight. Two spaces sit between columns. A header is
 * followed by a line of `-` as wide as each column. A line break in a cell
 * becomes another line of that row. Rows of different lengths are padded
 * with empty cells. Lines are joined with `\n`, and no line has trailing
 * spaces. Empty rows and no header give `""`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * formatTextTable({ rows: [["a", "b"], ["c", "d"]] })
 * // "a  b\nc  d"
 * formatTextTable({ header: ["n"], rows: [["1"]] })
 * // "n\n-\n1"
 * formatTextTable({ rows: [] }) // ""
 * @see {@link getDisplayWidth} Counts the columns a cell occupies.
 * @see {@link formatCsv} Writes the same rows as CSV.
 * @see {@link formatMarkdownTable} Writes the same rows as a Markdown table.
 */
export function formatTextTable({
    rows,
    header,
    align = [],
}: FormatTextTableArgumentsType): string {
    if (rows.length === 0 && header === undefined) return "";

    const columnCount = countColumns(rows, header);
    if (columnCount === 0) return "";

    const tableRows = [
        ...(header === undefined ? [] : [padRow(header, columnCount)]),
        ...rows.map((row) => padRow(row, columnCount)),
    ];
    const widths = columnWidths(tableRows, columnCount);
    const lines: string[] = [];
    for (let rowIndex = 0; rowIndex < tableRows.length; rowIndex += 1) {
        lines.push(...formatTableRow(tableRows[rowIndex]!, widths, align));
        if (header !== undefined && rowIndex === 0) {
            lines.push(formatSeparator(widths));
        }
    }

    return lines.join("\n");
}

/** How many columns the header and the rows need. */
function countColumns(
    rows: readonly (readonly string[])[],
    header: readonly string[] | undefined,
): number {
    let count = header?.length ?? 0;
    for (const row of rows) {
        if (row.length > count) count = row.length;
    }

    return count;
}

/** `row` with empty cells out to `columnCount`. */
function padRow(row: readonly string[], columnCount: number): string[] {
    const padded = [...row];
    while (padded.length < columnCount) padded.push("");

    return padded;
}

/** Display width of the widest line of each column. */
function columnWidths(
    rows: readonly (readonly string[])[],
    columnCount: number,
): number[] {
    const widths = Array.from({ length: columnCount }, () => 0);
    for (const row of rows) {
        for (let column = 0; column < columnCount; column += 1) {
            for (const line of splitLineTexts(row[column] ?? "")) {
                const width = measureDisplayWidth(line);
                if (width > widths[column]!) widths[column] = width;
            }
        }
    }

    return widths;
}

/** The visual lines of one table row, without trailing spaces. */
function formatTableRow(
    row: readonly string[],
    widths: readonly number[],
    align: readonly TextTableAlignType[],
): string[] {
    const cellLines = row.map((cell) => splitLineTexts(cell));
    let height = 1;
    for (const lines of cellLines) {
        if (lines.length > height) height = lines.length;
    }

    const lines: string[] = [];
    for (let lineIndex = 0; lineIndex < height; lineIndex += 1) {
        const pieces: string[] = [];
        for (let column = 0; column < widths.length; column += 1) {
            const text = cellLines[column]?.[lineIndex] ?? "";
            pieces.push(
                padCell(text, widths[column]!, align[column] ?? "left"),
            );
        }
        lines.push(pieces.join("  ").trimEnd());
    }

    return lines;
}

/** `text` padded with spaces to `width` columns. */
function padCell(
    text: string,
    width: number,
    align: TextTableAlignType,
): string {
    const deficit = width - measureDisplayWidth(text);
    if (deficit <= 0) return text;
    if (align === "right") return `${" ".repeat(deficit)}${text}`;
    if (align === "center") {
        const left = Math.floor(deficit / 2);
        return `${" ".repeat(left)}${text}${" ".repeat(deficit - left)}`;
    }

    return `${text}${" ".repeat(deficit)}`;
}

/** A line of `-` as wide as each column, with two spaces between. */
function formatSeparator(widths: readonly number[]): string {
    return widths
        .map((width) => "-".repeat(width))
        .join("  ")
        .trimEnd();
}
