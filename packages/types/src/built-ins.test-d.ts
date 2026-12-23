/* eslint-disable @typescript-eslint/no-unsafe-function-type -- `Function` is one of the built-ins */
// Declares `Temporal` for the tests only; the types compile without it.
/// <reference lib="esnext.temporal" />
import { describe, expectTypeOf, it } from "vitest";
import type * as T from "./index.js";

/** Every built-in of the README list, through the types that take an object. */

type BuiltIns = {
    text: string;
    call: () => void;
    run: Function;
    date: Date;
    pattern: RegExp;
    promise: Promise<1>;
    weakMap: WeakMap<object, 1>;
    weakSet: WeakSet<object>;
    buffer: ArrayBuffer;
    shared: SharedArrayBuffer;
    bytes: Uint8Array;
    view: DataView;
    map: Map<string, 1>;
    set: Set<1>;
    url: URL;
    params: URLSearchParams;
    blob: Blob;
    file: File;
    cryptoKey: CryptoKey;
    socket: WebSocket;
    custom: CustomEvent<number>;
    message: MessageEvent;
    instant: Temporal.Instant;
    zoned: Temporal.ZonedDateTime;
    plainDate: Temporal.PlainDate;
    plainTime: Temporal.PlainTime;
    plainDateTime: Temporal.PlainDateTime;
    yearMonth: Temporal.PlainYearMonth;
    monthDay: Temporal.PlainMonthDay;
    duration: Temporal.Duration;
    form: FormData;
    headers: Headers;
    request: Request;
    response: Response;
    abort: AbortController;
    signal: AbortSignal;
    source: ReadableStream<string>;
    sink: WritableStream<string>;
    transform: TransformStream<string, string>;
    event: Event;
    target: EventTarget;
    encoder: TextEncoder;
    decoder: TextDecoder;
    exception: DOMException;
    weakRef: WeakRef<{ a: 1 }>;
    collator: Intl.Collator;
    dateFormat: Intl.DateTimeFormat;
    displayNames: Intl.DisplayNames;
    listFormat: Intl.ListFormat;
    locale: Intl.Locale;
    numberFormat: Intl.NumberFormat;
    pluralRules: Intl.PluralRules;
    relativeTime: Intl.RelativeTimeFormat;
    segmenter: Intl.Segmenter;
    error: Error;
    aggregate: AggregateError;
};

type BuiltIn = BuiltIns[keyof BuiltIns];

/** The built-ins that write themselves as text in JSON. */
type Temporals = Pick<
    BuiltIns,
    | "instant"
    | "zoned"
    | "plainDate"
    | "plainTime"
    | "plainDateTime"
    | "yearMonth"
    | "monthDay"
    | "duration"
>;

/** The names of the built-ins a result changed. */
type Changed<Result extends Partial<Record<keyof BuiltIns, unknown>>> = {
    [Name in keyof BuiltIns]: T.IsEqual<
        Exclude<Result[Name], undefined>,
        BuiltIns[Name]
    > extends true
        ? never
        : Name;
}[keyof BuiltIns];

type Each<Result extends { [Name in keyof BuiltIns]: unknown }> =
    Changed<Result>;

describe("a built-in as a value", () => {
    it("stays in the types that walk", () => {
        expectTypeOf<Changed<T.DeepPartial<BuiltIns>>>().toBeNever();
        // Maps and sets become their read-only forms.
        expectTypeOf<Changed<T.DeepReadonly<BuiltIns>>>().toEqualTypeOf<
            "map" | "set"
        >();
        expectTypeOf<Changed<T.CamelCaseKeys<BuiltIns>>>().toBeNever();
    });

    it("stays in the types that reshape one level", () => {
        type Id = BuiltIns & { id?: 1 };
        expectTypeOf<Changed<T.Simplify<Id>>>().toBeNever();
        expectTypeOf<Changed<T.Writable<Id>>>().toBeNever();
        expectTypeOf<Changed<T.Merge<BuiltIns, { id: 1 }>>>().toBeNever();
        expectTypeOf<Changed<T.PartialBy<Id, "id">>>().toBeNever();
        expectTypeOf<Changed<T.RequiredBy<Id, "id">>>().toBeNever();
        expectTypeOf<Changed<T.NonNullableBy<Id, "id">>>().toBeNever();
        expectTypeOf<Changed<T.StrictOmit<Id, "id">>>().toBeNever();
        expectTypeOf<Changed<T.DistributiveOmit<Id, "id">>>().toBeNever();
        expectTypeOf<
            Changed<T.DistributivePick<Id, keyof BuiltIns>>
        >().toBeNever();
        expectTypeOf<Changed<T.PickByValue<BuiltIns, unknown>>>().toBeNever();
        expectTypeOf<Changed<T.OmitByValue<BuiltIns, never>>>().toBeNever();
        expectTypeOf<
            T.KeysOfType<BuiltIns, URLSearchParams>
        >().toEqualTypeOf<"params">();
        expectTypeOf<T.ValueOf<BuiltIns>>().toEqualTypeOf<BuiltIn>();
        expectTypeOf<["url", URL]>().toExtend<T.Entries<BuiltIns>[number]>();
    });
});

