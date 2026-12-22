import { measureDisplayWidth } from "../utils/display-width.util.js";
import type { TextTableAlignType } from "../format-text-table/format-text-table.type.js";
import type { FormatMarkdownTableArgumentsType } from "./format-markdown-table.type.js";

/**
 * Writes rows as a GitHub-flavoured Markdown table.
 *
 * The input shape matches {@link formatTextTable}: `rows`, optional
 * `header` and `align`. Columns are padded by display width so the source
 * lines up. `|` is written as `\|`. A line break in a cell becomes
 * `<br>`. The alignment row uses `:--`, `:-:` and `--:`. A missing header
 * writes an empty header row, because a GitHub table needs one. Rows
 * shorter than the header get empty cells. Empty rows and no header give
 * `""`. Nothing throws and no input is mutated.
 *
 * @example
 * formatMarkdownTable({ header: ["n"], rows: [["1"]] })
 * // "| n   |\n| :-- |\n| 1   |"
 * formatMarkdownTable({ rows: [["a", "b"]] })
 * // "|     |     |\n| :-- | :-- |\n| a   | b   |"
 * formatMarkdownTable({ rows: [] }) // ""
 * @see {@link formatTextTable} Lines up the same rows for a terminal.
 * @see {@link getDisplayWidth} Counts the columns a cell occupies.
 */
export function formatMarkdownTable({
    rows,
    header,
    align = [],
}: FormatMarkdownTableArgumentsType): string {
    if (rows.length === 0 && header === undefined) return "";

    const columnCount = countColumns(rows, header);
    if (columnCount === 0) return "";

    const headerRow = padRow(header ?? [], columnCount).map(escapeCell);
    const body = rows.map((row) => padRow(row, columnCount).map(escapeCell));
    const widths = columnWidths([headerRow, ...body], columnCount);
    const lines = [
        formatRow(headerRow, widths, align),
        formatAlign(widths, align),
        ...body.map((row) => formatRow(row, widths, align)),
    ];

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

/** Escapes `|` and turns line breaks into `<br>`. */
function escapeCell(cell: string): string {
    return cell.replaceAll("|", "\\|").replaceAll(/\r\n|\n|\r/gu, "<br>");
}

/** Display width of the widest cell of each column. */
function columnWidths(
    rows: readonly (readonly string[])[],
    columnCount: number,
): number[] {
    const widths = Array.from({ length: columnCount }, () => 3);
    for (const row of rows) {
        for (let column = 0; column < columnCount; column += 1) {
            const width = measureDisplayWidth(row[column] ?? "");
            if (width > widths[column]!) widths[column] = width;
        }
    }

    return widths;
}

/** One Markdown row. */
function formatRow(
    row: readonly string[],
    widths: readonly number[],
    align: readonly TextTableAlignType[],
): string {
    const cells = widths.map((width, column) =>
        padCell(row[column] ?? "", width, align[column] ?? "left"),
    );

    return `| ${cells.join(" | ")} |`;
}

/** The alignment row. */
function formatAlign(
    widths: readonly number[],
    align: readonly TextTableAlignType[],
): string {
    const cells = widths.map((width, column) =>
        alignMarker(width, align[column] ?? "left"),
    );

    return `| ${cells.join(" | ")} |`;
}

/** `:--`, `:-:` or `--:` padded to `width`. */
function alignMarker(width: number, align: TextTableAlignType): string {
    if (align === "center") return `:${"-".repeat(Math.max(1, width - 2))}:`;
    if (align === "right") return `${"-".repeat(Math.max(2, width - 1))}:`;

    return `:${"-".repeat(Math.max(2, width - 1))}`;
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
