/* eslint-disable @typescript-eslint/no-explicit-any -- tested with any */
import { describe, expectTypeOf, it } from "vitest";
import type { DeepReadonly } from "../index.js";

describe("DeepReadonly", () => {
    it("makes every nested property read-only", () => {
        expectTypeOf<
            DeepReadonly<{ a?: { tags: string[]; pair: [1, { b: 2 }] } }>
        >().toEqualTypeOf<{
            readonly a?: {
                readonly tags: readonly string[];
                readonly pair: readonly [1, { readonly b: 2 }];
            };
        }>();
    });

    it("turns maps and sets into their read-only forms", () => {
        expectTypeOf<DeepReadonly<Map<string, Set<{ a: 1 }>>>>().toEqualTypeOf<
            ReadonlyMap<string, ReadonlySet<{ readonly a: 1 }>>
        >();
    });

    it("leaves functions, dates, any, never and unknown", () => {
        expectTypeOf<DeepReadonly<Date>>().toEqualTypeOf<Date>();
        expectTypeOf<DeepReadonly<() => 1>>().toEqualTypeOf<() => 1>();
        expectTypeOf<DeepReadonly<any>>().toBeAny();
        expectTypeOf<DeepReadonly<never>>().toBeNever();
        expectTypeOf<DeepReadonly<unknown>>().toBeUnknown();
    });

    it("handles unions, index signatures and recursive types", () => {
        expectTypeOf<DeepReadonly<{ a: 1 } | { b: 2 }>>().toEqualTypeOf<
            { readonly a: 1 } | { readonly b: 2 }
        >();
        expectTypeOf<
            DeepReadonly<{ [key: string]: number[] }>
        >().toEqualTypeOf<{ readonly [key: string]: readonly number[] }>();
        type Tree = { children: Tree[] };
        const frozen: DeepReadonly<Tree> = {} as Tree;
        expectTypeOf(frozen.children).toExtend<readonly unknown[]>();
    });

    it("keeps a built-in that is a member of a union", () => {
        expectTypeOf<DeepReadonly<Date | { a: 1 }>>().toEqualTypeOf<
            Date | { readonly a: 1 }
        >();
    });
});
