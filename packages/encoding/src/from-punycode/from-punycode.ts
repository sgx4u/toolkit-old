import { domainFromPunycode } from "../utils/punycode.util.js";

/**
 * Converts a punycode domain or label to Unicode.
 *
 * Input is mapped with NFKC and lowercased first, the same way as
 * {@link toPunycode}, which also says how `_`, `*` and a dot at the end are
 * read. Labels that start with `xn--` are decoded. Other labels stay as
 * they are, in lowercase. A label that cannot be decoded,
 * or a value that is not a domain or label, gives `undefined`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * fromPunycode("xn--bcher-kva.example") // "bücher.example"
 * fromPunycode("*.xn--mnchen-3ya.de.") // "*.münchen.de."
 * fromPunycode("hi") // "hi"
 * fromPunycode("") // undefined
 * @see {@link toPunycode} Converts a domain to ASCII punycode.
 */
export function fromPunycode(text: string): string | undefined {
    return domainFromPunycode(text);
}
