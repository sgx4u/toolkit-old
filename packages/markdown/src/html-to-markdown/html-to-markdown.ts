import {
    parseHtml,
    type HtmlElementNodeType,
    type HtmlNodeType,
} from "@sgx4u/html-toolkit";
import type { TextTableAlignType } from "@sgx4u/string-toolkit";
import { formatCodeBlock } from "../format-code-block/format-code-block.js";
import type { HtmlToMarkdownArgumentsType } from "./html-to-markdown.type.js";
import type { RenderContextType } from "./render-context.js";
import { blockElements, readText, renderInline } from "./render-inline.js";

type TableCellType = {
    text: string;
    align: TextTableAlignType | undefined;
};

/** Elements that hold nothing to read. */
const unreadableElements =
    "script style noscript template title svg math iframe object embed canvas".split(
        " ",
    );

/** Lists and quotes nested deeper than this are not indented further. */
const maximumNesting = 20;

/** The most columns a table cell can span. */
const maximumSpan = 100;

/**
 * Converts HTML to Markdown.
 *
 * The call takes the HTML or one arguments object. Headings, paragraphs,
 * emphasis, strikethrough, code, fenced code with its language, links,
 * images, ordered, unordered and task lists, quotes, tables, `hr` and `br`
 * are written as GitHub reads them; any other element gives its content.
 * A code block takes its language from a `language-` or `lang-` class, or
 * from the `highlight-source-` class GitHub puts around it. A `br` in a
 * table cell is written as `<br>`, and the columns a `colspan` or `rowspan`
 * takes up are left as empty cells. A table has at most 100 columns. Bold, italic and strikethrough keep
 * punctuation at their edge outside when a letter follows on the other side,
 * since Markdown cannot write them otherwise.
 * The content of `script`, `style`, `noscript`, `template`, `title`, `svg`,
 * `math`, `iframe`, `object`, `embed` and `canvas` is left out, as are
 * comments. Text is escaped only where it would read as Markdown. A
 * `javascript:`, `vbscript:` or `data:` link keeps its text only, and such an
 * image its alternative text. This is a conversion, not a safety filter for
 * the page the Markdown ends up in. Empty input gives `""`. Nothing throws
 * and no input is mutated.
 *
 * @example
 * htmlToMarkdown("<h1>Hi</h1><p>A <b>bold</b> move.</p>") // "# Hi\n\nA **bold** move."
 * htmlToMarkdown("<ul><li>One<ul><li>Two</li></ul></li></ul>") // "- One\n  - Two"
 * htmlToMarkdown({ html: '<a href="/docs">Docs</a>', baseUrl: "https://example.com" }) // "[Docs](https://example.com/docs)"
 * @see {@link stripMarkdown} Returns the plain text of Markdown.
 * @see {@link formatMarkdownTable} Writes rows as a table.
 * @see {@link formatCodeBlock} Writes code as a fenced block.
 */
export function htmlToMarkdown(
    input: string | HtmlToMarkdownArgumentsType,
): string {
    const {
        html,
        baseUrl,
        includeImages = true,
        ignoreTags = [],
    } = typeof input === "string" ? { html: input } : input;
    const context: RenderContextType = {
        baseUrl,
        includeImages,
        ignoredTags: new Set([
            ...unreadableElements,
            ...ignoreTags.map((tag) => tag.toLowerCase()),
        ]),
        nesting: 0,
        holdsBlock: new Map(),
    };

    return renderBlocks(parseHtml(html), context).join("\n\n");
}

/** Writes nodes as blocks. Text and inline elements in a row are one block. */
function renderBlocks(
    nodes: HtmlNodeType[],
    context: RenderContextType,
): string[] {
    const blocks: string[] = [];
    let run: HtmlNodeType[] = [];
    const endRun = (): void => {
        append(blocks, formatParagraphs(renderInline(run, context)));
        run = [];
    };
    for (const node of nodes) {
        if (node.type !== "element" || !isBlock(node, context)) {
            run.push(node);
            continue;
        }
        endRun();
        if (!context.ignoredTags.has(node.name)) {
            append(blocks, renderBlock(node, context));
        }
    }
    endRun();

    return blocks;
}

/** Adds `items` to `list`. A spread overflows the stack on a long list. */
function append(list: string[], items: readonly string[]): void {
    for (const item of items) list.push(item);
}

/** Whether an element is a block or wraps one. A link stays in its line. */
function isBlock(node: HtmlNodeType, context: RenderContextType): boolean {
    if (node.type !== "element") return false;
    if (blockElements.has(node.name)) return true;
    if (node.name === "a") return false;
    let holds = context.holdsBlock.get(node);
    if (holds === undefined) {
        holds = node.children.some((child) => isBlock(child, context));
        context.holdsBlock.set(node, holds);
    }

    return holds;
}

/**
 * Turns inline Markdown into paragraphs: one `br` is a hard break and two end
 * the paragraph.
 */
