/** The arguments of `encryptBytes`. */
export type EncryptBytesArgumentsType = {
    /** The bytes to encrypt, such as a file. */
    bytes: Uint8Array | ArrayBuffer;
    /**
     * A 32-byte key as URL-safe or standard Base64, such as
     * `generateEncryptionKey` returns.
     */
    key: string;
    /**
     * What the bytes belong to, such as a file id. It is not stored in the
     * result and not secret; decryption needs the same text.
     *
     * @defaultValue ""
     */
    context?: string;
};
