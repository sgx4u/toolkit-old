import { findAddresses } from "../utils/addresses.util.js";

/**
 * Finds hashtags in the text.
 *
 * A hashtag is `#` plus letters, combining marks, digits or underscores.
 * The `#` is included in the result. A zero-width joiner or non-joiner
 * inside the tag belongs to it, as Persian and Sinhala write words. A second `#` in `##tag` does not
 * start a tag, and a `#` inside a URL or an email address is part of that
 * address. Matches are returned in order. An input with no hashtag
 * returns `[]`. Nothing throws and no input is mutated.
 *
 * @example
 * extractHashtags("#Hello #2") // ["#Hello", "#2"]
 * extractHashtags("https://a.com/docs#install") // []
 * extractHashtags("none") // []
 * @see {@link splitByLinks} Splits the text around the same addresses.
 * @see {@link extractMentions} Finds `@` mentions.
 * @see {@link extractEmails} Finds email addresses.
 * @see {@link extractUrls} Finds URLs.
 */
export function extractHashtags(text: string): string[] {
    return findAddresses(text, ["hashtag"]).map((address) =>
        text.slice(address.start, address.end),
    );
}
