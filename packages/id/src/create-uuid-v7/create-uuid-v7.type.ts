/** Options of {@link createUuidV7}. */
export type CreateUuidV7ArgumentsType = {
    /**
     * Gives the time in milliseconds since 1970.
     *
     * @defaultValue `Date.now`
     */
    now?: () => number;
    /**
     * Gives that many random bytes. Set it only for results that repeat, as in
     * a test.
     *
     * @defaultValue `crypto.getRandomValues`
     */
    random?: (byteLength: number) => Uint8Array;
};