function formatParagraphs(text: string): string[] {
    const paragraphs: string[][] = [[]];
    for (const line of text.split("\n")) {
        const clean = line.replaceAll(/ {2,}/g, " ").trim();
        if (clean === "") paragraphs.push([]);
        else paragraphs.at(-1)!.push(escapeLineStart(clean));
    }

    return paragraphs
        .filter((lines) => lines.length > 0)
        .map((lines) => lines.join("\\\n"));
}

/** Escapes a line that would read as a heading, quote, list or rule. */
function escapeLineStart(line: string): string {
    return /^(#{1,6}( |$)|>|[-+]( |$)|-{3,}$|=+$)/.test(line)
        ? `\\${line}`
        : line.replace(/^(\d{1,9})([.)])(?= |$)/, "$1\\$2");
}

/** Writes one block element. */
function renderBlock(
    element: HtmlElementNodeType,
    context: RenderContextType,
): string[] {
    const { name, children } = element;
    if (/^h[1-6]$/.test(name)) {
        const text = renderLine(children, context);
        if (text === "") return [];
        // A last `#` would be read as the closing mark of the heading.
        const safe = text.endsWith("#") ? `${text.slice(0, -1)}\\#` : text;
        return [`${"#".repeat(Number(name[1]))} ${safe}`];
    }
    if (name === "hr") return ["---"];
    if (name === "pre") return renderCodeBlock(element, context);
    if (name === "blockquote") return renderQuote(element, context);
    if (name === "ul" || name === "ol" || name === "menu") {
        return renderList(element, context);
    }
    if (name === "table") return renderTable(element, context);

    const language = /(?:^|\s)highlight-(?:source|text)-([a-z0-9+#]+)/.exec(
        element.attributes.class ?? "",
    )?.[1];
    if (language === undefined) return renderBlocks(children, context);

    return renderBlocks(children, { ...context, codeLanguage: language });
}

/** Inline content on one line. */
function renderLine(nodes: HtmlNodeType[], context: RenderContextType): string {
    return renderInline(nodes, context)
        .replaceAll("\n", " ")
        .replaceAll(/ {2,}/g, " ")
        .trim();
}

/** Writes `pre` as a fenced code block, with the language of its class. */
function renderCodeBlock(
    element: HtmlElementNodeType,
    context: RenderContextType,
): string[] {
    const code = readText(element.children, context).replace(/\n$/, "");
    if (code.trim() === "") return [];
    const child = element.children.find(
        (node) => node.type === "element" && node.name === "code",
    ) as HtmlElementNodeType | undefined;
    const classes = `${element.attributes.class ?? ""} ${child?.attributes.class ?? ""}`;
    const language =
        /(?:^|\s)(?:language|lang)-([\w+#.-]+)/.exec(classes)?.[1] ??
        context.codeLanguage;

    return [formatCodeBlock({ code, language: language ?? "" })];
}

/** Writes a quote with `>` in front of each line. */
function renderQuote(
    element: HtmlElementNodeType,
    context: RenderContextType,
): string[] {
    context.nesting += 1;
    const inside = renderBlocks(element.children, context).join("\n\n");
    context.nesting -= 1;
    if (inside === "" || context.nesting >= maximumNesting) {
        return inside === "" ? [] : [inside];
    }

    return [
        inside
            .split("\n")
            .map((line) => (line === "" ? ">" : `> ${line}`))
            .join("\n"),
    ];
}

/** Writes a list. Content outside an `li` joins the item before it. */
function renderList(
    element: HtmlElementNodeType,
    context: RenderContextType,
): string[] {
    const start = Number(element.attributes.start ?? 1);
    let number =
        Number.isInteger(start) && start >= 0 && start < 1e9 ? start : 1;
    const items: string[] = [];
    let marker = "- ";
    context.nesting += 1;
    for (const node of element.children) {
        if (node.type !== "element") {
            const text = renderLine([node], context);
            if (text !== "") items.push(`${marker}${text}`);
            continue;
        }
        if (context.ignoredTags.has(node.name)) continue;
        if (node.name !== "li") {
            const inside = renderBlock(node, context).join("\n");
            if (inside !== "")
                items.push(indent(inside, marker.length, context));
            continue;
        }
        marker = element.name === "ol" ? `${number}. ` : "- ";
        number += 1;
        items.push(renderItem(node, marker, context));
    }
    context.nesting -= 1;

    return items.length === 0 ? [] : [items.join("\n")];
}

/** Writes one list item, with its task box. */
function renderItem(
    element: HtmlElementNodeType,
    marker: string,
    context: RenderContextType,
): string {
    let body = "";
    for (const block of renderBlocks(element.children, context)) {
        // A nested list follows its text without an empty line.
        // Only a list that starts at 1 can follow a line without one.
        const gap = /^(- |1\. )/.test(block) ? "\n" : "\n\n";
        body += body === "" ? block : `${gap}${block}`;
    }
    const box = findCheckbox(element);
    if (box !== undefined) {
        const tick = box.attributes.checked === undefined ? " " : "x";
        body = `[${tick}] ${body}`;
    }

    return `${marker}${indent(body, marker.length, context).trimStart()}`;
}

/** The checkbox that starts an item, also inside its `p` or `label`. */
function findCheckbox(
    element: HtmlElementNodeType,
): HtmlElementNodeType | undefined {
    const first = element.children.find(
        (node) => node.type !== "text" || node.text.trim() !== "",
    );
    if (first?.type !== "element") return undefined;
    if (first.name === "p" || first.name === "label") {
        return findCheckbox(first);
    }

    return first.name === "input" && first.attributes.type === "checkbox"
        ? first
        : undefined;
}

/** Indents every line that is not empty. */
function indent(
    text: string,
    width: number,
    context: RenderContextType,
): string {
    if (context.nesting > maximumNesting) return text;

    return text
        .split("\n")
        .map((line) => (line === "" ? "" : `${" ".repeat(width)}${line}`))
        .join("\n");
}

/** Writes a table. The first row is the header, as GitHub needs one. */
function renderTable(
    element: HtmlElementNodeType,
    context: RenderContextType,
): string[] {
    const rows: HtmlElementNodeType[] = [];
    const captions: string[] = [];
    collectRows(element, context, rows, captions);
    // For each column, how many more rows a cell above it reaches into.
    const spanned: number[] = [];
    const cells = rows.map((row) => readCells(row, context, spanned));
    if (cells.every((row) => row.every((cell) => cell.text === ""))) {
        return captions;
    }

    const header = cells[0]!;
    let width = 0;
    for (const row of cells) width = Math.max(width, row.length);
    width = Math.min(width, maximumSpan);
    const lines = [
        formatRow(
            Array.from({ length: width }, (_, i) => header[i]?.text ?? ""),
        ),
        formatRow(
            Array.from({ length: width }, (_, i) =>
                formatAlign(header[i]?.align),
            ),
        ),
        ...cells.slice(1).map((row) => formatRow(row.map((cell) => cell.text))),
    ];

    return [...captions, lines.join("\n")];
}

/** Finds the rows of a table, without those of a table inside a cell. */
function collectRows(
    element: HtmlElementNodeType,
    context: RenderContextType,
    rows: HtmlElementNodeType[],
    captions: string[],
): void {
    for (const node of element.children) {
        if (node.type !== "element" || context.ignoredTags.has(node.name)) {
            continue;
        }
        if (node.name === "tr") rows.push(node);
        else if (node.name === "caption") {
            append(captions, renderBlocks(node.children, context));
        } else collectRows(node, context, rows, captions);
    }
}

/**
 * The cells of a row as one line each, with an empty cell for each column
 * that a `colspan`, or a `rowspan` from a row above, takes up. `spanned` is
 * changed for the next row.
 */
function readCells(
    row: HtmlElementNodeType,
    context: RenderContextType,
    spanned: number[],
): TableCellType[] {
    const cells: TableCellType[] = [];
    const skipSpanned = (): void => {
        while ((spanned[cells.length] ?? 0) > 0) {
            spanned[cells.length]! -= 1;
            cells.push({ text: "", align: undefined });
        }
    };
    for (const node of row.children) {
        if (node.type !== "element") continue;
        if (node.name !== "td" && node.name !== "th") continue;
        skipSpanned();
        const columns = Number(node.attributes.colspan ?? 1);
        const below = Number(node.attributes.rowspan ?? 1) - 1;
        const first = cells.length;
        cells.push({
            text: renderCell(node.children, context),
            align: readAlign(node),
        });
        for (let i = 1; i < Math.min(columns, maximumSpan); i += 1) {
            cells.push({ text: "", align: undefined });
        }
        if (below > 0 && first < maximumSpan) {
            for (let column = first; column < cells.length; column += 1) {
                spanned[column] = below;
            }
        }
    }
    // Columns after the last cell that are still taken up.
    for (let column = cells.length; column < spanned.length; column += 1) {
        if ((spanned[column] ?? 0) === 0) continue;
        while (cells.length < column) {
            cells.push({ text: "", align: undefined });
        }
        skipSpanned();
    }

    return cells;
}

/** Inline content of a cell, with `<br>` for each line break. */
function renderCell(nodes: HtmlNodeType[], context: RenderContextType): string {
    return renderInline(nodes, context)
        .replaceAll(/ {2,}/g, " ")
        .trim()
        .replaceAll(/ ?\n ?/g, "<br>")
        .replaceAll("|", "\\|");
}

/** The alignment a cell asks for. */
function readAlign(cell: HtmlElementNodeType): TextTableAlignType | undefined {
    const value = /text-align:\s*([a-z]+)/i.exec(cell.attributes.style ?? "");

    const align = (value?.[1] ?? cell.attributes.align)?.toLowerCase();

    return align === "left" || align === "center" || align === "right"
        ? align
        : undefined;
}

/** The divider under the header for one column. */
function formatAlign(align: TextTableAlignType | undefined): string {
    if (align === "center") return ":-:";
    if (align === "right") return "--:";

    return align === "left" ? ":--" : "---";
}

/** One table line. */
function formatRow(cells: string[]): string {
    return `| ${cells.join(" | ")} |`;
}
