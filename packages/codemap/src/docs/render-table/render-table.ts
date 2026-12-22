import { textWidth } from "../../utils/text-width.util.js";

/**
 * Writes a Markdown table the way Prettier formats one: every column as wide as
 * its widest cell, left aligned.
 */
export function renderTable(rows: readonly (readonly string[])[]): string {
    const cells = rows.map((row) => row.map(toCell));
    const widths = (cells[0] ?? []).map((_, column) =>
        Math.max(3, ...cells.map((row) => textWidth(row[column] ?? ""))),
    );
    const [header = [], ...body] = cells;
    return [
        formatRow(header, widths),
        `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
        ...body.map((row) => formatRow(row, widths)),
    ].join("\n");
}

function toCell(text: string): string {
    return text.replaceAll(/\s+/gu, " ").trim().replaceAll("|", "\\|");
}

function formatRow(row: readonly string[], widths: readonly number[]): string {
    const padded = row.map(
        (cell, column) =>
            cell + " ".repeat((widths[column] ?? 0) - textWidth(cell)),
    );
    return `| ${padded.join(" | ")} |`;
}
