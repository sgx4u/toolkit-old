import { locateMarkdownLinks } from "../utils/markdown-links.util.js";
import type { MarkdownLinkType } from "./extract-markdown-links.type.js";

/**
 * Returns the links and images of a Markdown document, in document order.
 *
 * Each result is `{ kind, text, url, title }`. `title` is `undefined` when
 * absent. Inline links and images, reference links and images, and
 * autolinks `<https://...>` and `<user@example.com>` are read. Reference
 * labels are matched without case, with whitespace collapsed. The blocks are
 * those CommonMark reads, also in quotes and list items, and each cell of a
 * table is read on its own. Code spans, fenced code, indented code, HTML
 * comments, HTML blocks, inline HTML tags and YAML or TOML front matter are
 * skipped, as {@link extractHeadings} does. A link cannot contain a link: in
 * `[foo [bar](/inner)](/outer)` only the inner link is kept. An image may
 * contain a link, and a link may contain an image. A link may span the
 * lines of one paragraph; `text` keeps the line break, as a Markdown
 * softbreak. Backslash escapes and entities in text, url and title are
 * decoded as CommonMark does. Empty text returns `[]`. Nothing throws and
 * no input is mutated.
 *
 * A bare address such as `https://example.com` in the text, which GitHub
 * turns into a link, is not read.
 *
 * A link reference definition follows CommonMark 0.31 section 4.7: up to
 * three spaces of indent, a label of at most 999 characters that may span
 * lines, a colon, a destination that may start on the next line, and an
 * optional title that needs spaces or tabs before it and may start on the
 * next line. Only spaces or tabs may follow the destination or the title
 * on that line. When a title on the next line is not valid, the definition
 * still holds without it and that line is ordinary text. A definition
 * cannot interrupt a paragraph. It may follow a heading or a thematic
 * break. The first of two equal labels wins. Labels match without case,
 * with whitespace collapsed.
 *
 * markdown-it still reads a link inside an HTML comment or an HTML block;
 * this function skips those, as CommonMark does. A definition whose label
 * starts with `^` is a footnote of GitHub and is not read. A space in an
 * angle-bracket destination is kept as `%20`.
 * An address with parentheses nested more than 32 deep is not a link.
 * A tab may separate a destination from its title, as the spec allows;
 * commonmark.js does not treat that tab as whitespace. A backslash
 * escapes only ASCII punctuation. An angle-bracket destination cannot
 * hold an unescaped `<`. A backtick fence whose info string holds a
 * backtick is not a fence. In link text, a backslash before a line
 * ending and two or more spaces before a line ending are hard breaks:
 * the backslash or the spaces are dropped and the line break stays.
 * When an inline destination after `](` is not valid, a shortcut or
 * collapsed reference is still tried. A destination is not
 * URI-normalized: `foo\bar` stays `foo\bar`, and a non-ASCII path stays
 * unescaped. A link or image that holds links or images more than 32
 * levels deep is not read, nor is anything around it, so deeply nested
 * images cannot make the result grow with the square of the input; the
 * inner 32 levels are still returned.
 *
 * @example
 * extractMarkdownLinks("[docs](https://example.com)")
 * // [{ kind: "link", text: "docs", url: "https://example.com", title: undefined }]
 * extractMarkdownLinks("![logo](/logo.png \"Logo\")")
 * // [{ kind: "image", text: "logo", url: "/logo.png", title: "Logo" }]
 * extractMarkdownLinks("`[no](https://example.com)`") // []
 * @see {@link extractHeadings} Returns the headings of a Markdown document.
 * @see {@link stripMarkdown} Returns the plain text of a Markdown document.
 * @see {@link replaceMarkdownLinks} Changes the addresses of the same links.
 */
export function extractMarkdownLinks(markdown: string): MarkdownLinkType[] {
    return locateMarkdownLinks(markdown).map(({ link }) => link);
}
