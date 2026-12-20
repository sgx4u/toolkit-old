import { readTextArguments } from "../utils/arguments.util.js";
import { matchesEmail } from "../utils/email.util.js";
import type { IsEmailArgumentsType } from "./is-email.type.js";

/**
 * Reports whether text is one practical email address.
 *
 * The call takes the text itself or one arguments object. This is not an
 * RFC 5322 parser. Comments, quoted local parts, and unquoted spaces are
 * rejected even when the RFC would allow them. The default shape is one
 * address with no display name. The domain is ASCII unless
 * `allowInternationalDomain` is true, and has a dot and a top-level label of
 * at least two letters or a punycode label. The address is at most 254
 * characters and the local part is at most 64. The domain follows the
 * length limits of `isFqdn`, so an international label is measured as its
 * punycode. Empty text and any other
 * shape give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isEmail("user@example.com") // true
 * isEmail("user.name+tag@example.co.uk") // true
 * isEmail({ text: "Ada <ada@example.com>", allowDisplayName: true }) // true
 * isEmail({ text: "user@münchen.de", allowInternationalDomain: true }) // true
 * isEmail("user@localhost") // false
 * @see {@link isFqdn} Checks a hostname without a local part.
 * @see {@link isMailtoUri} Checks a `mailto:` URL of addresses.
 * @see {@link isUrl} Checks a complete URL.
 * @see {@link extractEmails} Finds addresses that pass the default check.
 */
export function isEmail(input: string | IsEmailArgumentsType): boolean {
    const {
        text,
        allowDisplayName = false,
        requireTopLevelDomain = true,
        allowIpDomain = false,
        allowUtf8LocalPart = true,
        allowInternationalDomain = false,
    } = readTextArguments<IsEmailArgumentsType>(input);

    return matchesEmail({
        text,
        allowDisplayName,
        requireTopLevelDomain,
        allowIpDomain,
        allowUtf8LocalPart,
        allowInternationalDomain,
    });
}
