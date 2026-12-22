import { splitLines } from "@sgx4u/string-toolkit";
import {
    definitionExpression,
    expandMarkdownTabs,
    findYamlFrontMatterEnd,
    ruleExpression,
} from "./markdown-block.util.js";
import { normalizeLabel } from "../strip-markdown/strip-inline-markdown.js";
import type { TextTableAlignType } from "@sgx4u/string-toolkit";
import type { MarkdownTableType } from "../extract-markdown-tables/extract-markdown-tables.type.js";

/** Quotes and lists nested deeper than this are read as plain text. */
const maximumDepth = 50;

const atxExpression = /^ {0,3}(#{1,6})(?: (.*))?$/;
const setextExpression = /^ {0,3}(=+|-+) *$/;
const fenceExpression = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/;
const quoteExpression = /^ {0,3}> ?/;
const itemExpression = /^( {0,3}(?:[-+*]|(\d{1,9})[.)]))(?:( +)(\S.*)?)?$/;

/** The start of an HTML block that ends at a blank line. */
const htmlBlockExpression =
    /^<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h1|h2|h3|h4|h5|h6|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$)/i;

/** A whole tag alone on its line, as CommonMark defines a tag. */
const htmlTagLineExpression =
    /^<(?:[a-z][a-z0-9-]*(?:\s+[a-z_:][a-z0-9:._-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?|\/[a-z][a-z0-9-]*\s*)>\s*$/i;

/** The start and the end of each HTML block that ends at its own marker. */
const htmlMarkers: readonly (readonly [RegExp, RegExp])[] = [
    [
        /^<(?:script|pre|style|textarea)(?:\s|>|$)/i,
        /<\/(?:script|pre|style|textarea)>/i,
    ],
    [/^<!--/, /-->/],
    [/^<\?/, /\?>/],
    [/^<![a-z]/i, />/],
    [/^<!\[CDATA\[/, /\]\]>/],
];

/**
 * The most cells a table may fill in for short rows, as on GitHub, so a wide
 * header over many short rows cannot use up the memory.
 */
const maximumFilledCells = 500_000;

const delimiterCellExpression = /^:?-+:?$/;

/** A heading with its inline markup and the line it starts on. */
export type FoundHeadingType = {
    level: number;
    source: string;
    line: number;
};

/** What a walk over the blocks of a document finds. */
export type MarkdownBlocksType = {
    headings: FoundHeadingType[];
    tables: MarkdownTableType[];
    /** The labels of the link definitions. */
    references: Set<string>;
};

/**
 * The headings and tables of a document, with the line each heading starts
 * on. Code, HTML blocks, comments and YAML front matter are skipped, and
 * quotes and list items are read into.
 *
 * @example
 * readMarkdownBlocks("# A").headings // [{ level: 1, source: "A", line: 0 }]
 */
export function readMarkdownBlocks(markdown: string): MarkdownBlocksType {
    const lines = splitLines(markdown.replace(/^\uFEFF/, "")).map(
        expandMarkdownTabs,
    );
    const found: MarkdownBlocksType = {
        headings: [],
        tables: [],
        references: new Set<string>(),
    };
    const start = findYamlFrontMatterEnd(lines);
    readBlocks({ lines: lines.slice(start), depth: 0, offset: start, found });

    return found;
}

/**
 * Adds what `lines` hold to `found`, going into quotes and list items.
 * `offset` is the line of the document that `lines` starts on.
 * Returns whether the last line leaves a paragraph open, which an unmarked
 * line after the quote or the item would continue.
 */
function readBlocks({
    lines,
    depth,
    offset,
    found,
}: {
    lines: readonly string[];
    depth: number;
    offset: number;
    found: MarkdownBlocksType;
}): boolean {
    let paragraph: string[] = [];
    let paragraphLine = 0;
    let isInnerOpen = false;
    let index = 0;
    while (index < lines.length) {
        const line = lines[index]!;
        const isOpen = isInnerOpen || paragraph.length > 0;
        const text = line.trim();
        const isIndented = line.startsWith("    ");
        index += 1;
        if (text === "") {
            paragraph = [];
            isInnerOpen = false;
            continue;
        }
        if (isIndented && !isOpen) continue;

        const setext = setextExpression.exec(line)?.[1];
        if (setext !== undefined && paragraph.length > 0) {
            const level = setext.startsWith("=") ? 1 : 2;
            const source = paragraph.join("\n");
            found.headings.push({ level, source, line: paragraphLine });
            paragraph = [];
            continue;
        }

        const atx = atxExpression.exec(line);
        const fence = fenceExpression.exec(line)?.[1];
        const htmlEnd = isIndented ? undefined : findHtmlEnd(text, isOpen);
        const container =
            depth < maximumDepth && !ruleExpression.test(line)
                ? readContainer(lines, index - 1, paragraph.length > 0)
                : undefined;
        if (atx !== null) {
            const source = removeClosingMarks(atx[2] ?? "");
            const line = offset + index - 1;
            found.headings.push({ level: atx[1]!.length, source, line });
        } else if (fence !== undefined) {
            index = findFenceEnd(lines, index, fence);
        } else if (htmlEnd !== undefined) {
            index = findHtmlBlockEnd(lines, index - 1, htmlEnd);
        } else if (container !== undefined) {
            const first = offset + index - 1;
            index += container.length - 1;
            isInnerOpen = readBlocks({
                lines: container,
                depth: depth + 1,
                offset: first,
                found,
            });
            paragraph = [];
            continue;
        } else if (!isIndented && isTableStart(line, lines[index])) {
            index = readTable(lines, index - 1, found.tables);
        } else if (!ruleExpression.test(line) || isIndented) {
            const label = isOpen
                ? undefined
                : definitionExpression.exec(line)?.[1];
            if (label !== undefined) {
                found.references.add(normalizeLabel(label));
            } else if (!isInnerOpen) {
                if (paragraph.length === 0) paragraphLine = offset + index - 1;
                paragraph.push(text);
            }
            continue;
        }
        paragraph = [];
        isInnerOpen = false;
    }

    return isInnerOpen || paragraph.length > 0;
}

/** The text of a `#` heading without the `#` marks that close it. */
function removeClosingMarks(content: string): string {
    const text = content.trim();
    let end = text.length;
    while (text.charAt(end - 1) === "#") end -= 1;

    return end === 0 || /\s/.test(text.charAt(end - 1))
        ? text.slice(0, end).trimEnd()
        : text;
}

/** Index of the first line after a code fence that opens before `from`. */
function findFenceEnd(
    lines: readonly string[],
    from: number,
    fence: string,
): number {
    for (let index = from; index < lines.length; index += 1) {
        const close = fenceExpression.exec(lines[index]!)?.[1];
        const isClose =
            close?.startsWith(fence) === true && lines[index]!.trim() === close;
        if (isClose) return index + 1;
    }

    return lines.length;
}

/**
 * The expression that ends the HTML block that `text` starts, or `undefined`
 * when it starts none. A tag of any other name cannot end a paragraph.
 */
function findHtmlEnd(
    text: string,
    isParagraphOpen: boolean,
): RegExp | undefined {
    if (!text.startsWith("<")) return undefined;
    const marker = htmlMarkers.find(([start]) => start.test(text));
    if (marker !== undefined) return marker[1];

    const isBlock =
        htmlBlockExpression.test(text) ||
        (!isParagraphOpen && htmlTagLineExpression.test(text));

    return isBlock ? /^\s*$/ : undefined;
}

/** Index of the first line after the HTML block that starts at `from`. */
function findHtmlBlockEnd(
    lines: readonly string[],
    from: number,
    end: RegExp,
): number {
    let index = from;
    while (index < lines.length && !end.test(lines[index]!)) index += 1;

    return index + 1;
}

/**
 * The lines of the quote or the list item that starts at `from`, without its
 * marker or indent, or `undefined` when none starts there. In a paragraph,
 * only an item with text that is a bullet or number 1 starts a list.
 */
function readContainer(
    lines: readonly string[],
    from: number,
    isInParagraph: boolean,
): string[] | undefined {
    const inner: string[] = [];
    if (quoteExpression.test(lines[from]!)) {
        for (let index = from; index < lines.length; index += 1) {
            const line = lines[index]!;
            const marker = quoteExpression.exec(line)?.[0];
            if (marker === undefined) break;
            inner.push(line.slice(marker.length));
        }

        return inner;
    }

    const item = itemExpression.exec(lines[from]!);
    if (item === null) return undefined;
    const [, marker, number, space = "", content] = item;
    const canInterrupt =
        content !== undefined && (number === undefined || Number(number) === 1);
    if (isInParagraph && !canInterrupt) return undefined;

    const isWide = content === undefined || space.length > 4;
    const size = marker!.length + (isWide ? 1 : space.length);
    inner.push(lines[from]!.slice(size));
    for (let index = from + 1; index < lines.length; index += 1) {
        const line = lines[index]!;
        if (line.trim() !== "" && !line.startsWith(" ".repeat(size))) break;
        inner.push(line.slice(size));
    }

    return inner;
}

/** Whether a header row and the line under it start a table. */
function isTableStart(header: string, delimiter: string | undefined): boolean {
    if (delimiter === undefined || !/[|:]/.test(delimiter)) return false;
    if (delimiter.startsWith("    ") || !delimiter.includes("-")) return false;
    const cells = splitTableRow(delimiter);

    return (
        cells.every((cell) => delimiterCellExpression.test(cell)) &&
        cells.length === splitTableRow(header).length
    );
}

/**
 * Adds the table whose header is at `from` to `tables` and returns the index
 * after it. A table ends at an empty line or where another block starts.
 */
function readTable(
    lines: readonly string[],
    from: number,
    tables: MarkdownTableType[],
): number {
    const header = splitTableRow(lines[from]!);
    const align = splitTableRow(lines[from + 1]!).map(readAlign);
    const rows: string[][] = [];
    let filled = 0;
    let index = from + 2;
    while (index < lines.length && !isTableEnd(lines[index]!)) {
        const cells = splitTableRow(lines[index]!);
        filled += Math.max(0, header.length - cells.length);
        if (filled > maximumFilledCells) break;
        rows.push(header.map((_, column) => cells[column] ?? ""));
        index += 1;
    }
    tables.push({ header, rows, align });

    return index;
}

/** The cells of a table row, with `\\|` read as `|`. */
function splitTableRow(line: string): string[] {
    return line
        .trim()
        .replace(/^\||(?<!\\)\|$/g, "")
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim().replaceAll("\\|", "|"));
}

/** The alignment a cell of the delimiter row asks for. */
function readAlign(cell: string): TextTableAlignType {
    if (!cell.endsWith(":")) return "left";

    return cell.startsWith(":") ? "center" : "right";
}

/** Whether `line` cannot be a row of the table above it. */
function isTableEnd(line: string): boolean {
    const text = line.trim();

    return (
        text === "" ||
        line.startsWith("    ") ||
        atxExpression.test(line) ||
        fenceExpression.test(line) ||
        quoteExpression.test(line) ||
        itemExpression.test(line) ||
        ruleExpression.test(line) ||
        findHtmlEnd(text, true) !== undefined
    );
}
