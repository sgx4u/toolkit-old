import {
    isEmailAutolink,
    locateMarkdownLinks,
    type LocatedMarkdownLinkType,
} from "../utils/markdown-links.util.js";
import { encodeUnpairedParentheses } from "../utils/address.util.js";
import type { ReplaceMarkdownLinksArgumentsType } from "./replace-markdown-links.type.js";

/** An address CommonMark reads between `<` and `>` as a link. */
const autolinkAddressExpression = /^[a-z][a-z\d+.-]{1,31}:[^\s<>|]*$/i;

/**
 * Changes the addresses of the links and images of a Markdown document.
 *
 * The links are those {@link extractMarkdownLinks} returns, and `replace` gets
 * each one in that order and returns its address. Only the addresses it
 * changes are rewritten; every other character stays. A return of `undefined`,
 * or of the address as it was, keeps the text as written. A reference link is
 * changed in its definition, so `replace` is called once for each definition
 * in use, with the first link that uses it. Characters that would end an
 * address early, such as a space or an unpaired parenthesis, are
 * percent-encoded, and so are `|`, which would split a table cell, and a
 * backtick. An autolink that can no longer be written as `<...>`,
 * such as one given a relative address, becomes `[text](address)`, and a `!`
 * in front of it is escaped. In the text of another link it stays as written
 * instead, since a link cannot hold a link. An error from `replace` is passed on.
 *
 * @example
 * replaceMarkdownLinks({
 *     markdown: "[guide](docs/a.md) and `[b](docs/b.md)`",
 *     replace: ({ url }) => `https://example.com/${url}`,
 * })
 * // "[guide](https://example.com/docs/a.md) and `[b](docs/b.md)`"
 * replaceMarkdownLinks({
 *     markdown: "![logo][l]\n\n[l]: /logo.png",
 *     replace: ({ kind }) => (kind === "image" ? "/cdn/logo.png" : undefined),
 * })
 * // "![logo][l]\n\n[l]: /cdn/logo.png"
 * @see {@link extractMarkdownLinks} Returns the links and images of Markdown.
 */
export function replaceMarkdownLinks({
    markdown,
    replace,
}: ReplaceMarkdownLinksArgumentsType): string {
    const seen = new Set<number>();
    const edits: { start: number; end: number; text: string }[] = [];
    for (const located of locateMarkdownLinks(markdown)) {
        const { link, place } = located;
        if (seen.has(place.start)) continue;
        seen.add(place.start);
        const { url: previous } = link;
        const url = replace({ ...link });
        if (url === undefined || url === previous) continue;
        edits.push(writeEdit(markdown, located, url));
    }
    edits.sort((first, second) => first.start - second.start);

    const parts: string[] = [];
    let index = 0;
    for (const { start, end, text } of edits) {
        parts.push(markdown.slice(index, start), text);
        index = end;
    }
    parts.push(markdown.slice(index));

    return parts.join("");
}

/** The part of the document to rewrite for a link, and its new text. */
function writeEdit(
    markdown: string,
    { link, place }: LocatedMarkdownLinkType,
    url: string,
): { start: number; end: number; text: string } {
    const { form, start, end, isInLink = false } = place;
    if (form !== "autolink") {
        const isAngled = markdown.charAt(start) === "<";
        return { start, end, text: writeAddress(url, isAngled) };
    }

    const isEmail = link.url === `mailto:${link.text}`;
    const address =
        isEmail && url.startsWith("mailto:") ? url.slice(7) : undefined;
    // A `|` would split the cell of a table.
    if (
        address !== undefined &&
        isEmailAutolink(address) &&
        !address.includes("|")
    ) {
        return { start, end, text: `<${address}>` };
    }
    const bracketed = url.replaceAll("|", "%7C");
    // An email address that no autolink can show keeps its old text instead.
    if (address === undefined && autolinkAddressExpression.test(bracketed)) {
        return { start, end, text: `<${bracketed}>` };
    }
    // A link cannot hold a link, so there the autolink stays as written.
    if (isInLink) return { start, end, text: markdown.slice(start, end) };
    const label = link.text.replaceAll(/[\\`*_[\]<&|]/g, "\\$&");
    const written = `[${label}](${writeAddress(url, false)})`;
    // A `!` in front would make the link an image.
    if (
        /(?<!\\)(?:\\\\)*!$/.test(
            markdown.slice(Math.max(0, start - 100), start),
        )
    ) {
        return { start: start - 1, end, text: `\\!${written}` };
    }

    return { start, end, text: written };
}

/** An address as a link holds it, between `<` and `>` when it was. */
function writeAddress(url: string, isAngled: boolean): string {
    // A backslash and an entity would be decoded when the link is read. A
    // `|` would split a table cell, and a backtick could start a code span.
    const safe = url
        .replaceAll("\\", "%5C")
        .replaceAll(/&(?=#?[a-z\d]+;)/gi, "&amp;");
    if (isAngled || safe === "") {
        return `<${safe.replaceAll(/[<>|`\r\n]/g, encodeURIComponent)}>`;
    }
    const bare = safe.replaceAll(/[\p{Cc} <>|`]/gu, encodeURIComponent);

    return encodeUnpairedParentheses(bare);
}
