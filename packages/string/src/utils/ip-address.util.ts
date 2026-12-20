/**
 * Reports whether `text` is an IPv4 address.
 *
 * A leading zero is rejected except for the octet `0`.
 *
 * @example
 * matchesIpv4("127.0.0.1") // true
 * matchesIpv4("01.2.3.4") // false
 */
export function matchesIpv4(text: string): boolean {
    const parts = text.split(".");
    if (parts.length !== 4) return false;

    for (const part of parts) {
        if (!isIpv4Octet(part)) return false;
    }

    return true;
}

/**
 * Reports whether `text` is an IPv6 address.
 *
 * One `::` is allowed, and an IPv4 tail is allowed at the end. A zone such
 * as `%eth0` is rejected.
 *
 * @example
 * matchesIpv6("::1") // true
 * matchesIpv6("fe80::1%eth0") // false
 */
export function matchesIpv6(text: string): boolean {
    if (text.length === 0 || text.includes("%") || text.includes(":::")) {
        return false;
    }

    const compressionCount = text.split("::").length - 1;
    if (compressionCount > 1) return false;

    const sides = compressionCount === 1 ? text.split("::") : [text];
    let groupCount = 0;
    for (const [sideIndex, side] of sides.entries()) {
        if (side.length === 0) continue;

        const parts = side.split(":");
        for (const [partIndex, part] of parts.entries()) {
            const isLast =
                sideIndex === sides.length - 1 &&
                partIndex === parts.length - 1;
            if (part.includes(".")) {
                if (!isLast || !matchesIpv4(part)) return false;

                groupCount += 2;
                continue;
            }

            if (!isIpv6Group(part)) return false;

            groupCount += 1;
        }
    }

    if (compressionCount === 1) return groupCount < 8;

    return groupCount === 8;
}

/** Whether `part` is an IPv4 octet with no leading zero, except `0`. */
function isIpv4Octet(part: string): boolean {
    if (part.length === 0 || part.length > 3) return false;
    if (part.length > 1 && part.startsWith("0")) return false;

    let value = 0;
    for (let index = 0; index < part.length; index += 1) {
        const code = part.charCodeAt(index);
        if (code < 48 || code > 57) return false;

        value = value * 10 + (code - 48);
    }

    return value <= 255;
}

/** Whether `part` is one to four hexadecimal digits. */
function isIpv6Group(part: string): boolean {
    if (part.length === 0 || part.length > 4) return false;

    for (let index = 0; index < part.length; index += 1) {
        const code = part.charCodeAt(index);
        const isDigit = code >= 48 && code <= 57;
        const isUpper = code >= 65 && code <= 70;
        const isLower = code >= 97 && code <= 102;
        if (!isDigit && !isUpper && !isLower) return false;
    }

    return true;
}