/** Applies each type to each built-in itself. */
type Simplified = {
    [Name in keyof BuiltIns]: T.Simplify<BuiltIns[Name]>;
};
type Writables = {
    [Name in keyof BuiltIns]: T.Writable<BuiltIns[Name]>;
};
type Partials = {
    [Name in keyof BuiltIns]: T.DeepPartial<BuiltIns[Name]>;
};
type Exclusives = {
    [Name in keyof BuiltIns]: T.ExclusiveUnion<BuiltIns[Name]>;
};
type AtLeast = {
    [Name in keyof BuiltIns]: T.RequireAtLeastOne<BuiltIns[Name]>;
};
type Exactly = {
    [Name in keyof BuiltIns]: T.RequireExactlyOne<BuiltIns[Name]>;
};
/** A member of a union that has none of the named keys. */
type Without<Name extends keyof BuiltIns> = {
    partial: T.PartialBy<BuiltIns[Name] | { own?: 1 }, "own">;
    required: T.RequiredBy<BuiltIns[Name] | { own?: 1 }, "own">;
    nonNullable: T.NonNullableBy<BuiltIns[Name] | { own?: 1 }, "own">;
    strict: T.StrictOmit<BuiltIns[Name] | { own?: 1 }, "own">;
    omit: T.DistributiveOmit<BuiltIns[Name] | { own?: 1 }, "own">;
    pick: T.DistributivePick<BuiltIns[Name] | { own?: 1 }, "own">;
    allOrNone: T.RequireAllOrNone<BuiltIns[Name] | { own?: 1 }, "own">;
};

describe("a built-in as the type itself", () => {
    it("stays whole", () => {
        expectTypeOf<Each<Simplified>>().toBeNever();
        expectTypeOf<Each<Writables>>().toBeNever();
        expectTypeOf<Each<Partials>>().toBeNever();
        expectTypeOf<Each<Exclusives>>().toBeNever();
        expectTypeOf<Each<AtLeast>>().toBeNever();
        expectTypeOf<Each<Exactly>>().toBeNever();
        expectTypeOf<
            T.SnakeCaseKeys<URLSearchParams>
        >().toEqualTypeOf<URLSearchParams>();
    });

    it("stays as a member of a union without the named keys", () => {
        type Result<Kept> = URL | Kept;
        expectTypeOf<Without<"url">["partial"]>().toEqualTypeOf<
            Result<{ own?: 1 }>
        >();
        expectTypeOf<Without<"url">["required"]>().toEqualTypeOf<
            Result<{ own: 1 }>
        >();
        expectTypeOf<Without<"url">["nonNullable"]>().toEqualTypeOf<
            Result<{ own: 1 }>
        >();
        expectTypeOf<Without<"url">["strict"]>().toEqualTypeOf<
            Result<Record<never, never>>
        >();
        expectTypeOf<Without<"url">["omit"]>().toEqualTypeOf<
            Result<Record<never, never>>
        >();
        expectTypeOf<Without<"url">["pick"]>().toEqualTypeOf<
            Result<{ own?: 1 }>
        >();
        expectTypeOf<Without<"url">["allOrNone"]>().toEqualTypeOf<
            URL | { own: 1 } | { own?: never }
        >();
    });
});

