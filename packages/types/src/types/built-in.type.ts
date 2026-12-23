/** An object of a class the runtime provides, when the project's `lib` declares it. */
type GlobalInstanceType<Name extends string> =
    typeof globalThis extends Record<Name, { prototype: infer Instance }>
        ? Instance
        : never;

/** Values with no own data to walk into: primitives, functions and classes. */
export type AtomType =
    | string
    | number
    | boolean
    | bigint
    | symbol
    | null
    | undefined
    | Date
    | RegExp
    | PromiseLike<unknown>
    | WeakMap<object, unknown>
    | WeakSet<object>
    | ArrayBuffer
    | ArrayBufferView
    | ((...args: never[]) => unknown)
    | (abstract new (...args: never[]) => unknown)
    | GlobalInstanceType<"URL">
    | GlobalInstanceType<"URLSearchParams">
    | GlobalInstanceType<"Blob">
    | GlobalInstanceType<"FormData">
    | GlobalInstanceType<"Headers">
    | GlobalInstanceType<"Request">
    | GlobalInstanceType<"Response">;

/** The collections that hold their data outside their properties. */
export type CollectionType =
    ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>;

/**
 * Whether the type is an atom, a collection or an error. A plain `{ name, message }` object
 * is not an error: an error also declares `stack`.
 */
export type IsBuiltInType<Value> = Value extends AtomType | CollectionType
    ? true
    : "stack" extends keyof Value
      ? Value extends Error
          ? true
          : false
      : false;
