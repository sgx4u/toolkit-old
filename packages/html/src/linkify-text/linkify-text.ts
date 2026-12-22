import { extractEmails, extractUrls } from "@sgx4u/string-toolkit";
import { escapeHtml } from "../escape-html/escape-html.js";
import { readTextArguments } from "../utils/arguments.util.js";
import type { LinkifyTextArgumentsType } from "./linkify-text.type.js";

/**
 * Turns plain text into safe HTML with its web and email addresses as links.
 *
 * The call takes the text or one arguments object. All of the text is escaped,
 * so markup in it shows as letters, and it is safe as the content of an
 * element. Line breaks stay as they are; `white-space: pre-wrap` shows them.
 *
 * An address that starts with `http://` or `https://` is linked by the rules
 * of `extractUrls`, and an email address by the rules of `extractEmails`
 * with a `mailto:` link, both from `@sgx4u/string-toolkit`. Sentence
 * punctuation and unmatched brackets stay outside the link, and a web address
 * also ends at `。，！？；：、` inside the text. No other scheme is linked, and neither is `www.example.com` without one, `localhost`, an IP
 * address or an address with a password. A web address with an international
 * domain is linked as written, so a look-alike name stays a look-alike. An
 * email address with an international domain stays as text. Nothing throws and
 * no input is mutated.
 *
 * @example
 * linkifyText("See https://a.com/?x=1&y=2.") // 'See <a href="https://a.com/?x=1&amp;y=2">https://a.com/?x=1&amp;y=2</a>.'
 * linkifyText("看 https://a.com。然后") // '看 <a href="https://a.com">https://a.com</a>。然后'
 * linkifyText("<b> ada@example.com") // '&lt;b&gt; <a href="mailto:ada@example.com">ada@example.com</a>'
 * linkifyText({ text: "https://a.com", target: "_blank" }) // '<a href="https://a.com" target="_blank" rel="noopener noreferrer">https://a.com</a>'
 * @see {@link escapeHtml} Escapes text without links.
 * @see {@link sanitizeHtml} Cleans text that is already HTML.
 */
export function linkifyText(input: string | LinkifyTextArgumentsType): string {
    const { text, target, rel } =
        readTextArguments<LinkifyTextArgumentsType>(input);
    const attributes = writeLinkAttributes(target, rel);
    // No address holds these, so each piece between them is read on its own.
    const pieces = text.split(/([\s<>"`\\]+)/u);
    let output = "";
    for (const piece of pieces) output += linkPiece(piece, attributes);

    return output;
}

/** The `target` and `rel` attributes of every link. */
function writeLinkAttributes(
    target: string | undefined,
    rel: string | undefined,
): string {
    const tokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
    let attributes = "";
    if (target !== undefined) {
        attributes += ` target="${escapeHtml(target)}"`;
        tokens.add("noopener").add("noreferrer");
    }
    if (tokens.size > 0) {
        attributes += ` rel="${escapeHtml([...tokens].join(" "))}"`;
    }

    return attributes;
}

/** Escapes a piece of text and links the web addresses in it. */
function linkPiece(piece: string, attributes: string): string {
    const urls = piece.includes("://") ? extractUrls(piece) : [];
    let output = "";
    let end = 0;
    for (const url of urls) {
        const start = piece.indexOf(url, end);
        output += linkEmails(piece.slice(end, start), attributes);
        output += writeLink({ address: url, text: url, attributes });
        end = start + url.length;
    }

    return output + linkEmails(piece.slice(end), attributes);
}

/** Escapes text with no web address and links the email addresses in it. */
function linkEmails(text: string, attributes: string): string {
    const emails = text.includes("@") ? extractEmails(text) : [];
    // An `@` after `://` belongs to an address that was not accepted.
    const scheme = text.indexOf("://");
    let output = "";
    let end = 0;
    for (const email of emails) {
        const start = text.indexOf(email, end);
        if (scheme !== -1 && start > scheme) break;

        // `?`, `&` and `%` are legal before the `@` and would add mail headers.
        const at = email.indexOf("@");
        const address = `mailto:${encodeURIComponent(email.slice(0, at))}${email.slice(at)}`;
        output += escapeHtml(text.slice(end, start));
        end = start + email.length;
        output += isCutShort(text.slice(end))
            ? escapeHtml(email)
            : writeLink({ address, text: email, attributes });
    }

    return output + escapeHtml(text.slice(end));
}

/**
 * Whether the domain of an email address goes on in `rest`, as `ün.de` does
 * after `ada@web.gr`. Other scripts may follow at once, as in Korean text.
 */
function isCutShort(rest: string): boolean {
    return /^(?:[.-]+\p{L}|[\p{Script=Latin}\p{M}])/u.test(rest);
}

/** One link. */
function writeLink({
    address,
    text,
    attributes,
}: {
    address: string;
    text: string;
    attributes: string;
}): string {
    return `<a href="${escapeHtml(address)}"${attributes}>${escapeHtml(text)}</a>`;
}
