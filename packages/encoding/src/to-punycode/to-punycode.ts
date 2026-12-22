import { domainToPunycode } from "../utils/punycode.util.js";

/**
 * Converts a domain or label to ASCII punycode.
 *
 * International labels become `xn--` labels. Input is mapped with NFKC
 * and lowercased before encoding, and `。` counts as a dot. ASCII labels,
 * including numeric labels such as `"3"`, stay in lowercase. A label may
 * start with one underscore when the rest is ASCII, such as `_dmarc`. A
 * wildcard `*` is read as the first label of a longer name. One dot at the
 * end is kept. A label longer than 63 ASCII
 * characters after encoding, a domain longer than 253, or a value that is
 * not a domain or label, gives `undefined`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * toPunycode("bücher.example") // "xn--bcher-kva.example"
 * toPunycode("*.bücher.de.") // "*.xn--bcher-kva.de."
 * toPunycode("_dmarc.example.com") // "_dmarc.example.com"
 * toPunycode("hi") // "hi"
 * toPunycode("") // undefined
 * @see {@link fromPunycode} Converts a punycode domain back to Unicode.
 */
export function toPunycode(text: string): string | undefined {
    return domainToPunycode(text);
}
