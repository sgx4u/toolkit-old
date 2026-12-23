import type { CryptoDataType } from "../types/crypto.type.js";

/** The arguments of `signValue`. */
export type SignValueArgumentsType = {
    /** The text to sign. Everyone who sees the result can read it. */
    value: string;
    /**
     * The secret, of 32 bytes or more: text taken as UTF-8, or bytes. Keep it
     * on the server.
     */
    secret: CryptoDataType;
};
