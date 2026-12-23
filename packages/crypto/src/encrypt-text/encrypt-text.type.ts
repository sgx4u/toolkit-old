/** The arguments of `encryptText`. */
export type EncryptTextArgumentsType = {
    /** The text to encrypt. */
    text: string;
    /**
     * A 32-byte key as URL-safe or standard Base64, such as
     * `generateEncryptionKey` returns. A password is not a key.
     */
    key: string;
    /**
     * What the text belongs to, such as `"user:42:apiToken"`. It is not stored
     * in the result and not secret; decryption needs the same text, so the
     * result cannot be moved to another record.
     *
     * @defaultValue ""
     */
    context?: string;
};
