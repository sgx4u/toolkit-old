import type { CryptoDataType } from "../types/crypto.type.js";

/** The arguments of `isEqualConstantTime`. */
export type IsEqualConstantTimeArgumentsType = {
    /** The text or bytes to check, such as what a request sent. */
    value: CryptoDataType;
    /** The secret text or bytes it must equal. */
    expected: CryptoDataType;
};
