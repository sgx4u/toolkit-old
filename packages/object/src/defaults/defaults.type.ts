/** The arguments of `defaults` and `defaultsDeep`. */
export type DefaultsArgumentsType<
    Source extends object,
    Defaults extends object,
> = {
    /** The object whose own values win. */
    object: Source;
    /** The values used for keys that are missing or `undefined`. */
    defaults: Defaults;
};
