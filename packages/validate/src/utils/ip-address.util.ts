/**
 * A parsed IPv4 or IPv6 address, as the bytes `isIp` would accept.
 *
 * `bytes` holds 4 octets for IPv4 and 16 octets for IPv6.
 */
export type ParsedIpAddressType = {
    family: 4 | 6;
    bytes: number[];
};

/**
 * A parsed CIDR range, as `isIpRange` would accept.
 *
 * Host bits of `bytes` may be set. `prefix` is 0 through 32 or 128.
 */
export type ParsedIpRangeType = {
    family: 4 | 6;
    bytes: number[];
    prefix: number;
};

/**
 * Parses text that `isIp` accepts into a family and address bytes.
 *
 * Zone ids, leading zeros in IPv4, short IPv4 forms and a decimal IPv4
 * integer give `undefined`.
 *
 * @example
 * parseIpAddress("127.0.0.1")?.family // 4
 */
export function parseIpAddress(text: string): ParsedIpAddressType | undefined {
    const ipv4Bytes = parseIpv4Bytes(text);
    if (ipv4Bytes !== undefined) return { family: 4, bytes: ipv4Bytes };

    const ipv6Bytes = parseIpv6Bytes(text);
    if (ipv6Bytes !== undefined) return { family: 6, bytes: ipv6Bytes };

    return undefined;
}

/**
 * Parses text that `isIpRange` accepts into a family, address bytes and
 * prefix length.
 *
 * Host bits may be set. A missing slash, a prefix with a leading zero and
 * a prefix outside the family give `undefined`.
 *
 * @example
 * parseIpRange("10.1.2.3/8")?.prefix // 8
 */
export function parseIpRange(text: string): ParsedIpRangeType | undefined {
    const slash = text.indexOf("/");
    if (slash <= 0 || slash !== text.lastIndexOf("/")) return undefined;

    const address = parseIpAddress(text.slice(0, slash));
    if (address === undefined) return undefined;

    const prefix = parsePrefix(text.slice(slash + 1), address.family);
    if (prefix === undefined) return undefined;

    return { family: address.family, bytes: address.bytes, prefix };
}

/**
 * Reports whether `address` sits in `range`.
 *
 * Families must match. Host bits of the range are ignored, as `isIpRange`
 * allows them.
 *
 * @example
 * ipAddressInRange(
 *     { family: 4, bytes: [10, 1, 2, 3] },
 *     { family: 4, bytes: [10, 0, 0, 0], prefix: 8 },
 * ) // true
 */
export function ipAddressInRange(
    address: ParsedIpAddressType,
    range: ParsedIpRangeType,
): boolean {
    if (address.family !== range.family) return false;

    return prefixBitsMatch(address.bytes, range.bytes, range.prefix);
}

/**
 * Reads the IPv4 address embedded in an IPv4-mapped, IPv4-compatible,
 * NAT64 `64:ff9b::/96` or 6to4 `2002::/16` IPv6 address.
 *
 * @example
 * embeddedIpv4Bytes(parseIpAddress("::ffff:192.0.2.1")!.bytes)
 */
export function embeddedIpv4Bytes(bytes: number[]): number[] | undefined {
    if (bytes.length !== 16) return undefined;
    if (isIpv4Mapped(bytes) || isNat64(bytes) || isIpv4Compatible(bytes)) {
        return bytes.slice(12);
    }

    if (bytes[0] === 0x20 && bytes[1] === 0x02) {
        return bytes.slice(2, 6);
    }

    return undefined;
}

/** Parses four decimal octets with no leading zero. */
function parseIpv4Bytes(text: string): number[] | undefined {
    const parts = splitChar(text, 46);
    if (parts.length !== 4) return undefined;

    const bytes: number[] = [];
    for (const part of parts) {
        const octet = parseIpv4Octet(part);
        if (octet === undefined) return undefined;

        bytes.push(octet);
    }

    return bytes;
}

/** Parses one IPv4 octet: `0` or a 1–3 digit number 1 through 255. */
function parseIpv4Octet(part: string): number | undefined {
    if (part.length === 0 || part.length > 3) return undefined;
    if (part.length > 1 && part.charCodeAt(0) === 48) return undefined;

    let value = 0;
    for (let index = 0; index < part.length; index += 1) {
        const code = part.charCodeAt(index);
        if (code < 48 || code > 57) return undefined;

        value = value * 10 + (code - 48);
    }

    return value <= 255 ? value : undefined;
}

/** Parses an IPv6 address, including a trailing dotted IPv4. */
function parseIpv6Bytes(text: string): number[] | undefined {
    if (text.length === 0 || text.indexOf("%") !== -1) return undefined;

    const double = text.indexOf("::");
    if (double !== text.lastIndexOf("::")) return undefined;

    const headText = double === -1 ? text : text.slice(0, double);
    const tailText = double === -1 ? "" : text.slice(double + 2);
    const head = parseIpv6Side(headText, {
        allowEmpty: double !== -1,
        allowIpv4: double === -1,
    });
    if (head === undefined) return undefined;
    const tail =
        double === -1
            ? []
            : parseIpv6Side(tailText, { allowEmpty: true, allowIpv4: true });
    if (tail === undefined) return undefined;

    if (double === -1) {
        return head.length === 16 ? head : undefined;
    }

    if (head.length + tail.length >= 16) return undefined;

    const bytes = head.slice();
    const fill = 16 - head.length - tail.length;
    for (let index = 0; index < fill; index += 1) bytes.push(0);
    for (const octet of tail) bytes.push(octet);

    return bytes;
}

