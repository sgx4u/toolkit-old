import { parseHtml } from "../parse-html/parse-html.js";
import type { HtmlNodeType } from "../parse-html/parse-html.type.js";

/** Elements whose content a reader does not see. */
const hiddenElements: ReadonlySet<string> = new Set(
    "script style template noscript title iframe noembed noframes svg".split(
        " ",
    ),
);

/** Elements that start on a line of their own. */
const blockElements: ReadonlySet<string> = new Set(
    "address article aside blockquote body br caption dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hr html li main menu nav ol p pre section summary table tbody tfoot thead tr ul".split(
        " ",
    ),
);

/**
 * Returns the readable text of HTML.
 *
 * Tags and comments are removed, the content of `script`, `style`,
 * `template`, `noscript`, `title`, `iframe` and `svg` goes with them, and
 * character references are decoded. A block element or a `br` starts a new
 * line, table cells are separated by a space, and other whitespace collapses
 * to one space. Empty lines are removed. The result is plain text: escape it
 * before it goes back into a page. Nothing throws.
 *
 * @example
 * stripHtml("<h1>Hi</h1><p>Fish &amp; <b>chips</b></p>") // "Hi\nFish & chips"
 * stripHtml("a<br>b<script>x()</script>") // "a\nb"
 * @see {@link sanitizeHtml} Keeps the safe part of the HTML.
 */
export function stripHtml(html: string): string {
    return readText(parseHtml(html), false)
        .split("\n")
        .map((line) => line.replaceAll(/ {2,}/g, " ").trim())
        .filter((line) => line !== "")
        .join("\n");
}

/** The text of the nodes, with a line break around each block. */
function readText(nodes: HtmlNodeType[], isPreformatted: boolean): string {
    let output = "";
    for (const node of nodes) {
        if (node.type === "text") {
            output += isPreformatted
                ? node.text
                : node.text.replaceAll(/[\t\n\f\r ]+/g, " ");
        } else if (node.type === "element" && !hiddenElements.has(node.name)) {
            const content = readText(
                node.children,
                isPreformatted || node.name === "pre",
            );
            if (blockElements.has(node.name)) output += `\n${content}\n`;
            else if (node.name === "td" || node.name === "th") {
                output += ` ${content} `;
            } else output += content;
        }
    }

    return output;
}
