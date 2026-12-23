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

/**
 * What `defaults` returns: the value of the object wins, and the type of the default is added only
 * where that value can be `undefined`.
 */
export type DefaultsResultType<Source, Defaults> = Omit<
    Source,
    keyof Defaults
> & {
    [Key in keyof Defaults]: Key extends keyof Source
        ? | Exclude<Source[Key], undefined>
          | (undefined extends Source[Key] ? Defaults[Key] : never)
        : Defaults[Key];
};

/** What `defaultsDeep` returns: `DefaultsResultType` applied at every level. */
export type DefaultsDeepResultType<Source, Defaults> = Omit<
    Source,
    keyof Defaults
> & {
    [Key in keyof Defaults]: Key extends keyof Source
        ? DefaultsDeepValueType<Source[Key], Defaults[Key]>
        : Defaults[Key];
};

/** One value of `DefaultsDeepResultType`: two plain objects are filled, anything else is kept. */
export type DefaultsDeepValueType<Value, Fallback> = Value extends undefined
    ? Fallback
    : Value extends KeptWholeType
      ? Value
      : Value extends object
        ? Fallback extends KeptWholeType
            ? Value
            : Fallback extends object
              ? DefaultsDeepResultType<Value, Fallback>
              : Value
        : Value;

/** The objects that are not filled key by key. */
type KeptWholeType =
    | readonly unknown[]
    | Date
    | RegExp
    | ReadonlyMap<unknown, unknown>
    | ReadonlySet<unknown>
    | ArrayBufferView
    | ((...values: never[]) => unknown);
