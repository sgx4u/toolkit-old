import type { IsErrorType, IsOpaqueClassType } from "../types/built-in.type.js";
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

/** Values with no own property a path can read. */
type EmptyObjectType =
    | string
    | number
    | boolean
    | bigint
    | symbol
    | Date
    | ReadonlyMap<unknown, unknown>
    | ReadonlySet<unknown>
    | WeakMap<object, unknown>
    | WeakSet<object>
    | PromiseLike<unknown>
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- a property typed `Function` is one too
    | Function;

/**
 * One step of a path. Objects are asked for first after `any`, so that a type
 * parameter reads as its constraint does inside a generic function.
 */
type ReadKeyType<Value, Key extends string> = 0 extends 1 & Value
    ? Value[Key & keyof Value]
    : Value extends object
      ? ReadObjectType<Value, Key>
      : unknown extends Value
        ? unknown
        : undefined;

/** One step into an array, a built-in or any other object. */
type ReadObjectType<
    Value,
    Key extends string,
> = Value extends readonly unknown[]
    ? ReadItemType<Value, Key>
    : Value extends EmptyObjectType
      ? undefined
      : Value extends RegExp
        ? Key extends "lastIndex"
            ? number
            : MissingType<Key>
        : Value extends ArrayBuffer | ArrayBufferView
          ? ReadElementType<Value, Key>
          : IsOpaqueClassType<Value> extends true
            ? undefined
            : ReadPropertyType<Value, Key>;

/** A typed array holds its items itself. A buffer or a view holds nothing. */
type ReadElementType<Value, Key extends string> = Key extends `${number}`
    ? Value extends { readonly [index: number]: infer Item }
        ? Item | undefined
        : undefined
    : MissingType<Key>;

/** One step into an object. */
type ReadPropertyType<Value, Key extends string> = Key extends keyof Value
    ? IsSureType<Value, Key> extends true
        ? Value[Key]
        : Value[Key] | undefined
    : Key extends `${infer Index extends number}`
      ? Index extends keyof Value
          ? Index extends KnownKeysType<Value>
              ? Value[Index]
              : Value[Index] | undefined
          : MissingType<Key>
      : MissingType<Key>;

/**
 * What a key the value does not answer reads. A key with a `${string}` or
 * `${number}` part may be any of several, so nothing is known.
 */
type MissingType<Key extends string> =
    Record<never, never> extends Record<Key, 1> ? unknown : undefined;

/**
 * Whether the key is one the value must hold itself: a declared key, and not
 * `name` or `message` of an `Error`, which may be inherited.
 */
type IsSureType<Value, Key extends string> =
    Key extends KnownKeysType<Value>
        ? IsErrorType<Value> extends true
            ? Key extends "name" | "message"
                ? false
                : true
            : true
        : false;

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
      : MissingType<Key>;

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
 * only known to be a `string` gives `unknown`, and so does a part with
 * `${string}` or `${number}` in it that no index signature or array item
 * answers. A union is read member by
 * member. Nothing is read inside a string, a date, a map or another built-in,
 * except the items of a typed array and `lastIndex` of a regular expression.
 * `name` and `message` of an `Error` may be inherited, so they add
 * `undefined`. A method or a getter of a class is typed as if it were readable,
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
