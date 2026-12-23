import { findAddresses } from "../utils/addresses.util.js";

/**
 * Finds `@` mentions in the text.
 *
 * A mention is `@` plus letters, combining marks, digits and underscores.
 * The `@` is included in the result. A zero-width joiner or non-joiner
 * inside the name belongs to it. An `@` that continues an email local
 * part is skipped, so `user@example.com` is not a mention, and an `@`
 * inside a URL is part of that URL. Matches are
 * returned in order. An input with no mention returns `[]`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * extractMentions("hi @ada and @bob") // ["@ada", "@bob"]
 * extractMentions("user@example.com") // []
 * extractMentions("https://a.com/@ada") // []
 * extractMentions("none") // []
 * @see {@link splitByLinks} Splits the text around the same addresses.
 * @see {@link extractHashtags} Finds hashtags.
 * @see {@link extractEmails} Finds email addresses.
 * @see {@link extractUrls} Finds URLs.
 */
export function extractMentions(text: string): string[] {
    return findAddresses(text, ["mention"]).map((address) =>
        text.slice(address.start, address.end),
    );
}
