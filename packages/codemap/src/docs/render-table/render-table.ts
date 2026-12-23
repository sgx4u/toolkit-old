import { textWidth } from "./text-width.js";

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

/**
 * What a cell keeps as written (a code span, a link address, an HTML tag or a
 * web address), or emphasis that Prettier writes with other marks: `*word*`
 * and `__word__`. A `*` or `__` inside a word is left as it is.
 */
const REWRITTEN =
    /(?<kept>(`+).*?\2|\]\([^)]*\)|<[^<>]*>|https?:\/\/\S+)|(?<![\p{L}\p{N}\\*])(\*{1}|\*{3})(?![\s*]).*?(?<![\s\\*])\3(?![\p{L}\p{N}*])|(?<![\p{L}\p{N}\\_])(__)(?![\s_]).*?(?<![\s\\_])__(?![\p{L}\p{N}_])/gu;

/**
 * Makes text fit one cell. The marks Prettier would rewrite are escaped, so it
 * leaves the table as written and the text reads as it was typed.
 */
function toCell(text: string): string {
    return text
        .replaceAll(/\s+/gu, " ")
        .trim()
        .replaceAll("|", "\\|")
        .replaceAll(REWRITTEN, (match, kept: string | undefined) =>
            kept === undefined
                ? match.replaceAll(/^[*_]+|[*_]+$/gu, (marks) =>
                      marks.replaceAll(/./gu, "\\$&"),
                  )
                : match,
        );
}

function formatRow(row: readonly string[], widths: readonly number[]): string {
    const padded = row.map(
        (cell, column) =>
            cell + " ".repeat((widths[column] ?? 0) - textWidth(cell)),
    );
    return `| ${padded.join(" | ")} |`;
}
