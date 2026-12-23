import type { CryptoDataType } from "../types/crypto.type.js";

/** The arguments of `createSignedToken`. */
export type CreateSignedTokenArgumentsType = {
    /**
     * The data of the token, a value JSON can hold. Everyone who holds the
     * token can read it.
     */
    payload: unknown;
    /**
     * The secret, of 32 bytes or more: text taken as UTF-8, or bytes. Keep it
     * on the server.
     */
    secret: CryptoDataType;
    /** How long the token is valid, in seconds, more than 0. */
    expiresIn: number;
    /**
     * The moment the lifetime starts, as a `Date` or in milliseconds.
     *
     * @defaultValue the current time
     */
    now?: Date | number;
};
