import type { KnownKeysType } from "../types/keys.type.js";

/** Rewrites every bracket as a dot. */
type DottedType<Path extends string> =
    Path extends `${infer Head}[${infer Tail}`
        ? DottedType<`${Head}.${Tail}`>
        : Path extends `${infer Head}]${infer Tail}`
          ? DottedType<`${Head}.${Tail}`>
          : Path;

/** The keys of a path. Empty parts are dropped. */
type SegmentsType<
    Path extends string,
    Segments extends string[] = [],
> = Path extends `${infer Head}.${infer Tail}`
    ? SegmentsType<Tail, Head extends "" ? Segments : [...Segments, Head]>
    : Path extends ""
      ? Segments
      : [...Segments, Path];

/** Objects whose own properties are not their data. */
type EmptyObjectType =
    | Date
    | ReadonlyMap<unknown, unknown>
    | ReadonlySet<unknown>
    | WeakMap<object, unknown>
    | WeakSet<object>
    | PromiseLike<unknown>
    | ((...args: never[]) => unknown);

/** One step of a path. */
type ReadKeyType<Value, Key extends string> = 0 extends 1 & Value
    ? Value
    : unknown extends Value
      ? unknown
      : Value extends readonly unknown[]
        ? ReadItemType<Value, Key>
        : Value extends EmptyObjectType
          ? undefined
          : Value extends object
            ? Key extends keyof Value
                ? Key extends KnownKeysType<Value>
                    ? Value[Key]
                    : Value[Key] | undefined
                : Key extends `${infer Index extends number}`
                  ? Index extends keyof Value
                      ? Index extends KnownKeysType<Value>
                          ? Value[Index]
                          : Value[Index] | undefined
                      : undefined
                  : undefined
            : undefined;

/** One step into an array or a tuple. */
type ReadItemType<
    List extends readonly unknown[],
    Key extends string,
> = Key extends "length"
    ? List["length"]
    : Key extends `${number}`
      ? number extends List["length"]
          ? List[number] | undefined
          : Key extends keyof List
            ? List[Key]
            : string extends Key
              ? List[number] | undefined
              : `${number}` extends Key
                ? List[number] | undefined
                : undefined
      : undefined;

/** Follows the keys one by one. */
type FollowType<Value, Segments extends string[]> = Segments extends [
    infer Key extends string,
    ...infer Rest extends string[],
]
    ? FollowType<ReadKeyType<Value, Key>, Rest>
    : Value;

/**
 * The type `getPath` of `@sgx4u/object-toolkit` reads at a path.
 *
 * It reads `"a.b[0].c"` and `"a.b.0.c"` alike. A path that is missing gives
 * `undefined`, and so does an empty path. An item of an array and a value of
 * an index signature may be missing, so they add `undefined`. A path that is
 * only known to be a `string` gives `unknown`. A union is read member by
 * member. A method or a getter of a class is typed as if it were readable,
 * though `getPath` reads only own properties.
 *
 * @example
 * type Name = PathValue<{ users: { name: string }[] }, "users[0].name">;
 * // string | undefined
 *
 * @see {@link PathOf}
 */
export type PathValue<Shape, Path extends string> = Path extends unknown
    ? string extends Path
        ? unknown
        : SegmentsType<DottedType<Path>> extends infer Segments extends string[]
          ? Segments extends []
              ? undefined
              : FollowType<Shape, Segments>
          : never
    : never;
