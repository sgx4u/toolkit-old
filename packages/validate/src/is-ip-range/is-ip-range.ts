import { cidrv4, cidrv6 } from "zod/mini";
import type { ZodMiniCIDRv4, ZodMiniCIDRv6 } from "zod/mini";

let cidrv4Schema: ZodMiniCIDRv4 | undefined;
let cidrv6Schema: ZodMiniCIDRv6 | undefined;

/**
 * Reports whether text is CIDR notation, by the rules of Zod's `cidrv4` and
 * `cidrv6`.
 *
 * The answer is `true` when `z.cidrv4()` or `z.cidrv6()` accepts the text,
 * so it agrees with a Zod schema in the same application. An IPv4 prefix
 * is a whole number from 0 through 32 and an IPv6 prefix is one from 0
 * through 128. The address does not have to be the network address: host
 * bits may be set. Empty text and any other shape give `false`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * isIpRange("192.168.0.0/16") // true
 * isIpRange("::1/128") // true
 * isIpRange("192.168.0.0/33") // false
 * isIpRange("192.168.0.0") // false
 * @see {@link isIp} Checks either IP version without a prefix.
 * @see {@link isIpInRange} Checks whether an address sits in a CIDR range.
 */
export function isIpRange(text: string): boolean {
    cidrv4Schema ??= cidrv4();
    if (cidrv4Schema.safeParse(text).success) return true;
    cidrv6Schema ??= cidrv6();

    return cidrv6Schema.safeParse(text).success;
}
