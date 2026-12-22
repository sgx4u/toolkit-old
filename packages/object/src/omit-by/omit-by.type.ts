/** The arguments of `omitBy`. */
export type OmitByArgumentsType<Source extends object> = {
    /** The object to copy from. */
    object: Source;
    /** Returns `true` for an entry the function removes. */
    predicate: (value: Source[keyof Source], key: string) => boolean;
};
