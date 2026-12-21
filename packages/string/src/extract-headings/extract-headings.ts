import { uniqueGithubAnchor } from "../utils/github-slug.util.js";
import { splitLineTexts } from "../utils/lines.util.js";
import {
    definitionExpression,
    ruleExpression,
} from "../utils/markdown-block.util.js";
import {
    normalizeLabel,
    stripInlineMarkdown,
} from "../strip-markdown/strip-inline-markdown.js";
import { unescapeHtmlEntities } from "../unescape-html-entities/unescape-html-entities.js";
import type { MarkdownHeadingType } from "./extract-headings.type.js";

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
 * Returns the headings of a Markdown document, for a table of contents.
 *
 * Each heading is `{ level, text, anchor }`. Both forms of CommonMark are
 * read: `#` marks, and a line of `=` or `-` under the text. A heading inside
 * a quote or a list counts too. Code, HTML blocks and comments, and YAML
 * front matter at the start are skipped. `text` is what a reader sees: inline
 * markup is removed by the rules of {@link stripMarkdown}, and so are HTML
 * tags outside code, and `&amp;` becomes `&`. `anchor` is the one GitHub
 * makes: lower case, punctuation and images removed, spaces to `-`, and `-1`,
 * `-2` and so on for a repeated one. Quotes and lists nested more than 50
 * deep are read as text. Empty text returns `[]`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * extractHeadings("# Hello **world**")
 * // [{ level: 1, text: "Hello world", anchor: "hello-world" }]
 * extractHeadings("Title\n=====")
 * // [{ level: 1, text: "Title", anchor: "title" }]
 * extractHeadings("## Q&amp;A <sup>new</sup>")
 * // [{ level: 2, text: "Q&A new", anchor: "qa-new" }]
 * extractHeadings("```\n# not a heading\n```") // []
 * @see {@link stripMarkdown} Returns the plain text of a Markdown document.
 * @see {@link extractCodeBlocks} Returns the fenced code blocks of Markdown.
 * @see {@link slugify} Builds a slug from letters and digits.
 */
export function extractHeadings(markdown: string): MarkdownHeadingType[] {
    const lines = splitLineTexts(markdown.replace(/^\uFEFF/, "")).map(
        expandTabs,
    );
    const references = new Set<string>();
    const found: FoundHeadingType[] = [];
    readBlocks({
        lines: lines.slice(findFrontMatterEnd(lines)),
        depth: 0,
        found,
        references,
    });

    const occurrences = new Map<string, number>();
    return found.map(({ level, source }) => {
        const text = stripInlineMarkdown(source, references, {
            decodeReference: unescapeHtmlEntities,
        });
        // GitHub reads no text from an image and keeps every space.
        const anchorText = stripInlineMarkdown(source, references, {
            decodeReference: unescapeHtmlEntities,
            dropImages: true,
        });

        return {
            level,
            text: text.replace(/\s+/g, " ").trim(),
            anchor: uniqueGithubAnchor(anchorText, occurrences),
        };
    });
}

/** A heading with its inline markup. */
type FoundHeadingType = { level: number; source: string };

/**
 * Writes each tab before or between the block markers of a line as the spaces
 * up to the next multiple of four. A tab in the text stays.
 */
function expandTabs(line: string): string {
    if (!line.includes("\t")) return line;
    const markers = /^[\s>*+\-\d.)#=]*/.exec(line)![0];
    let result = "";
    for (const part of markers.split(/(\t)/)) {
        result += part === "\t" ? " ".repeat(4 - (result.length % 4)) : part;
    }

    return result + line.slice(markers.length);
}

/**
 * Index of the first line after YAML front matter, or `0` without it. It
 * starts with a `key:`, after blank lines or after comments. Both together are
 * read as a rule and a heading, which is how a slide deck starts.
 */
function findFrontMatterEnd(lines: readonly string[]): number {
    if (lines[0]?.trimEnd() !== "---") return 0;
    let first = 1;
    const skipped = lines[1]?.trim() === "" ? /^\s*$/ : /^\s*#/;
    while (first < lines.length && skipped.test(lines[first]!)) first += 1;
    if (!/^[^\s#:][^:]*:(?:\s|$)/.test(lines[first] ?? "")) return 0;
    const end = lines.findIndex(
        (line, index) => index > 0 && line.trimEnd() === "---",
    );

    return end + 1;
}

/**
 * Adds the headings of `lines` to `found` and the labels of their link
 * definitions to `references`, going into quotes and list items.
 * Returns whether the last line leaves a paragraph open, which an unmarked
 * line after the quote or the item would continue.
 */
function readBlocks({
    lines,
    depth,
    found,
    references,
}: {
    lines: readonly string[];
    depth: number;
    found: FoundHeadingType[];
    references: Set<string>;
}): boolean {
    let paragraph: string[] = [];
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
            found.push({ level, source: paragraph.join("\n") });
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
            found.push({ level: atx[1]!.length, source });
        } else if (fence !== undefined) {
            index = findFenceEnd(lines, index, fence);
        } else if (htmlEnd !== undefined) {
            index = findHtmlBlockEnd(lines, index - 1, htmlEnd);
        } else if (container !== undefined) {
            index += container.length - 1;
            isInnerOpen = readBlocks({
                lines: container,
                depth: depth + 1,
                found,
                references,
            });
            paragraph = [];
            continue;
        } else if (!ruleExpression.test(line) || isIndented) {
            const label = isOpen
                ? undefined
                : definitionExpression.exec(line)?.[1];
            if (label !== undefined) references.add(normalizeLabel(label));
            else if (!isInnerOpen) paragraph.push(text);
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
