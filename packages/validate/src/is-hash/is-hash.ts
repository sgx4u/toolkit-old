import { isHexTextOfLength } from "../utils/encoding.util.js";
import type { HashAlgorithmType, IsHashArgumentsType } from "./is-hash.type.js";

const hashLengthByAlgorithm: Readonly<Record<HashAlgorithmType, number>> = {
    md5: 32,
    sha1: 40,
    sha224: 56,
    sha256: 64,
    sha384: 96,
    sha512: 128,
    "sha3-256": 64,
    "sha3-512": 128,
};

/**
 * Reports whether the text is a hexadecimal digest of `algorithm`.
 *
 * The call takes one arguments object, because `algorithm` is required.
 * The check is the length and the hexadecimal alphabet only. It does not
 * hash an input. Empty text gives `false`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * isHash({ text: "d41d8cd98f00b204e9800998ecf8427e", algorithm: "md5" }) // true
 * isHash({ text: "a".repeat(32), algorithm: "md5" }) // true
 * isHash({ text: "zz", algorithm: "md5" }) // false
 * @see {@link isHexadecimal} Checks hexadecimal digits of any length.
 */
export function isHash(input: IsHashArgumentsType): boolean {
    return isHexTextOfLength(
        input.text,
        hashLengthByAlgorithm[input.algorithm],
    );
}
