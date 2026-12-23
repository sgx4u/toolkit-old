import type { IsEqual } from "../is-equal/is-equal.type.js";

/*
 * The built-ins no type here walks into. The package README lists them for the
 * reader: keep the two lists the same. Only the names the project's `lib` or
 * installed types declare count, so no type here needs the DOM library.
 */

/** Classes that are globals, when the runtime's types declare them. */
type GlobalNameType =
    | "URL"
    | "URLSearchParams"
    | "Blob"
    | "FormData"
    | "Headers"
    | "Request"
    | "Response"
    | "AbortController"
    | "AbortSignal"
    | "ReadableStream"
    | "WritableStream"
    | "TransformStream"
    | "Event"
    | "EventTarget"
    | "Node";

/** Classes of the `Intl` namespace. */
type IntlNameType =
    | "Collator"
    | "DateTimeFormat"
    | "DisplayNames"
    | "ListFormat"
    | "Locale"
    | "NumberFormat"
    | "PluralRules"
    | "RelativeTimeFormat"
    | "Segmenter";

/** An object of a global class, or `never` when the class is not declared. */
type GlobalInstanceType<Name extends string> = Name extends unknown
    ? typeof globalThis extends Record<Name, { prototype: infer Instance }>
        ? DeclaredType<Instance>
        : never
    : never;

/** An object of an `Intl` class, or `never` when the class is not declared. */
type IntlInstanceType<Name extends string> = Name extends unknown
    ? typeof Intl extends Record<
          Name,
          abstract new (...args: never[]) => infer Instance
      >
        ? DeclaredType<Instance>
        : never
    : never;

/** Drops an empty declaration, which every object would match. */
type DeclaredType<Instance> =
    Record<never, never> extends Instance ? never : Instance;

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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- a property typed `Function` is one too
    | Function
    | GlobalInstanceType<GlobalNameType>
    | IntlInstanceType<IntlNameType>;

/** The collections that hold their data outside their properties. */
export type CollectionType =
    ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>;

/**
 * Whether the type is `Error` as the `lib` declares it. A plain object with
 * `name`, `message` and `stack` is data, so only an identical type counts. An
 * error class that adds no member is identical. Without `cause` in the `lib`
 * an error cannot be told from data, so nothing counts.
 */
export type IsErrorType<Value> = "cause" extends keyof Error
    ? IsEqual<Value, Error>
    : false;

/** Whether the type is an atom, a collection or `Error`. */
export type IsBuiltInType<Value> = Value extends AtomType | CollectionType
    ? true
    : IsErrorType<Value>;