describe("paths into a built-in", () => {
    /** An error gives paths; the other built-ins give none. */
    it("are not offered", () => {
        expectTypeOf<
            Exclude<T.PathOf<BuiltIns>, keyof BuiltIns>
        >().toEqualTypeOf<
            | "error.name"
            | "error.message"
            | "error.stack"
            | "error.cause"
            | "aggregate.name"
            | "aggregate.message"
            | "aggregate.stack"
            | "aggregate.cause"
            | "aggregate.errors"
            | `aggregate.errors[${number}]`
            | `aggregate.errors[${number}].${string}`
        >();
    });

    it("read as undefined", () => {
        type Read<Path extends string> = T.PathValue<BuiltIns, Path>;
        expectTypeOf<Read<"url.href">>().toBeUndefined();
        expectTypeOf<Read<"file.name">>().toBeUndefined();
        expectTypeOf<Read<"custom.detail">>().toBeUndefined();
        expectTypeOf<Read<"message.data">>().toBeUndefined();
        expectTypeOf<Read<"cryptoKey.type">>().toBeUndefined();
        expectTypeOf<Read<"plainDate.year">>().toBeUndefined();
        expectTypeOf<Read<"params.size">>().toBeUndefined();
        expectTypeOf<Read<"headers.get">>().toBeUndefined();
        expectTypeOf<Read<"encoder.encoding">>().toBeUndefined();
        expectTypeOf<Read<"exception.message">>().toBeUndefined();
        expectTypeOf<Read<"locale.language">>().toBeUndefined();
        expectTypeOf<Read<"date.getTime">>().toBeUndefined();
        expectTypeOf<Read<"text.length">>().toBeUndefined();
        expectTypeOf<Read<"buffer.byteLength">>().toBeUndefined();
        expectTypeOf<Read<"pattern.source">>().toBeUndefined();
        expectTypeOf<Read<"pattern.lastIndex">>().toEqualTypeOf<number>();
        expectTypeOf<Read<"bytes.length">>().toBeUndefined();
        expectTypeOf<Read<"bytes.0">>().toEqualTypeOf<number | undefined>();
        expectTypeOf<Read<"aggregate.name">>().toEqualTypeOf<
            string | undefined
        >();
    });

    it("are read in a subclass with members of its own", () => {
        class Store extends EventTarget {
            count = 0;
        }
        expectTypeOf<
            T.PathValue<{ store: Store }, "store.count">
        >().toEqualTypeOf<number>();
    });
});

describe("a built-in in JSON", () => {
    type Empty = Record<string, never>;

    it("is what JSON.stringify writes", () => {
        type Data = Omit<
            BuiltIns,
            | "call"
            | "run"
            | "text"
            | "date"
            | "url"
            | "bytes"
            | "event"
            | "custom"
            | "message"
            | keyof Temporals
        >;
        type Sent = T.Jsonify<Data>;
        expectTypeOf<
            {
                [Name in keyof Sent]-?: T.IsEqual<
                    Sent[Name],
                    Empty
                > extends true
                    ? never
                    : Name;
            }[keyof Sent]
        >().toBeNever();
        expectTypeOf<
            T.Jsonify<{
                date: Date;
                url: URL;
                event: Event;
                call: () => void;
            }>
        >().toEqualTypeOf<{
            date: string;
            url: string;
            event: { isTrusted?: boolean };
        }>();
    });

    it("writes a Temporal value as text", () => {
        expectTypeOf<T.Jsonify<Temporals>>().toEqualTypeOf<{
            [Name in keyof Temporals]: string;
        }>();
    });

    it("writes nothing of a file or an event but isTrusted", () => {
        type Sent = T.Jsonify<{
            upload: File;
            custom: CustomEvent<number>;
            message: MessageEvent;
        }>;
        expectTypeOf<Sent>().toEqualTypeOf<{
            upload: Record<string, never>;
            custom: { isTrusted?: boolean };
            message: { isTrusted?: boolean };
        }>();
    });

    it("keeps the data of a plain object with the fields of a file", () => {
        type Meta = {
            name: string;
            size: number;
            type: string;
            lastModified: number;
        };
        expectTypeOf<T.Jsonify<Meta>>().toEqualTypeOf<Meta>();
        expectTypeOf<
            T.PathValue<{ f: Meta }, "f.name">
        >().toEqualTypeOf<string>();
    });

    it("keeps the data of an event class with members of its own", () => {
        class Saved extends Event {
            orderId = 1;
        }
        expectTypeOf<
            T.PathValue<{ saved: Saved }, "saved.orderId">
        >().toEqualTypeOf<number>();
    });

    it("keeps the data of a subclass with members of its own", () => {
        class Store extends EventTarget {
            count = 0;
        }
        expectTypeOf<T.Jsonify<Store>>().toEqualTypeOf<{ count: number }>();
    });
});
