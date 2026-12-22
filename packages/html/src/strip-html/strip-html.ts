import {
    blockElements,
    hiddenElements,
} from "../constants/html-elements.constant.js";
import { parseHtml } from "../parse-html/parse-html.js";
import type { HtmlNodeType } from "../parse-html/parse-html.type.js";

/** The text outside `pre`, and the content of each outermost `pre`. */
type TextPartsType = { preformatted: string[] };
/**
 * Returns the readable text of HTML.
 *
 * Tags and comments are removed, the content of `script`, `style`,
 * `template`, `noscript`, `title`, `iframe` and `svg` goes with them, and
 * character references are decoded. A block element, a `br` or an `option`
 * starts a new line, table cells are separated by a space, and other
 * whitespace collapses to one space. A no-break space such as `&nbsp;`
 * becomes a plain space. Empty lines are removed. The text of a `pre` keeps
 * its indentation, spaces and empty lines, apart from empty lines at its
 * start and whitespace at its end. The result is plain text: escape it
 * before it goes back into a page. Nothing throws.
 *
 * @example
 * stripHtml("<h1>Hi</h1><p>Fish &amp; <b>chips</b></p>") // "Hi\nFish & chips"
 * stripHtml("a<br>b<script>x()</script>") // "a\nb"
 * stripHtml("<pre>if x:\n    y()</pre>") // "if x:\n    y()"
 * @see {@link sanitizeHtml} Keeps the safe part of the HTML.
 * @see {@link truncateHtml} Shortens HTML and keeps its formatting.
 */
export function stripHtml(html: string): string {
    const parts: TextPartsType = { preformatted: [] };
    const lines = readText(parseHtml(html), parts)
        .split("\n")
        .map((line) => line.replaceAll(/ {2,}/g, " ").trim())
        .filter((line) => line !== "");

    // A parsed text never holds `\0`, so it can mark where a `pre` goes.
    return lines
        .map((line) =>
            line.startsWith("\0")
                ? parts.preformatted[Number(line.slice(1))]!
                : line,
        )
        .join("\n");
}

/** The text of the nodes, with a line break around each block. */
function readText(nodes: HtmlNodeType[], parts: TextPartsType): string {
    let output = "";
    for (const node of nodes) {
        if (node.type === "text") {
            output += node.text
                .replaceAll("\u00a0", " ")
                .replaceAll(/[\t\n\f\r ]+/g, " ");
        } else if (node.type === "element" && !hiddenElements.has(node.name)) {
            if (node.name === "pre") {
                output += markPreformatted(node.children, parts);
                continue;
            }

            const content = readText(node.children, parts);
            if (blockElements.has(node.name)) output += `\n${content}\n`;
            else if (node.name === "td" || node.name === "th") {
                output += ` ${content} `;
            } else output += content;
        }
    }

    return output;
}

/** Keeps the text of a `pre` aside and returns the line that stands for it. */
function markPreformatted(nodes: HtmlNodeType[], parts: TextPartsType): string {
    // `\0` marks a block edge, which is one line break next to any other.
    const text = readPreformatted(nodes)
        .replaceAll(/\n?\0+(?:\n\0+)*\n?/g, "\n")
        .replace(/^(?:[ \t]*\n)+/, "")
        .trimEnd();
    if (text === "") return "\n";

    return `\n\0${parts.preformatted.push(text) - 1}\n`;
}

/** The text inside a `pre`, with its spaces and line breaks. */
function readPreformatted(nodes: HtmlNodeType[]): string {
    let output = "";
    for (const node of nodes) {
        if (node.type === "text") {
            output += node.text.replaceAll("\u00a0", " ");
        } else if (node.type === "element" && !hiddenElements.has(node.name)) {
            const content = readPreformatted(node.children);
            if (node.name === "br") output += "\n";
            else if (blockElements.has(node.name)) {
                output += `\0${content}\0`;
            } else if (node.name === "td" || node.name === "th") {
                output += ` ${content} `;
            } else output += content;
        }
    }

    return output;
}
