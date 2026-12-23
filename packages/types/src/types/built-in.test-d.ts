import { describe, expectTypeOf, it } from "vitest";
import type {
    CamelCaseKeys,
    DeepPartial,
    DeepReadonly,
    Jsonify,
    PathOf,
    PathValue,
    Simplify,
    SnakeCaseKeys,
    Writable,
} from "../index.js";

/** What every walking type does with built-ins and with data like them. */

describe("data shaped like an error", () => {
    type Optional = {
        name: string;
        message: string;
        stack?: string;
        user_id: number;
        meta: { trace_id: string };
    };
    type Bare = { name: string; message: string; stack: string };

    it("is converted like any object", () => {
        expectTypeOf<CamelCaseKeys<Optional>>().toEqualTypeOf<{
            name: string;
            message: string;
            stack?: string;
            userId: number;
            meta: { traceId: string };
        }>();
        expectTypeOf<
            SnakeCaseKeys<{ stack: string; a: Bare }>
        >().toEqualTypeOf<{
            stack: string;
            a: { name: string; message: string; stack: string };
        }>();
    });

    it("is walked by the object types", () => {
        expectTypeOf<DeepPartial<Bare>>().toEqualTypeOf<{
            name?: string;
            message?: string;
            stack?: string;
        }>();
        expectTypeOf<DeepReadonly<Bare>>().toEqualTypeOf<{
            readonly name: string;
            readonly message: string;
            readonly stack: string;
        }>();
        expectTypeOf<
            Writable<{ readonly name: ""; message: ""; stack?: "" }>
        >().toEqualTypeOf<{ name: ""; message: ""; stack?: "" }>();
        expectTypeOf<Simplify<Bare & { id: 1 }>>().toEqualTypeOf<{
            name: string;
            message: string;
            stack: string;
            id: 1;
        }>();
        expectTypeOf<Jsonify<Bare>>().toEqualTypeOf<Bare>();
    });
});

describe("Error", () => {
    class NamedError extends Error {}
    class HttpError extends Error {
        status = 500;
    }

    it("stays whole, as does a class that adds no member", () => {
        expectTypeOf<DeepPartial<{ error: Error }>>().toEqualTypeOf<{
            error?: Error;
        }>();
        expectTypeOf<DeepReadonly<TypeError>>().toEqualTypeOf<TypeError>();
        expectTypeOf<CamelCaseKeys<NamedError>>().toEqualTypeOf<NamedError>();
    });

    it("is an empty object in JSON", () => {
        expectTypeOf<
            Jsonify<{ e: Error; list: RangeError[] }>
        >().toEqualTypeOf<{
            e: Record<string, never>;
            list: Record<string, never>[];
        }>();
    });

    it("may inherit its name and message", () => {
        type Data = { err: Error };
        expectTypeOf<PathValue<Data, "err.name">>().toEqualTypeOf<
            string | undefined
        >();
        expectTypeOf<PathValue<Data, "err.message">>().toEqualTypeOf<
            string | undefined
        >();
    });

    it("is walked when it has members of its own", () => {
        expectTypeOf<DeepPartial<HttpError>["status"]>().toEqualTypeOf<
            number | undefined
        >();
    });
});

describe("Function", () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- the case under test
    type Data = { cb: Function; id: 1 };

    it("stays a function", () => {
        expectTypeOf<DeepPartial<Data>["cb"]>().toEqualTypeOf<
            Data["cb"] | undefined
        >();
        expectTypeOf<DeepReadonly<Data>["cb"]>().toEqualTypeOf<Data["cb"]>();
        expectTypeOf<CamelCaseKeys<Data>["cb"]>().toEqualTypeOf<Data["cb"]>();
        expectTypeOf<Simplify<Data["cb"]>>().toEqualTypeOf<Data["cb"]>();
        expectTypeOf<PathOf<Data>>().toEqualTypeOf<"cb" | "id">();
        expectTypeOf<PathValue<Data, "cb.name">>().toBeUndefined();
    });

    it("is left out of JSON", () => {
        expectTypeOf<Jsonify<Data>>().toEqualTypeOf<{ id: 1 }>();
        expectTypeOf<Jsonify<Data["cb"][]>>().toEqualTypeOf<null[]>();
    });
});

describe("built-in classes", () => {
    type Data = {
        format: Intl.NumberFormat;
        dates: Intl.DateTimeFormat;
        locale: Intl.Locale;
        signal: AbortSignal;
        abort: AbortController;
        url: URL;
    };

    it("stay whole", () => {
        expectTypeOf<DeepPartial<Data>>().toEqualTypeOf<Partial<Data>>();
        expectTypeOf<DeepReadonly<Data>>().toEqualTypeOf<Readonly<Data>>();
        expectTypeOf<PathOf<Data>>().toEqualTypeOf<keyof Data>();
    });
});
