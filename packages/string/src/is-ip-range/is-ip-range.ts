import { matchesIpv4, matchesIpv6 } from "../utils/ip-address.util.js";

/**
 * Reports whether text is CIDR notation.
 *
 * An IPv4 prefix is an integer from 0 through 32. An IPv6 prefix is an
 * integer from 0 through 128. The address itself does not have to be the
 * network address: host bits may be set. A leading zero in the prefix is
 * rejected, except for `0`. Empty text and any other shape give `false`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * isIpRange("192.168.0.0/16") // true
 * isIpRange("::1/128") // true
 * isIpRange("192.168.0.0/33") // false
 * @see {@link isIp} Checks either IP version without a prefix.
 */
export function isIpRange(text: string): boolean {
    const slashIndex = text.indexOf("/");
    if (slashIndex <= 0 || slashIndex !== text.lastIndexOf("/")) return false;

    const address = text.slice(0, slashIndex);
    const prefixText = text.slice(slashIndex + 1);
    const prefix = readPrefix(prefixText);
    if (prefix === undefined) return false;
    if (matchesIpv4(address)) return prefix <= 32;
    if (matchesIpv6(address)) return prefix <= 128;

    return false;
}

/**
 * Reads a CIDR prefix: `0`, or a digit run with no leading zero, at most
 * three digits.
 */
function readPrefix(text: string): number | undefined {
    if (text.length === 0 || text.length > 3) return undefined;
    if (text.length > 1 && text.startsWith("0")) return undefined;

    let value = 0;
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) return undefined;

        value = value * 10 + (code - 48);
    }

    return value;
}
