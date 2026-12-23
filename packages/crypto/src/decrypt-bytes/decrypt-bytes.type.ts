/** The arguments of `decryptBytes`. */
export type DecryptBytesArgumentsType = {
    /** The bytes `encryptBytes` returned. They may come from anyone. */
    encrypted: Uint8Array | ArrayBuffer;
    /** The key that encrypts now, as 32 bytes of Base64. */
    key: string;
    /**
     * Earlier keys that older data is encrypted with, tried after `key`.
     *
     * @defaultValue []
     */
    oldKeys?: readonly string[];
    /**
     * The `context` the bytes were encrypted with.
     *
     * @defaultValue ""
     */
    context?: string;
};
