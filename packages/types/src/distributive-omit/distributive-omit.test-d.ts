import { describe, expectTypeOf, it } from "vitest";
import type { DistributiveOmit } from "../index.js";

describe("DistributiveOmit", () => {
    it("keeps the members of a union apart", () => {
        type Shape =
            | { kind: "circle"; id: string; radius: number }
            | { kind: "square"; id: string; side?: number };
        expectTypeOf<DistributiveOmit<Shape, "id">>().toEqualTypeOf<
            | { kind: "circle"; radius: number }
            | { kind: "square"; side?: number }
        >();
        expectTypeOf<DistributiveOmit<Shape, "radius" | "id">>().toEqualTypeOf<
            { kind: "circle" } | { kind: "square"; side?: number }
        >();
    });

    it("gives the same as Omit for a plain object", () => {
        type User = { readonly id: number; name?: string };
        expectTypeOf<DistributiveOmit<User, "id">>().toEqualTypeOf<
            Omit<User, "id">
        >();
        expectTypeOf<DistributiveOmit<User, "other">>().toEqualTypeOf<User>();
    });

    it("handles index signatures and never", () => {
        expectTypeOf<
            DistributiveOmit<{ [key: string]: unknown; a: 1 }, "a">
        >().toEqualTypeOf<{ [key: string]: unknown }>();
        expectTypeOf<DistributiveOmit<never, "a">>().toBeNever();
    });
});
