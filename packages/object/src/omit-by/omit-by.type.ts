/** The arguments of `omitBy` for the top level only. */
export type OmitByShallowArgumentsType<Source extends object> = {
    /** The object to copy from. */
    object: Source;
    /** Returns `true` for an entry the function removes. */
    predicate: (value: Source[keyof Source], key: string) => boolean;
    /**
     * Whether entries of nested plain objects, also inside arrays, are removed too.
     *
     * @defaultValue `false`
     */
    deep?: false;
};

/**
 * The arguments of `omitBy` with `deep`. The predicate also sees nested entries, so its value is
 * `unknown`.
 */
export type OmitByDeepArgumentsType<Source extends object> = {
    /** The object to copy from. */
    object: Source;
    /** Returns `true` for an entry the function removes, at any level. */
    predicate: (value: unknown, key: string) => boolean;
    /** Whether entries of nested plain objects, also inside arrays, are removed too. */
    deep: boolean;
};

/** The arguments of `omitBy`. */
export type OmitByArgumentsType<Source extends object> =
    OmitByShallowArgumentsType<Source> | OmitByDeepArgumentsType<Source>;

/**
 * What `omitBy` returns with `deep`: every nested key can be missing, while array items stay. The
 * fields of a class instance are marked optional too, although they are kept.
 */
export type OmitByDeepResultType<Value> = Value extends
    | Date
    | RegExp
    | ReadonlyMap<unknown, unknown>
    | ReadonlySet<unknown>
    | ((...values: never[]) => unknown)
    ? Value
    : Value extends readonly unknown[]
      ? { [Index in keyof Value]: OmitByDeepResultType<Value[Index]> }
      : Value extends object
        ? { [Key in keyof Value]?: OmitByDeepResultType<Value[Key]> }
        : Value;
