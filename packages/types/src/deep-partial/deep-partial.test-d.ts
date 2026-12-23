/* eslint-disable @typescript-eslint/no-explicit-any -- tested with any */
import { describe, expectTypeOf, it } from "vitest";
import type { DeepPartial } from "../index.js";

describe("DeepPartial", () => {
    it("makes every nested property optional", () => {
        expectTypeOf<
            DeepPartial<{ server: { readonly port: number; tags: string[] } }>
        >().toEqualTypeOf<{
            server?: { readonly port?: number; tags?: string[] };
        }>();
    });

    it("goes through arrays, tuples, maps and sets", () => {
        type Item = { a: number };
        expectTypeOf<DeepPartial<readonly Item[]>>().toEqualTypeOf<
            readonly { a?: number }[]
        >();
        expectTypeOf<DeepPartial<[Item, string]>>().toEqualTypeOf<
            [{ a?: number }, string]
        >();
        expectTypeOf<DeepPartial<Map<string, Item>>>().toEqualTypeOf<
            Map<string, { a?: number }>
        >();
        expectTypeOf<DeepPartial<ReadonlySet<Item>>>().toEqualTypeOf<
            ReadonlySet<{ a?: number }>
        >();
    });

    it("leaves functions, dates and primitives", () => {
        expectTypeOf<
            DeepPartial<{ at: Date; run: () => void; id: string }>
        >().toEqualTypeOf<{ at?: Date; run?: () => void; id?: string }>();
    });

    it("walks a plain name and message, not an exact Error", () => {
        expectTypeOf<
            DeepPartial<{ name: string; message: string }>
        >().toEqualTypeOf<{ name?: string; message?: string }>();
        expectTypeOf<DeepPartial<Error>>().toEqualTypeOf<Error>();
    });

    it("handles any, never, unknown, unions and index signatures", () => {
        expectTypeOf<DeepPartial<any>>().toBeAny();
        expectTypeOf<DeepPartial<never>>().toBeNever();
        expectTypeOf<DeepPartial<unknown>>().toBeUnknown();
        expectTypeOf<DeepPartial<{ a: { b: 1 } } | null>>().toEqualTypeOf<{
            a?: { b?: 1 };
        } | null>();
        expectTypeOf<DeepPartial<{ [key: string]: { a: 1 } }>>().toEqualTypeOf<{
            [key: string]: { a?: 1 } | undefined;
        }>();
    });

    it("works on a recursive type", () => {
        type Tree = { value: number; children: Tree[] };
        const tree = {} as Tree;
        const patch: DeepPartial<Tree> = tree;
        expectTypeOf(patch.children?.[0]?.value).toEqualTypeOf<
            number | undefined
        >();
    });

    it("keeps a built-in that is a member of a union", () => {
        expectTypeOf<DeepPartial<Date | { a: 1 }>>().toEqualTypeOf<
            Date | { a?: 1 }
        >();
    });
});
