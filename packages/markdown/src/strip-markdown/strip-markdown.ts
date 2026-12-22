import {
    definitionExpression,
    findTomlFrontMatterEnd,
    findYamlFrontMatterEnd,
    ruleExpression,
} from "../utils/markdown-block.util.js";
import {
    normalizeLabel,
    stripInlineMarkdown,
} from "./strip-inline-markdown.js";

const fenceExpression = /^([ \t]*)(`{3,}|~{3,})([^\n]*)$/;
const setextExpression = /^\s{0,3}(?:=+|-+)\s*$/;

/** A quote, list, task, heading or footnote marker at the start of a line. */
const blockMarkerExpression =
    /^\s*(?:>|[-*+](?=\s|$)|\d{1,9}[.)](?=\s|$)|#{1,6}(?=\s|$)|\[\^[^\]\s]+\]:)[ \t]*(?:\[[ xX]\](?=\s))?/;

/**
 * Returns the plain text of a Markdown document, for a preview or a search
 * index.
 *
 * Headings, emphasis, strikethrough, links, images, code, quotes, lists, task
 * boxes, tables and rules lose their markers. A link keeps its label, an
 * image its alternative text and code its content. The cells of a table row
 * are joined with a space. Emphasis follows the CommonMark rules, so
 * `snake_case` and `2 * 3 * 4` stay. A link definition is removed. HTML tags
 * and entities stay, and code that is only indented is read as text. YAML or
 * TOML front matter at the start is left out, as {@link splitFrontMatter}
 * reads it. Blank lines between blocks become one. Nothing throws and no input is mutated.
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
    const written = text.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
    const frontMatterEnd =
        findYamlFrontMatterEnd(written) || findTomlFrontMatterEnd(written);
    const lines = written.slice(frontMatterEnd);
    const references = readReferences(lines);
    const blocks: string[] = [];
    let paragraph: string[] = [];
    const endParagraph = (): void => {
        if (paragraph.length === 0) return;
        blocks.push(stripInlineMarkdown(paragraph.join("\n"), references));
        paragraph = [];
    };

    let index = 0;
    while (index < lines.length) {
        const line = lines[index]!;
        const next = lines[index + 1] ?? "";
        const fence = readFence(line);
        if (fence !== undefined) {
            endParagraph();
            const end = findFenceEnd(lines, index + 1, fence.marker);
            for (const code of lines.slice(index + 1, end)) {
                blocks.push(removeIndent(code, fence.indent));
            }
            index = end + 1;
            continue;
        }
        if (line.includes("|") && isTableRule(next)) {
            endParagraph();
            blocks.push(stripTableRow(line, references));
            index += 2;
            while (lines[index]?.includes("|") === true) {
                blocks.push(stripTableRow(lines[index]!, references));
                index += 1;
            }
            continue;
        }

        index += 1;
        const isUnderline = paragraph.length > 0 && setextExpression.test(line);
        if (isUnderline || ruleExpression.test(line)) {
            endParagraph();
            continue;
        }
        if (definitionExpression.test(line) && paragraph.length === 0) continue;

        const content = stripBlockMarkers(line);
        if (content !== line || content.trim() === "") endParagraph();
        if (content.trim() === "") blocks.push("");
        else paragraph.push(content.trim());
        if (/^\s*#{1,6}\s/.test(line)) endParagraph();
    }
    endParagraph();

    return blocks
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

/** The labels of the link definitions in `lines`. */
function readReferences(lines: string[]): Set<string> {
    const references = new Set<string>();
    for (const line of lines) {
        const label = definitionExpression.exec(line)?.[1];
        if (label !== undefined) references.add(normalizeLabel(label));
    }

    return references;
}

/** Reads the start of a code block, or `undefined` for another line. */
function readFence(
    line: string,
): { indent: number; marker: string } | undefined {
    const match = fenceExpression.exec(line);
    if (match === null) return undefined;
    const marker = match[2]!;
    if (marker.startsWith("`") && match[3]!.includes("`")) return undefined;

    return { indent: match[1]!.length, marker };
}

/** Index of the line that closes a code block, or the number of lines. */
function findFenceEnd(lines: string[], from: number, marker: string): number {
    for (let index = from; index < lines.length; index += 1) {
        const line = lines[index]!.trim();
        const isFence =
            line.startsWith(marker) &&
            line === marker.charAt(0).repeat(line.length);
        if (isFence) return index;
    }

    return lines.length;
}

/** Removes at most `size` spaces from the start of `line`. */
function removeIndent(line: string, size: number): string {
    let start = 0;
    while (start < size && /[ \t]/.test(line.charAt(start))) start += 1;

    return line.slice(start);
}

/** Whether `line` is the rule under the head of a table. */
function isTableRule(line: string): boolean {
    if (!line.includes("-")) return false;

    return line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .every((cell) => /^:?-+:?$/.test(cell.trim()));
}

/** The cells of a table row, joined with a space. */
function stripTableRow(line: string, references: Set<string>): string {
    return line
        .trim()
        .replace(/^\||(?<!\\)\|$/g, "")
        .split(/(?<!\\)\|/)
        .map((cell) =>
            stripInlineMarkdown(cell.trim().replaceAll("\\|", "|"), references),
        )
        .filter((cell) => cell !== "")
        .join(" ");
}

/** Removes the block markers and the closing `#` of a heading from `line`. */
function stripBlockMarkers(line: string): string {
    let content = line;
    let marker = blockMarkerExpression.exec(content)?.[0];
    while (marker !== undefined) {
        content = content.slice(marker.length);
        if (marker.includes("#")) return content.replace(/(?:^|\s)#+\s*$/, "");
        marker = blockMarkerExpression.exec(content)?.[0];
    }

    return content;
}
