/** The arguments of `removeEmptyValues` for the top level only. */
export type RemoveEmptyValuesShallowArgumentsType<Source extends object> = {
    /** The object to copy. */
    object: Source;
    /**
     * Whether nested plain objects and arrays are cleaned too.
     *
     * @defaultValue `false`
     */
    deep?: false;
};

/** The arguments of `removeEmptyValues` with `deep`. */
export type RemoveEmptyValuesDeepArgumentsType<Source extends object> = {
    /** The object to copy. */
    object: Source;
    /** Whether nested plain objects and arrays are cleaned too. */
    deep: boolean;
};

/** The arguments of `removeEmptyValues`. */
export type RemoveEmptyValuesArgumentsType<Source extends object> =
    | RemoveEmptyValuesShallowArgumentsType<Source>
    | RemoveEmptyValuesDeepArgumentsType<Source>;
