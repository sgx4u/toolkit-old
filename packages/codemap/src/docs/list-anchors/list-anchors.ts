import { maskCode, maskComments } from "../../utils/mask-code.util.js";

/**
 * Lists what `#…` can point to in a Markdown page: every `id` and `name`
 * written in HTML, and the anchor GitHub gives each heading. A heading is a
 * line of `#` marks, or text with a line of `=` or `-` under it, also in a
 * quote or a list item.
 */
export function listAnchors(text: string): Set<string> {
    const masked = maskComments(maskCode(text));
    const anchors = new Set(
        [
            ...masked.matchAll(
                /<[a-z][^<>]*?\b(?:id|name)=["']([^"']+)["']/giu,
            ),
        ].map(([, id]) => id as string),
    );

    const counts = new Map<string, number>();
    for (const heading of readHeadings(text, masked)) {
        const slug = toSlug(heading);
        const count = counts.get(slug) ?? 0;
        counts.set(slug, count + 1);
        anchors.add(count === 0 ? slug : `${slug}-${count}`);
    }

    return anchors;
}

const QUOTE_MARKS = /^(?: {0,3}>[ \t]?)*/u;
const ITEM_MARK = /^ {0,3}(?:[-*+]|\d{1,9}[.)])[ \t]+/u;
const ATX_HEADING = /^ {0,3}#{1,6}[ \t]/u;
const SETEXT_LINE = /^ {0,3}(?:=+|-+)[ \t]*$/u;
const THEMATIC_BREAK = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/u;

/**
 * The text of each heading, in order. The masked page says which lines are
 * headings, and the written one has the code spans they hold.
 */
function readHeadings(text: string, masked: string): string[] {
    const lines = text.split("\n");
    const headings: string[] = [];
    let paragraph: string[] = [];
    let quoteDepth = 0;
    // The column where the text of the open list item starts.
    let indent = 0;
    const bodyStart = countFrontMatterLines(lines);
    for (const [index, maskedLine] of masked.split("\n").entries()) {
        if (index < bodyStart) {
            continue;
        }
        const quote = (QUOTE_MARKS.exec(maskedLine) as RegExpExecArray)[0];
        const depth = quote.split(">").length - 1;
        if (depth !== quoteDepth) {
            quoteDepth = depth;
            paragraph = [];
            indent = 0;
        }

        let start = quote.length;
        let line = maskedLine.slice(start);
        const isInItem = indent > 0 && line.startsWith(" ".repeat(indent));
        if (isInItem) {
            start += indent;
            line = line.slice(indent);
        }

        // Under the text of an item, but left of it, `---` is only a rule.
        const isUnderline =
            SETEXT_LINE.test(line) && (isInItem || indent === 0);
        if (isUnderline && paragraph.length > 0) {
            headings.push(paragraph.join("\n"));
            paragraph = [];
            continue;
        }

        const item = THEMATIC_BREAK.test(line) ? null : ITEM_MARK.exec(line);
        if (item !== null) {
            indent = (isInItem ? indent : 0) + item[0].length;
            start += item[0].length;
            line = line.slice(item[0].length);
            paragraph = [];
        }

        const raw = (lines[index] as string).slice(start);
        const written = raw.trim();
        // A code span alone on its line is masked to spaces, and is text.
        const isText = line.trim() !== "" || /^`(?!``)/u.test(written);
        if (ATX_HEADING.test(line)) {
            headings.push(written);
            paragraph = [];
        } else if (
            !isText ||
            THEMATIC_BREAK.test(line) ||
            /^<.*>$/u.test(written) ||
            written.startsWith("|")
        ) {
            paragraph = [];
        } else if (paragraph.length > 0 || !/^ {4}/u.test(raw)) {
            paragraph.push(written);
            if (!isInItem && item === null) {
                indent = 0;
            }
        }
    }

    return headings;
}

/**
 * The number of lines of the YAML front matter a page starts with, which
 * GitHub shows as a table, so its closing `---` underlines no heading.
 */
function countFrontMatterLines(lines: readonly string[]): number {
    if (lines[0]?.trimEnd() !== "---") {
        return 0;
    }
    return (
        lines.findIndex((line, at) => at > 0 && line.trimEnd() === "---") + 1
    );
}

const ENTITIES: Readonly<Record<string, string>> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
};

/**
 * A code span, a link or image with its text, an HTML entity, text between
 * `_` marks that make it emphasis, or an HTML tag, whichever starts first. A
 * `_` inside a word, as in `a_b`, marks nothing.
 */
const INLINE =
    /((?<!`)(`+)(?!`).+?(?<!`)\2(?!`))|!?\[((?:`[^`]*`|[^\]`])*)\]\([^)]*\)|(&(?:amp|lt|gt|quot|#39);)|(?<![\p{L}\p{N}_])(_+)(?![\s_])((?:`[^`]*`|[^`])+?)(?<![\s_])\5(?![\p{L}\p{N}_])|<[^<>]*>/gu;

/**
 * The anchor GitHub makes from a heading: lower case, spaces as hyphens, and no
 * other punctuation.
 */
function toSlug(heading: string): string {
    return toShownText(
        heading.replace(/^#{1,6}[ \t]+/u, "").replace(/[ \t]+#*[ \t]*$/u, ""),
    )
        .toLowerCase()
        .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
        .replaceAll(" ", "-");
}

/**
 * The text a reader sees: a link's text without its address, an entity as its
 * character, emphasis without its `_` marks and no HTML tag. A code span is
 * shown as written.
 */
function toShownText(markdown: string): string {
    return markdown.replaceAll(
        INLINE,
        (
            _match,
            code: string | undefined,
            _ticks,
            linkText: string | undefined,
            entity: string | undefined,
            _marks,
            emphasised: string | undefined,
        ) => {
            const inner = linkText ?? emphasised;
            return (
                code ??
                (inner === undefined
                    ? (ENTITIES[entity ?? ""] ?? "")
                    : toShownText(inner))
            );
        },
    );
}
