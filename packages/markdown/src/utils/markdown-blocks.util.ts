import { splitLines } from "@sgx4u/string-toolkit";
import {
    createDefinitionScanState,
    expandMarkdownTabs,
    findTomlFrontMatterEnd,
    findYamlFrontMatterEnd,
    readDefinition,
    ruleExpression,
    type MarkdownDefinitionType,
} from "./markdown-block.util.js";
import type { TextTableAlignType } from "@sgx4u/string-toolkit";

/** Quotes and lists nested deeper than this are read as plain text. */
const maximumDepth = 50;

/**
 * The most cells a table may fill in for short rows, as on GitHub, so a wide
 * header over many short rows cannot use up the memory.
 */
const maximumFilledCells = 500_000;

const atxExpression = /^(#{1,6})(?: |$)/;
const setextExpression = /^(?:=+|-+) *$/;
const fenceExpression = /^(`{3,}(?=[^`]*$)|~{3,})/;
const itemExpression = /^([-+*]|\d{1,9}[.)])(?= |$)/;
const delimiterCellExpression = /^:?-+:?$/;

/** The start of an HTML block that ends at a blank line. */
const htmlBlockExpression =
    /^<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h1|h2|h3|h4|h5|h6|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$)/i;

/** A whole tag alone on its line, as CommonMark defines a tag. */
const htmlTagLineExpression =
    /^<(?:[a-z][a-z0-9-]*(?:\s+[a-z_:][a-z0-9:._-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?|\/[a-z][a-z0-9-]*\s*)>\s*$/i;

/**
 * The start of each HTML block that ends at its own marker, and the test
 * for the line that ends it. CommonMark ends a comment block at `-->`.
 */
const htmlMarkers: readonly (readonly [RegExp, HtmlBlockEndType])[] = [
    [
        /^<(?:script|pre|style|textarea)(?:\s|>|$)/i,
        (line) => /<\/(?:script|pre|style|textarea)>/i.test(line),
    ],
    [/^<!--/, (line) => line.includes("-->")],
    [/^<\?/, (line) => line.includes("?>")],
    [/^<![a-z]/i, (line) => line.includes(">")],
    [/^<!\[CDATA\[/, (line) => line.includes("]]>")],
];

/** Whether a line ends the HTML block it is in. */
type HtmlBlockEndType = (line: string) => boolean;

/** The part of one line of the document that belongs to a block. */
export type MarkdownSegmentType = {
    /** The line of the document, from 0. */
    row: number;
    /** Where `text` starts in the line, with its tabs widened. */
    column: number;
    text: string;
};

/** Where a block stands. */
type BlockPlaceType = {
    /** How many quotes the block is in. */
    quoteDepth: number;
    /** Whether an empty line comes before it. */
    isAfterBlank: boolean;
    /** Whether it is the first block of a list item. */
    isItemStart: boolean;
};

/** What a block holds. */
type BlockContentType =
    | { kind: "paragraph"; segments: MarkdownSegmentType[] }
    | { kind: "heading"; level: number; segments: MarkdownSegmentType[] }
    | {
          kind: "table";
          header: MarkdownSegmentType[];
          /** Each row has at most as many cells as the header. */
          rows: MarkdownSegmentType[][];
          align: TextTableAlignType[];
      }
    | { kind: "fence"; info: string; segments: MarkdownSegmentType[] }
    | { kind: "indented"; segments: MarkdownSegmentType[] }
    | { kind: "html"; segments: MarkdownSegmentType[] };

/**
 * One block of a document. A heading and a paragraph hold their lines of
 * text, a table its cells, and code and HTML their lines as written.
 */
export type MarkdownBlockType = BlockPlaceType & BlockContentType;

/** A link definition of the document, placed by row and column. */
type PlacedDefinitionType = Omit<MarkdownDefinitionType, "start" | "end"> & {
    start: { row: number; column: number };
    end: { row: number; column: number };
};

/** What a walk over the blocks of a document finds. */
export type MarkdownBlocksType = {
    /** The blocks in document order. A paragraph may be left without lines. */
    blocks: MarkdownBlockType[];
    /** The link definitions, placed by row and column. */
    definitions: PlacedDefinitionType[];
    /** The lines of the document, with their tabs widened. */
    lines: string[];
};

/** An open quote or list item. */
type ContainerType =
    { kind: "quote" } | { kind: "item"; width: number; hasContent: boolean };

/** The open block that the next line may continue. */
type LeafType =
    | { kind: "paragraph"; block: MarkdownBlockType & { kind: "paragraph" } }
    | {
          kind: "fence";
          block: MarkdownBlockType & { kind: "fence" };
          marker: string;
          indent: number;
      }
    | { kind: "indented"; block: MarkdownBlockType & { kind: "indented" } }
    | {
          kind: "html";
          block: MarkdownBlockType & { kind: "html" };
          end: HtmlBlockEndType;
      }
    | {
          kind: "table";
          block: MarkdownBlockType & { kind: "table" };
          filled: number;
      };

type ReaderType = {
    found: MarkdownBlocksType;
    written: readonly string[];
    containers: ContainerType[];
    leaf: LeafType | undefined;
    isAfterBlank: boolean;
    isItemStart: boolean;
};

/** One line as it is read: its number, its text and how far it is read. */
type LineType = {
    row: number;
    text: string;
    /** Where the content of the open quotes and items starts. */
    position: number;
    /** How many of the open quotes and items the line continues. */
    matched: number;
};

/**
 * The blocks of a document as CommonMark and GitHub read them: paragraphs,
 * headings, tables, code and HTML, also in quotes and list items, and the
 * link definitions. YAML or TOML front matter at the start is left out.
 *
 * @example
 * readMarkdownBlocks("> # A").blocks[0]?.kind // "heading"
 */
export function readMarkdownBlocks(markdown: string): MarkdownBlocksType {
    const written = splitLines(markdown.replace(/^\uFEFF/, ""));
    if (written.at(-1) === "") written.pop();
    const lines = written.map(expandMarkdownTabs);
    const reader: ReaderType = {
        found: { blocks: [], definitions: [], lines },
        written,
        containers: [],
        leaf: undefined,
        isAfterBlank: false,
        isItemStart: false,
    };
    const start =
        findYamlFrontMatterEnd(lines) || findTomlFrontMatterEnd(lines);
    for (let row = start; row < lines.length; row += 1) {
        readLine(reader, row, lines[row]!);
    }
    closeLeaf(reader);

    return reader.found;
}

/** Adds one line to the open blocks, or starts the blocks it opens. */
function readLine(reader: ReaderType, row: number, text: string): void {
    const line = matchContainers(reader, row, text);
    const isAllMatched = line.matched === reader.containers.length;
    if (isAllMatched && continueLeaf(reader, line)) return;
    if (!isAllMatched && reader.leaf?.kind !== "paragraph") closeLeaf(reader);

    const depth = reader.containers.length;
    if (startBlock(reader, line)) return;

    const spaces = countSpaces(text, line.position);
    const column = line.position + spaces;
    const segment = { row, column, text: text.slice(column) };
    if (segment.text === "") {
        const isOpening = reader.containers.length > depth;
        closeContainers(reader, line.matched);
        closeLeaf(reader);
        if (!isOpening) reader.isAfterBlank = true;
    } else if (reader.leaf?.kind === "paragraph") {
        // A line without the marks of its quote or item still continues it.
        reader.leaf.block.segments.push(segment);
    } else {
        closeContainers(reader, line.matched);
        if (spaces >= 4) {
            const block = addBlock(reader, {
                kind: "indented",
                segments: [readSource(reader, row, line.position + 4)],
            });
            reader.leaf = { kind: "indented", block };
        } else {
            const block = addBlock(reader, {
                kind: "paragraph",
                segments: [segment],
            });
            reader.leaf = { kind: "paragraph", block };
        }
    }
}

/** How far a line continues the open quotes and list items. */
function matchContainers(
    reader: ReaderType,
    row: number,
    text: string,
): LineType {
    let position = 0;
    let matched = 0;
    // Where the next character that is not a space is.
    let next = countSpaces(text, 0);
    for (const container of reader.containers) {
        if (next < position) next = position + countSpaces(text, position);
        const spaces = next - position;
        const isBlank = next === text.length;
        if (container.kind === "quote") {
            if (spaces > 3 || text.charAt(next) !== ">") break;
            position = next + 1;
            if (text.charAt(position) === " ") position += 1;
        } else if (isBlank) {
            // An item that is still empty ends at an empty line.
            if (!container.hasContent) break;
            position = text.length;
        } else {
            if (spaces < container.width) break;
            position += container.width;
            container.hasContent = true;
        }
        matched += 1;
    }

    return { row, text, position, matched };
}

/**
 * Gives the line to the open code, HTML block or table, and returns whether
 * it took it.
 */
function continueLeaf(reader: ReaderType, line: LineType): boolean {
    const { leaf } = reader;
    if (leaf === undefined || leaf.kind === "paragraph") return false;
    const { row, text, position } = line;
    const spaces = countSpaces(text, position);
    const rest = text.slice(position + spaces);
    if (leaf.kind === "fence") {
        const close = spaces < 4 ? fenceExpression.exec(rest)?.[1] : undefined;
        if (close?.startsWith(leaf.marker) && rest.trim() === close) {
            reader.leaf = undefined;
        } else {
            const column = position + Math.min(spaces, leaf.indent);
            leaf.block.segments.push(readSource(reader, row, column));
        }

        return true;
    }
    if (leaf.kind === "indented" && (spaces >= 4 || rest === "")) {
        const column = position + Math.min(spaces, 4);
        leaf.block.segments.push(readSource(reader, row, column));

        return true;
    }
    if (leaf.kind === "html" && (rest !== "" || !leaf.end(rest))) {
        leaf.block.segments.push(readSource(reader, row, position));
        if (leaf.end(rest)) reader.leaf = undefined;

        return true;
    }
    if (leaf.kind === "table" && !isTableEnd(rest, spaces)) {
        const column = position + spaces;
        const cells = splitTableRow({ row, column, text: rest });
        const width = leaf.block.header.length;
        leaf.filled += Math.max(0, width - cells.length);
        if (leaf.filled <= maximumFilledCells) {
            leaf.block.rows.push(cells.slice(0, width));

            return true;
        }
    }
    closeLeaf(reader);

    return false;
}

/**
 * Opens the quotes and list items the line starts, and the heading, code,
 * HTML block or table after them. Returns whether the line is used up.
 */
function startBlock(reader: ReaderType, line: LineType): boolean {
    const { row, text } = line;
    for (;;) {
        const spaces = countSpaces(text, line.position);
        const column = line.position + spaces;
        if (spaces >= 4 || column === text.length) return false;
        const rest = text.slice(column);
        const { leaf } = reader;
        const isParagraph = leaf?.kind === "paragraph";
        const isInterrupting =
            isParagraph && line.matched === reader.containers.length;
        const canNest = reader.containers.length < maximumDepth;

        if (rest.startsWith(">") && canNest) {
            openContainer(reader, line, { kind: "quote" });
            line.position = column + 1;
            if (text.charAt(line.position) === " ") line.position += 1;
            continue;
        }
        const atx = atxExpression.exec(rest)?.[1];
        if (atx !== undefined) {
            closeContainers(reader, line.matched);
            closeLeaf(reader);
            addBlock(reader, {
                kind: "heading",
                level: atx.length,
                segments: [readHeadingText(row, column + atx.length, rest)],
            });

            return true;
        }
        const fence = fenceExpression.exec(rest)?.[1];
        if (fence !== undefined) {
            closeContainers(reader, line.matched);
            closeLeaf(reader);
            const info = rest.slice(fence.length).trim();
            const block = addBlock(reader, {
                kind: "fence",
                info,
                segments: [],
            });
            reader.leaf = {
                kind: "fence",
                block,
                marker: fence,
                indent: spaces,
            };

            return true;
        }
        const end = findHtmlEnd(rest, isParagraph);
        if (end !== undefined) {
            closeContainers(reader, line.matched);
            closeLeaf(reader);
            const block = addBlock(reader, {
                kind: "html",
                segments: [readSource(reader, row, line.position)],
            });
            if (!end(rest)) reader.leaf = { kind: "html", block, end };

            return true;
        }
        if (isInterrupting) {
            if (setextExpression.test(rest) && closeAsHeading(reader, rest)) {
                return true;
            }
            const header = leaf.block.segments.at(-1);
            if (header !== undefined && isTableStart(header.text, rest)) {
                openTable(reader, header, rest);

                return true;
            }
        }
        if (ruleExpression.test(rest)) {
            closeContainers(reader, line.matched);
            closeLeaf(reader);

            return true;
        }
        if (!canNest || !openItem(reader, line, isInterrupting)) return false;
    }
}

/** Opens the list item that the line starts, and returns whether it did. */
function openItem(
    reader: ReaderType,
    line: LineType,
    isInterrupting: boolean,
): boolean {
    const { text, position } = line;
    const spaces = countSpaces(text, position);
    const marker = itemExpression.exec(text.slice(position + spaces))?.[1];
    if (marker === undefined) return false;
    const after = position + spaces + marker.length;
    const gap = countSpaces(text, after);
    const isEmpty = after + gap === text.length;
    // In a paragraph, only an item with text that is a bullet or number 1
    // starts a list.
    const number = Number.parseInt(marker, 10);
    if (
        isInterrupting &&
        (isEmpty || (!Number.isNaN(number) && number !== 1))
    ) {
        return false;
    }
    const content = isEmpty || gap > 4 ? 1 : gap;
    openContainer(reader, line, {
        kind: "item",
        width: spaces + marker.length + content,
        hasContent: !isEmpty,
    });
    reader.isItemStart = true;
    line.position = Math.min(after + content, text.length);

    return true;
}

/** Closes what the line does not continue and opens `container`. */
function openContainer(
    reader: ReaderType,
    line: LineType,
    container: ContainerType,
): void {
    closeContainers(reader, line.matched);
    closeLeaf(reader);
    reader.containers.push(container);
    line.matched = reader.containers.length;
}

/** Closes the quotes and items after the first `count`. */
function closeContainers(reader: ReaderType, count: number): void {
    if (reader.containers.length <= count) return;
    closeLeaf(reader);
    reader.containers.length = count;
}

/** Ends the open block: a paragraph gives up its link definitions. */
function closeLeaf(reader: ReaderType): void {
    const { leaf } = reader;
    reader.leaf = undefined;
    if (leaf?.kind === "paragraph") takeDefinitions(reader, leaf.block);
    if (leaf?.kind !== "indented") return;
    const { segments } = leaf.block;
    while (segments.at(-1)?.text.trim() === "") segments.pop();
}

/** Moves the link definitions a paragraph starts with out of it. */
function takeDefinitions(
    reader: ReaderType,
    { segments }: { segments: MarkdownSegmentType[] },
): void {
    if (!segments[0]?.text.startsWith("[")) return;
    const lines = segments.map((segment) => segment.text);
    const state = createDefinitionScanState();
    let next = 0;
    while (lines[next]?.startsWith("[") === true) {
        const definition = readDefinition(lines, next, state);
        if (definition === undefined) break;
        const place = ({ line, column }: { line: number; column: number }) => ({
            row: segments[line]!.row,
            column: segments[line]!.column + column,
        });
        reader.found.definitions.push({
            ...definition,
            start: place(definition.start),
            end: place(definition.end),
        });
        next = definition.next;
    }
    segments.splice(0, next);
}

/** Adds a block at the place the reader is at. */
function addBlock<Content extends BlockContentType>(
    reader: ReaderType,
    content: Content,
): Content & BlockPlaceType {
    const block = {
        ...content,
        quoteDepth: reader.containers.filter(({ kind }) => kind === "quote")
            .length,
        isAfterBlank: reader.isAfterBlank,
        isItemStart: reader.isItemStart,
    };
    reader.isAfterBlank = false;
    reader.isItemStart = false;
    reader.found.blocks.push(block as unknown as MarkdownBlockType);

    return block;
}

/** The line from `column` on, with its tabs as written. */
function readSource(
    reader: ReaderType,
    row: number,
    column: number,
): MarkdownSegmentType {
    const source = reader.written[row]!;
    let index = 0;
    let width = 0;
    while (index < source.length && width < column) {
        width += source.charAt(index) === "\t" ? 4 - (width % 4) : 1;
        index += 1;
    }
    const spaces = " ".repeat(Math.max(0, width - column));

    return { row, column, text: spaces + source.slice(index) };
}

/** The number of spaces from `from`. */
function countSpaces(text: string, from: number): number {
    let end = from;
    while (text.charAt(end) === " ") end += 1;

    return end - from;
}

/**
 * The text of a `#` heading whose marks end at `column`, without the `#`
 * marks that close it.
 */
function readHeadingText(
    row: number,
    column: number,
    rest: string,
): MarkdownSegmentType {
    const content = rest.slice(rest.indexOf(" ") + 1 || rest.length);
    const text = content.trim();
    let end = text.length;
    while (text.charAt(end - 1) === "#") end -= 1;
    const isClosed = end === 0 || /\s/.test(text.charAt(end - 1));

    return {
        row,
        column: column + 1 + content.length - content.trimStart().length,
        text: isClosed ? text.slice(0, end).trimEnd() : text,
    };
}

/**
 * The test for the line that ends the HTML block that `text` starts, or
 * `undefined` when it starts none. A tag of any other name cannot end a
 * paragraph.
 */
function findHtmlEnd(
    text: string,
    isParagraphOpen: boolean,
): HtmlBlockEndType | undefined {
    if (!text.startsWith("<")) return undefined;
    const marker = htmlMarkers.find(([start]) => start.test(text));
    if (marker !== undefined) return marker[1];

    const isBlock =
        htmlBlockExpression.test(text) ||
        (!isParagraphOpen && htmlTagLineExpression.test(text));

    return isBlock ? (line) => line.trim() === "" : undefined;
}

/**
 * Turns the open paragraph into the heading that `underline` makes of it.
 * A paragraph of link definitions only has nothing to turn.
 */
function closeAsHeading(reader: ReaderType, underline: string): boolean {
    const { leaf } = reader;
    if (leaf?.kind !== "paragraph") return false;
    takeDefinitions(reader, leaf.block);
    if (leaf.block.segments.length === 0) return false;
    Object.assign(leaf.block, {
        kind: "heading",
        level: underline.startsWith("=") ? 1 : 2,
    });
    reader.leaf = undefined;

    return true;
}

/** Whether a header row and the line under it start a table. */
function isTableStart(header: string, delimiter: string): boolean {
    if (!/^[|:-][-|: \t]*$/.test(delimiter)) return false;
    if (!/[|:]/.test(delimiter) || !delimiter.includes("-")) return false;
    const blank = { row: 0, column: 0 };
    const cells = splitTableRow({ ...blank, text: delimiter });

    return (
        cells.every((cell) => delimiterCellExpression.test(cell.text)) &&
        cells.length === splitTableRow({ ...blank, text: header }).length
    );
}

/** Opens a table whose header is the last line of the open paragraph. */
function openTable(
    reader: ReaderType,
    header: MarkdownSegmentType,
    delimiter: string,
): void {
    const paragraph = reader.leaf!.block as MarkdownBlockType & {
        kind: "paragraph";
    };
    paragraph.segments.pop();
    if (paragraph.segments.length === 0) {
        reader.isAfterBlank = paragraph.isAfterBlank;
        reader.isItemStart = paragraph.isItemStart;
    }
    closeLeaf(reader);
    const align = splitTableRow({ row: 0, column: 0, text: delimiter }).map(
        ({ text }) => readAlign(text),
    );
    const block = addBlock(reader, {
        kind: "table",
        header: splitTableRow(header),
        rows: [],
        align,
    });
    reader.leaf = { kind: "table", block, filled: 0 };
}

/** The cells of a table row, as written, each with its column. */
function splitTableRow({
    row,
    column,
    text,
}: MarkdownSegmentType): MarkdownSegmentType[] {
    const line = text.trim().replace(/^\||(?<!\\)\|$/g, "");
    let start = column + text.length - text.trimStart().length;
    if (text.trimStart().startsWith("|")) start += 1;

    return line.split(/(?<!\\)\|/).map((cell) => {
        const indent = cell.length - cell.trimStart().length;
        const segment = { row, column: start + indent, text: cell.trim() };
        start += cell.length + 1;

        return segment;
    });
}

/** The alignment a cell of the delimiter row asks for. */
function readAlign(cell: string): TextTableAlignType {
    if (!cell.endsWith(":")) return "left";

    return cell.startsWith(":") ? "center" : "right";
}

/** Whether a line cannot be a row of the table above it. */
function isTableEnd(rest: string, spaces: number): boolean {
    return (
        rest === "" ||
        spaces >= 4 ||
        rest.startsWith(">") ||
        atxExpression.test(rest) ||
        fenceExpression.test(rest) ||
        itemExpression.test(rest) ||
        ruleExpression.test(rest) ||
        findHtmlEnd(rest, true) !== undefined
    );
}
