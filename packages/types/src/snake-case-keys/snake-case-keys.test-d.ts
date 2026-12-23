/* eslint-disable @typescript-eslint/no-explicit-any -- tested with any */
import { describe, expectTypeOf, it } from "vitest";
import type { SnakeCaseKeys } from "../index.js";

describe("SnakeCaseKeys", () => {
    it("converts keys at every level and inside arrays", () => {
        expectTypeOf<
            SnakeCaseKeys<{
                userId: number;
                readonly createdAt?: Date;
                tagList: readonly { tagName: string }[];
            }>
        >().toEqualTypeOf<{
            user_id: number;
            readonly created_at?: Date;
            tag_list: readonly { tag_name: string }[];
        }>();
    });

    it("handles unions, index signatures, any and never", () => {
        expectTypeOf<SnakeCaseKeys<{ aB: 1 } | { cD: 2 }>>().toEqualTypeOf<
            { a_b: 1 } | { c_d: 2 }
        >();
        expectTypeOf<
            SnakeCaseKeys<{ [key: string]: { aB: 1 } }>
        >().toEqualTypeOf<{ [key: string]: { a_b: 1 } }>();
        expectTypeOf<SnakeCaseKeys<any>>().toBeAny();
        expectTypeOf<SnakeCaseKeys<never>>().toBeNever();
    });
});