/**
 * Parses one side of an IPv6 address into bytes.
 *
 * `allowEmpty` is true for the empty side of a leading or trailing `::`.
 * `allowIpv4` is true for the side that ends the address, the only place
 * a dotted IPv4 may stand.
 */
function parseIpv6Side(
    text: string,
    { allowEmpty, allowIpv4 }: { allowEmpty: boolean; allowIpv4: boolean },
): number[] | undefined {
    if (text.length === 0) return allowEmpty ? [] : undefined;

    const parts = splitChar(text, 58);
    const bytes: number[] = [];
    for (let index = 0; index < parts.length; index += 1) {
        const part = parts[index]!;
        if (part.length === 0) return undefined;
        if (part.indexOf(".") !== -1) {
            if (!allowIpv4 || index !== parts.length - 1) return undefined;

            const ipv4Bytes = parseIpv4Bytes(part);
            if (ipv4Bytes === undefined) return undefined;

            bytes.push(
                ipv4Bytes[0]!,
                ipv4Bytes[1]!,
                ipv4Bytes[2]!,
                ipv4Bytes[3]!,
            );
            continue;
        }

        const hextet = parseHextet(part);
        if (hextet === undefined) return undefined;

        bytes.push(hextet >> 8, hextet & 0xff);
    }

    return bytes;
}

/** Parses 1 through 4 hexadecimal digits. */
function parseHextet(part: string): number | undefined {
    if (part.length === 0 || part.length > 4) return undefined;

    let value = 0;
    for (let index = 0; index < part.length; index += 1) {
        const digit = hexValue(part.charCodeAt(index));
        if (digit === undefined) return undefined;

        value = (value << 4) | digit;
    }

    return value;
}

/** Hexadecimal value of `code`, or `undefined`. */
function hexValue(code: number): number | undefined {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 70) return code - 55;
    if (code >= 97 && code <= 102) return code - 87;

    return undefined;
}

/** Parses a CIDR prefix with no leading zero, except `0` itself. */
function parsePrefix(text: string, family: 4 | 6): number | undefined {
    if (text.length === 0 || text.length > 3) return undefined;
    if (text.length > 1 && text.charCodeAt(0) === 48) return undefined;

    let value = 0;
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) return undefined;

        value = value * 10 + (code - 48);
    }

    const maximum = family === 4 ? 32 : 128;
    return value <= maximum ? value : undefined;
}

/** Whether the first `prefix` bits of `left` and `right` are equal. */
function prefixBitsMatch(
    left: number[],
    right: number[],
    prefix: number,
): boolean {
    const fullBytes = Math.trunc(prefix / 8);
    for (let index = 0; index < fullBytes; index += 1) {
        if (left[index] !== right[index]) return false;
    }

    const remaining = prefix % 8;
    if (remaining === 0) return true;

    const mask = (0xff << (8 - remaining)) & 0xff;
    return ((left[fullBytes] ?? 0) & mask) === ((right[fullBytes] ?? 0) & mask);
}

/** Whether `bytes` is `::ffff:0:0/96`. */
function isIpv4Mapped(bytes: number[]): boolean {
    for (let index = 0; index < 10; index += 1) {
        if (bytes[index] !== 0) return false;
    }

    return bytes[10] === 0xff && bytes[11] === 0xff;
}

/** Whether `bytes` is `64:ff9b::/96`. */
function isNat64(bytes: number[]): boolean {
    if (bytes[0] !== 0x00 || bytes[1] !== 0x64) return false;
    if (bytes[2] !== 0xff || bytes[3] !== 0x9b) return false;

    for (let index = 4; index < 12; index += 1) {
        if (bytes[index] !== 0) return false;
    }

    return true;
}

/**
 * Whether `bytes` is a deprecated IPv4-compatible address `::/96`, other
 * than `::` and `::1`.
 */
function isIpv4Compatible(bytes: number[]): boolean {
    for (let index = 0; index < 12; index += 1) {
        if (bytes[index] !== 0) return false;
    }

    if (
        bytes[12] === 0 &&
        bytes[13] === 0 &&
        bytes[14] === 0 &&
        (bytes[15] === 0 || bytes[15] === 1)
    ) {
        return false;
    }

    return true;
}

/** Splits `text` on the character `code`. */
function splitChar(text: string, code: number): string[] {
    const parts: string[] = [];
    let start = 0;
    for (let index = 0; index <= text.length; index += 1) {
        if (index === text.length || text.charCodeAt(index) === code) {
            parts.push(text.slice(start, index));
            start = index + 1;
        }
    }

    return parts;
}
