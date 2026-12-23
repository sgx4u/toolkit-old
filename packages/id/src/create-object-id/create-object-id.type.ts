/** Options of {@link createObjectId}. */
export type CreateObjectIdArgumentsType = {
    /**
     * Gives the time in milliseconds since 1970.
     *
     * @defaultValue `Date.now`
     */
    now?: () => number;
    /**
     * Gives that many random bytes, and then the whole id after the time comes
     * from it. Set it only for results that repeat, as in a test.
     *
     * @defaultValue `crypto.getRandomValues`
     */
    random?: (byteLength: number) => Uint8Array;
};
