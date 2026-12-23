/** The arguments of `decryptText`. */
export type DecryptTextArgumentsType = {
    /** The string `encryptText` returned. It may come from anyone. */
    encrypted: string;
    /** The key that encrypts now, as 32 bytes of Base64. */
    key: string;
    /**
     * Earlier keys that older data is encrypted with, tried after `key`.
     *
     * @defaultValue []
     */
    oldKeys?: readonly string[];
    /**
     * The `context` the text was encrypted with.
     *
     * @defaultValue ""
     */
    context?: string;
};
