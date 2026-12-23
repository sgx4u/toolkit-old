import { findAddresses } from "../utils/addresses.util.js";

/**
 * Finds email addresses in the text.
 *
 * Each result is one practical address, not everything RFC 5322 allows.
 * The local part is letters and numbers of any script and the usual
 * punctuation, with single dots between runs, and is at most 64
 * graphemes. The whole address is at most 254 graphemes. A letter may be
 * written with combining marks, and counts once either way. The domain is
 * ASCII labels joined by dots and ends with a label of at least two
 * letters or a punycode label. A quoted local part, an IP domain and a
 * domain without a dot are not found. An address ends at the first
 * character that cannot be in one, and one whose domain would be cut short,
 * as before `ün.de` in `ada@web.grün.de`, is left out. A pair of `*` or `_`
 * that wraps an address, as in `**a@b.co**`, is not part of it. Nothing inside an
 * address written with `://` is read. Matches are returned in order and do
 * not share a span. An input with no address returns `[]`. Nothing throws
 * and no input is mutated.
 *
 * @example
 * extractEmails("a@b.co and c@d.co") // ["a@b.co", "c@d.co"]
 * extractEmails("mail a@b.com.") // ["a@b.com"]
 * extractEmails("none") // []
 * @see {@link splitByLinks} Splits the text around the same addresses.
 * @see {@link extractUrls} Finds URLs.
 * @see {@link extractHashtags} Finds hashtags.
 * @see {@link extractMentions} Finds `@` mentions.
 */
export function extractEmails(text: string): string[] {
    return findAddresses(text, ["email"]).map((address) =>
        text.slice(address.start, address.end),
    );
}
