import { normalizeLinkLabel } from "../utils/link-label.util.js";
import {
    readMarkdownBlocks,
    type MarkdownBlockType,
} from "../utils/markdown-blocks.util.js";
import { stripInlineMarkdown } from "./strip-inline-markdown.js";

/** The box of a GitHub task, at the start of a list item. */
const taskBoxExpression = /^\[[ xX]\](?:[ \t]+|$)/;

/** The marker that starts a footnote of GitHub. */
const footnoteExpression = /^\[\^[^\]\s]+\]:[ \t]*/;

/**
 * Returns the plain text of a Markdown document, for a preview or a search
 * index.
 *
 * Headings, emphasis, strikethrough, links, images, code, quotes, lists, task
 * boxes, tables and rules lose their markers. A link keeps its label, an
 * image its alternative text and code its content. The cells of a table row
 * are joined with a space. Emphasis follows the CommonMark rules, so
 * `snake_case` and `2 * 3 * 4` stay. The blocks are those CommonMark reads, so
 * code in a quote or a list, fenced or indented, keeps its content. A link
 * definition is removed. HTML tags and entities stay, and an HTML block stays
 * as written. YAML or TOML front matter at the start is left out, as
 * {@link splitFrontMatter} reads it. Blank lines between blocks become one.
 * Nothing throws and no input is mutated.
 *
 * @example
 * stripMarkdown("# Hello **world**") // "Hello world"
 * stripMarkdown("- [x] Read [the *guide*](https://example.com)") // "Read the guide"
 * stripMarkdown("snake_case and 2 * 3 * 4") // "snake_case and 2 * 3 * 4"
 * @see {@link escapeMarkdown} Escapes Markdown punctuation.
 * @see {@link extractCodeBlocks} Returns the fenced code blocks of Markdown.
 * @see {@link extractHeadings} Returns the ATX and setext headings of Markdown.
 * @see {@link splitFrontMatter} Separates Markdown front matter from the body.
 * @see {@link extractMarkdownTables} Returns the cells of each table.
 * @see {@link closePartialMarkdown} Closes what a cut-off reply leaves open.
 */
export function stripMarkdown(text: string): string {
    const { blocks, definitions } = readMarkdownBlocks(text);
    const references = new Set(
        definitions.map(({ label }) => normalizeLinkLabel(label)),
    );
    const parts: string[] = [];
    for (const block of blocks) {
        if (block.isAfterBlank) parts.push("");
        for (const part of stripBlock(block, references)) parts.push(part);
    }

    return parts
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

/** The plain lines of one block. */
function stripBlock(
    block: MarkdownBlockType,
    references: ReadonlySet<string>,
): string[] {
    if (block.kind === "table") {
        return [block.header, ...block.rows].map((row) =>
            row
                .map((cell) =>
                    stripInlineMarkdown(
                        cell.text.replaceAll("\\|", "|"),
                        references,
                    ),
                )
                .filter((cell) => cell !== "")
                .join(" "),
        );
    }
    if (block.kind !== "paragraph" && block.kind !== "heading") {
        return block.segments.map((segment) => segment.text);
    }

    const lines = block.segments.map((segment) => segment.text.trim());
    if (block.isItemStart && lines.length > 0) {
        lines[0] = lines[0]!.replace(taskBoxExpression, "");
    }

    return splitFootnotes(lines).map((part) =>
        stripInlineMarkdown(part, references),
    );
}

/** The lines joined, cut before each footnote and without its marker. */
function splitFootnotes(lines: readonly string[]): string[] {
    const parts: string[][] = [];
    for (const line of lines) {
        const content = line.replace(footnoteExpression, "");
        if (parts.length === 0 || content !== line) parts.push([content]);
        else parts.at(-1)!.push(content);
    }

    return parts.map((part) => part.join("\n"));
}
