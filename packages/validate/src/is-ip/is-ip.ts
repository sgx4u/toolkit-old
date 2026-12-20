import { readTextArguments } from "../utils/arguments.util.js";
import { matchesIpv4, matchesIpv6 } from "../utils/ip-address.util.js";
import type { IsIpArgumentsType } from "./is-ip.type.js";

/**
 * Reports whether text is an IPv4 or IPv6 address.
 *
 * The call takes the text itself or one arguments object. `version` defaults
 * to `"any"`. `4` and `6` keep one family. IPv4 rejects a leading zero.
 * IPv6 allows one `::` and an IPv4 tail. A zone such as `%eth0`, empty text
 * and any other shape give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isIp("127.0.0.1") // true
 * isIp("::1") // true
 * isIp({ text: "::1", version: 4 }) // false
 * isIp("01.2.3.4") // false
 * @see {@link isIpRange} Checks CIDR notation.
 * @see {@link isUrl} Checks a URL, which may carry an IP host.
 */
export function isIp(input: string | IsIpArgumentsType): boolean {
    const { text, version = "any" } =
        readTextArguments<IsIpArgumentsType>(input);
    if (version === 4) return matchesIpv4(text);
    if (version === 6) return matchesIpv6(text);

    return matchesIpv4(text) || matchesIpv6(text);
}
