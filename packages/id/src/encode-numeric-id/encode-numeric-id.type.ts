/** Arguments of {@link encodeNumericId}. */
export type EncodeNumericIdArgumentsType = {
    /**
     * The number: whole, from 0 to `Number.MAX_SAFE_INTEGER`, or as a `bigint`
     * up to 64 bits.
     */
    id: number | bigint;
    /**
     * 2 to 256 different characters to write with. A shuffled alphabet gives an
     * application its own texts.
     *
     * @defaultValue `ID_ALPHABETS.base62`
     */
    alphabet?: string;
    /**
     * The fewest characters a text has, from 1 to 64.
     *
     * @defaultValue 6
     */
    minimumLength?: number;
};
