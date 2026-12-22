/** The arguments of `mapKeys`. */
export type MapKeysArgumentsType<Source extends object> = {
    /** The object to copy. */
    object: Source;
    /** Returns the new key of an entry. */
    mapper: (value: Source[keyof Source], key: string) => string;
};
