/* eslint-disable @typescript-eslint/no-explicit-any -- tested with any */
import { describe, expectTypeOf, it } from "vitest";
import type { CamelCaseKeys } from "../index.js";

describe("CamelCaseKeys", () => {
    it("converts keys at every level and inside arrays", () => {
        expectTypeOf<
            CamelCaseKeys<{
                user_id: number;
                tags_list: { tag_name: string }[];
                pair_of: [{ a_b: 1 }, 2];
            }>
        >().toEqualTypeOf<{
            userId: number;
            tagsList: { tagName: string }[];
            pairOf: [{ aB: 1 }, 2];
        }>();
    });

    it("keeps readonly and optional", () => {
        expectTypeOf<
            CamelCaseKeys<{ readonly user_id?: number }>
        >().toEqualTypeOf<{ readonly userId?: number }>();
    });

    it("leaves dates, maps, sets and functions", () => {
        type Value = {
            a_at: Date;
            a_map: Map<string, { b_c: 1 }>;
            a_set: Set<{ b_c: 1 }>;
            a_run: (b_c: 1) => void;
        };
        expectTypeOf<CamelCaseKeys<Value>>().toEqualTypeOf<{
            aAt: Date;
            aMap: Map<string, { b_c: 1 }>;
            aSet: Set<{ b_c: 1 }>;
            aRun: (b_c: 1) => void;
        }>();
    });

    it("keeps index signatures, drops symbols and joins equal names", () => {
        const mark = Symbol("mark");
        expectTypeOf<
            CamelCaseKeys<{ [key: string]: { a_b: 1 } }>
        >().toEqualTypeOf<{ [key: string]: { aB: 1 } }>();
        expectTypeOf<CamelCaseKeys<{ [mark]: 1; 2: 3 }>>().toEqualTypeOf<{
            2: 3;
        }>();
        expectTypeOf<CamelCaseKeys<{ a_b: 1; aB: 2 }>>().toEqualTypeOf<{
            aB: 1 | 2;
        }>();
    });

    it("keeps a built-in that is a member of a union", () => {
        expectTypeOf<CamelCaseKeys<{ at: Date | { a_b: 1 } }>>().toEqualTypeOf<{
            at: Date | { aB: 1 };
        }>();
    });

    it("handles unions, any, never and unknown", () => {
        expectTypeOf<
            CamelCaseKeys<{ a_b: 1 } | { c_d: 2 } | null>
        >().toEqualTypeOf<{ aB: 1 } | { cD: 2 } | null>();
        expectTypeOf<CamelCaseKeys<any>>().toBeAny();
        expectTypeOf<CamelCaseKeys<never>>().toBeNever();
        expectTypeOf<CamelCaseKeys<unknown>>().toBeUnknown();
    });
});
