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
    | "File"
    | "CryptoKey"
    | "ImageData"
    | "WebSocket"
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
    | "Node"
    | "SharedArrayBuffer"
    | "WeakRef"
    | "TextEncoder"
    | "TextDecoder"
    | "DOMException";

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

/** Classes of the `Temporal` namespace. */
type TemporalNameType =
    | "Instant"
    | "ZonedDateTime"
    | "PlainDate"
    | "PlainTime"
    | "PlainDateTime"
    | "PlainYearMonth"
    | "PlainMonthDay"
    | "Duration";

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

/**
 * An object of a `Temporal` class, or `never` when the class is not declared.
 * `Temporal` is read from the globals, so the `lib` need not have it.
 */
type TemporalInstanceType<Name extends string> = Name extends unknown
    ? typeof globalThis extends {
          Temporal: Record<Name, { prototype: infer Instance }>;
      }
        ? DeclaredType<Instance>
        : never
    : never;

/**
 * An object of an event class: a global whose name ends in `Event` and that is
 * an `Event`, such as `CustomEvent` or `MouseEvent`.
 */
type EventInstanceType = Extract<
    GlobalInstanceType<Extract<keyof typeof globalThis, `${string}Event`>>,
    GlobalInstanceType<"Event">
>;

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
    | ClassType;

/** The listed classes and the event classes the project declares. */
export type ClassType =
    | GlobalInstanceType<GlobalNameType>
    | EventInstanceType
    | IntlInstanceType<IntlNameType>
    | TemporalInstanceType<TemporalNameType>;

/**
 * Whether the data of a value of this type is outside its own properties: a DOM
 * node, or a listed class with no member of its own. A subclass of another
 * listed class with its own members holds data.
 */
export type IsOpaqueClassType<Value> =
    Value extends GlobalInstanceType<"Node">
        ? true
        : AddsNoMemberType<Value, ClassType>;

/** Whether the type is one of the classes, without a member of its own. */
type AddsNoMemberType<Value, Class> = true extends (
    Class extends unknown
        ? Value extends Class
            ? [Exclude<keyof Value, keyof Class>] extends [never]
                ? true
                : never
            : never
        : never
)
    ? true
    : false;

/** The collections that hold their data outside their properties. */
export type CollectionType =
    ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>;

/**
 * Whether the type is `Error` or `AggregateError` as the `lib` declares it. A
 * plain object with `name`, `message` and `stack` is data, so only an identical
 * type counts. An error class that adds no member is identical. Without `cause`
 * in the `lib` an error cannot be told from data, so nothing counts.
 */
export type IsErrorType<Value> = "cause" extends keyof Error
    ? IsEqual<Value, Error> extends true
        ? true
        : IsAggregateErrorType<Value>
    : false;

/** The same for `AggregateError`, when the project declares it. */
type IsAggregateErrorType<Value> = [
    GlobalInstanceType<"AggregateError">,
] extends [never]
    ? false
    : IsEqual<Value, GlobalInstanceType<"AggregateError">>;

/** Whether the type is an atom, a collection or `Error`. */
export type IsBuiltInType<Value> = Value extends AtomType | CollectionType
    ? true
    : IsErrorType<Value>;
