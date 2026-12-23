/* eslint-disable @typescript-eslint/no-explicit-any -- tested with any */
import { describe, expectTypeOf, it } from "vitest";
import type { JsonValue, Jsonify } from "../index.js";

describe("Jsonify", () => {
    it("turns dates and toJSON values into their output", () => {
        expectTypeOf<Jsonify<{ at: Date; id: 1 }>>().toEqualTypeOf<{
            at: string;
            id: 1;
        }>();
        expectTypeOf<Jsonify<{ toJSON(): { at: Date } }>>().toEqualTypeOf<{
            at: string;
        }>();
    });

    it("drops what stringify drops and writes null in arrays", () => {
        const mark = Symbol("mark");
        expectTypeOf<
            Jsonify<{
                save(): void;
                gone: undefined;
                [mark]: 1;
                readonly note?: string;
                maybe: number | undefined;
            }>
        >().toEqualTypeOf<{ note?: string; maybe?: number }>();
        expectTypeOf<
            Jsonify<(string | undefined | (() => void))[]>
        >().toEqualTypeOf<(string | null)[]>();
        expectTypeOf<Jsonify<readonly [Date, undefined]>>().toEqualTypeOf<
            [string, null]
        >();
    });

    it("empties maps and sets and gives never for a bigint", () => {
        expectTypeOf<Jsonify<Map<string, 1>>>().toEqualTypeOf<
            Record<string, never>
        >();
        expectTypeOf<Jsonify<bigint>>().toBeNever();
        expectTypeOf<Jsonify<undefined>>().toBeNever();
    });

    it("writes a typed array as an object of numbers", () => {
        expectTypeOf<Jsonify<{ bytes: Uint8Array }>>().toEqualTypeOf<{
            bytes: { [key: string]: number };
        }>();
        expectTypeOf<Jsonify<ArrayBuffer>>().toEqualTypeOf<
            Record<string, never>
        >();
        expectTypeOf<Jsonify<DataView>>().toEqualTypeOf<
            Record<string, never>
        >();
    });

    it("handles unions, any, never, unknown and index signatures", () => {
        expectTypeOf<Jsonify<Date | null>>().toEqualTypeOf<string | null>();
        expectTypeOf<Jsonify<any>>().toBeAny();
        expectTypeOf<Jsonify<never>>().toBeNever();
        expectTypeOf<Jsonify<unknown>>().toBeUnknown();
        expectTypeOf<Jsonify<{ [key: string]: Date }>>().toEqualTypeOf<{
            [key: string]: string;
        }>();
    });

    it("takes a JSON value and a recursive type", () => {
        expectTypeOf<Jsonify<JsonValue>>().toExtend<JsonValue>();
        type Tree = { at: Date; children: Tree[] };
        const tree = {} as Jsonify<Tree>;
        expectTypeOf(tree.children[0]?.at).toEqualTypeOf<string | undefined>();
    });
});

describe("Jsonify of an index signature", () => {
    it("loses what stringify leaves out from the values", () => {
        expectTypeOf<
            Jsonify<Record<string, number | undefined>>
        >().toEqualTypeOf<{ [key: string]: number }>();
        expectTypeOf<
            Jsonify<Record<number, string | (() => void)>>
        >().toEqualTypeOf<{ [key: number]: string }>();
        expectTypeOf<
            Jsonify<Record<`x-${string}`, Date | undefined>>
        >().toEqualTypeOf<{ [key: `x-${string}`]: string }>();
        expectTypeOf<
            Jsonify<Record<string, number | undefined>>
        >().toExtend<JsonValue>();
    });

    it("applies toJSON once, as JSON.stringify does", () => {
        class Self {
            a = 1;
            toJSON(): this {
                return this;
            }
        }
        expectTypeOf<Jsonify<Self>>().toEqualTypeOf<{ a: number }>();
        expectTypeOf<
            Jsonify<{ toJSON(): { v: number; toJSON(): string } }>
        >().toEqualTypeOf<{ v: number }>();
        expectTypeOf<
            Jsonify<{ toJSON(): { at: { toJSON(): string } } }>
        >().toEqualTypeOf<{ at: string }>();
    });

    it("makes an unknown property optional", () => {
        expectTypeOf<Jsonify<{ data: unknown }>>().toEqualTypeOf<{
            data?: unknown;
        }>();
    });
});
