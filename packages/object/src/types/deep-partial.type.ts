/**
 * A value in which every nested key can be missing, as `omitBy`, `removeEmptyValues`, `pickPaths`
 * and `omitPaths` can leave it. `Gap` is added to array items, for a result whose arrays can have
 * empty positions. The fields of a class instance are marked optional too, although a nested
 * instance can be kept whole.
 */
export type DeepPartialType<Value, Gap = never> = Value extends
    | Date
    | RegExp
    | ReadonlyMap<unknown, unknown>
    | ReadonlySet<unknown>
    | ArrayBufferView
    | ((...values: never[]) => unknown)
    ? Value
    : Value extends readonly unknown[]
      ? { [Index in keyof Value]: DeepPartialType<Value[Index], Gap> | Gap }
      : Value extends object
        ? { [Key in keyof Value]?: DeepPartialType<Value[Key], Gap> }
        : Value;
