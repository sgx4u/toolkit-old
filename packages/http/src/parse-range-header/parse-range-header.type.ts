/** Arguments for {@link parseRangeHeader}. */
export type ParseRangeHeaderArgumentsType = {
    /** The `Range` header of the request. */
    header: string | null | undefined;
    /** The size of the whole body in bytes: a whole number, 0 or more. */
    size: number;
};

/** A range of bytes; both ends are included, counted from 0. */
export type ByteRangeType = {
    /** The first byte. */
    start: number;
    /** The last byte. */
    end: number;
};
